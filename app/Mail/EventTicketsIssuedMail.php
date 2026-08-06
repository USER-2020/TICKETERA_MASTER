<?php

namespace App\Mail;

use App\Models\EventOrder;
use App\Models\EventTicket;
use App\Services\TicketQrService;
use Carbon\CarbonInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EventTicketsIssuedMail extends Mailable
{
    use Queueable, SerializesModels;

    public array $mailTickets;

    public ?string $eventImagePath;

    public ?string $eventImageUrl;

    public string $metaDescription;

    public string $canonicalUrl;

    public string $startsAtLabel;

    public string $locationLabel;

    public string $fullAddress;

    public bool $usesPublicHttpsAssets;

    public function __construct(
        public EventOrder $order,
    ) {
        $this->order->loadMissing(['event.organization', 'tickets']);

        $event = $this->order->event;
        $summaryText = trim(strip_tags((string) $event->summary));

        $this->metaDescription = Str::limit(
            $summaryText !== '' ? $summaryText : "Tu compra para {$event->name} fue registrada correctamente.",
            160,
            '...'
        );

        $this->canonicalUrl = route('public-events.show', [
            'organizationSlug' => $event->organization->slug,
            'eventSlug' => $event->slug,
        ]);

        $this->startsAtLabel = $event->starts_at
            ? $this->formatEventDate($event->starts_at)
            : 'Fecha por definir';

        $this->locationLabel = collect([$event->venue_name, $event->city, $event->country])
            ->filter()
            ->join(', ');

        $this->usesPublicHttpsAssets = $this->hasPublicHttpsAppUrl();
        $this->fullAddress = (string) ($event->address ?? '');
        $this->eventImagePath = $this->resolveEventImagePath();
        $this->eventImageUrl = $this->resolvePublicStorageUrl($event->banner_image_path ?: $event->cover_image_path);
        $ticketQrService = app(TicketQrService::class);

        $this->mailTickets = $this->order->tickets
            ->map(function (EventTicket $ticket) use ($ticketQrService) {
                return [
                    'ticket_name' => $ticket->ticket_name_snapshot,
                    'ticket_code' => $ticket->ticket_code,
                    'manual_validation_code' => $ticket->manual_validation_code,
                    'qr_payload' => $ticket->qr_payload,
                    'qr_png_url' => $this->resolvePublicStorageUrl($ticket->qr_png_path),
                    'qr_png_storage_path' => $ticket->qr_png_path,
                    'qr_png' => $ticket->qr_payload ? $ticketQrService->generatePngBinary($ticket->qr_payload) : null,
                    'qr_render_mode' => $this->resolvePublicStorageUrl($ticket->qr_png_path) ? 'remoto' : 'local-inline',
                    'unit_price_label' => $this->formatMoney((float) $ticket->unit_price, (string) $ticket->currency),
                    'buyer_name' => $ticket->buyer_name,
                ];
            })
            ->values()
            ->all();
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Tus QR y tickets para '.$this->order->event->name,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.event-tickets-issued',
        );
    }

    public function attachments(): array
    {
        return $this->order->tickets
            ->filter(fn (EventTicket $ticket) => (bool) $ticket->qr_payload)
            ->flatMap(function (EventTicket $ticket) {
                $attachments = [];

                if ($ticket->qr_path && Storage::disk('public')->exists($ticket->qr_path)) {
                    $attachments[] = Attachment::fromStorageDisk('public', $ticket->qr_path)
                        ->as($ticket->ticket_code.'.svg')
                        ->withMime('image/svg+xml');
                }

                if ($ticket->qr_png_path && Storage::disk('public')->exists($ticket->qr_png_path)) {
                    $attachments[] = Attachment::fromStorageDisk('public', $ticket->qr_png_path)
                        ->as($ticket->ticket_code.'.png')
                        ->withMime('image/png');
                } else {
                    $attachments[] = Attachment::fromData(
                        fn () => app(TicketQrService::class)->generatePngBinary((string) $ticket->qr_payload),
                        $ticket->ticket_code.'.png'
                    )->withMime('image/png');
                }

                return $attachments;
            })
            ->values()
            ->all();
    }

    protected function resolveEventImagePath(): ?string
    {
        $event = $this->order->event;
        $path = $event->banner_image_path ?: $event->cover_image_path;

        if (! $path || ! Storage::disk('public')->exists($path)) {
            return null;
        }

        return Storage::disk('public')->path($path);
    }

    protected function resolvePublicStorageUrl(?string $path): ?string
    {
        if (! $path || ! Storage::disk('public')->exists($path)) {
            return null;
        }

        if (! $this->hasPublicHttpsAppUrl()) {
            return null;
        }

        $appUrl = rtrim((string) config('app.url'), '/');

        return $appUrl.Storage::disk('public')->url($path);
    }

    protected function hasPublicHttpsAppUrl(): bool
    {
        $appUrl = rtrim((string) config('app.url'), '/');

        return $appUrl !== '' && Str::startsWith($appUrl, 'https://');
    }

    protected function formatMoney(float $amount, string $currency): string
    {
        return strtoupper($currency).' '.number_format($amount, 0, ',', '.');
    }

    protected function formatEventDate(CarbonInterface $date): string
    {
        return Str::ucfirst((string) $date->copy()->locale('es')->isoFormat('dddd, DD [de] MMMM [de] YYYY - hh:mm A'));
    }
}
