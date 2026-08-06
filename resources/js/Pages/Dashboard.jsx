import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InventoryLaunchModal from '@/Components/InventoryLaunchModal';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { FiArrowUpRight, FiCalendar, FiLayers, FiPackage, FiUsers } from 'react-icons/fi';

export default function Dashboard({ auth, stats, workstreams }) {
    const [showInventoryLaunchModal, setShowInventoryLaunchModal] = useState(false);
    const canAccessInventories = auth.user.can_access_inventories;
    const inventoryLaunchEvents = auth.user.inventory_launch_events ?? [];
    const quickPanels = [
        {
            title: 'Eventos activos',
            copy: 'Crea y publica experiencias con control total por organizacion.',
            icon: FiCalendar,
        },
        {
            title: 'Equipo y roles',
            copy: 'Administra accesos, permisos y operacion interna del tenant.',
            icon: FiUsers,
        },
        {
            title: 'Modulos escalables',
            copy: 'Base lista para pagos, tickets QR, ordenes y reportes avanzados.',
            icon: FiLayers,
        },
        ...(canAccessInventories
            ? [
                  {
                      title: 'Inventarios',
                      copy: 'Entra al control de stock, activos y movimientos operativos de la organizacion.',
                      icon: FiPackage,
                      onClick: () => setShowInventoryLaunchModal(true),
                  },
              ]
            : []),
    ];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Operacion SaaS</p>
                    <h2 className="text-2xl font-semibold text-white">Centro de control de {auth.user.organization?.name}</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Una vista ejecutiva del tenant para entender crecimiento, actividad y proximos frentes de operacion.
                    </p>
                </div>
            }
        >
            <Head title="Dashboard SaaS" />

            <div className="space-y-6">
                <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
                    <div className="rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.04),rgba(255,255,255,0.015))] p-8 shadow-2xl shadow-black/20">
                        <div className="flex flex-col gap-3">
                            <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Snapshot del tenant</p>
                            <h3 className="text-3xl font-semibold text-white">Todo el negocio del evento, en un solo workspace</h3>
                            <p className="max-w-2xl text-sm leading-7 text-stone-400">
                                Desde este panel puedes ver la base operativa y luego conectar ventas, check-ins QR,
                                asistentes, cortesias y reportes sin salir de la organizacion.
                            </p>
                        </div>

                        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            {stats.map((stat) => (
                                <div key={stat.label} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/85 p-5">
                                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">{stat.label}</p>
                                    <p className="mt-4 text-4xl font-semibold text-white">{stat.value}</p>
                                    <p className="mt-3 text-sm leading-6 text-stone-400">{stat.hint}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-[2rem] border border-amber-300/20 bg-amber-300/10 p-8">
                        <p className="text-xs uppercase tracking-[0.28em] text-amber-200">Rol actual</p>
                        <h3 className="mt-3 text-2xl font-semibold text-white">
                            {auth.user.roles?.join(', ') || 'Sin rol asignado'}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-stone-300">
                            Tu espacio esta listo para crecer por modulos y mantener el aislamiento entre tenants.
                        </p>

                        <div className="mt-6 space-y-3">
                            {workstreams.slice(0, 3).map((item) => (
                                <div key={item} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-200">
                                    {item}
                                </div>
                            ))}
                            {canAccessInventories && (
                                <button
                                    type="button"
                                    onClick={() => setShowInventoryLaunchModal(true)}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100 transition hover:border-emerald-300/35 hover:bg-emerald-300/15"
                                >
                                    <span>Inventarios habilitado para esta organizacion</span>
                                    <FiArrowUpRight className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </div>
                </section>

                <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Roadmap inicial</p>
                                <h3 className="mt-3 text-2xl font-semibold text-white">Siguientes frentes del workspace</h3>
                            </div>
                            <FiArrowUpRight className="h-5 w-5 text-amber-300" />
                        </div>

                        <div className="mt-6 space-y-3">
                            {workstreams.map((item, index) => (
                                <div key={item} className="flex items-start gap-4 rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-4 py-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-300/10 text-sm font-semibold text-amber-200">
                                        {index + 1}
                                    </div>
                                    <div className="text-sm leading-7 text-stone-300">{item}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
                        {quickPanels.map((panel) => (
                            panel.onClick ? (
                                <button
                                    key={panel.title}
                                    type="button"
                                    onClick={panel.onClick}
                                    className="block rounded-[1.8rem] border border-emerald-300/20 bg-[linear-gradient(135deg,rgba(16,185,129,0.12),rgba(11,16,24,0.88))] p-6 shadow-2xl shadow-black/10 transition hover:border-emerald-300/35 hover:bg-[linear-gradient(135deg,rgba(16,185,129,0.18),rgba(11,16,24,0.92))]"
                                >
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-200">
                                            <panel.icon className="h-5 w-5" />
                                        </div>
                                        <FiArrowUpRight className="h-5 w-5 text-emerald-200" />
                                    </div>
                                    <h4 className="mt-5 text-xl font-semibold text-white">{panel.title}</h4>
                                    <p className="mt-3 text-sm leading-7 text-stone-300">{panel.copy}</p>
                                </button>
                            ) : (
                                <article key={panel.title} className="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/80 p-6 shadow-2xl shadow-black/10">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-amber-300">
                                        <panel.icon className="h-5 w-5" />
                                    </div>
                                    <h4 className="mt-5 text-xl font-semibold text-white">{panel.title}</h4>
                                    <p className="mt-3 text-sm leading-7 text-stone-400">{panel.copy}</p>
                                </article>
                            )
                        ))}
                    </div>
                </section>
            </div>

            <InventoryLaunchModal
                show={showInventoryLaunchModal}
                onClose={() => setShowInventoryLaunchModal(false)}
                organizationId={auth.user.organization?.id}
                events={inventoryLaunchEvents}
            />
        </AuthenticatedLayout>
    );
}
