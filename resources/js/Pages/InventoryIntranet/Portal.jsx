import InventoryIntranetLayout from '@/Layouts/InventoryIntranetLayout';
import { Head, Link } from '@inertiajs/react';
import { FiArrowUpRight, FiCalendar, FiPackage } from 'react-icons/fi';

export default function Portal({ auth, organization, events }) {
    return (
        <InventoryIntranetLayout user={auth.user} organization={organization}>
            <Head title="Inventario por evento" />

            <div className="mx-auto max-w-6xl space-y-8">
                <section className="rounded-[2.4rem] border border-amber-300/15 bg-[linear-gradient(135deg,rgba(245,158,11,0.14),rgba(255,255,255,0.03)_24%,rgba(11,16,24,0.97)_68%)] p-8 shadow-[0_30px_90px_rgba(0,0,0,0.28)] xl:p-10">
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.28em] text-amber-200">
                        <FiPackage className="h-3.5 w-3.5" />
                        Intranet de inventario
                    </div>
                    <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight text-white xl:text-5xl">
                        Elige el evento correcto para abrir su operación aislada
                    </h1>
                    <p className="mt-5 max-w-3xl text-sm leading-8 text-stone-300 xl:text-[15px]">
                        Esta ruta queda como acceso secundario. En el flujo normal, ROOTS te pedirá primero seleccionar el evento desde el dashboard antes de abrir la intranet en una nueva pestaña.
                    </p>
                </section>

                <section className="grid gap-6 md:grid-cols-2">
                    {events.length === 0 && (
                        <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/[0.02] px-8 py-16 text-center text-stone-400 md:col-span-2">
                            No hay eventos disponibles para abrir inventarios.
                        </div>
                    )}

                    {events.map((event) => (
                        <Link
                            key={event.id}
                            href={event.inventory_url}
                            className="group rounded-[2rem] border border-white/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.05),rgba(11,16,24,0.96)_64%)] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.22)] transition hover:-translate-y-0.5 hover:border-amber-300/25 hover:bg-[linear-gradient(160deg,rgba(245,158,11,0.10),rgba(11,16,24,0.97)_62%)]"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-[1.2rem] border border-amber-300/20 bg-amber-300/10 text-amber-200">
                                    <FiPackage className="h-5 w-5" />
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-amber-200 transition group-hover:border-amber-300/20 group-hover:bg-amber-300/10">
                                    <FiArrowUpRight className="h-4 w-4" />
                                </div>
                            </div>

                            <div className="mt-7 text-[11px] uppercase tracking-[0.28em] text-amber-300">
                                {event.inventory_exists ? 'Inventario listo' : 'Pendiente por crear'}
                            </div>
                            <h2 className="mt-3 text-3xl font-semibold leading-tight text-white">{event.name}</h2>

                            <div className="mt-5 flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-stone-500">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                                    <FiCalendar className="h-3.5 w-3.5" />
                                    {event.starts_at || 'Sin fecha'}
                                </span>
                                <span className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                                    Evento {event.status}
                                </span>
                                <span className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                                    Inventario {event.inventory_exists ? event.inventory_status : 'sin crear'}
                                </span>
                            </div>
                        </Link>
                    ))}
                </section>
            </div>
        </InventoryIntranetLayout>
    );
}
