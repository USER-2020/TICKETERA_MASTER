import Modal from '@/Components/Modal';
import { FiArrowUpRight, FiCalendar, FiCheckCircle, FiShield } from 'react-icons/fi';

export default function CheckinLaunchModal({
    show,
    onClose,
    organizationId,
    events = [],
}) {
    const openCheckins = (eventId) => {
        const url = route('checkins.index', { organization: organizationId, event: eventId });
        window.open(url, '_blank', 'noopener,noreferrer');
        onClose();
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <div className="bg-[#0b1018] px-6 py-6 text-stone-100 sm:px-8 sm:py-8">
                <div className="rounded-[2rem] border border-sky-300/15 bg-[linear-gradient(135deg,rgba(56,189,248,0.12),rgba(255,255,255,0.03)_28%,rgba(11,16,24,0.96)_70%)] p-6">
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Check-ins por evento</p>
                    <h3 className="mt-3 text-3xl font-semibold text-white">Selecciona el evento que vas a operar</h3>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-300">
                        La validacion QR siempre trabaja sobre el contexto de un evento especifico. Abre la operacion correcta para escanear, validar y auditar tickets sin mezclar accesos.
                    </p>
                </div>

                <div className="mt-6 space-y-4">
                    {events.length === 0 && (
                        <div className="rounded-[1.6rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">
                            No hay eventos disponibles para abrir el modulo de check-ins.
                        </div>
                    )}

                    {events.map((event) => (
                        <button
                            key={event.id}
                            type="button"
                            onClick={() => openCheckins(event.id)}
                            className="group flex w-full items-start justify-between gap-4 rounded-[1.8rem] border border-sky-300/20 bg-[linear-gradient(160deg,rgba(56,189,248,0.12),rgba(11,16,24,0.94)_64%)] px-5 py-5 text-left transition hover:-translate-y-0.5 hover:border-sky-300/35 hover:bg-[linear-gradient(160deg,rgba(56,189,248,0.18),rgba(11,16,24,0.97)_62%)]"
                        >
                            <div className="flex items-start gap-4">
                                <div className="mt-0.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-300/20 bg-sky-300/10 text-sky-200">
                                    <FiCheckCircle className="h-4 w-4" />
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="text-lg font-semibold text-white">{event.name}</div>
                                        <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-sky-200">
                                            QR y validacion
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
                                        Entra al modulo de check-ins para escanear QR, validar con codigo manual y auditar accesos del evento seleccionado.
                                    </p>
                                </div>
                            </div>

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-300/20 bg-white/[0.03] text-sky-200 transition group-hover:bg-sky-300/10">
                                <FiArrowUpRight className="h-4 w-4" />
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </Modal>
    );
}
