# TIKETERA

TIKETERA es una plataforma SaaS de ticketing multi-tenant construida como monolito moderno con:

- PHP 8.2
- Laravel 10
- Inertia.js
- React
- Vite
- Laravel Breeze
- Spatie Laravel Permission
- TailwindCSS
- MySQL

## Estado actual

La base inicial ya incluye:

- Autenticacion Breeze con Inertia React.
- Landing publica inicial de producto.
- Dashboard SaaS autenticado.
- Multi-tenant por `organization_id`.
- Creacion automatica de organizacion durante el registro.
- Roles tenant-aware con Spatie Permission usando `organization_id` como team key.
- Modelo inicial para organizaciones, eventos y gateways de pago por organizacion.
- Credenciales de pasarela preparadas para almacenamiento cifrado.
- Suite de pruebas pasando con SQLite en memoria.

## Modelo base

Entidades iniciales:

- `organizations`
- `users`
- `organization_payment_gateways`
- `events`
- tablas de `spatie/laravel-permission`

## Flujo de onboarding actual

1. Un usuario se registra.
2. Se crea su organizacion.
3. El usuario queda asociado a esa organizacion.
4. Se crea y asigna el rol `organization-owner` dentro de su tenant.

## Comandos utiles

```bash
composer install --no-security-blocking
npm install
php artisan migrate
php artisan db:seed
php artisan test
npm run build
php artisan serve
```

## Siguientes modulos sugeridos

- Catalogo de eventos, venues, promotores y aliados.
- Tipos de tickets, cortesias y stock.
- Ordenes, pagos y webhooks por gateway.
- Generacion de tickets QR y validacion desde movil.
- Check-ins, asistentes y antifraude.
- Reportes operativos y financieros.

## Nota de version

Esta base fue creada intencionalmente sobre Laravel 10. Composer moderno puede advertir sobre advisories de esa rama; por eso la instalacion local usa `--no-security-blocking` mientras mantienes esa decision arquitectonica.
