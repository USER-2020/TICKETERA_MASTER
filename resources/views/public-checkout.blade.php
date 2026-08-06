<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>Checkout | {{ $event->name }} | {{ config('app.name', 'Ticketera') }}</title>
        <meta name="description" content="{{ $metaDescription }}">
        <link rel="canonical" href="{{ $canonicalUrl }}">
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800&display=swap" rel="stylesheet" />
        @vite(['resources/css/app.css'])
    </head>
    <body class="min-h-screen bg-[#090b10] font-sans text-stone-100 antialiased">
        <div class="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_24%),linear-gradient(180deg,#090b10_0%,#111827_100%)]"></div>
        <div class="fixed inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20"></div>

        <main class="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
            <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
                <a href="{{ route('public-events.show', ['organizationSlug' => $event->organization->slug, 'eventSlug' => $event->slug]) }}" class="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-stone-200 transition hover:bg-white/[0.08]">
                    <span class="h-2 w-2 rounded-full bg-amber-300"></span>
                    Volver al evento
                </a>
                <div class="text-xs uppercase tracking-[0.24em] text-stone-400">{{ $event->organization->name }}</div>
            </div>

            <section class="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8 lg:p-10">
                <div class="flex flex-col gap-3">
                    <p class="text-xs uppercase tracking-[0.24em] text-amber-300">Checkout</p>
                    <h1 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Confirma tu compra</h1>
                    <p class="max-w-3xl text-sm leading-7 text-stone-400">
                        Revisa tu carrito, completa tus datos y deja lista tu orden para {{ $event->name }}.
                    </p>
                </div>

                <div class="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                    <section class="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/70 p-6">
                        <div class="flex flex-col gap-2">
                            <h2 class="text-xl font-semibold text-white">{{ $event->name }}</h2>
                            <div class="text-sm text-stone-400">{{ $startsAtLabel }}</div>
                        </div>

                        <div class="mt-6 space-y-3">
                            @foreach ($cartItems as $item)
                                <div class="flex items-start justify-between gap-4 rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-4">
                                    <div>
                                        <div class="font-medium text-white">{{ $item['name'] }}</div>
                                        <div class="mt-1 text-sm text-stone-400">
                                            {{ $item['quantity'] }} x {{ $item['unitPriceLabel'] }}
                                        </div>
                                    </div>
                                    <div class="text-right font-semibold text-white">{{ $item['subtotalLabel'] }}</div>
                                </div>
                            @endforeach
                        </div>
                    </section>

                    <section class="rounded-[1.8rem] border border-amber-300/20 bg-amber-300/10 p-6">
                        <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
                            <div>
                                <div class="text-xs uppercase tracking-[0.24em] text-amber-200">Resumen</div>
                                <div class="mt-2 text-sm text-stone-300">{{ $totalTickets }} ticket(s) seleccionados</div>
                            </div>
                            <div class="text-2xl font-semibold text-white">{{ $subtotalLabel }}</div>
                        </div>

                        <form method="POST" action="{{ route('public-events.checkout.confirm', ['organizationSlug' => $event->organization->slug, 'eventSlug' => $event->slug]) }}" class="mt-6 space-y-4">
                            @csrf

                            <div>
                                <label for="buyer_name" class="mb-2 block text-sm font-medium text-stone-200">Nombre completo</label>
                                <input id="buyer_name" name="buyer_name" type="text" value="{{ $buyer['name'] }}" class="w-full rounded-2xl border border-white/10 bg-[#0b1018]/70 px-4 py-3 text-sm text-white outline-none ring-0 transition placeholder:text-stone-500 focus:border-amber-300/40" placeholder="Tu nombre">
                                @error('buyer_name')
                                    <div class="mt-2 text-sm text-rose-300">{{ $message }}</div>
                                @enderror
                            </div>

                            <div>
                                <label for="buyer_email" class="mb-2 block text-sm font-medium text-stone-200">Correo electronico</label>
                                <input id="buyer_email" name="buyer_email" type="email" value="{{ $buyer['email'] }}" class="w-full rounded-2xl border border-white/10 bg-[#0b1018]/70 px-4 py-3 text-sm text-white outline-none ring-0 transition placeholder:text-stone-500 focus:border-amber-300/40" placeholder="correo@ejemplo.com">
                                @error('buyer_email')
                                    <div class="mt-2 text-sm text-rose-300">{{ $message }}</div>
                                @enderror
                            </div>

                            <div>
                                <label for="buyer_phone" class="mb-2 block text-sm font-medium text-stone-200">Telefono</label>
                                <input id="buyer_phone" name="buyer_phone" type="text" value="{{ $buyer['phone'] }}" class="w-full rounded-2xl border border-white/10 bg-[#0b1018]/70 px-4 py-3 text-sm text-white outline-none ring-0 transition placeholder:text-stone-500 focus:border-amber-300/40" placeholder="300 123 4567">
                                @error('buyer_phone')
                                    <div class="mt-2 text-sm text-rose-300">{{ $message }}</div>
                                @enderror
                            </div>

                            <div>
                                <label for="notes" class="mb-2 block text-sm font-medium text-stone-200">Notas para la orden</label>
                                <textarea id="notes" name="notes" rows="4" class="w-full rounded-2xl border border-white/10 bg-[#0b1018]/70 px-4 py-3 text-sm text-white outline-none ring-0 transition placeholder:text-stone-500 focus:border-amber-300/40" placeholder="Informacion adicional para esta compra">{{ old('notes') }}</textarea>
                                @error('notes')
                                    <div class="mt-2 text-sm text-rose-300">{{ $message }}</div>
                                @enderror
                            </div>

                            <div class="rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-4 text-sm leading-7 text-stone-300">
                                <div class="font-medium text-white">Metodo de pago preparado</div>
                                <div class="mt-1">
                                    {{ $paymentGatewayLabel ? 'Pasarela activa: '.$paymentGatewayLabel.'. La orden queda creada y lista para conectar la transaccion final.' : 'Todavia no hay una pasarela activa en esta organizacion. La orden se registrara como pendiente.' }}
                                </div>
                            </div>

                            <button type="submit" class="inline-flex w-full items-center justify-center rounded-full border border-amber-300/20 bg-amber-300/90 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-200">
                                Confirmar pedido
                            </button>
                        </form>
                    </section>
                </div>
            </section>
        </main>
    </body>
</html>
