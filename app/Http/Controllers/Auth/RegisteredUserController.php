<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\User;
use App\Notifications\OrganizationRegistrationPendingNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'organization_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = DB::transaction(function () use ($validated) {
            $organization = Organization::create([
                'name' => $validated['organization_name'],
                'type' => 'organizador',
                'status' => 'active',
            ]);

            $user = User::create([
                'organization_id' => $organization->id,
                'status' => 'inactive',
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
            ]);

            app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

            $ownerRole = Role::firstOrCreate([
                'organization_id' => $organization->id,
                'name' => 'organization-owner',
                'guard_name' => 'web',
            ]);

            $adminRole = Role::firstOrCreate([
                'organization_id' => $organization->id,
                'name' => 'admin',
                'guard_name' => 'web',
            ]);

            $operarioRole = Role::firstOrCreate([
                'organization_id' => $organization->id,
                'name' => 'operario',
                'guard_name' => 'web',
            ]);

            $promotorRole = Role::firstOrCreate([
                'organization_id' => $organization->id,
                'name' => 'promotor',
                'guard_name' => 'web',
            ]);

            $socioRole = Role::firstOrCreate([
                'organization_id' => $organization->id,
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

            $ownerRole->syncPermissions($permissions);
            $adminRole->syncPermissions($permissions);
            $operarioRole->syncPermissions($permissions->whereIn('name', [
                'events.manage',
                'orders.manage',
                'attendees.manage',
                'checkins.manage',
                'qr.validate',
                'reports.view',
            ]));
            $promotorRole->syncPermissions($permissions->whereIn('name', [
                'events.manage',
                'orders.manage',
                'reports.view',
                'landing.manage',
            ]));
            $socioRole->syncPermissions($permissions->whereIn('name', [
                'reports.view',
                'orders.manage',
            ]));

            $user->assignRole($ownerRole);

            return $user;
        });

        $user->notify(new OrganizationRegistrationPendingNotification($user->organization->name));

        return redirect()->route('login')->with('status', 'Solicitud recibida. Te avisaremos por correo cuando activemos tu acceso.');
    }
}
