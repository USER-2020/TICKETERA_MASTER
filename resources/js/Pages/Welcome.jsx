import { Head, Link } from '@inertiajs/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
    FiActivity,
    FiArrowRight,
    FiCheckCircle,
    FiCreditCard,
    FiGrid,
    FiLayers,
    FiRadio,
    FiShield,
    FiSmartphone,
    FiUsers,
} from 'react-icons/fi';
import { useLayoutEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

export default function Welcome({ canLogin, canRegister, heroStats, modules, gateways }) {
    const rootRef = useRef(null);

    const showcaseCards = [
        {
            eyebrow: '01 Revenue Engine',
            title: 'Ventas, reservas y medios de pago en una sola columna operativa.',
            body: 'Cada organizacion controla sus propias credenciales, su conciliacion y su flujo comercial sin contaminar el contexto de otros tenants.',
            icon: FiCreditCard,
        },
        {
            eyebrow: '02 Access Control',
            title: 'QR scanning mobile-first para entradas, cortesias y check-ins en campo.',
            body: 'El equipo de acceso valida en tiempo real y deja trazabilidad lista para auditoria operativa por evento.',
            icon: FiSmartphone,
        },
        {
            eyebrow: '03 Tenant Ops',
            title: 'Backoffice modular para promotores, venues, marcas y aliados.',
            body: 'La plataforma separa configuracion, usuarios, reportes y operacion diaria con una arquitectura lista para crecer.',
            icon: FiLayers,
        },
    ];

    const editorialMetrics = [
        { value: '7', label: 'Gateways preparados', note: 'Wompi, Mercado Pago, PayU, Stripe, ePayco, PlaceToPay y PayPal', icon: FiCreditCard },
        { value: '1', label: 'Shared database', note: 'Multi-tenant con aislamiento por organization_id', icon: FiShield },
        { value: '24/7', label: 'Operacion continua', note: 'Venta, validacion y reporting en una sola experiencia', icon: FiActivity },
    ];

    const storySteps = [
        'La organizacion configura su tenant, branding y pasarelas privadas.',
        'El equipo publica eventos, tickets, cortesias y reglas de venta.',
        'El buyer journey se resuelve desde landing, checkout y emision QR.',
        'Operaciones valida accesos y backoffice consolida reportes en tiempo real.',
    ];

    useLayoutEffect(() => {
        const context = gsap.context(() => {
            gsap.set('[data-hero-item]', { opacity: 0, y: 40 });
            gsap.set('[data-panel-card]', { opacity: 0, y: 24, scale: 0.98 });
            gsap.set('[data-story-item]', { opacity: 0, y: 28 });

            gsap.timeline({ defaults: { ease: 'power3.out' } })
                .to('[data-hero-item]', {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    stagger: 0.12,
                })
                .to(
                    '[data-panel-card]',
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.9,
                        stagger: 0.1,
                    },
                    '-=0.55'
                );

            gsap.to('[data-orb-left]', {
                yPercent: -12,
                xPercent: 8,
                duration: 10,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            });

            gsap.to('[data-orb-right]', {
                yPercent: 10,
                xPercent: -6,
                duration: 12,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            });

            gsap.utils.toArray('[data-showcase-row]').forEach((row, index) => {
                gsap.fromTo(
                    row,
                    { opacity: 0, y: 60 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 1,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: row,
                            start: 'top 82%',
                        },
                        delay: index * 0.04,
                    }
                );
            });

            gsap.to('[data-editorial-panel]', {
                y: -38,
                ease: 'none',
                scrollTrigger: {
                    trigger: '[data-editorial-grid]',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                },
            });

            gsap.to('[data-story-item]', {
                opacity: 1,
                y: 0,
                duration: 0.9,
                stagger: 0.14,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '[data-story-section]',
                    start: 'top 78%',
                },
            });
        }, rootRef);

        return () => context.revert();
    }, []);

    return (
        <>
            <Head title="TIKETERA" />

            <div
                ref={rootRef}
                className="relative overflow-hidden bg-[#050816] text-stone-100"
            >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.14),_transparent_24%),radial-gradient(circle_at_85%_12%,_rgba(34,211,238,0.14),_transparent_22%),linear-gradient(180deg,#050816_0%,#090d1d_40%,#07070c_100%)]" />
                <div
                    data-orb-left
                    className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-amber-300/12 blur-3xl"
                />
                <div
                    data-orb-right
                    className="pointer-events-none absolute right-[-6rem] top-[28rem] h-80 w-80 rounded-full bg-cyan-300/12 blur-3xl"
                />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:92px_92px] opacity-20" />

                <div className="relative mx-auto max-w-7xl px-5 py-6 sm:px-6 lg:px-8">
                    <header
                        data-hero-item
                        className="flex flex-col gap-5 rounded-[2rem] border border-white/10 bg-white/[0.03] px-5 py-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-7"
                    >
                        <div>
                            <div className="text-[11px] uppercase tracking-[0.45em] text-amber-300">TIKETERA</div>
                            <div className="mt-2 max-w-xl text-sm text-stone-400">
                                Ticketing SaaS multi-tenant para experiencias en vivo, control de acceso y monetizacion operativa.
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {canLogin && (
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm text-stone-200 transition hover:bg-white/[0.08]"
                                >
                                    <FiRadio className="text-base" />
                                    Ingresar
                                </Link>
                            )}
                            {canRegister && (
                                <Link
                                    href={route('register')}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#f4b63f] px-5 py-2.5 text-sm font-semibold text-stone-950 transition hover:brightness-105"
                                >
                                    <FiArrowRight className="text-base" />
                                    Crear organizacion
                                </Link>
                            )}
                        </div>
                    </header>

                    <section className="grid min-h-[90vh] items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-14">
                        <div className="space-y-8">
                            <div
                                data-hero-item
                                className="inline-flex items-center gap-3 rounded-full border border-cyan-300/15 bg-cyan-300/10 px-4 py-2 text-[11px] uppercase tracking-[0.35em] text-cyan-200"
                            >
                                <FiGrid className="text-sm" />
                                Informative product landing
                            </div>

                            <div className="space-y-6">
                                <h1
                                    data-hero-item
                                    className="max-w-5xl text-5xl font-semibold leading-[0.92] text-white sm:text-6xl xl:text-[5.7rem]"
                                >
                                    Una ticketera con lenguaje de producto, control operativo y presencia de marca.
                                </h1>
                                <p
                                    data-hero-item
                                    className="max-w-2xl text-lg leading-8 text-stone-300"
                                >
                                    TIKETERA conecta onboarding multi-tenant, eventos, pagos, entradas QR y reporting en una experiencia editorial pensada para vender mejor y operar sin friccion.
                                </p>
                            </div>

                            <div
                                data-hero-item
                                className="flex flex-wrap gap-3"
                            >
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-stone-200"><FiCreditCard className="text-amber-300" />Pasarelas privadas por cliente</div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-stone-200"><FiSmartphone className="text-cyan-300" />Check-in mobile-first</div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-stone-200"><FiShield className="text-emerald-300" />Roles aislados por tenant</div>
                            </div>

                            <div
                                data-hero-item
                                className="grid gap-4 sm:grid-cols-3"
                            >
                                {heroStats.map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/10"
                                    >
                                        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-stone-500"><FiCheckCircle className="text-amber-300" />{item.label}</div>
                                        <div className="mt-3 text-3xl font-semibold text-white">{item.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative lg:pl-6">
                            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-amber-300/12 via-transparent to-cyan-300/12 blur-3xl" />
                            <div
                                data-editorial-panel
                                className="relative overflow-hidden rounded-[2.6rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_100%)] p-4 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
                            >
                                <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-[#0a0d18]/80 p-4">
                                    <div className="flex items-center justify-between rounded-[1.6rem] border border-white/10 bg-white/[0.03] px-4 py-4">
                                        <div>
                                            <div className="text-[11px] uppercase tracking-[0.28em] text-amber-300">Live orchestration</div>
                                            <div className="mt-2 text-xl font-semibold text-white">Panel operativo para venues y promotores</div>
                                        </div>
                                        <div className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-emerald-200">
                                            Online
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-[0.82fr_1.18fr]">
                                        <div className="space-y-4">
                                            {showcaseCards.map((card) => (
                                                <article
                                                    key={card.eyebrow}
                                                    data-panel-card
                                                    className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5"
                                                >
                                                    <div className="inline-flex rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-lg text-cyan-300">
                                                        <card.icon />
                                                    </div>
                                                    <div className="text-[11px] uppercase tracking-[0.28em] text-cyan-300">{card.eyebrow}</div>
                                                    <h2 className="mt-3 text-xl font-semibold leading-tight text-white">{card.title}</h2>
                                                    <p className="mt-3 text-sm leading-6 text-stone-400">{card.body}</p>
                                                </article>
                                            ))}
                                        </div>

                                        <div className="grid gap-4">
                                            <div className="rounded-[1.8rem] border border-white/10 bg-gradient-to-br from-cyan-300/10 to-transparent p-5">
                                                <div className="text-[11px] uppercase tracking-[0.28em] text-cyan-300">Realtime overview</div>
                                                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                                                        <div className="flex items-center gap-2 text-sm text-stone-400"><FiCreditCard className="text-cyan-300" />Ordenes activas</div>
                                                        <div className="mt-2 text-3xl font-semibold text-white">128</div>
                                                        <div className="mt-2 text-xs uppercase tracking-[0.24em] text-emerald-200">+12.4%</div>
                                                    </div>
                                                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                                                        <div className="flex items-center gap-2 text-sm text-stone-400"><FiRadio className="text-amber-300" />Check-ins hoy</div>
                                                        <div className="mt-2 text-3xl font-semibold text-white">2.4k</div>
                                                        <div className="mt-2 text-xs uppercase tracking-[0.24em] text-amber-200">Peak time</div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5">
                                                <div className="text-[11px] uppercase tracking-[0.28em] text-amber-300">Gateways stack</div>
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {gateways.map((gateway) => (
                                                        <span
                                                            key={gateway}
                                                            className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-stone-200"
                                                        >
                                                            {gateway}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        data-editorial-grid
                        className="grid gap-6 py-10 lg:grid-cols-[0.78fr_1.22fr]"
                    >
                        <div className="space-y-6">
                            <div className="text-[11px] uppercase tracking-[0.34em] text-stone-500">Why it feels premium</div>
                            <h2 className="max-w-md text-4xl font-semibold leading-tight text-white sm:text-5xl">
                                Un relato informativo, no solo una lista de features.
                            </h2>
                            <p className="max-w-md text-base leading-7 text-stone-400">
                                La landing presenta el producto como una plataforma lista para operar eventos reales: onboarding, venta, acceso, conciliacion y visibilidad del negocio.
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            {editorialMetrics.map((metric) => (
                                <article
                                    key={metric.label}
                                    data-showcase-row
                                    className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/10"
                                >
                                    <div className="inline-flex rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-lg text-amber-300">
                                        <metric.icon />
                                    </div>
                                    <div className="text-4xl font-semibold text-white">{metric.value}</div>
                                    <div className="mt-4 text-sm uppercase tracking-[0.24em] text-stone-500">{metric.label}</div>
                                    <p className="mt-4 text-sm leading-6 text-stone-400">{metric.note}</p>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="grid gap-5 py-10">
                        {modules.map((item, index) => (
                            <article
                                key={item}
                                data-showcase-row
                                className="grid gap-5 rounded-[2rem] border border-white/10 bg-white/[0.035] p-5 sm:grid-cols-[0.25fr_1fr_0.42fr] sm:items-center sm:p-7"
                            >
                                <div className="text-[11px] uppercase tracking-[0.35em] text-amber-300">
                                    Module {String(index + 1).padStart(2, '0')}
                                </div>
                                <div className="flex items-center gap-3 text-2xl font-semibold leading-tight text-white">
                                    <FiLayers className="shrink-0 text-cyan-300" />
                                    {item}
                                </div>
                                <div className="text-sm leading-6 text-stone-400">
                                    Diseñado para integrarse con el resto del journey del evento, no como un silo independiente.
                                </div>
                            </article>
                        ))}
                    </section>

                    <section
                        data-story-section
                        className="grid gap-8 py-14 lg:grid-cols-[0.72fr_1.28fr]"
                    >
                        <div className="space-y-5">
                            <div className="text-[11px] uppercase tracking-[0.34em] text-cyan-300">Operational story</div>
                            <h2 className="max-w-md text-4xl font-semibold leading-tight text-white sm:text-5xl">
                                Del onboarding del cliente al check-in del asistente.
                            </h2>
                            <p className="max-w-md text-base leading-7 text-stone-400">
                                El producto tiene una historia clara: configuracion, publicacion, venta, emision y validacion. Esa narrativa ayuda a convertir mejor y a explicar mejor el valor del SaaS.
                            </p>
                        </div>

                        <div className="grid gap-4">
                            {storySteps.map((step, index) => (
                                <div
                                    key={step}
                                    data-story-item
                                    className="grid gap-4 rounded-[2rem] border border-white/10 bg-black/20 p-5 sm:grid-cols-[0.12fr_0.88fr] sm:items-start sm:p-6"
                                >
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-sm font-semibold text-white">
                                        {index === 0 && <FiUsers />}
                                        {index === 1 && <FiLayers />}
                                        {index === 2 && <FiCreditCard />}
                                        {index === 3 && <FiRadio />}
                                    </div>
                                    <div>
                                        <div className="text-sm uppercase tracking-[0.28em] text-stone-500">Stage {index + 1}</div>
                                        <div className="mt-2 text-xl font-semibold text-white">{step}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="pb-14 pt-6">
                        <div className="rounded-[2.4rem] border border-white/10 bg-[linear-gradient(135deg,rgba(244,182,63,0.16)_0%,rgba(34,211,238,0.08)_100%)] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.35)] sm:p-8 lg:p-10">
                            <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
                                <div>
                                    <div className="text-[11px] uppercase tracking-[0.35em] text-stone-200">Ready to launch</div>
                                    <h2 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
                                        Una template profesional para vender la plataforma antes de vender el primer ticket.
                                    </h2>
                                    <p className="mt-5 max-w-2xl text-base leading-7 text-stone-200/80">
                                        Branding fuerte, narrativa clara, componentes premium y animacion con criterio. La landing ya puede funcionar como vitrina comercial del SaaS.
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                                    {canRegister && (
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-950 transition hover:brightness-95"
                                        >
                                            <FiArrowRight />
                                            Activar una organizacion
                                        </Link>
                                    )}
                                    {canLogin && (
                                        <Link
                                            href={route('login')}
                                            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-black/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-black/35"
                                        >
                                            <FiRadio />
                                            Entrar al producto
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
