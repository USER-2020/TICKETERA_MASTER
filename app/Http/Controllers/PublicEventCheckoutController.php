<?php

namespace App\Http\Controllers;

use App\Mail\EventTicketsIssuedMail;
use App\Models\Event;
use App\Models\EventOrder;
use App\Models\EventTicket;
use App\Models\EventTicketType;
use App\Services\EventTicketIssuer;
use Carbon\CarbonInterface;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;
use Illuminate\Validation\ValidationException;

class PublicEventCheckoutController extends Controller
{
    public function __construct(
        protected EventTicketIssuer $eventTicketIssuer,
    ) {
    }

    public function storeCart(Request $request, string $organizationSlug, string $eventSlug): RedirectResponse
    {
        $event = $this->resolvePublicEvent($organizationSlug, $eventSlug);
        $requestedItems = $this->normalizeRequestedItems($request->input('items', []));

        if ($this->hasQuantityOverflow($event, $requestedItems)) {
            throw ValidationException::withMessages([
                'cart' => 'Algunos tickets ya no tienen la cantidad solicitada. Ajusta tu seleccion para continuar.',
            ]);
        }

        $cart = $this->buildCart($event, $requestedItems);

        if ($cart['items']->isEmpty()) {
            return redirect()
                ->route('public-events.show', [
                    'organizationSlug' => $organizationSlug,
                    'eventSlug' => $eventSlug,
                ])
                ->withErrors([
                    'cart' => 'Selecciona al menos un ticket para continuar con la compra.',
                ]);
        }

        $request->session()->put($this->sessionKey($event->id), [
            'items' => $cart['items']->pluck('quantity', 'id')->all(),
        ]);

        return redirect()->route('public-events.checkout.show', [
            'organizationSlug' => $organizationSlug,
            'eventSlug' => $eventSlug,
        ]);
    }

    public function show(Request $request, string $organizationSlug, string $eventSlug): View|RedirectResponse
    {
        $event = $this->resolvePublicEvent($organizationSlug, $eventSlug);
        $cart = $this->buildCartFromSession($request, $event);

        if ($cart['items']->isEmpty()) {
            return redirect()
                ->route('public-events.show', [
                    'organizationSlug' => $organizationSlug,
                    'eventSlug' => $eventSlug,
                ])
                ->withErrors([
                    'cart' => 'Tu carrito esta vacio. Selecciona tickets antes de ir al checkout.',
                ]);
        }

        return view('public-checkout', [
            'event' => $event,
            'cartItems' => $cart['items'],
            'totalTickets' => $cart['totalTickets'],
            'subtotalLabel' => $this->formatMoney($cart['totalAmount'], $event->currency),
            'canonicalUrl' => route('public-events.checkout.show', [
                'organizationSlug' => $organizationSlug,
                'eventSlug' => $eventSlug,
            ]),
            'metaDescription' => 'Checkout seguro para completar tu reserva de tickets en '.$event->name.'.',
            'buyer' => [
                'name' => old('buyer_name', (string) $request->session()->get($this->buyerSessionKey($event->id).'.buyer_name', '')),
                'email' => old('buyer_email', (string) $request->session()->get($this->buyerSessionKey($event->id).'.buyer_email', '')),
                'phone' => old('buyer_phone', (string) $request->session()->get($this->buyerSessionKey($event->id).'.buyer_phone', '')),
            ],
            'paymentGatewayLabel' => $this->resolvePaymentGatewayLabel($event),
            'startsAtLabel' => $event->starts_at ? $this->formatEventDate($event->starts_at) : 'Fecha por definir',
        ]);
    }

    public function confirm(Request $request, string $organizationSlug, string $eventSlug): RedirectResponse
    {
        $event = $this->resolvePublicEvent($organizationSlug, $eventSlug);
        $cart = $this->buildCartFromSession($request, $event);

        if ($cart['items']->isEmpty()) {
            return redirect()
                ->route('public-events.show', [
                    'organizationSlug' => $organizationSlug,
                    'eventSlug' => $eventSlug,
                ])
                ->withErrors([
                    'cart' => 'Tu carrito ya no tiene tickets vigentes. Vuelve a seleccionar para continuar.',
                ]);
        }

        $validated = $request->validate([
            'buyer_name' => ['required', 'string', 'max:120'],
            'buyer_email' => ['required', 'email:rfc', 'max:120'],
            'buyer_phone' => ['nullable', 'string', 'max:40'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ], [], [
            'buyer_name' => 'nombre',
            'buyer_email' => 'correo',
            'buyer_phone' => 'telefono',
            'notes' => 'notas',
        ]);

        $request->session()->put($this->buyerSessionKey($event->id), [
            'buyer_name' => $validated['buyer_name'],
            'buyer_email' => $validated['buyer_email'],
            'buyer_phone' => $validated['buyer_phone'] ?? '',
        ]);

        $paymentGateway = $event->organization->paymentGateways()
            ->where('is_enabled', true)
            ->orderByDesc('id')
            ->first();

        $order = DB::transaction(function () use ($event, $cart, $validated, $paymentGateway) {
            $isDirectIssue = ! $paymentGateway;

            $ticketTypes = EventTicketType::query()
                ->whereIn('id', $cart['items']->pluck('id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($cart['items'] as $cartItem) {
                $ticketType = $ticketTypes->get($cartItem['id']);

                if (! $ticketType || $ticketType->status !== 'active' || $ticketType->availableQuantity() < $cartItem['quantity']) {
                    throw ValidationException::withMessages([
                        'cart' => 'Uno de los tickets seleccionados ya no tiene disponibilidad suficiente.',
                    ]);
                }
            }

            $order = EventOrder::create([
                'organization_id' => $event->organization_id,
                'event_id' => $event->id,
                'order_number' => $this->generateOrderNumber($event),
                'status' => 'confirmed',
                'buyer_name' => $validated['buyer_name'],
                'buyer_email' => $validated['buyer_email'],
                'buyer_phone' => $validated['buyer_phone'] ?? null,
                'currency' => $event->currency,
                'subtotal' => $cart['totalAmount'],
                'total' => $cart['totalAmount'],
                'payment_status' => $isDirectIssue ? 'paid' : 'pending',
                'payment_gateway' => $paymentGateway?->gateway ?? 'direct-issue',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($cart['items'] as $cartItem) {
                $ticketType = $ticketTypes->get($cartItem['id']);

                $order->items()->create([
                    'event_ticket_type_id' => $ticketType->id,
                    'ticket_name_snapshot' => $ticketType->name,
                    'unit_price' => $ticketType->price,
                    'quantity' => $cartItem['quantity'],
                    'subtotal' => $cartItem['subtotal'],
                ]);

                $ticketType->increment('quantity_sold', $cartItem['quantity']);
            }

            $this->eventTicketIssuer->issue($order);

            return $order;
        });

        $this->sendIssuedTicketsMail($order);

        $request->session()->forget([
            $this->sessionKey($event->id),
            $this->buyerSessionKey($event->id),
        ]);

        return redirect()->route('public-events.checkout.success', [
            'organizationSlug' => $organizationSlug,
            'eventSlug' => $eventSlug,
            'orderNumber' => $order->order_number,
        ]);
    }

    public function success(string $organizationSlug, string $eventSlug, string $orderNumber): View
    {
        $event = $this->resolvePublicEvent($organizationSlug, $eventSlug);
        $order = EventOrder::query()
            ->with(['items', 'tickets'])
            ->where('event_id', $event->id)
            ->where('order_number', $orderNumber)
            ->firstOrFail();

        return view('public-checkout-success', [
            'event' => $event,
            'order' => $order,
            'canonicalUrl' => route('public-events.checkout.success', [
                'organizationSlug' => $organizationSlug,
                'eventSlug' => $eventSlug,
                'orderNumber' => $orderNumber,
            ]),
            'metaDescription' => 'Resumen de tu compra para '.$event->name.'.',
            'subtotalLabel' => $this->formatMoney((float) $order->total, $order->currency),
            'paymentStatusLabel' => $this->translatePaymentStatus((string) $order->payment_status),
            'statusLabel' => $this->translateOrderStatus((string) $order->status),
            'ticketItems' => $order->items->map(fn ($item) => [
                'name' => $item->ticket_name_snapshot,
                'quantity' => $item->quantity,
                'subtotalLabel' => $this->formatMoney((float) $item->subtotal, $order->currency),
            ]),
            'issuedTickets' => $order->tickets->map(fn (EventTicket $ticket) => [
                'ticket_name' => $ticket->ticket_name_snapshot,
                'ticket_code' => $ticket->ticket_code,
                'manual_validation_code' => $ticket->manual_validation_code,
                'qr_url' => $ticket->qrUrl(),
                'status' => $ticket->status,
            ]),
        ]);
    }

    protected function sendIssuedTicketsMail(EventOrder $order): void
    {
        $order->loadMissing(['event.organization', 'items', 'tickets']);

        try {
            Mail::to($order->buyer_email)->send(new EventTicketsIssuedMail($order));

            EventTicket::query()
                ->where('event_order_id', $order->id)
                ->whereNull('sent_at')
                ->update([
                    'sent_at' => now(),
                    'status' => 'sent',
                ]);
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    protected function resolvePublicEvent(string $organizationSlug, string $eventSlug): Event
    {
        return Event::query()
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
    }

    protected function buildCartFromSession(Request $request, Event $event): array
    {
        $storedCart = $request->session()->get($this->sessionKey($event->id), []);

        return $this->buildCart($event, is_array($storedCart['items'] ?? null) ? $storedCart['items'] : []);
    }

    protected function buildCart(Event $event, mixed $items): array
    {
        $quantities = $this->normalizeRequestedItems($items);

        $ticketTypes = $event->ticketTypes
            ->keyBy('id')
            ->map(function (EventTicketType $ticketType) use ($event, $quantities) {
                $quantity = min((int) $quantities->get($ticketType->id, 0), $ticketType->availableQuantity());

                if ($quantity <= 0) {
                    return null;
                }

                $price = (float) $ticketType->price;

                return [
                    'id' => $ticketType->id,
                    'name' => $ticketType->name,
                    'description' => $ticketType->description,
                    'quantity' => $quantity,
                    'unitPrice' => $price,
                    'unitPriceLabel' => $this->formatMoney($price, $event->currency),
                    'subtotal' => $price * $quantity,
                    'subtotalLabel' => $this->formatMoney($price * $quantity, $event->currency),
                    'availableQuantity' => $ticketType->availableQuantity(),
                ];
            })
            ->filter()
            ->values();

        return [
            'items' => $ticketTypes,
            'totalTickets' => $ticketTypes->sum('quantity'),
            'totalAmount' => (float) $ticketTypes->sum('subtotal'),
        ];
    }

    protected function generateOrderNumber(Event $event): string
    {
        return strtoupper($event->organization->slug).'-'.$event->id.'-'.Str::upper(Str::random(8));
    }

    protected function sessionKey(int $eventId): string
    {
        return 'public_checkout.cart.'.$eventId;
    }

    protected function buyerSessionKey(int $eventId): string
    {
        return 'public_checkout.buyer.'.$eventId;
    }

    protected function formatMoney(float $amount, string $currency): string
    {
        return strtoupper($currency).' '.number_format($amount, 0, ',', '.');
    }

    protected function formatEventDate(CarbonInterface $date): string
    {
        return Str::ucfirst((string) $date->copy()->locale('es')->isoFormat('dddd, DD [de] MMMM [de] YYYY - hh:mm A'));
    }

    protected function translatePaymentStatus(string $status): string
    {
        return match ($status) {
            'paid' => 'Pagado',
            'processing' => 'Procesando',
            'failed' => 'Fallido',
            'refunded' => 'Reembolsado',
            'not_required' => 'No requerido',
            default => 'Pendiente',
        };
    }

    protected function translateOrderStatus(string $status): string
    {
        return match ($status) {
            'confirmed' => 'Confirmada',
            'cancelled' => 'Cancelada',
            default => 'Pendiente',
        };
    }

    protected function normalizeRequestedItems(mixed $items): \Illuminate\Support\Collection
    {
        return collect($items instanceof \Illuminate\Support\Collection ? $items->all() : (is_array($items) ? $items : []))
            ->mapWithKeys(fn ($quantity, $ticketTypeId) => [(int) $ticketTypeId => max(0, (int) $quantity)])
            ->filter(fn (int $quantity) => $quantity > 0);
    }

    protected function hasQuantityOverflow(Event $event, \Illuminate\Support\Collection $requestedItems): bool
    {
        return $requestedItems->contains(function (int $quantity, int $ticketTypeId) use ($event) {
            $ticketType = $event->ticketTypes->firstWhere('id', $ticketTypeId);

            return ! $ticketType || $quantity > $ticketType->availableQuantity();
        });
    }

    protected function resolvePaymentGatewayLabel(Event $event): ?string
    {
        $gateway = $event->organization->paymentGateways()
            ->where('is_enabled', true)
            ->orderByDesc('id')
            ->first();

        if (! $gateway) {
            return 'Emision directa sin pasarela';
        }

        return $gateway->display_name ?: $gateway->gateway;
    }
}
