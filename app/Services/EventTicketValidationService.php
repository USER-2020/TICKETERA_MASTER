<?php

namespace App\Services;

use App\Models\Event;
use App\Models\EventTicket;
use App\Models\EventTicketValidation;
use App\Models\User;

class EventTicketValidationService
{
    public function validate(Event $event, string $value, string $method = 'manual', ?User $user = null): array
    {
        $rawValue = trim($value);
        $normalizedMethod = in_array($method, ['scanner', 'manual', 'link', 'scanner-public', 'manual-public'], true)
            ? $method
            : 'manual';
        $ticket = $this->resolveTicketFromValue($event, $rawValue);

        if (! $ticket) {
            $this->logValidation($event, null, $user, $normalizedMethod, 'invalid', $rawValue, 'Codigo no reconocido para este evento.');

            return [
                'status' => 404,
                'payload' => [
                    'result' => 'invalid',
                    'message' => 'No encontramos un ticket valido para este evento con ese QR o codigo manual.',
                ],
            ];
        }

        if (in_array($ticket->status, ['cancelled', 'refunded', 'void'], true)) {
            $ticket->update([
                'last_validation_at' => now(),
                'last_validation_status' => 'blocked',
            ]);

            $this->logValidation($event, $ticket, $user, $normalizedMethod, 'blocked', $rawValue, 'Ticket no habilitado para ingreso.');

            return [
                'status' => 422,
                'payload' => [
                    'result' => 'blocked',
                    'message' => 'Este ticket no esta habilitado para ingreso.',
                    'ticket' => $this->ticketPayload($ticket),
                ],
            ];
        }

        if ($ticket->checked_in_at) {
            $ticket->update([
                'last_validation_at' => now(),
                'last_validation_status' => 'already_used',
            ]);

            $this->logValidation($event, $ticket, $user, $normalizedMethod, 'already_used', $rawValue, 'Intento repetido de validacion.');

            return [
                'status' => 409,
                'payload' => [
                    'result' => 'already_used',
                    'message' => 'Este ticket ya fue validado anteriormente.',
                    'ticket' => $this->ticketPayload($ticket),
                ],
            ];
        }

        $ticket->update([
            'status' => 'checked_in',
            'checked_in_at' => now(),
            'checked_in_by' => $user?->id,
            'last_validation_at' => now(),
            'last_validation_status' => 'valid',
        ]);

        $this->logValidation($event, $ticket, $user, $normalizedMethod, 'valid', $rawValue, 'Ingreso validado correctamente.');

        return [
            'status' => 200,
            'payload' => [
                'result' => 'valid',
                'message' => 'QR valido. Ingreso autorizado.',
                'ticket' => $this->ticketPayload($ticket->fresh()),
            ],
        ];
    }

    protected function resolveTicketFromValue(Event $event, string $value): ?EventTicket
    {
        $token = $this->extractQrToken($value);

        return EventTicket::query()
            ->where('organization_id', $event->organization_id)
            ->where('event_id', $event->id)
            ->where(function ($query) use ($value, $token) {
                $query->where('manual_validation_code', $value)
                    ->orWhere('ticket_code', $value);

                if ($token) {
                    $query->orWhere('qr_token', $token);
                }
            })
            ->first();
    }

    protected function extractQrToken(string $value): ?string
    {
        $trimmed = trim($value);

        if (preg_match('#/tickets/([^/?#]+)#', $trimmed, $matches) === 1) {
            return $matches[1];
        }

        if (str_contains($trimmed, 'TIKETERA|TICKET|')) {
            $parts = explode('|', $trimmed);

            return $parts[2] ?? null;
        }

        if (preg_match('/^[0-9a-fA-F-]{36}$/', $trimmed) === 1) {
            return $trimmed;
        }

        return null;
    }

    protected function logValidation(
        Event $event,
        ?EventTicket $ticket,
        ?User $user,
        string $method,
        string $result,
        string $rawValue,
        ?string $notes = null,
    ): void {
        EventTicketValidation::create([
            'organization_id' => $event->organization_id,
            'event_id' => $event->id,
            'event_ticket_id' => $ticket?->id,
            'validated_by' => $user?->id,
            'method' => $method,
            'result' => $result,
            'raw_value' => $rawValue,
            'notes' => $notes,
            'validated_at' => now(),
        ]);
    }

    protected function ticketPayload(EventTicket $ticket): array
    {
        return [
            'ticket_code' => $ticket->ticket_code,
            'manual_validation_code' => $ticket->manual_validation_code,
            'ticket_name' => $ticket->ticket_name_snapshot,
            'buyer_name' => $ticket->buyer_name,
            'buyer_email' => $ticket->buyer_email,
            'status' => $ticket->status,
            'checked_in_at' => $ticket->checked_in_at?->format('Y-m-d H:i:s'),
        ];
    }
}
