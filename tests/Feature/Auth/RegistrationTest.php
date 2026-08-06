<?php

namespace Tests\Feature\Auth;

use App\Models\Organization;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use App\Notifications\OrganizationRegistrationPendingNotification;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register(): void
    {
        Notification::fake();

        $response = $this->post('/register', [
            'organization_name' => 'Tiketera Labs',
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertGuest();
        $this->assertDatabaseHas('organizations', [
            'name' => 'Tiketera Labs',
            'type' => 'organizador',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com',
            'organization_id' => Organization::query()->value('id'),
            'status' => 'inactive',
        ]);
        $response->assertRedirect('/login');

        $user = \App\Models\User::query()->where('email', 'test@example.com')->firstOrFail();
        Notification::assertSentTo($user, OrganizationRegistrationPendingNotification::class);
    }
}
