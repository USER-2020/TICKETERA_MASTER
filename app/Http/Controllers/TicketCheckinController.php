<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventTicket;
use App\Models\EventTicketValidation;
use App\Models\Organization;
use App\Services\EventTicketValidationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TicketCheckinController extends Controller
{
    public function __construct(
        protected EventTicketValidationService $eventTicketValidationService,
    ) {
    }

    public function index(Request $request, int $organization, int $event): Response
    {
        [$tenant, $selectedEvent] = $this->resolveContext($request, $organization, $event);
        $selectedEvent->ensureCheckerAccessToken();

        return Inertia::render('Checkins/Index', [
            'organization' => [
                'id' => $tenant->id,
                'name' => $tenant->name,
                'slug' => $tenant->slug,
            ],
            'event' => [
                'id' => $selectedEvent->id,
                'name' => $selectedEvent->name,
                'slug' => $selectedEvent->slug,
                'status' => $selectedEvent->status,
                'starts_at' => $selectedEvent->starts_at?->format('Y-m-d H:i'),
            ],
            'publicCheckerUrl' => route('public-checker.show', [
                'organizationSlug' => $tenant->slug,
                'eventSlug' => $selectedEvent->slug,
                'token' => $selectedEvent->checker_access_token,
            ]),
            'summary' => [
                'issued' => EventTicket::query()->where('organization_id', $tenant->id)->where('event_id', $selectedEvent->id)->count(),
                'checked_in' => EventTicket::query()->where('organization_id', $tenant->id)->where('event_id', $selectedEvent->id)->whereNotNull('checked_in_at')->count(),
                'pending' => EventTicket::query()->where('organization_id', $tenant->id)->where('event_id', $selectedEvent->id)->whereNull('checked_in_at')->count(),
            ],
            'recentValidations' => EventTicketValidation::query()
                ->with(['ticket:id,ticket_code,manual_validation_code,ticket_name_snapshot', 'validator:id,name'])
                ->where('organization_id', $tenant->id)
                ->where('event_id', $selectedEvent->id)
                ->latest('validated_at')
                ->limit(12)
                ->get()
                ->map(fn (EventTicketValidation $validation) => [
                    'id' => $validation->id,
                    'result' => $validation->result,
                    'method' => $validation->method,
                    'validated_at' => $validation->validated_at?->format('Y-m-d H:i:s'),
                    'validator' => $validation->validator?->name,
                    'raw_value' => $validation->raw_value,
                    'ticket' => $validation->ticket ? [
                        'ticket_code' => $validation->ticket->ticket_code,
                        'manual_validation_code' => $validation->ticket->manual_validation_code,
                        'ticket_name' => $validation->ticket->ticket_name_snapshot,
                    ] : null,
                ])
                ->values(),
        ]);
    }

    public function validateTicket(Request $request, int $organization, int $event): JsonResponse
    {
        [$tenant, $selectedEvent] = $this->resolveContext($request, $organization, $event);

        $validated = $request->validate([
            'value' => ['required', 'string', 'max:1000'],
            'method' => ['required', 'string', 'max:30'],
        ], [], [
            'value' => 'codigo',
            'method' => 'metodo',
        ]);

        $result = $this->eventTicketValidationService->validate(
            $selectedEvent,
            $validated['value'],
            $validated['method'],
            $request->user(),
        );

        return response()->json($result['payload'], $result['status']);
    }

    protected function resolveContext(Request $request, int $organizationId, int $eventId): array
    {
        $user = $request->user();

        $organization = Organization::query()->findOrFail($organizationId);
        $event = Event::query()
            ->where('organization_id', $organizationId)
            ->findOrFail($eventId);

        if (! $user?->is_super_admin) {
            abort_unless($user && (int) $user->organization_id === $organizationId, 403);
            abort_unless($organization->hasModule('checkins'), 403);
            abort_unless(
                $user->can('qr.validate')
                || $user->can('checkins.manage')
                || $user->hasRole('organization-owner')
                || $user->hasRole('admin')
                || $user->hasRole('operario'),
                403
            );
        }

        return [$organization, $event];
    }
}
