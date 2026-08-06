<?php

namespace App\Http\Middleware;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Spatie\Permission\PermissionRegistrar;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user()?->loadMissing('organization:id,name,slug,type,status,settings');
        $canAccessInventories = false;
        $canAccessCheckins = false;
        $inventoryLaunchEvents = [];
        $checkinLaunchEvents = [];

        if ($user) {
            app(PermissionRegistrar::class)->setPermissionsTeamId($user->organization_id);

            $canAccessInventories = ! $user->is_super_admin
                && (bool) $user->organization_id
                && $user->organization?->hasModule('inventories')
                && ($user->can('users.manage') || $user->hasRole('organization-owner'));

            $canAccessCheckins = ! $user->is_super_admin
                && (bool) $user->organization_id
                && $user->organization?->hasModule('checkins')
                && ($user->can('checkins.manage') || $user->can('qr.validate') || $user->hasRole('organization-owner'));

            if ($canAccessInventories || $canAccessCheckins) {
                $eventLaunchList = Event::query()
                    ->where('organization_id', $user->organization_id)
                    ->latest('starts_at')
                    ->latest('id')
                    ->get(['id', 'name', 'status', 'starts_at'])
                    ->map(fn (Event $event) => [
                        'id' => $event->id,
                        'name' => $event->name,
                        'status' => $event->status,
                        'starts_at' => $event->starts_at?->format('Y-m-d H:i'),
                    ])
                    ->values();

                if ($canAccessInventories) {
                    $inventoryLaunchEvents = $eventLaunchList->all();
                }

                if ($canAccessCheckins) {
                    $checkinLaunchEvents = $eventLaunchList->all();
                }
            }
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_super_admin' => $user->is_super_admin,
                    'organization' => $user->organization ? [
                        'id' => $user->organization->id,
                        'name' => $user->organization->name,
                        'slug' => $user->organization->slug,
                        'type' => $user->organization->type,
                        'status' => $user->organization->status,
                        'enabled_modules' => $user->organization->enabledModules(),
                    ] : null,
                    'roles' => $user->getRoleNames()->values(),
                    'can_access_inventories' => $canAccessInventories,
                    'inventory_launch_events' => $inventoryLaunchEvents,
                    'can_access_checkins' => $canAccessCheckins,
                    'checkin_launch_events' => $checkinLaunchEvents,
                ] : null,
            ],
            'flash' => [
                'status' => fn () => $request->session()->has('status')
                    ? [
                        'key' => $request->session()->get('status'),
                        'id' => (string) now()->getPreciseTimestamp(3),
                    ]
                    : null,
            ],
        ];
    }
}
