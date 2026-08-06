<?php

namespace App\Services;

use App\Models\EventOrder;
use App\Models\EventOrderItem;
use App\Models\EventTicket;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class EventTicketIssuer
{
    public function __construct(
        protected TicketQrService $ticketQrService,
    ) {
    }

    public function issue(EventOrder $order): Collection
    {
        $order->loadMissing([
            'event.organization',
            'items.ticketType',
            'tickets',
        ]);

        if ($order->tickets->isNotEmpty()) {
            return $order->tickets;
        }

        $tickets = collect();

        foreach ($order->items as $item) {
            for ($index = 0; $index < (int) $item->quantity; $index++) {
                $ticket = EventTicket::create([
                    'organization_id' => $order->organization_id,
                    'event_id' => $order->event_id,
                    'event_order_id' => $order->id,
                    'event_order_item_id' => $item->id,
                    'event_ticket_type_id' => $item->event_ticket_type_id,
                    'ticket_code' => $this->uniqueTicketCode($order, $item),
                    'manual_validation_code' => $this->uniqueManualValidationCode($order),
                    'qr_token' => (string) Str::uuid(),
                    'status' => 'issued',
                    'buyer_name' => $order->buyer_name,
                    'buyer_email' => $order->buyer_email,
                    'buyer_phone' => $order->buyer_phone,
                    'ticket_name_snapshot' => $item->ticket_name_snapshot,
                    'unit_price' => $item->unit_price,
                    'currency' => $order->currency,
                    'meta' => [
                        'order_number' => $order->order_number,
                        'line_quantity' => $item->quantity,
                    ],
                ]);

                $payload = route('tickets.reference', ['token' => $ticket->qr_token]);
                $paths = $this->ticketQrService->generate($ticket, $payload);

                $ticket->update([
                    'qr_payload' => $payload,
                    'qr_path' => $paths['svg_path'],
                    'qr_png_path' => $paths['png_path'],
                ]);

                $tickets->push($ticket->fresh());
            }
        }

        return $tickets;
    }

    protected function uniqueTicketCode(EventOrder $order, EventOrderItem $item): string
    {
        do {
            $code = sprintf(
                'TKT-%d-%d-%s',
                $order->event_id,
                $item->id,
                Str::upper(Str::random(8))
            );
        } while (EventTicket::query()->where('ticket_code', $code)->exists());

        return $code;
    }

    protected function uniqueManualValidationCode(EventOrder $order): string
    {
        do {
            $code = sprintf(
                'VAL-%d-%s',
                $order->event_id,
                Str::upper(Str::random(6))
            );
        } while (EventTicket::query()->where('manual_validation_code', $code)->exists());

        return $code;
    }
}
