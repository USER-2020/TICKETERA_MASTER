<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>{{ $event->name }} | {{ $event->organization->name }} | {{ config('app.name', 'Ticketera') }}</title>
        <meta name="description" content="{{ $metaDescription }}">
        <link rel="canonical" href="{{ $canonicalUrl }}">

        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ config('app.name', 'Ticketera') }}">
        <meta property="og:title" content="{{ $event->name }}">
        <meta property="og:description" content="{{ $metaDescription }}">
        <meta property="og:url" content="{{ $canonicalUrl }}">
        @if ($shareImage)
            <meta property="og:image" content="{{ $shareImage }}">
        @endif

        <meta name="twitter:card" content="{{ $shareImage ? 'summary_large_image' : 'summary' }}">
        <meta name="twitter:title" content="{{ $event->name }}">
        <meta name="twitter:description" content="{{ $metaDescription }}">
        @if ($shareImage)
            <meta name="twitter:image" content="{{ $shareImage }}">
        @endif

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800&display=swap" rel="stylesheet" />
        @vite(['resources/css/app.css'])

        @if (! empty($jsonLd))
            <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif
    </head>
    <body class="min-h-screen bg-[#07090e] font-sans text-stone-100 antialiased">
        @php
            $shareText = urlencode($event->name.' - '.$metaDescription);
            $shareUrl = urlencode($canonicalUrl);
            $whatsAppShareUrl = 'https://wa.me/?text='.$shareText.'%20'.$shareUrl;
            $facebookShareUrl = 'https://www.facebook.com/sharer/sharer.php?u='.$shareUrl;
            $xShareUrl = 'https://twitter.com/intent/tweet?text='.$shareText.'&url='.$shareUrl;
            $linkedinShareUrl = 'https://www.linkedin.com/sharing/share-offsite/?url='.$shareUrl;
            $heroMetrics = [
                ['label' => 'Estado', 'value' => $statusLabel],
                ['label' => 'Fecha', 'value' => $startsAtLabel],
                ['label' => 'Ubicacion', 'value' => $locationLabel !== '' ? $locationLabel : 'Por confirmar'],
                ['label' => 'Boletos activos', 'value' => count($ticketTypes)],
            ];
        @endphp

        <div class="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(56,189,248,0.14),_transparent_24%),linear-gradient(180deg,#07090e_0%,#0f1724_100%)]"></div>
        <div class="fixed inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20"></div>

        <main class="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div class="flex flex-wrap items-center justify-between gap-4">
                <a href="{{ url('/') }}" class="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-stone-200 transition hover:bg-white/[0.08]">
                    <span class="h-2 w-2 rounded-full bg-amber-300"></span>
                    {{ config('app.name', 'Ticketera') }}
                </a>
                <div class="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-400">
                    <span>{{ $event->organization->name }}</span>
                    <span class="h-1 w-1 rounded-full bg-stone-500"></span>
                    <span>{{ $visibilityLabel }}</span>
                </div>
            </div>

            <section class="mt-6 overflow-hidden rounded-[2.4rem] border border-white/10 bg-white/[0.04] shadow-[0_40px_120px_rgba(0,0,0,0.35)] backdrop-blur">
                <div class="relative min-h-[620px]">
                    @if ($shareImage)
                        <div class="absolute inset-0">
                            <img src="{{ $shareImage }}" alt="{{ $event->name }}" class="h-full w-full object-cover object-center">
                            <div class="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,9,14,0.2)_0%,rgba(7,9,14,0.52)_28%,rgba(7,9,14,0.96)_72%,#07090e_100%)]"></div>
                            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.18),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.14),_transparent_22%)]"></div>
                        </div>
                    @else
                        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.15),_transparent_28%),linear-gradient(180deg,#121826_0%,#07090e_100%)]"></div>
                    @endif

                    <div class="relative z-10 grid gap-10 px-6 py-8 sm:px-8 sm:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-12 lg:py-14">
                        <div class="flex flex-col justify-between gap-10">
                            <div>
                                @if ($errors->has('cart'))
                                    <div class="mb-6 rounded-[1.4rem] border border-rose-300/20 bg-rose-300/10 px-4 py-4 text-sm text-rose-100">
                                        {{ $errors->first('cart') }}
                                    </div>
                                @endif

                                <div class="flex flex-wrap items-center gap-3">
                                    <span class="rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-200">
                                        {{ strtoupper($statusLabel) }}
                                    </span>
                                    <span class="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">
                                        {{ strtoupper($visibilityLabel) }}
                                    </span>
                                    <span class="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs uppercase tracking-[0.24em] text-stone-300">
                                        /{{ $event->organization->slug }}/{{ $event->slug }}
                                    </span>
                                </div>

                                <h1 class="mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                                    {{ $event->name }}
                                </h1>

                                <p class="mt-6 max-w-3xl text-lg leading-8 text-stone-200 sm:text-xl">
                                    {{ $metaDescription }}
                                </p>

                                <div class="mt-8 flex flex-wrap gap-3">
                                    <a href="#tickets" class="inline-flex items-center justify-center rounded-full bg-amber-300 px-6 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200">
                                        Comprar boletos
                                    </a>
                                    @if ($googleMapsUrl)
                                        <a href="{{ $googleMapsUrl }}" target="_blank" rel="noreferrer" class="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/[0.05] px-6 py-3 text-sm font-semibold text-stone-100 transition hover:bg-white/[0.09]">
                                            Ver ubicacion
                                        </a>
                                    @endif
                                    <button type="button" data-native-share class="inline-flex items-center justify-center rounded-full border border-sky-300/20 bg-sky-300/10 px-6 py-3 text-sm font-semibold text-sky-100 transition hover:bg-sky-300/20">
                                        Compartir evento
                                    </button>
                                </div>
                            </div>

                            <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                @foreach ($heroMetrics as $metric)
                                    <div class="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/72 p-5 shadow-lg shadow-black/20 backdrop-blur-xl">
                                        <div class="text-[11px] uppercase tracking-[0.28em] text-amber-300">{{ $metric['label'] }}</div>
                                        <div class="mt-3 text-sm font-semibold leading-7 text-white">{{ $metric['value'] }}</div>
                                    </div>
                                @endforeach
                            </div>
                        </div>

                        <aside class="space-y-5">
                            <div class="rounded-[2rem] border border-white/10 bg-[#0b1018]/78 p-6 shadow-lg shadow-black/20 backdrop-blur-xl">
                                <div class="text-xs uppercase tracking-[0.28em] text-amber-300">Resumen informativo</div>
                                <div class="mt-5 space-y-5 text-sm leading-7 text-stone-300">
                                    <div>
                                        <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Fecha principal</div>
                                        <div class="mt-2 text-base font-semibold text-white">{{ $startsAtLabel }}</div>
                                        @if ($endsAtLabel)
                                            <div class="mt-1 text-stone-400">Finaliza {{ $endsAtLabel }}</div>
                                        @endif
                                    </div>
                                    <div>
                                        <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Ubicacion</div>
                                        <div class="mt-2 text-base font-semibold text-white">{{ $locationLabel !== '' ? $locationLabel : 'Ubicacion por confirmar' }}</div>
                                        @if ($fullAddress)
                                            <div class="mt-1 text-stone-400">{{ $fullAddress }}</div>
                                        @endif
                                    </div>
                                    <div>
                                        <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Contexto comercial</div>
                                        <div class="mt-2 text-stone-300">
                                            {{ count($ticketTypes) > 0 ? 'El evento ya tiene boletos activos para comprar desde esta landing.' : 'Todavia no hay boletos activos publicados para este evento.' }}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="rounded-[2rem] border border-white/10 bg-[#0b1018]/78 p-6 shadow-lg shadow-black/20 backdrop-blur-xl">
                                <div class="text-xs uppercase tracking-[0.28em] text-amber-300">Comparte este evento</div>
                                <p class="mt-4 text-sm leading-7 text-stone-400">
                                    Comparte la landing oficial con imagen social, descripcion y datos del evento listos para redes.
                                </p>
                                <div class="mt-5 grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        data-native-share
                                        class="inline-flex items-center justify-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm font-medium text-amber-100 transition hover:bg-amber-300/20"
                                    >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M7 12v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-5" />
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v11" />
                                            <path stroke-linecap="round" stroke-linejoin="round" d="m8 7 4-4 4 4" />
                                        </svg>
                                        Compartir
                                    </button>
                                    <button
                                        type="button"
                                        data-copy-link
                                        class="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/[0.1]"
                                    >
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
                                            <rect x="9" y="9" width="11" height="11" rx="2" />
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 15V6a2 2 0 0 1 2-2h9" />
                                        </svg>
                                        Copiar enlace
                                    </button>
                                    <a href="{{ $whatsAppShareUrl }}" target="_blank" rel="noreferrer" class="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-300/20">
                                        <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
                                            <path d="M19.05 4.94A9.86 9.86 0 0 0 12 2a9.94 9.94 0 0 0-8.6 14.93L2 22l5.22-1.36A9.95 9.95 0 1 0 19.05 4.94Zm-7.04 15.4a8.3 8.3 0 0 1-4.24-1.16l-.3-.18-3.1.81.83-3.02-.2-.31a8.31 8.31 0 1 1 7 3.86Zm4.55-6.2c-.25-.13-1.47-.73-1.7-.81-.23-.08-.4-.13-.56.12-.17.25-.65.81-.8.98-.15.17-.29.19-.54.06-.25-.13-1.04-.38-1.99-1.21-.74-.66-1.24-1.47-1.39-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.02 2.61c.13.17 1.77 2.7 4.29 3.79.6.26 1.08.42 1.45.54.61.2 1.17.17 1.61.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29Z" />
                                        </svg>
                                        WhatsApp
                                    </a>
                                    <a href="{{ $facebookShareUrl }}" target="_blank" rel="noreferrer" class="inline-flex items-center justify-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20">
                                        <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
                                            <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.25-1.46 1.5-1.46H17V4.97c-.38-.05-1.17-.12-2.23-.12-2.2 0-3.71 1.34-3.71 3.81V11H8v3h3.06v8h2.44Z" />
                                        </svg>
                                        Facebook
                                    </a>
                                    <a href="{{ $xShareUrl }}" target="_blank" rel="noreferrer" class="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-stone-100 transition hover:bg-white/[0.1]">
                                        <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
                                            <path d="M18.9 3H21l-4.58 5.24L21.8 21h-4.87l-3.8-4.96L8.8 21H6.68l4.9-5.6L2.4 3h4.99l3.43 4.53L14.82 3h4.08Zm-1.71 16.54h1.16L6.77 4.37H5.52l11.67 15.17Z" />
                                        </svg>
                                        X
                                    </a>
                                    <a href="{{ $linkedinShareUrl }}" target="_blank" rel="noreferrer" class="inline-flex items-center justify-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-300/10 px-4 py-2 text-sm font-medium text-indigo-100 transition hover:bg-indigo-300/20">
                                        <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
                                            <path d="M6.94 8.5A1.56 1.56 0 1 1 6.94 5.38 1.56 1.56 0 0 1 6.94 8.5ZM5.56 9.75h2.77V18H5.56V9.75Zm4.5 0h2.65v1.13h.04c.37-.7 1.28-1.44 2.63-1.44 2.81 0 3.33 1.85 3.33 4.25V18h-2.77v-3.79c0-.9-.02-2.06-1.25-2.06-1.26 0-1.45.98-1.45 1.99V18h-2.77V9.75Z" />
                                        </svg>
                                        LinkedIn
                                    </a>
                                </div>
                                <div data-share-feedback class="mt-4 hidden rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
                                    Enlace copiado correctamente.
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            <section class="mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
                <div class="space-y-8">
                    <section class="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
                        <div class="flex flex-col gap-2">
                            <p class="text-xs uppercase tracking-[0.24em] text-amber-300">Narrativa del evento</p>
                            <h2 class="text-2xl font-semibold text-white">Todo lo que debes saber antes de asistir</h2>
                            <p class="max-w-3xl text-sm leading-7 text-stone-400">
                                Esta landing concentra el contexto del evento, sus datos operativos, la ubicacion y el acceso directo a compra.
                            </p>
                        </div>

                        @if ($event->summary)
                            <article class="prose prose-invert mt-8 max-w-none prose-headings:text-white prose-p:text-stone-300 prose-strong:text-white prose-a:text-sky-300 prose-li:text-stone-300">
                                {!! html_entity_decode((string) $event->summary, ENT_QUOTES | ENT_HTML5, 'UTF-8') !!}
                            </article>
                        @else
                            <div class="mt-8 rounded-[1.6rem] border border-dashed border-white/10 bg-[#0b1018]/70 px-5 py-8 text-sm leading-7 text-stone-400">
                                Este evento aun no tiene una descripcion editorial ampliada. Puedes seguir usando la informacion operativa y la seccion de boletos para compartirlo y venderlo.
                            </div>
                        @endif
                    </section>

                    @if ($googleMapsEmbedUrl)
                        <section class="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
                            <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <p class="text-xs uppercase tracking-[0.24em] text-sky-300">Mapa del evento</p>
                                    <h2 class="text-2xl font-semibold text-white">Ubicacion y referencia de llegada</h2>
                                </div>
                                @if ($googleMapsUrl)
                                    <a
                                        href="{{ $googleMapsUrl }}"
                                        target="_blank"
                                        rel="noreferrer"
                                        class="inline-flex items-center justify-center rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20"
                                    >
                                        Abrir en Google Maps
                                    </a>
                                @endif
                            </div>

                            <div class="mt-6 overflow-hidden rounded-[1.8rem] border border-white/10 bg-black/20">
                                <iframe
                                    title="Mapa del evento"
                                    src="{{ $googleMapsEmbedUrl }}"
                                    class="h-[360px] w-full border-0"
                                    loading="lazy"
                                    referrerpolicy="no-referrer-when-downgrade"
                                ></iframe>
                            </div>
                        </section>
                    @endif
                </div>

                <div class="space-y-8">
                    <section class="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8">
                        <div class="flex flex-col gap-2">
                            <p class="text-xs uppercase tracking-[0.24em] text-amber-300">Contexto operativo</p>
                            <h2 class="text-2xl font-semibold text-white">Ficha rapida del evento</h2>
                        </div>

                        <div class="mt-6 grid gap-4">
                            <div class="rounded-[1.4rem] border border-white/10 bg-[#0b1018]/72 p-5">
                                <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Organizacion</div>
                                <div class="mt-2 text-base font-semibold text-white">{{ $event->organization->name }}</div>
                            </div>
                            <div class="rounded-[1.4rem] border border-white/10 bg-[#0b1018]/72 p-5">
                                <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Slug publico</div>
                                <div class="mt-2 break-all text-sm font-medium text-stone-200">/{{ $event->organization->slug }}/{{ $event->slug }}</div>
                            </div>
                            <div class="rounded-[1.4rem] border border-white/10 bg-[#0b1018]/72 p-5">
                                <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Acceso comercial</div>
                                <div class="mt-2 text-sm leading-7 text-stone-300">
                                    {{ count($ticketTypes) > 0 ? 'La venta publica ya puede arrancar desde esta landing con las opciones activas del evento.' : 'La landing aun no tiene boletos activos, asi que por ahora funciona solo como ficha informativa.' }}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </section>

            <section id="tickets" class="mt-8 rounded-[2.2rem] border border-amber-300/20 bg-[linear-gradient(180deg,rgba(251,191,36,0.12)_0%,rgba(12,17,24,0.96)_18%,rgba(12,17,24,0.98)_100%)] p-6 shadow-2xl shadow-black/20 backdrop-blur sm:p-8 lg:p-10">
                <div class="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p class="text-xs uppercase tracking-[0.24em] text-amber-200">Compra tus tickets</p>
                        <h2 class="mt-2 text-3xl font-semibold text-white sm:text-4xl">Selecciona tus boletos</h2>
                        <p class="mt-3 max-w-3xl text-sm leading-7 text-stone-300 sm:text-base">
                            Ajusta cantidades, revisa el subtotal en tiempo real y pasa al checkout cuando tengas lista tu seleccion.
                        </p>
                    </div>
                    <div class="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/70 px-5 py-4 text-sm text-stone-300">
                        <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Venta publica</div>
                        <div class="mt-2 font-medium text-white">
                            {{ count($ticketTypes) > 0 ? 'Boletas activas listas para compra inmediata.' : 'Aun no hay boletas publicadas para este evento.' }}
                        </div>
                    </div>
                </div>

                @if ($ticketTypes->isNotEmpty())
                    <form method="POST" action="{{ route('public-events.checkout.store-cart', ['organizationSlug' => $event->organization->slug, 'eventSlug' => $event->slug]) }}" class="mt-8 grid gap-6 xl:grid-cols-[1.35fr_0.65fr] xl:items-start">
                        @csrf

                        <div class="space-y-4">
                            @foreach ($ticketTypes as $ticketType)
                                <article class="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/78 p-5 shadow-lg shadow-black/20 sm:p-6" data-ticket-card data-ticket-name="{{ $ticketType['name'] }}" data-ticket-price="{{ $ticketType['price'] }}">
                                    <div class="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_220px_300px] xl:items-center">
                                        <div class="min-w-0">
                                            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div class="min-w-0">
                                                    <h3 class="text-2xl font-semibold leading-tight text-white">{{ $ticketType['name'] }}</h3>
                                                    <div class="mt-3 flex flex-wrap items-center gap-3">
                                                        <div class="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                                                            <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Disponibilidad</div>
                                                            <div class="mt-1 text-sm font-medium text-stone-200">
                                                                {{ $ticketType['isSoldOut'] ? 'Agotado' : $ticketType['quantityAvailable'].' disponibles' }}
                                                            </div>
                                                        </div>
                                                        <div class="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-500">
                                                            {{ $ticketType['isSoldOut'] ? 'Sin cupos' : 'Compra activa' }}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div class="shrink-0 xl:hidden">
                                                    <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Precio</div>
                                                    <div class="mt-2 text-3xl font-semibold leading-none text-white">{{ $ticketType['priceLabel'] }}</div>
                                                </div>
                                            </div>

                                            <div class="mt-4 rounded-[1.2rem] border border-white/10 bg-black/10 px-4 py-4">
                                                <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Detalle</div>
                                                @if ($ticketType['description'])
                                                    <p class="mt-2 text-sm leading-7 text-stone-300">{{ $ticketType['description'] }}</p>
                                                @else
                                                    <p class="mt-2 text-sm leading-7 text-stone-500">
                                                        Esta opcion de compra corresponde a {{ strtolower($ticketType['name']) }} dentro de la oferta actual del evento.
                                                    </p>
                                                @endif
                                            </div>
                                        </div>

                                        <div class="hidden rounded-[1.4rem] border border-white/10 bg-black/20 px-5 py-6 text-center xl:block">
                                            <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Precio</div>
                                            <div class="mt-3 text-3xl font-semibold leading-none text-white">{{ $ticketType['priceLabel'] }}</div>
                                        </div>

                                        <div class="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">
                                            <div class="flex flex-col gap-3">
                                                <div class="flex items-center justify-between gap-3">
                                                    <div class="text-[11px] uppercase tracking-[0.24em] text-stone-500">Seleccion</div>
                                                    <div class="text-sm font-medium text-stone-200">Cantidad</div>
                                                </div>
                                                <div class="flex items-center justify-between gap-2">
                                                    <button type="button" class="ticket-dec inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-lg text-stone-100 transition hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40" {{ $ticketType['isSoldOut'] ? 'disabled' : '' }}>-</button>
                                                    <input type="number" min="0" max="{{ $ticketType['quantityAvailable'] }}" value="0" name="items[{{ $ticketType['id'] }}]" class="ticket-qty h-11 flex-1 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-center text-base font-semibold text-white outline-none" {{ $ticketType['isSoldOut'] ? 'disabled' : '' }}>
                                                    <button type="button" class="ticket-inc inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-lg text-stone-100 transition hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40" {{ $ticketType['isSoldOut'] ? 'disabled' : '' }}>+</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            @endforeach
                        </div>

                        <aside class="rounded-[1.9rem] border border-white/10 bg-[#0b1018]/86 p-6 shadow-lg shadow-black/20 xl:sticky xl:top-6">
                            <p class="text-xs uppercase tracking-[0.24em] text-amber-200">Resumen de compra</p>
                            <div id="ticket-selection-empty" class="mt-4 text-sm leading-7 text-stone-300">
                                Todavia no has seleccionado tickets. Ajusta cantidades para ver tu subtotal.
                            </div>
                            <div id="ticket-selection-list" class="mt-4 space-y-3"></div>
                            <div class="mt-6 border-t border-white/10 pt-5">
                                <div class="flex items-center justify-between text-sm text-stone-300">
                                    <span>Total tickets</span>
                                    <span id="ticket-selection-count">0</span>
                                </div>
                                <div class="mt-3 flex items-center justify-between text-lg font-semibold text-white">
                                    <span>Subtotal</span>
                                    <span id="ticket-selection-total">{{ $event->currency }} 0</span>
                                </div>
                            </div>
                            <button id="ticket-selection-checkout" type="submit" disabled class="mt-6 inline-flex w-full items-center justify-center rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60">
                                Ir al checkout
                            </button>
                            <p class="mt-3 text-xs leading-6 text-stone-400">
                                Tu seleccion se enviara al checkout para registrar la orden y continuar con el pago o la reserva.
                            </p>
                        </aside>
                    </form>
                @else
                    <div class="mt-8 rounded-[1.8rem] border border-dashed border-white/10 bg-[#0b1018]/70 px-5 py-10 text-center text-sm leading-7 text-stone-400">
                        El organizador todavia no ha configurado tickets para este evento.
                    </div>
                @endif
            </section>
        </main>

        @if ($ticketTypes->isNotEmpty())
            <script>
                (function () {
                    const ticketCards = Array.from(document.querySelectorAll('[data-ticket-card]'));
                    const selectionList = document.getElementById('ticket-selection-list');
                    const selectionEmpty = document.getElementById('ticket-selection-empty');
                    const selectionCount = document.getElementById('ticket-selection-count');
                    const selectionTotal = document.getElementById('ticket-selection-total');
                    const checkoutButton = document.getElementById('ticket-selection-checkout');
                    const currencyFormatter = new Intl.NumberFormat('es-CO', {
                        style: 'currency',
                        currency: '{{ $event->currency }}',
                        minimumFractionDigits: 0,
                    });

                    const renderSummary = () => {
                        const selectedItems = [];

                        ticketCards.forEach((card) => {
                            const qtyInput = card.querySelector('.ticket-qty');
                            const quantity = Number(qtyInput?.value || 0);
                            const price = Number(card.dataset.ticketPrice || 0);

                            if (quantity > 0) {
                                selectedItems.push({
                                    name: card.dataset.ticketName,
                                    quantity,
                                    subtotal: quantity * price,
                                });
                            }
                        });

                        selectionList.innerHTML = '';

                        const totalCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
                        const totalAmount = selectedItems.reduce((sum, item) => sum + item.subtotal, 0);

                        selectionCount.textContent = String(totalCount);
                        selectionTotal.textContent = currencyFormatter.format(totalAmount);
                        checkoutButton.disabled = totalCount === 0;

                        if (selectedItems.length === 0) {
                            selectionEmpty.classList.remove('hidden');
                            return;
                        }

                        selectionEmpty.classList.add('hidden');

                        selectedItems.forEach((item) => {
                            const row = document.createElement('div');
                            row.className = 'flex items-center justify-between rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-200';
                            row.innerHTML = `<div><div class="font-medium text-white">${item.name}</div><div class="text-stone-500">${item.quantity} ticket(s)</div></div><div class="font-semibold text-white">${currencyFormatter.format(item.subtotal)}</div>`;
                            selectionList.appendChild(row);
                        });
                    };

                    ticketCards.forEach((card) => {
                        const qtyInput = card.querySelector('.ticket-qty');
                        const decButton = card.querySelector('.ticket-dec');
                        const incButton = card.querySelector('.ticket-inc');
                        const max = Number(qtyInput?.max || 0);
                        const clampValue = (value) => Math.max(0, Math.min(max, Number(value || 0)));

                        decButton?.addEventListener('click', () => {
                            qtyInput.value = String(clampValue(Number(qtyInput.value || 0) - 1));
                            renderSummary();
                        });

                        incButton?.addEventListener('click', () => {
                            qtyInput.value = String(clampValue(Number(qtyInput.value || 0) + 1));
                            renderSummary();
                        });

                        qtyInput?.addEventListener('input', () => {
                            qtyInput.value = String(clampValue(qtyInput.value));
                            renderSummary();
                        });
                    });

                    renderSummary();
                })();
            </script>
        @endif

        <script>
            (function () {
                const nativeShareButtons = Array.from(document.querySelectorAll('[data-native-share]'));
                const copyLinkButton = document.querySelector('[data-copy-link]');
                const feedback = document.querySelector('[data-share-feedback]');
                const sharePayload = {
                    title: @json($event->name),
                    text: @json($metaDescription),
                    url: @json($canonicalUrl),
                };

                const showFeedback = (message) => {
                    if (!feedback) {
                        return;
                    }

                    feedback.textContent = message;
                    feedback.classList.remove('hidden');

                    window.clearTimeout(showFeedback.timeoutId);
                    showFeedback.timeoutId = window.setTimeout(() => {
                        feedback.classList.add('hidden');
                    }, 2600);
                };

                nativeShareButtons.forEach((button) => {
                    button.addEventListener('click', async () => {
                        if (navigator.share) {
                            try {
                                await navigator.share(sharePayload);
                                return;
                            } catch (error) {
                                if (error?.name === 'AbortError') {
                                    return;
                                }
                            }
                        }

                        if (navigator.clipboard?.writeText) {
                            await navigator.clipboard.writeText(sharePayload.url);
                            showFeedback('Enlace copiado para compartir.');
                        }
                    });
                });

                copyLinkButton?.addEventListener('click', async () => {
                    if (!navigator.clipboard?.writeText) {
                        return;
                    }

                    await navigator.clipboard.writeText(sharePayload.url);
                    showFeedback('Enlace copiado correctamente.');
                });
            })();
        </script>
    </body>
</html>
