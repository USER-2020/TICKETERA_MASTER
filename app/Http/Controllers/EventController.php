<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpsertEventRequest;
use App\Models\Event;
use App\Models\EventTicketType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request): Response
    {
        $events = Event::query()
            ->where('organization_id', $request->user()->organization_id)
            ->withCount(['ticketTypes as active_ticket_types_count' => fn ($query) => $query->where('status', 'active')])
            ->latest()
            ->get()
            ->map(function (Event $event) use ($request) {
                $coverImageUrl = $this->fileUrl($event->cover_image_path);
                $bannerImageUrl = $this->fileUrl($event->banner_image_path);

                return [
                    'id' => $event->id,
                    'name' => $event->name,
                    'slug' => $event->slug,
                    'status' => $event->status,
                    'visibility' => $event->visibility,
                    'venue_name' => $event->venue_name,
                    'location' => $event->location,
                    'city' => $event->city,
                    'country' => $event->country,
                    'cover_image_url' => $coverImageUrl,
                    'banner_image_url' => $bannerImageUrl,
                    'share_image_url' => $bannerImageUrl ?? $coverImageUrl,
                    'share_image_label' => $bannerImageUrl ? 'Banner social' : ($coverImageUrl ? 'Portada fallback' : null),
                    'ticket_types_count' => $event->active_ticket_types_count,
                    'public_url' => $event->status === 'published' && $event->visibility === 'public'
                        ? route('public-events.show', [
                            'organizationSlug' => $request->user()->organization->slug,
                            'eventSlug' => $event->slug,
                        ])
                        : null,
                    'starts_at' => $event->starts_at?->format('Y-m-d H:i'),
                    'sales_window' => $event->sales_start_at && $event->sales_end_at
                        ? $event->sales_start_at->format('Y-m-d').' -> '.$event->sales_end_at->format('Y-m-d')
                        : 'Sin configurar',
                ];
            });

        return Inertia::render('Events/Index', [
            'events' => $events,
            'status' => session('status'),
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Events/Create', [
            'organizationDefaults' => [
                'currency' => $request->user()->organization?->settings['currency'] ?? 'COP',
            ],
        ]);
    }

    public function store(UpsertEventRequest $request): RedirectResponse
    {
        $event = Event::create([
            ...$request->validated(),
            'organization_id' => $request->user()->organization_id,
            'currency' => strtoupper($request->validated('currency')),
        ]);

        $this->syncEventImages($request, $event);
        $this->syncTicketTypes($request, $event);

        return redirect()->route('events.index')->with('status', 'event-created');
    }

    public function edit(Request $request, int $event): Response
    {
        $event = $this->findTenantEvent($request, $event);

        return Inertia::render('Events/Edit', [
            'event' => [
                'id' => $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'status' => $event->status,
                'visibility' => $event->visibility,
                'summary' => $event->summary,
                'venue_name' => $event->venue_name,
                'location' => $event->location,
                'address' => $event->address,
                'city' => $event->city,
                'country' => $event->country,
                'latitude' => $event->latitude,
                'longitude' => $event->longitude,
                'currency' => $event->currency,
                'starts_at' => $event->starts_at?->format('Y-m-d\TH:i'),
                'ends_at' => $event->ends_at?->format('Y-m-d\TH:i'),
                'sales_start_at' => $event->sales_start_at?->format('Y-m-d\TH:i'),
                'sales_end_at' => $event->sales_end_at?->format('Y-m-d\TH:i'),
                'cover_image_url' => $this->fileUrl($event->cover_image_path),
                'banner_image_url' => $this->fileUrl($event->banner_image_path),
                'public_url' => $event->status === 'published' && $event->visibility === 'public'
                    ? route('public-events.show', [
                        'organizationSlug' => $request->user()->organization->slug,
                        'eventSlug' => $event->slug,
                    ])
                    : null,
                'ticket_types' => $event->ticketTypes()->get()->map(fn (EventTicketType $ticketType) => [
                    'id' => $ticketType->id,
                    'name' => $ticketType->name,
                    'description' => $ticketType->description,
                    'price' => number_format((float) $ticketType->price, 2, '.', ''),
                    'quantity_total' => $ticketType->quantity_total,
                    'status' => $ticketType->status,
                ])->values(),
            ],
        ]);
    }

    public function update(UpsertEventRequest $request, int $event): RedirectResponse
    {
        $event = $this->findTenantEvent($request, $event);

        $event->update([
            ...$request->validated(),
            'currency' => strtoupper($request->validated('currency')),
        ]);

        $this->syncEventImages($request, $event);
        $this->syncTicketTypes($request, $event);

        return redirect()->route('events.index')->with('status', 'event-updated');
    }

    public function destroy(Request $request, int $event): RedirectResponse
    {
        $event = $this->findTenantEvent($request, $event);
        $this->deleteEventImages($event);
        $event->delete();

        return redirect()->route('events.index')->with('status', 'event-deleted');
    }

    protected function findTenantEvent(Request $request, int $eventId): Event
    {
        return Event::query()
            ->where('organization_id', $request->user()->organization_id)
            ->findOrFail($eventId);
    }

    protected function syncEventImages(UpsertEventRequest $request, Event $event): void
    {
        $updates = [];

        if ($request->hasFile('cover_image')) {
            if ($event->cover_image_path) {
                Storage::disk('public')->delete($event->cover_image_path);
            }

            $updates['cover_image_path'] = $request->file('cover_image')->store('events/covers', 'public');
        }

        if ($request->hasFile('banner_image')) {
            if ($event->banner_image_path) {
                Storage::disk('public')->delete($event->banner_image_path);
            }

            $updates['banner_image_path'] = $request->file('banner_image')->store('events/banners', 'public');
        }

        if ($updates !== []) {
            $event->update($updates);
        }
    }

    protected function deleteEventImages(Event $event): void
    {
        foreach ([$event->cover_image_path, $event->banner_image_path] as $path) {
            if ($path) {
                Storage::disk('public')->delete($path);
            }
        }
    }

    protected function fileUrl(?string $path): ?string
    {
        return $path ? asset('storage/'.$path) : null;
    }

    protected function syncTicketTypes(UpsertEventRequest $request, Event $event): void
    {
        $submittedTicketTypes = collect($request->validated('ticket_types', []))
            ->map(fn (array $ticketType, int $index) => [
                'id' => $ticketType['id'] ?? null,
                'name' => $ticketType['name'],
                'description' => $ticketType['description'] ?? null,
                'price' => $ticketType['price'],
                'quantity_total' => $ticketType['quantity_total'],
                'status' => $ticketType['status'],
                'sort_order' => $index + 1,
            ])
            ->values();

        $retainedIds = [];

        foreach ($submittedTicketTypes as $ticketTypeData) {
            $existing = null;

            if (! empty($ticketTypeData['id'])) {
                $existing = $event->ticketTypes()->whereKey($ticketTypeData['id'])->first();
            }

            if ($existing) {
                $existing->update([
                    'name' => $ticketTypeData['name'],
                    'description' => $ticketTypeData['description'],
                    'price' => $ticketTypeData['price'],
                    'quantity_total' => $ticketTypeData['quantity_total'],
                    'status' => $ticketTypeData['status'],
                    'sort_order' => $ticketTypeData['sort_order'],
                ]);

                $retainedIds[] = $existing->id;

                continue;
            }

            $created = $event->ticketTypes()->create([
                'name' => $ticketTypeData['name'],
                'description' => $ticketTypeData['description'],
                'price' => $ticketTypeData['price'],
                'quantity_total' => $ticketTypeData['quantity_total'],
                'quantity_sold' => 0,
                'status' => $ticketTypeData['status'],
                'sort_order' => $ticketTypeData['sort_order'],
            ]);

            $retainedIds[] = $created->id;
        }

        $event->ticketTypes()
            ->when($retainedIds !== [], fn ($query) => $query->whereNotIn('id', $retainedIds))
            ->when($retainedIds === [], fn ($query) => $query)
            ->delete();
    }
}
