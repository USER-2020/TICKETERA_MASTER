<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\EventTicketType;
use App\Models\Organization;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicEventPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_event_page_is_available_for_published_public_events(): void
    {
        $organization = $this->makeOrganization('Eventos Andinos');

        $event = Event::create([
            'organization_id' => $organization->id,
            'name' => 'Festival del Bueno',
            'slug' => 'festival-del-bueno',
            'status' => 'published',
            'visibility' => 'public',
            'summary' => '<p>Una noche con artistas invitados y experiencia premium.</p>',
            'venue_name' => 'Fama',
            'address' => 'Fama, Cra 7 # 71-21, Manizales, Colombia',
            'city' => 'Manizales',
            'country' => 'Colombia',
            'banner_image_path' => 'events/banners/festival-del-bueno.jpg',
            'currency' => 'COP',
            'starts_at' => '2026-09-12 20:00:00',
        ]);

        $response = $this->get("/eventos/{$organization->slug}/{$event->slug}");

        $response->assertOk();
        $response->assertSee('Festival del Bueno', false);
        $response->assertSee('meta property="og:title" content="Festival del Bueno"', false);
        $response->assertSee('meta name="twitter:card" content="summary_large_image"', false);
        $response->assertSee(route('public-events.show', [
            'organizationSlug' => $organization->slug,
            'eventSlug' => $event->slug,
        ]), false);
        $response->assertSee('/storage/events/banners/festival-del-bueno.jpg', false);
        $response->assertSee('PUBLICO', false);
        $response->assertSee('PUBLICADO', false);
        $response->assertSee('Ubicacion del evento', false);
        $response->assertSee('Abrir en Google Maps', false);
    }

    public function test_public_event_page_returns_not_found_for_non_public_events(): void
    {
        $organization = $this->makeOrganization('Eventos Reservados');

        Event::create([
            'organization_id' => $organization->id,
            'name' => 'Evento Oculto',
            'slug' => 'evento-oculto',
            'status' => 'draft',
            'visibility' => 'private',
            'currency' => 'COP',
        ]);

        $this->get("/eventos/{$organization->slug}/evento-oculto")->assertNotFound();
    }

    public function test_public_event_page_displays_available_ticket_options(): void
    {
        $organization = $this->makeOrganization('Eventos con Tickets');

        $event = Event::create([
            'organization_id' => $organization->id,
            'name' => 'Root Festival 2026',
            'slug' => 'root-festival-2026',
            'status' => 'published',
            'visibility' => 'public',
            'currency' => 'COP',
        ]);

        EventTicketType::create([
            'event_id' => $event->id,
            'name' => 'General',
            'description' => 'Acceso general.',
            'price' => 95000,
            'quantity_total' => 300,
            'quantity_sold' => 25,
            'sort_order' => 1,
            'status' => 'active',
        ]);

        EventTicketType::create([
            'event_id' => $event->id,
            'name' => 'VIP',
            'description' => 'Zona preferencial.',
            'price' => 180000,
            'quantity_total' => 50,
            'quantity_sold' => 50,
            'sort_order' => 2,
            'status' => 'active',
        ]);

        $response = $this->get("/eventos/{$organization->slug}/{$event->slug}");

        $response->assertOk();
        $response->assertSee('Elige tus tickets', false);
        $response->assertSee('General', false);
        $response->assertSee('VIP', false);
        $response->assertSee('275 disponibles', false);
        $response->assertSee('Agotado', false);
        $response->assertSee('Resumen de compra', false);
        $response->assertSee('Ir al checkout', false);
    }

    protected function makeOrganization(string $name): Organization
    {
        return Organization::create([
            'name' => $name,
            'legal_name' => $name.' SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);
    }
}
