<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Ticket {{ $ticket->ticket_code }} | {{ $event->name }}</title>
        @vite(['resources/css/app.css'])
    </head>
    <body class="min-h-screen bg-[#090b10] font-sans text-stone-100 antialiased">
        <div class="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.12),_transparent_26%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.10),_transparent_22%),linear-gradient(180deg,#050608_0%,#0b1018_100%)]"></div>

        <main class="mx-auto flex min-h-screen max-w-3xl items-center px-4 py-10 sm:px-6">
            <section class="w-full rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/30">
                <div class="text-xs uppercase tracking-[0.28em] text-amber-300">{{ $organization->name }}</div>
                <h1 class="mt-3 text-4xl font-semibold text-white">{{ $event->name }}</h1>
                <p class="mt-4 text-sm leading-7 text-stone-400">
                    Este enlace corresponde a una boleta individual emitida por TIKETERA. Si el QR no puede leerse, usa el codigo manual mostrado abajo.
                </p>

                <div class="mt-8 grid gap-4 md:grid-cols-2">
                    <div class="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/82 p-5">
                        <div class="text-xs uppercase tracking-[0.22em] text-stone-500">Ticket</div>
                        <div class="mt-2 text-xl font-semibold text-white">{{ $ticket->ticket_name_snapshot }}</div>
                    </div>
                    <div class="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/82 p-5">
                        <div class="text-xs uppercase tracking-[0.22em] text-stone-500">Estado</div>
                        <div class="mt-2 text-xl font-semibold text-white">{{ $statusLabel }}</div>
                    </div>
                    <div class="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/82 p-5">
                        <div class="text-xs uppercase tracking-[0.22em] text-stone-500">Codigo ticket</div>
                        <div class="mt-2 text-base font-semibold text-white">{{ $ticket->ticket_code }}</div>
                    </div>
                    <div class="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/82 p-5">
                        <div class="text-xs uppercase tracking-[0.22em] text-stone-500">Codigo manual</div>
                        <div class="mt-2 text-base font-semibold text-amber-200">{{ $ticket->manual_validation_code }}</div>
                    </div>
                </div>
            </section>
        </main>
    </body>
</html>
