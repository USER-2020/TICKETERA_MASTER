<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Services\EventTicketValidationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicCheckinController extends Controller
{
    public function __construct(
        protected EventTicketValidationService $eventTicketValidationService,
    ) {
    }

    public function show(string $organizationSlug, string $eventSlug, string $token): Response
    {
        $event = $this->resolveEvent($organizationSlug, $eventSlug, $token);

        return Inertia::render('Checkins/PublicScanner', [
            'organization' => [
                'name' => $event->organization->name,
                'slug' => $event->organization->slug,
            ],
            'event' => [
                'id' => $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'status' => $event->status,
                'starts_at' => $event->starts_at?->format('Y-m-d H:i'),
            ],
            'checker' => [
                'token' => $token,
                'validate_url' => route('public-checker.validate', [
                    'organizationSlug' => $event->organization->slug,
                    'eventSlug' => $event->slug,
                    'token' => $token,
                ]),
            ],
        ]);
    }

    public function validateTicket(Request $request, string $organizationSlug, string $eventSlug, string $token): JsonResponse
    {
        $event = $this->resolveEvent($organizationSlug, $eventSlug, $token);

        $validated = $request->validate([
            'value' => ['required', 'string', 'max:1000'],
            'method' => ['required', 'string', 'max:30'],
        ], [], [
            'value' => 'codigo',
            'method' => 'metodo',
        ]);

        $publicMethod = $validated['method'] === 'scanner' ? 'scanner-public' : 'manual-public';
        $result = $this->eventTicketValidationService->validate($event, $validated['value'], $publicMethod);

        return response()->json($result['payload'], $result['status']);
    }

    protected function resolveEvent(string $organizationSlug, string $eventSlug, string $token): Event
    {
        $event = Event::query()
            ->with('organization:id,name,slug,status,settings')
            ->where('slug', $eventSlug)
            ->where('checker_access_enabled', true)
            ->where('checker_access_token', $token)
            ->whereHas('organization', fn ($query) => $query
                ->where('slug', $organizationSlug)
                ->where('status', 'active'))
            ->firstOrFail();

        abort_unless($event->organization->hasModule('checkins'), 403);

        return $event;
    }
}
