import AppToaster from '@/Components/AppToaster';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function Guest({
    children,
    title = 'Operacion segura para organizaciones de eventos',
    description = 'Configura tu tenant, vende entradas y controla accesos desde una experiencia moderna y centralizada.',
    eyebrow = 'Acceso TIKETERA',
}) {
    const highlights = [
        'Onboarding multi-tenant por organizacion',
        'Cobros y conciliacion por cliente',
        'Tickets QR y check-in operativo',
    ];

    return (
        <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(250,204,21,0.18),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.16),_transparent_30%),linear-gradient(180deg,#0b0a09_0%,#171311_54%,#0d1318_100%)] text-stone-100">
            <AppToaster />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-30" />
            <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                    <section className="hidden lg:block">
                        <Link href="/" className="inline-flex items-center gap-4">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-2xl shadow-black/20 backdrop-blur">
                                <ApplicationLogo className="h-12 w-12 fill-current text-amber-300" />
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-[0.4em] text-amber-300">TIKETERA</p>
                                <p className="mt-1 text-sm text-stone-400">Ticketing SaaS para equipos de alto volumen</p>
                            </div>
                        </Link>

                        <div className="mt-16 max-w-xl">
                            <p className="text-xs uppercase tracking-[0.35em] text-sky-300">{eyebrow}</p>
                            <h1 className="mt-5 text-5xl font-semibold leading-tight text-white">{title}</h1>
                            <p className="mt-6 text-lg leading-8 text-stone-300">{description}</p>
                        </div>

                        <div className="mt-10 grid gap-4">
                            {highlights.map((item, index) => (
                                <div
                                    key={item}
                                    className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/[0.06] px-5 py-4 backdrop-blur"
                                >
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Modulo {index + 1}</p>
                                        <p className="mt-1 text-base text-stone-100">{item}</p>
                                    </div>
                                    <div className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-amber-200">
                                        Ready
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="relative">
                        <div className="absolute -inset-4 rounded-[2.25rem] bg-gradient-to-br from-amber-400/10 via-transparent to-sky-400/10 blur-2xl" />
                        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/35 shadow-2xl shadow-black/40 backdrop-blur-xl">
                            <div className="border-b border-white/10 px-6 py-5 sm:px-8">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.32em] text-amber-300">{eyebrow}</p>
                                        <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
                                        <p className="mt-2 max-w-lg text-sm leading-6 text-stone-400">{description}</p>
                                    </div>
                                    <Link
                                        href="/"
                                        className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-200 transition hover:bg-white/10 sm:inline-flex"
                                    >
                                        Inicio
                                    </Link>
                                </div>
                            </div>

                            <div className="px-6 py-6 sm:px-8 sm:py-8">{children}</div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
