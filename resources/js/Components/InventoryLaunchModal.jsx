import Modal from '@/Components/Modal';
import { FiAlertCircle, FiArrowUpRight, FiCalendar, FiCheckCircle, FiPackage } from 'react-icons/fi';

export default function InventoryLaunchModal({
    show,
    onClose,
    organizationId,
    events = [],
}) {
    const openInventory = (eventId) => {
        const url = route('inventory.summary', { organization: organizationId, event: eventId });
        window.open(url, '_blank', 'noopener,noreferrer');
        onClose();
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <div className="bg-[#0b1018] px-6 py-6 text-stone-100 sm:px-8 sm:py-8">
                <div className="rounded-[2rem] border border-amber-300/15 bg-[linear-gradient(135deg,rgba(245,158,11,0.12),rgba(255,255,255,0.03)_28%,rgba(11,16,24,0.96)_70%)] p-6">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Inventarios por evento</p>
                    <h3 className="mt-3 text-3xl font-semibold text-white">Selecciona primero el evento</h3>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-300">
                        Cada inventario es independiente. Antes de abrir la intranet administrativa debemos fijar el evento activo para cargar su contexto, su catálogo y sus movimientos.
                    </p>
                </div>

                <div className="mt-6 space-y-4">
                    {events.length === 0 && (
                        <div className="rounded-[1.6rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">
                            No hay eventos disponibles para abrir inventarios.
                        </div>
                    )}

                    {events.map((event) => (
                        <button
                            key={event.id}
                            type="button"
                            onClick={() => openInventory(event.id)}
                            className={`group flex w-full items-start justify-between gap-4 rounded-[1.8rem] border px-5 py-5 text-left transition hover:-translate-y-0.5 ${
                                event.inventory_exists
                                    ? 'border-emerald-300/20 bg-[linear-gradient(160deg,rgba(16,185,129,0.12),rgba(11,16,24,0.94)_62%)] hover:border-emerald-300/35 hover:bg-[linear-gradient(160deg,rgba(16,185,129,0.18),rgba(11,16,24,0.97)_60%)]'
                                    : 'border-amber-300/20 bg-[linear-gradient(160deg,rgba(245,158,11,0.12),rgba(11,16,24,0.94)_64%)] hover:border-amber-300/35 hover:bg-[linear-gradient(160deg,rgba(245,158,11,0.18),rgba(11,16,24,0.97)_62%)]'
                            }`}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`mt-0.5 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                                    event.inventory_exists
                                        ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                        : 'border-amber-300/20 bg-amber-300/10 text-amber-200'
                                }`}>
                                    {event.inventory_exists ? <FiCheckCircle className="h-4 w-4" /> : <FiAlertCircle className="h-4 w-4" />}
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="text-lg font-semibold text-white">{event.name}</div>
                                        <span className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.22em] ${
                                            event.inventory_exists
                                                ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                                : 'border-amber-300/20 bg-amber-300/10 text-amber-200'
                                        }`}>
                                            {event.inventory_exists ? 'Inventario listo' : 'Pendiente por crear'}
                                        </span>
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-3 text-xs uppercase tracking-[0.22em] text-stone-500">
                                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                                            <FiCalendar className="h-3.5 w-3.5" />
                                            {event.starts_at || 'Sin fecha'}
                                        </span>
                                        <span className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                                            {event.status}
                                        </span>
                                    </div>
                                    <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-300">
                                        {event.inventory_exists
                                            ? 'La intranet ya tiene inventario operativo para este evento. Puedes entrar y continuar con productos, movimientos, alertas y reportes.'
                                            : 'Este evento todavía no tiene inventario inicializado. En la intranet podrás crearlo y comenzar la configuración operativa desde cero.'}
                                    </p>
                                </div>
                            </div>

                            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border bg-white/[0.03] transition ${
                                event.inventory_exists
                                    ? 'border-emerald-300/20 text-emerald-200 group-hover:bg-emerald-300/10'
                                    : 'border-amber-300/20 text-amber-200 group-hover:bg-amber-300/10'
                            }`}>
                                <FiArrowUpRight className="h-4 w-4" />
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </Modal>
    );
}
