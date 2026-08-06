<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSuperAdminManagedUserEmailRequest;
use App\Models\Event;
use App\Models\Organization;
use App\Models\OrganizationPaymentGateway;
use App\Models\User;
use App\Notifications\OrganizationAccessApprovedNotification;
use App\Support\OrganizationModuleCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\PermissionRegistrar;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        if ($user->is_super_admin) {
            return Inertia::render('SuperAdmin/Dashboard', [
                'stats' => $this->buildSuperAdminStats(),
                'organizations' => $this->buildSuperAdminOrganizations(),
                'organizationSnapshot' => $this->buildSuperAdminOrganizations()->take(3)->values(),
                'users' => $this->buildSuperAdminUsers(),
                'status' => session('status'),
            ]);
        }

        return Inertia::render('Dashboard', [
            'stats' => [
                ['label' => 'Eventos', 'value' => (string) Event::query()->where('organization_id', $user->organization_id)->count(), 'hint' => 'Listos para publicar'],
                ['label' => 'Ordenes', 'value' => '0', 'hint' => 'Ventas y reservas'],
                ['label' => 'Tickets validados', 'value' => '0', 'hint' => 'Check-ins del dia'],
                ['label' => 'Operarios', 'value' => (string) User::query()->where('organization_id', $user->organization_id)->count(), 'hint' => 'Usuarios internos del tenant'],
            ],
            'workstreams' => [
                'Configuracion de organizacion y branding',
                'Catalogo de eventos y boletos',
                'Operaciones de acceso y validacion QR',
                'Finanzas, reportes y conciliacion',
            ],
        ]);
    }

    public function organizations(Request $request): Response
    {
        abort_unless($request->user()?->is_super_admin, 403);

        return Inertia::render('SuperAdmin/Organizations', [
            'organizations' => $this->buildSuperAdminOrganizations(),
            'moduleCatalog' => array_values(OrganizationModuleCatalog::all()),
            'status' => session('status'),
        ]);
    }

    public function updateUserStatus(Request $request, User $user): RedirectResponse
    {
        abort_unless($request->user()->is_super_admin, 403);
        $this->ensureSuperAdminCanManageTenantAdmin($user);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        $previousStatus = $user->status;

        $user->update([
            'status' => $validated['status'],
        ]);

        if ($previousStatus !== 'active' && $validated['status'] === 'active') {
            $user->notify(new OrganizationAccessApprovedNotification(
                $user->organization?->name ?? 'tu organizacion',
                route('login'),
            ));
        }

        return redirect()->back(fallback: route('dashboard'))->with('status', 'superadmin-user-status-updated');
    }

    public function updateUserEmail(UpdateSuperAdminManagedUserEmailRequest $request, User $user): RedirectResponse
    {
        abort_unless($request->user()->is_super_admin, 403);
        $this->ensureSuperAdminCanManageTenantAdmin($user);

        $user->update([
            'email' => $request->validated('email'),
        ]);

        return redirect()->back(fallback: route('dashboard'))->with('status', 'superadmin-user-email-updated');
    }

    public function updateOrganizationModules(Request $request, Organization $organization): RedirectResponse
    {
        abort_unless($request->user()->is_super_admin, 403);

        $validated = $request->validate([
            'modules' => ['array'],
            'modules.*' => ['string', Rule::in(OrganizationModuleCatalog::keys())],
        ]);

        $organization->updateEnabledModules($validated['modules'] ?? []);

        return redirect()->back(fallback: route('dashboard'))->with('status', 'superadmin-organization-modules-updated');
    }

    protected function ensureSuperAdminCanManageTenantAdmin(User $user): void
    {
        abort_if($user->is_super_admin, 422, 'No puedes administrar a otro superadmin.');
        abort_unless($user->organization_id, 404);

        app(PermissionRegistrar::class)->setPermissionsTeamId($user->organization_id);
        abort_unless($user->hasRole('admin') || $user->hasRole('organization-owner'), 403);
    }

    protected function buildSuperAdminStats(): array
    {
        $activeOrganizationsCount = Organization::query()->where('status', 'active')->count();

        return [
            ['label' => 'Organizaciones activas', 'value' => (string) $activeOrganizationsCount, 'hint' => 'Tenants operando en la plataforma'],
            ['label' => 'Usuarios activos', 'value' => (string) User::query()->where('is_super_admin', false)->whereNotNull('email_verified_at')->count(), 'hint' => 'Usuarios verificados en organizaciones'],
            ['label' => 'Eventos registrados', 'value' => (string) Event::query()->count(), 'hint' => 'Inventario total del SaaS'],
            ['label' => 'Gateways configurados', 'value' => (string) OrganizationPaymentGateway::query()->count(), 'hint' => 'Integraciones por cliente'],
        ];
    }

    protected function buildSuperAdminOrganizations()
    {
        return Organization::query()
            ->where('status', 'active')
            ->with('users')
            ->withCount('users')
            ->orderByDesc('users_count')
            ->get(['id', 'name', 'slug', 'type', 'status'])
            ->map(fn (Organization $organization) => [
                'id' => $organization->id,
                'name' => $organization->name,
                'slug' => $organization->slug,
                'type' => $organization->type,
                'status' => $organization->status,
                'users_count' => $organization->users_count,
                'modules' => collect(OrganizationModuleCatalog::all())->map(function (array $module) use ($organization) {
                    return [
                        ...$module,
                        'enabled' => $organization->hasModule($module['key']),
                    ];
                })->values(),
                'admins' => $organization->users
                    ->filter(function (User $organizationUser) use ($organization) {
                        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

                        return $organizationUser->hasRole('admin') || $organizationUser->hasRole('organization-owner');
                    })
                    ->map(fn (User $organizationUser) => [
                        'id' => $organizationUser->id,
                        'name' => $organizationUser->name,
                        'email' => $organizationUser->email,
                        'status' => $organizationUser->status,
                        'can_manage_email' => true,
                    ])
                    ->values(),
            ]);
    }

    protected function buildSuperAdminUsers()
    {
        return User::query()
            ->where('is_super_admin', false)
            ->with('organization:id,name')
            ->latest()
            ->get(['id', 'organization_id', 'name', 'email', 'email_verified_at', 'created_at', 'status'])
            ->filter(function (User $tenantUser) {
                if ($tenantUser->organization_id) {
                    app(PermissionRegistrar::class)->setPermissionsTeamId($tenantUser->organization_id);
                }

                return $tenantUser->hasRole('admin') || $tenantUser->hasRole('organization-owner');
            })
            ->take(8)
            ->values()
            ->map(function (User $tenantUser) {
                if ($tenantUser->organization_id) {
                    app(PermissionRegistrar::class)->setPermissionsTeamId($tenantUser->organization_id);
                }

                return [
                    'id' => $tenantUser->id,
                    'name' => $tenantUser->name,
                    'email' => $tenantUser->email,
                    'organization' => $tenantUser->organization?->name,
                    'verified' => (bool) $tenantUser->email_verified_at,
                    'created_at' => $tenantUser->created_at?->format('Y-m-d H:i'),
                    'status' => $tenantUser->status,
                    'can_manage_status' => true,
                    'can_manage_email' => true,
                ];
            });
    }
}
