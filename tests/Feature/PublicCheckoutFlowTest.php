<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\EventOrder;
use App\Models\EventTicketType;
use App\Models\Organization;
use App\Models\OrganizationPaymentGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicCheckoutFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_send_tickets_to_checkout_and_see_summary(): void
    {
        [$organization, $event, $general, $vip] = $this->makeSellableEvent();

        $response = $this->post(route('public-events.checkout.store-cart', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]), [
            'items' => [
                $general->id => 2,
                $vip->id => 1,
            ],
        ]);

        $response->assertRedirect(route('public-events.checkout.show', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]));

        $checkoutResponse = $this->withSession($response->getSession()->all())
            ->get(route('public-events.checkout.show', [
                'organizationSlug' => $organization->slug,
                'eventSlug' => $event->slug,
            ]));

        $checkoutResponse->assertOk();
        $checkoutResponse->assertSee('Confirma tu compra', false);
        $checkoutResponse->assertSee('3 ticket(s) seleccionados', false);
        $checkoutResponse->assertSee('COP 400.000', false);
        $checkoutResponse->assertSee('Wompi empresarial', false);
    }

    public function test_checkout_rejects_quantities_above_available_stock(): void
    {
        [$organization, $event, $general] = $this->makeSellableEvent();

        $response = $this->from(route('public-events.show', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]))->post(route('public-events.checkout.store-cart', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]), [
            'items' => [
                $general->id => 1000,
            ],
        ]);

        $response->assertRedirect(route('public-events.show', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]));
        $response->assertSessionHasErrors('cart');
    }

    public function test_checkout_confirmation_creates_order_items_and_updates_stock(): void
    {
        [$organization, $event, $general, $vip] = $this->makeSellableEvent();

        $this->withSession([
            'public_checkout.cart.'.$event->id => [
                'items' => [
                    $general->id => 2,
                    $vip->id => 1,
                ],
            ],
        ])->post(route('public-events.checkout.confirm', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]), [
            'buyer_name' => 'Horacio Perez',
            'buyer_email' => 'horacio@example.com',
            'buyer_phone' => '3001234567',
            'notes' => 'Compra desde landing publica',
        ])->assertRedirect();

        $order = EventOrder::query()->with('items')->first();

        $this->assertNotNull($order);
        $this->assertSame('confirmed', $order->status);
        $this->assertSame('pending', $order->payment_status);
        $this->assertSame('horacio@example.com', $order->buyer_email);
        $this->assertCount(2, $order->items);
        $this->assertSame('wompi', $order->payment_gateway);
        $this->assertEquals('400000.00', $order->total);

        $general->refresh();
        $vip->refresh();

        $this->assertSame(22, $general->quantity_sold);
        $this->assertSame(6, $vip->quantity_sold);
    }

    public function test_success_page_displays_confirmed_order_information(): void
    {
        [$organization, $event] = $this->makeSellableEvent();

        $order = EventOrder::create([
            'organization_id' => $organization->id,
            'event_id' => $event->id,
            'order_number' => 'ROOTS-1-ABCDEFGH',
            'status' => 'confirmed',
            'buyer_name' => 'Horacio Perez',
            'buyer_email' => 'horacio@example.com',
            'currency' => 'COP',
            'subtotal' => 250000,
            'total' => 250000,
            'payment_status' => 'pending',
        ]);

        $order->items()->create([
            'event_ticket_type_id' => $event->ticketTypes()->first()->id,
            'ticket_name_snapshot' => 'General',
            'unit_price' => 120000,
            'quantity' => 2,
            'subtotal' => 240000,
        ]);

        $response = $this->get(route('public-events.checkout.success', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
            'orderNumber' => $order->order_number,
        ]));

        $response->assertOk();
        $response->assertSee('Pedido confirmado', false);
        $response->assertSee('ROOTS-1-ABCDEFGH', false);
        $response->assertSee('Confirmada', false);
        $response->assertSee('Pendiente', false);
    }

    protected function makeSellableEvent(): array
    {
        $organization = Organization::create([
            'name' => 'Roots',
            'legal_name' => 'Roots SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);

        OrganizationPaymentGateway::create([
            'organization_id' => $organization->id,
            'gateway' => 'wompi',
            'display_name' => 'Wompi empresarial',
            'is_enabled' => true,
            'environment' => 'sandbox',
        ]);

        $event = Event::create([
            'organization_id' => $organization->id,
            'name' => 'Root Festival 2026',
            'slug' => 'root-festival-2026',
            'status' => 'published',
            'visibility' => 'public',
            'currency' => 'COP',
            'starts_at' => '2026-08-06 22:07:00',
        ]);

        $general = EventTicketType::create([
            'event_id' => $event->id,
            'name' => 'General',
            'description' => 'General etapa 2',
            'price' => 120000,
            'quantity_total' => 500,
            'quantity_sold' => 20,
            'sort_order' => 1,
            'status' => 'active',
        ]);

        $vip = EventTicketType::create([
            'event_id' => $event->id,
            'name' => 'VIP',
            'description' => 'Zona preferencial',
            'price' => 160000,
            'quantity_total' => 100,
            'quantity_sold' => 5,
            'sort_order' => 2,
            'status' => 'active',
        ]);

        return [$organization, $event, $general, $vip];
    }
}
