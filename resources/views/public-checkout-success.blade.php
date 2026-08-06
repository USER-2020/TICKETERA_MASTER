<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>Pedido confirmado | {{ $event->name }} | {{ config('app.name', 'Ticketera') }}</title>
        <meta name="description" content="{{ $metaDescription }}">
        <link rel="canonical" href="{{ $canonicalUrl }}">
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800&display=swap" rel="stylesheet" />
        @vite(['resources/css/app.css'])
    </head>
    <body class="min-h-screen bg-[#090b10] font-sans text-stone-100 antialiased">
        <div class="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_24%),linear-gradient(180deg,#090b10_0%,#111827_100%)]"></div>
        <div class="fixed inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20"></div>

        <main class="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-8 sm:px-6 lg:px-8">
            <div class="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8 lg:p-10">
                <div class="rounded-[1.5rem] border border-emerald-300/20 bg-emerald-300/10 px-5 py-4 text-sm text-emerald-100">
                    Tu pedido fue registrado correctamente.
                </div>

                <div class="mt-8 flex flex-col gap-3">
                    <p class="text-xs uppercase tracking-[0.24em] text-amber-300">Pedido confirmado</p>
                    <h1 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{{ $event->name }}</h1>
                    <p class="max-w-3xl text-sm leading-7 text-stone-400">
                        Conserva este numero de orden para seguimiento: <span class="font-semibold text-white">{{ $order->order_number }}</span>
                    </p>
                </div>

                <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                    <section class="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/70 p-6">
                        <h2 class="text-xl font-semibold text-white">Detalle de tu compra</h2>
                        <div class="mt-5 space-y-3">
                            @foreach ($ticketItems as $item)
                                <div class="flex items-start justify-between gap-4 rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-4">
                                    <div>
                                        <div class="font-medium text-white">{{ $item['name'] }}</div>
                                        <div class="mt-1 text-sm text-stone-400">{{ $item['quantity'] }} ticket(s)</div>
                                    </div>
                                    <div class="font-semibold text-white">{{ $item['subtotalLabel'] }}</div>
                                </div>
                            @endforeach
                        </div>
                    </section>

                    <section class="rounded-[1.8rem] border border-white/10 bg-black/20 p-6">
                        <div class="space-y-4">
                            <div>
                                <div class="text-xs uppercase tracking-[0.24em] text-stone-400">Estado de la orden</div>
                                <div class="mt-2 text-lg font-semibold text-white">{{ $statusLabel }}</div>
                            </div>
                            <div>
                                <div class="text-xs uppercase tracking-[0.24em] text-stone-400">Pago</div>
                                <div class="mt-2 text-lg font-semibold text-white">{{ $paymentStatusLabel }}</div>
                            </div>
                            <div>
                                <div class="text-xs uppercase tracking-[0.24em] text-stone-400">Comprador</div>
                                <div class="mt-2 text-base text-white">{{ $order->buyer_name }}</div>
                                <div class="text-sm text-stone-400">{{ $order->buyer_email }}</div>
                                @if ($order->buyer_phone)
                                    <div class="text-sm text-stone-400">{{ $order->buyer_phone }}</div>
                                @endif
                            </div>
                            <div class="border-t border-white/10 pt-4">
                                <div class="flex items-center justify-between text-sm text-stone-300">
                                    <span>Total</span>
                                    <span class="text-xl font-semibold text-white">{{ $subtotalLabel }}</span>
                                </div>
                            </div>
                        </div>

                        <a href="{{ route('public-events.show', ['organizationSlug' => $event->organization->slug, 'eventSlug' => $event->slug]) }}" class="mt-6 inline-flex w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.1]">
                            Volver al evento
                        </a>
                    </section>
                </div>

                <section class="mt-6 rounded-[1.8rem] border border-white/10 bg-[#0b1018]/70 p-6">
                    <div class="flex flex-col gap-2">
                        <div class="text-xs uppercase tracking-[0.24em] text-amber-300">Tickets emitidos</div>
                        <h2 class="text-2xl font-semibold text-white">Cada boleta tiene su QR y codigo manual</h2>
                        <p class="text-sm leading-7 text-stone-400">
                            Tambien enviamos estos mismos QR al correo del comprador con sus archivos adjuntos para respaldo y auditoria.
                        </p>
                    </div>

                    <div class="mt-6 grid gap-4 md:grid-cols-2">
                        @foreach ($issuedTickets as $ticket)
                            <article class="rounded-[1.6rem] border border-white/10 bg-black/20 p-5">
                                <div class="text-lg font-semibold text-white">{{ $ticket['ticket_name'] }}</div>
                                <div class="mt-4 space-y-2 text-sm text-stone-300">
                                    <div>Codigo ticket: <span class="font-semibold text-white">{{ $ticket['ticket_code'] }}</span></div>
                                    <div>Codigo manual: <span class="font-semibold text-amber-200">{{ $ticket['manual_validation_code'] }}</span></div>
                                </div>

                                @if ($ticket['qr_url'])
                                    <div class="mt-5 rounded-[1.4rem] border border-white/10 bg-white p-3">
                                        <img src="{{ $ticket['qr_url'] }}" alt="QR {{ $ticket['ticket_code'] }}" class="mx-auto h-48 w-48 object-contain">
                                    </div>
                                @endif
                            </article>
                        @endforeach
                    </div>
                </section>
            </div>
        </main>
    </body>
</html>
