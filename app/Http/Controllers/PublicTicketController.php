<?php

namespace App\Http\Controllers;

use App\Models\EventTicket;
use Illuminate\Contracts\View\View;

class PublicTicketController extends Controller
{
    public function show(string $token): View
    {
        $ticket = EventTicket::query()
            ->with(['event.organization'])
            ->where('qr_token', $token)
            ->firstOrFail();

        return view('public-ticket', [
            'ticket' => $ticket,
            'event' => $ticket->event,
            'organization' => $ticket->event->organization,
            'statusLabel' => $this->translateStatus((string) $ticket->status),
        ]);
    }

    protected function translateStatus(string $status): string
    {
        return match ($status) {
            'checked_in' => 'Ya validado',
            'cancelled' => 'Cancelado',
            'refunded' => 'Reembolsado',
            'void' => 'Anulado',
            default => 'Activo',
        };
    }
}
