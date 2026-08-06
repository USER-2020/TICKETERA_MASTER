<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOrganizationUserRequest;
use App\Http\Requests\UpdateOrganizationUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class OrganizationUserController extends Controller
{
    protected const CREATION_ROLE_OPTIONS = [
        ['value' => 'admin', 'label' => 'Admin'],
        ['value' => 'operario', 'label' => 'Operario'],
        ['value' => 'promotor', 'label' => 'Promotor'],
        ['value' => 'socio', 'label' => 'Socio'],
    ];

    protected const FILTER_ROLE_OPTIONS = [
        ['value' => 'all', 'label' => 'Todos'],
        ['value' => 'admin', 'label' => 'Admins'],
        ['value' => 'operario', 'label' => 'Operarios'],
        ['value' => 'promotor', 'label' => 'Promotores'],
        ['value' => 'socio', 'label' => 'Socios'],
    ];

    public function index(Request $request): Response
    {
        $organization = $request->user()->organization()->firstOrFail();
        $this->ensureTenantRoles($organization->id);
        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $roleFilter = $request->string('role')->toString() ?: 'all';

        $tenantUsers = User::query()
            ->where('organization_id', $organization->id)
            ->latest()
            ->get();

        $users = $tenantUsers
            ->filter(function (User $user) use ($roleFilter) {
                if ($roleFilter === 'all') {
                    return true;
                }

                if ($roleFilter === 'admin') {
                    return $user->hasRole('admin') || $user->hasRole('organization-owner');
                }

                if ($roleFilter === 'operario') {
                    return $user->hasRole('operario') || $user->hasRole('operator');
                }

                return $user->hasRole($roleFilter);
            })
            ->map(function (User $user) use ($request) {
                $roles = $user->getRoleNames()->values();
                $primaryRole = $this->resolvePrimaryRole($roles);

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'roles' => $roles,
                    'primary_role' => $primaryRole,
                    'primary_role_label' => $this->formatRoleLabel($primaryRole),
                    'status' => $user->status,
                    'verified' => (bool) $user->email_verified_at,
                    'created_at' => $user->created_at?->format('Y-m-d H:i'),
                    'can_toggle_status' => ! $roles->contains('organization-owner') && (int) $request->user()->id !== (int) $user->id,
                    'can_change_role' => ! $roles->contains('organization-owner')
                        && ! $roles->contains('admin')
                        && (int) $request->user()->id !== (int) $user->id,
                ];
            })
            ->values();

        return Inertia::render('Users/Index', [
            'organization' => [
                'name' => $organization->name,
                'slug' => $organization->slug,
                'users_count' => $tenantUsers->count(),
                'admins_count' => $tenantUsers->filter(fn (User $user) => $user->hasRole('admin') || $user->hasRole('organization-owner'))->count(),
            ],
            'users' => $users,
            'roleOptions' => self::CREATION_ROLE_OPTIONS,
            'filterOptions' => self::FILTER_ROLE_OPTIONS,
            'filters' => [
                'role' => $roleFilter,
            ],
            'status' => session('status'),
        ]);
    }

    public function store(StoreOrganizationUserRequest $request): RedirectResponse
    {
        $organization = $request->user()->organization()->firstOrFail();

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->ensureTenantRoles($organization->id);

        $role = Role::query()
            ->where('organization_id', $organization->id)
            ->where('name', $request->validated('role'))
            ->firstOrFail();

        $user = User::create([
            'organization_id' => $organization->id,
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => Hash::make($request->validated('password')),
            'remember_token' => Str::random(10),
        ]);

        $user->assignRole($role);

        return redirect()->route('users.index')->with('status', 'organization-user-created');
    }

    public function update(UpdateOrganizationUserRequest $request, User $user): RedirectResponse
    {
        $tenantUser = $this->resolveTenantUser($request, $user);

        $tenantUser->update($request->validated());

        return redirect()->route('users.index')->with('status', 'organization-user-updated');
    }

    public function updateRole(Request $request, User $user): RedirectResponse
    {
        $tenantUser = $this->resolveTenantUser($request, $user);
        $organization = $request->user()->organization()->firstOrFail();

        $validated = $request->validate([
            'role' => ['required', Rule::in(['admin', 'operario', 'promotor', 'socio'])],
        ]);

        $this->guardProtectedUser($tenantUser, 'No puedes cambiar el rol del owner de la organizacion.');

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->ensureTenantRoles($organization->id);

        $role = Role::query()
            ->where('organization_id', $organization->id)
            ->where('name', $validated['role'])
            ->firstOrFail();

        $tenantUser->syncRoles([$role]);

        return redirect()->route('users.index')->with('status', 'organization-user-role-updated');
    }

    public function updateStatus(Request $request, User $user): RedirectResponse
    {
        $tenantUser = $this->resolveTenantUser($request, $user);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        if ((int) $request->user()->id === (int) $tenantUser->id) {
            throw ValidationException::withMessages([
                'status' => 'No puedes desactivar tu propio usuario desde este panel.',
            ]);
        }

        $this->guardProtectedUser($tenantUser, 'No puedes cambiar el estado del owner de la organizacion.');

        $tenantUser->update([
            'status' => $validated['status'],
        ]);

        return redirect()->route('users.index')->with('status', 'organization-user-status-updated');
    }

    public function sendPasswordReset(Request $request, User $user): RedirectResponse
    {
        $tenantUser = $this->resolveTenantUser($request, $user);

        $status = Password::sendResetLink([
            'email' => $tenantUser->email,
        ]);

        if ($status !== Password::RESET_LINK_SENT) {
            throw ValidationException::withMessages([
                'email' => [trans($status)],
            ]);
        }

        return redirect()->route('users.index')->with('status', 'organization-user-password-reset-sent');
    }

    protected function ensureTenantRoles(int $organizationId): void
    {
        $adminRole = Role::query()->firstOrCreate([
            'organization_id' => $organizationId,
            'name' => 'admin',
            'guard_name' => 'web',
        ]);

        $operatorRole = Role::query()->firstOrCreate([
            'organization_id' => $organizationId,
            'name' => 'operario',
            'guard_name' => 'web',
        ]);

        $promoterRole = Role::query()->firstOrCreate([
            'organization_id' => $organizationId,
            'name' => 'promotor',
            'guard_name' => 'web',
        ]);

        $partnerRole = Role::query()->firstOrCreate([
            'organization_id' => $organizationId,
            'name' => 'socio',
            'guard_name' => 'web',
        ]);

        $permissions = collect([
            'organizations.manage',
            'users.manage',
            'roles.manage',
            'events.manage',
            'tickets.manage',
            'orders.manage',
            'courtesies.manage',
            'attendees.manage',
            'checkins.manage',
            'qr.validate',
            'reports.view',
            'payment-gateways.manage',
            'inventories.manage',
            'landing.manage',
        ])->map(fn (string $permission) => Permission::findOrCreate($permission, 'web'));

        $adminRole->syncPermissions($permissions);
        $operatorRole->syncPermissions($permissions->whereIn('name', [
            'events.manage',
            'orders.manage',
            'attendees.manage',
            'checkins.manage',
            'qr.validate',
            'reports.view',
        ]));
        $promoterRole->syncPermissions($permissions->whereIn('name', [
            'events.manage',
            'orders.manage',
            'reports.view',
            'landing.manage',
        ]));
        $partnerRole->syncPermissions($permissions->whereIn('name', [
            'reports.view',
            'orders.manage',
        ]));
    }

    protected function resolveTenantUser(Request $request, User $user): User
    {
        abort_unless(
            $request->user()->organization_id
            && (int) $request->user()->organization_id === (int) $user->organization_id
            && ! $user->is_super_admin,
            404
        );

        app(PermissionRegistrar::class)->setPermissionsTeamId($request->user()->organization_id);

        return $user;
    }

    protected function guardProtectedUser(User $user, string $message): void
    {
        if ($user->hasRole('organization-owner')) {
            throw ValidationException::withMessages([
                'user' => $message,
            ]);
        }
    }

    protected function resolvePrimaryRole($roles): ?string
    {
        foreach (['organization-owner', 'admin', 'operario', 'operator', 'promotor', 'socio'] as $roleName) {
            if ($roles->contains($roleName)) {
                return $roleName === 'operator' ? 'operario' : $roleName;
            }
        }

        return $roles->first();
    }

    protected function formatRoleLabel(?string $role): string
    {
        return match ($role) {
            'organization-owner' => 'Owner',
            'admin' => 'Admin',
            'operario' => 'Operario',
            'operator' => 'Operario',
            'promotor' => 'Promotor',
            'socio' => 'Socio',
            default => ucfirst((string) $role),
        };
    }
}
