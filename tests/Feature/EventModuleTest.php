<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventModuleTest extends TestCase
{
    use RefreshDatabase;

    public function test_tenant_user_only_sees_events_from_their_organization(): void
    {
        $organization = $this->makeOrganization('Org Uno');
        $otherOrganization = $this->makeOrganization('Org Dos');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        Event::create([
            'organization_id' => $organization->id,
            'name' => 'Evento Visible',
            'slug' => 'evento-visible',
            'status' => 'draft',
            'visibility' => 'public',
            'currency' => 'COP',
        ]);

        Event::create([
            'organization_id' => $otherOrganization->id,
            'name' => 'Evento Ajeno',
            'slug' => 'evento-ajeno',
            'status' => 'draft',
            'visibility' => 'public',
            'currency' => 'COP',
        ]);

        $response = $this->actingAs($user)->get('/events');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Events/Index')
            ->has('events', 1)
            ->where('events.0.name', 'Evento Visible'));
    }

    public function test_tenant_user_can_create_an_event_inside_their_organization(): void
    {
        Storage::fake('public');

        $organization = $this->makeOrganization('Org Eventos');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $response = $this->actingAs($user)->post('/events', [
            'name' => 'Concierto Principal',
            'slug' => 'concierto-principal',
            'status' => 'published',
            'visibility' => 'public',
            'summary' => 'Show principal del fin de semana.',
            'venue_name' => 'Arena TIKETERA',
            'location' => 'Bogota',
            'address' => 'Cra 7 # 71-21',
            'city' => 'Bogota',
            'country' => 'Colombia',
            'latitude' => '4.7110000',
            'longitude' => '-74.0721000',
            'currency' => 'cop',
            'starts_at' => '2026-08-20 20:00:00',
            'ends_at' => '2026-08-20 23:00:00',
            'sales_start_at' => '2026-07-01 08:00:00',
            'sales_end_at' => '2026-08-20 18:00:00',
            'cover_image' => UploadedFile::fake()->image('cover.jpg'),
            'banner_image' => UploadedFile::fake()->image('banner.jpg', 1600, 500),
            'ticket_types' => [
                [
                    'name' => 'General',
                    'description' => 'Acceso general al evento.',
                    'price' => '90000',
                    'quantity_total' => 350,
                    'status' => 'active',
                ],
                [
                    'name' => 'VIP',
                    'description' => 'Zona preferencial.',
                    'price' => '180000',
                    'quantity_total' => 80,
                    'status' => 'active',
                ],
            ],
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/events');

        $this->assertDatabaseHas('events', [
            'organization_id' => $organization->id,
            'name' => 'Concierto Principal',
            'slug' => 'concierto-principal',
            'address' => 'Arena TIKETERA, Cra 7 # 71-21, Bogota, Colombia',
            'currency' => 'COP',
            'city' => 'Bogota',
            'location' => 'Bogota, Colombia',
            'country' => 'Colombia',
        ]);

        $event = Event::query()->where('slug', 'concierto-principal')->firstOrFail();

        $this->assertNotNull($event->cover_image_path);
        $this->assertNotNull($event->banner_image_path);
        $this->assertDatabaseHas('event_ticket_types', [
            'event_id' => $event->id,
            'name' => 'General',
            'quantity_total' => 350,
            'status' => 'active',
        ]);
        $this->assertDatabaseHas('event_ticket_types', [
            'event_id' => $event->id,
            'name' => 'VIP',
            'quantity_total' => 80,
            'status' => 'active',
        ]);
        Storage::disk('public')->assertExists($event->cover_image_path);
        Storage::disk('public')->assertExists($event->banner_image_path);
    }

    public function test_tenant_user_cannot_edit_an_event_from_another_organization(): void
    {
        $organization = $this->makeOrganization('Org A');
        $otherOrganization = $this->makeOrganization('Org B');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $foreignEvent = Event::create([
            'organization_id' => $otherOrganization->id,
            'name' => 'Evento Privado',
            'slug' => 'evento-privado',
            'status' => 'draft',
            'visibility' => 'public',
            'currency' => 'COP',
        ]);

        $this->actingAs($user)->get("/events/{$foreignEvent->id}/edit")->assertNotFound();
    }

    public function test_tenant_user_can_update_event_location_and_replace_images(): void
    {
        Storage::fake('public');

        $organization = $this->makeOrganization('Org Update');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $event = Event::create([
            'organization_id' => $organization->id,
            'name' => 'Evento Base',
            'slug' => 'evento-base',
            'status' => 'draft',
            'visibility' => 'public',
            'currency' => 'COP',
            'cover_image_path' => UploadedFile::fake()->image('old-cover.jpg')->store('events/covers', 'public'),
            'banner_image_path' => UploadedFile::fake()->image('old-banner.jpg')->store('events/banners', 'public'),
        ]);

        $oldCover = $event->cover_image_path;
        $oldBanner = $event->banner_image_path;

        $response = $this->actingAs($user)->put("/events/{$event->id}", [
            'name' => 'Evento Actualizado',
            'slug' => 'evento-actualizado',
            'status' => 'published',
            'visibility' => 'public',
            'summary' => 'Nueva narrativa del evento.',
            'venue_name' => 'Venue Central',
            'location' => 'Medellin',
            'address' => 'Cl 10 # 43A-30',
            'city' => 'Medellin',
            'country' => 'Colombia',
            'latitude' => '6.2442000',
            'longitude' => '-75.5812000',
            'currency' => 'cop',
            'starts_at' => '2026-09-20 20:00:00',
            'ends_at' => '2026-09-20 23:00:00',
            'sales_start_at' => '2026-08-01 08:00:00',
            'sales_end_at' => '2026-09-20 18:00:00',
            'cover_image' => UploadedFile::fake()->image('new-cover.jpg'),
            'banner_image' => UploadedFile::fake()->image('new-banner.jpg', 1600, 500),
            'ticket_types' => [
                [
                    'name' => 'General Actualizado',
                    'description' => 'Ingreso base renovado.',
                    'price' => '110000',
                    'quantity_total' => 420,
                    'status' => 'active',
                ],
            ],
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/events');

        $event->refresh();

        $this->assertSame('Evento Actualizado', $event->name);
        $this->assertSame('Venue Central, Cl 10 # 43A-30, Medellin, Colombia', $event->address);
        $this->assertSame('Medellin', $event->city);
        $this->assertSame('Medellin, Colombia', $event->location);
        $this->assertNotSame($oldCover, $event->cover_image_path);
        $this->assertNotSame($oldBanner, $event->banner_image_path);
        $this->assertDatabaseHas('event_ticket_types', [
            'event_id' => $event->id,
            'name' => 'General Actualizado',
            'quantity_total' => 420,
            'status' => 'active',
        ]);
        Storage::disk('public')->assertMissing($oldCover);
        Storage::disk('public')->assertMissing($oldBanner);
        Storage::disk('public')->assertExists($event->cover_image_path);
        Storage::disk('public')->assertExists($event->banner_image_path);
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
