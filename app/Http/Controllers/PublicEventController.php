<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Carbon\CarbonInterface;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Str;

class PublicEventController extends Controller
{
    public function show(string $organizationSlug, string $eventSlug): View
    {
        $event = Event::query()
            ->with([
                'organization:id,name,slug,status',
                'ticketTypes' => fn ($query) => $query
                    ->where('status', 'active')
                    ->orderBy('sort_order')
                    ->orderBy('id'),
            ])
            ->where('slug', $eventSlug)
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->whereHas('organization', fn ($query) => $query
                ->where('slug', $organizationSlug)
                ->where('status', 'active'))
            ->firstOrFail();

        $bannerImage = $this->publicFileUrl($event->banner_image_path);
        $coverImage = $this->publicFileUrl($event->cover_image_path);
        $shareImage = $bannerImage ?? $coverImage;
        $summaryText = trim(html_entity_decode(strip_tags((string) $event->summary), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $metaDescription = Str::limit(
            $summaryText !== '' ? $summaryText : "Conoce {$event->name} y revisa todos los detalles del evento.",
            160,
            '...'
        );
        $canonicalUrl = route('public-events.show', [
            'organizationSlug' => $event->organization->slug,
            'eventSlug' => $event->slug,
        ]);

        return view('public-event', [
            'event' => $event,
            'canonicalUrl' => $canonicalUrl,
            'metaDescription' => $metaDescription,
            'shareImage' => $shareImage,
            'statusLabel' => $this->translateEventStatus($event->status),
            'visibilityLabel' => $this->translateEventVisibility($event->visibility),
            'startsAtLabel' => $event->starts_at ? $this->formatEventDate($event->starts_at) : 'Fecha por definir',
            'endsAtLabel' => $event->ends_at ? $this->formatEventDate($event->ends_at, false) : null,
            'locationLabel' => collect([$event->venue_name, $event->city, $event->country])->filter()->join(', '),
            'fullAddress' => $event->address,
            'googleMapsUrl' => $event->address ? 'https://www.google.com/maps?q='.urlencode((string) $event->address) : null,
            'googleMapsEmbedUrl' => $event->address ? 'https://www.google.com/maps?q='.urlencode((string) $event->address).'&output=embed' : null,
            'ticketTypes' => $event->ticketTypes->map(fn ($ticketType) => [
                'id' => $ticketType->id,
                'name' => $ticketType->name,
                'description' => $ticketType->description,
                'price' => (float) $ticketType->price,
                'priceLabel' => $this->formatMoney((float) $ticketType->price, $event->currency),
                'quantityAvailable' => $ticketType->availableQuantity(),
                'isSoldOut' => $ticketType->availableQuantity() <= 0,
            ])->values(),
            'jsonLd' => array_filter([
                '@context' => 'https://schema.org',
                '@type' => 'Event',
                'name' => $event->name,
                'description' => $metaDescription,
                'startDate' => optional($event->starts_at)?->toIso8601String(),
                'endDate' => optional($event->ends_at)?->toIso8601String(),
                'eventStatus' => 'https://schema.org/EventScheduled',
                'eventAttendanceMode' => 'https://schema.org/OfflineEventAttendanceMode',
                'url' => $canonicalUrl,
                'image' => $shareImage ? [$shareImage] : null,
                'organizer' => [
                    '@type' => 'Organization',
                    'name' => $event->organization->name,
                ],
                'location' => array_filter([
                    '@type' => 'Place',
                    'name' => $event->venue_name,
                    'address' => $event->address,
                ]),
            ]),
        ]);
    }

    protected function formatMoney(float $amount, string $currency): string
    {
        return strtoupper($currency).' '.number_format($amount, 0, ',', '.');
    }

    protected function formatEventDate(CarbonInterface $date, bool $includeWeekday = true): string
    {
        $localizedDate = $date->copy()->locale('es');

        if ($includeWeekday) {
            return Str::ucfirst((string) $localizedDate->isoFormat('dddd, DD [de] MMMM [de] YYYY - hh:mm A'));
        }

        return Str::ucfirst((string) $localizedDate->isoFormat('DD [de] MMMM [de] YYYY - hh:mm A'));
    }

    protected function translateEventStatus(string $status): string
    {
        return match ($status) {
            'draft' => 'Borrador',
            'published' => 'Publicado',
            'archived' => 'Archivado',
            default => Str::headline($status),
        };
    }

    protected function translateEventVisibility(string $visibility): string
    {
        return match ($visibility) {
            'public' => 'Publico',
            'private' => 'Privado',
            'hidden' => 'Oculto',
            default => Str::headline($visibility),
        };
    }

    protected function publicFileUrl(?string $path): ?string
    {
        return $path ? asset('storage/'.$path) : null;
    }
}
