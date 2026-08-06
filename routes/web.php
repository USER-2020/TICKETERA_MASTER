<?php

use App\Http\Controllers\EventController;
use App\Http\Controllers\GeocodingController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InventoryIntranetController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\OrganizationPaymentGatewayController;
use App\Http\Controllers\OrganizationUserController;
use App\Http\Controllers\PaymentGatewayWebhookController;
use App\Http\Controllers\PublicEventCheckoutController;
use App\Http\Controllers\PublicEventController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicCheckinController;
use App\Http\Controllers\PublicTicketController;
use App\Http\Controllers\TicketCheckinController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'heroStats' => [
            ['label' => 'Multi-tenant', 'value' => '1 BD compartida'],
            ['label' => 'Pagos', 'value' => '7 gateways listos'],
            ['label' => 'Accesos', 'value' => 'QR y check-in'],
        ],
        'modules' => [
            'Eventos y tipos de tickets',
            'Ventas, ordenes y pagos',
            'Cortesias, asistentes y check-ins',
            'Promotores, venues, aliados y sociedades',
            'Roles, permisos y reportes',
            'Landing publica y operacion SaaS',
        ],
        'gateways' => ['Wompi', 'Mercado Pago', 'PayU', 'Stripe', 'ePayco', 'PlaceToPay', 'PayPal'],
    ]);
});

Route::get('/eventos/{organizationSlug}/{eventSlug}', [PublicEventController::class, 'show'])->name('public-events.show');
Route::post('/eventos/{organizationSlug}/{eventSlug}/checkout', [PublicEventCheckoutController::class, 'storeCart'])->name('public-events.checkout.store-cart');
Route::get('/eventos/{organizationSlug}/{eventSlug}/checkout', [PublicEventCheckoutController::class, 'show'])->name('public-events.checkout.show');
Route::post('/eventos/{organizationSlug}/{eventSlug}/checkout/confirmar', [PublicEventCheckoutController::class, 'confirm'])->name('public-events.checkout.confirm');
Route::get('/eventos/{organizationSlug}/{eventSlug}/checkout/exito/{orderNumber}', [PublicEventCheckoutController::class, 'success'])->name('public-events.checkout.success');
Route::get('/tickets/{token}', [PublicTicketController::class, 'show'])->name('tickets.reference');
Route::get('/checker/{organizationSlug}/{eventSlug}/{token}', [PublicCheckinController::class, 'show'])->name('public-checker.show');
Route::post('/checker/{organizationSlug}/{eventSlug}/{token}/validate', [PublicCheckinController::class, 'validateTicket'])->name('public-checker.validate');
Route::post('/webhooks/pagos/{organization:slug}/{gateway}', [PaymentGatewayWebhookController::class, 'handle'])->name('payment-gateways.webhook');

Route::get('/dashboard', DashboardController::class)->middleware(['auth', 'active', 'verified'])->name('dashboard');

Route::middleware(['auth', 'active'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'active', 'verified', 'tenant'])->group(function () {
    Route::get('/organization', [OrganizationController::class, 'edit'])->name('organization.edit');
    Route::patch('/organization', [OrganizationController::class, 'update'])->name('organization.update');

    Route::get('/payment-gateways', [OrganizationPaymentGatewayController::class, 'index'])->name('payment-gateways.index');
    Route::post('/payment-gateways/{gateway}/confirm-access', [OrganizationPaymentGatewayController::class, 'confirmAccess'])->name('payment-gateways.confirm-access');
    Route::put('/payment-gateways/{gateway}', [OrganizationPaymentGatewayController::class, 'update'])->name('payment-gateways.update');

    Route::get('/events', [EventController::class, 'index'])->name('events.index');
    Route::get('/events/create', [EventController::class, 'create'])->name('events.create');
    Route::post('/events', [EventController::class, 'store'])->name('events.store');
    Route::get('/events/{event}/edit', [EventController::class, 'edit'])->name('events.edit');
    Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
    Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');
    Route::get('/geocoding/search', [GeocodingController::class, 'search'])->name('geocoding.search');
});

Route::middleware(['auth', 'active', 'verified'])->group(function () {
    Route::get('/organizations/{organization}/events/{event}/checkins', [TicketCheckinController::class, 'index'])->name('checkins.index');
    Route::post('/organizations/{organization}/events/{event}/checkins/validate', [TicketCheckinController::class, 'validateTicket'])->name('checkins.validate');
});

Route::middleware(['auth', 'active', 'verified', 'tenant', 'tenant.admin'])->group(function () {
    Route::get('/users', [OrganizationUserController::class, 'index'])->name('users.index');
    Route::post('/users', [OrganizationUserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [OrganizationUserController::class, 'update'])->name('users.update');
    Route::patch('/users/{user}/role', [OrganizationUserController::class, 'updateRole'])->name('users.role.update');
    Route::patch('/users/{user}/status', [OrganizationUserController::class, 'updateStatus'])->name('users.status.update');
    Route::post('/users/{user}/password-reset', [OrganizationUserController::class, 'sendPasswordReset'])->name('users.password-reset');
});

Route::middleware(['auth', 'active', 'verified', 'tenant', 'tenant.admin', 'tenant.module:inventories'])->group(function () {
    Route::get('/organizations/{organization}/inventory', [InventoryIntranetController::class, 'portal'])->name('inventory.portal');
    Route::get('/organizations/{organization}/events/{event}/inventory', [InventoryIntranetController::class, 'summary'])->name('inventory.summary');
    Route::post('/organizations/{organization}/events/{event}/inventory', [InventoryIntranetController::class, 'createInventory'])->name('inventory.create');
    Route::get('/organizations/{organization}/events/{event}/inventory/products', [InventoryIntranetController::class, 'products'])->name('inventory.products');
    Route::post('/organizations/{organization}/events/{event}/inventory/products', [InventoryIntranetController::class, 'storeItem'])->name('inventory.products.store');
    Route::put('/organizations/{organization}/events/{event}/inventory/products/{item}', [InventoryIntranetController::class, 'updateItem'])->name('inventory.products.update');
    Route::delete('/organizations/{organization}/events/{event}/inventory/products/{item}', [InventoryIntranetController::class, 'destroyItem'])->name('inventory.products.destroy');
    Route::get('/organizations/{organization}/events/{event}/inventory/categories', [InventoryIntranetController::class, 'categories'])->name('inventory.categories');
    Route::post('/organizations/{organization}/events/{event}/inventory/categories', [InventoryIntranetController::class, 'storeCategory'])->name('inventory.categories.store');
    Route::put('/organizations/{organization}/events/{event}/inventory/categories/{category}', [InventoryIntranetController::class, 'updateCategory'])->name('inventory.categories.update');
    Route::delete('/organizations/{organization}/events/{event}/inventory/categories/{category}', [InventoryIntranetController::class, 'destroyCategory'])->name('inventory.categories.destroy');
    Route::get('/organizations/{organization}/events/{event}/inventory/entries', [InventoryIntranetController::class, 'entries'])->name('inventory.entries');
    Route::get('/organizations/{organization}/events/{event}/inventory/exits', [InventoryIntranetController::class, 'exits'])->name('inventory.exits');
    Route::get('/organizations/{organization}/events/{event}/inventory/adjustments', [InventoryIntranetController::class, 'adjustments'])->name('inventory.adjustments');
    Route::get('/organizations/{organization}/events/{event}/inventory/suppliers', [InventoryIntranetController::class, 'suppliers'])->name('inventory.suppliers');
    Route::post('/organizations/{organization}/events/{event}/inventory/suppliers', [InventoryIntranetController::class, 'storeSupplier'])->name('inventory.suppliers.store');
    Route::put('/organizations/{organization}/events/{event}/inventory/suppliers/{supplier}', [InventoryIntranetController::class, 'updateSupplier'])->name('inventory.suppliers.update');
    Route::delete('/organizations/{organization}/events/{event}/inventory/suppliers/{supplier}', [InventoryIntranetController::class, 'destroySupplier'])->name('inventory.suppliers.destroy');
    Route::get('/organizations/{organization}/events/{event}/inventory/movements', [InventoryIntranetController::class, 'movements'])->name('inventory.movements');
    Route::post('/organizations/{organization}/events/{event}/inventory/movements', [InventoryIntranetController::class, 'storeMovement'])->name('inventory.movements.store');
    Route::get('/organizations/{organization}/events/{event}/inventory/alerts', [InventoryIntranetController::class, 'alerts'])->name('inventory.alerts');
    Route::get('/organizations/{organization}/events/{event}/inventory/reports', [InventoryIntranetController::class, 'reports'])->name('inventory.reports');
    Route::post('/organizations/{organization}/events/{event}/inventory/reports/reconciliations', [InventoryIntranetController::class, 'storeReconciliation'])->name('inventory.reconciliations.store');
    Route::patch('/organizations/{organization}/events/{event}/inventory/reports/reconciliations/{reconciliation}/approve', [InventoryIntranetController::class, 'approveReconciliation'])->name('inventory.reconciliations.approve');
    Route::get('/organizations/{organization}/events/{event}/inventory/settings', [InventoryIntranetController::class, 'settings'])->name('inventory.settings');
    Route::put('/organizations/{organization}/events/{event}/inventory/settings', [InventoryIntranetController::class, 'updateSettings'])->name('inventory.settings.update');
});

Route::get('/menu/{organizationSlug}/{eventSlug}', [InventoryController::class, 'publicMenu'])->name('public-menus.show');

Route::middleware(['auth', 'active', 'verified'])->group(function () {
    Route::get('/super-admin/organizations', [DashboardController::class, 'organizations'])->name('super-admin.organizations.index');
    Route::patch('/super-admin/users/{user}/status', [DashboardController::class, 'updateUserStatus'])->name('super-admin.users.status.update');
    Route::patch('/super-admin/users/{user}/email', [DashboardController::class, 'updateUserEmail'])->name('super-admin.users.email.update');
    Route::patch('/super-admin/organizations/{organization}/modules', [DashboardController::class, 'updateOrganizationModules'])->name('super-admin.organizations.modules.update');
});

require __DIR__.'/auth.php';
