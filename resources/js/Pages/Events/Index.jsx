import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { copyToClipboardWithToast, buildToastOptions } from '@/lib/appToast';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { FiCalendar, FiCopy, FiEdit, FiEye, FiExternalLink, FiImage, FiMapPin, FiPlus, FiTrash } from 'react-icons/fi';

const statusLabels = {
    draft: 'Borrador',
    published: 'Publicado',
    archived: 'Archivado',
};

const visibilityLabels = {
    public: 'Publico',
    private: 'Privado',
    hidden: 'Oculto',
};

export default function Index({ auth, events, status }) {
    const [copiedEventId, setCopiedEventId] = useState(null);

    const deleteEvent = (event) => {
        if (window.confirm(`Se eliminara "${event.name}". Esta accion no se puede deshacer.`)) {
            router.delete(route('events.destroy', event.id), buildToastOptions({
                loading: `Eliminando ${event.name}...`,
                preserveScroll: true,
            }));
        }
    };

    const copyPublicUrl = async (event) => {
        if (!event.public_url) {
            return;
        }

        const copied = await copyToClipboardWithToast(event.public_url, {
            success: 'Enlace publico copiado.',
        });

        if (copied) {
            setCopiedEventId(event.id);
            window.setTimeout(() => setCopiedEventId((current) => (current === event.id ? null : current)), 2200);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Gestion por organizacion</p>
                    <h2 className="text-2xl font-semibold text-white">Administra tu catalogo de eventos</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Una vista moderna para crear, iterar y operar eventos dentro del tenant sin salir del workspace.
                    </p>
                </div>
            }
        >
            <Head title="Eventos" />

            <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Pipeline de eventos</p>
                        <h3 className="mt-3 text-3xl font-semibold text-white">Cada organizacion opera su propio calendario</h3>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-300">
                            Desde aqui puedes crear, ajustar y preparar eventos antes de conectar tickets, ordenes,
                            validaciones QR, asistentes y reportes.
                        </p>
                    </div>

                    <Link
                        href={route('events.create')}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200"
                    >
                        <FiPlus className="h-4 w-4" />
                        Crear evento
                    </Link>
                </div>

                <div className="mt-8 grid gap-5">
                    {events.length === 0 ? (
                        <div className="rounded-[2rem] border border-dashed border-white/15 bg-[#0b1018]/75 p-10 text-center">
                            <FiCalendar className="mx-auto h-10 w-10 text-amber-300" />
                            <h4 className="mt-4 text-2xl font-semibold text-white">Todavia no hay eventos</h4>
                            <p className="mt-3 text-sm text-stone-400">
                                Crea el primero para comenzar a organizar la operacion comercial y de acceso de tu tenant.
                            </p>
                        </div>
                    ) : (
                        events.map((event) => (
                            <article
                                key={event.id}
                                className="grid gap-5 rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-6 shadow-2xl shadow-black/10 lg:grid-cols-[0.9fr_1.25fr_0.95fr_0.8fr]"
                            >
                                <div className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-white/[0.03]">
                                    {event.cover_image_url ? (
                                        <img
                                            src={event.cover_image_url}
                                            alt={event.name}
                                            className="h-full min-h-[180px] w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex min-h-[180px] items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.18),_transparent_45%),linear-gradient(180deg,#10151d_0%,#0b1018_100%)] text-stone-500">
                                            <div className="flex flex-col items-center gap-3 text-sm">
                                                <FiImage className="h-8 w-8 text-amber-300" />
                                                <span>Sin portada</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-amber-200">
                                            {statusLabels[event.status] ?? event.status}
                                        </span>
                                        <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-sky-200">
                                            {visibilityLabels[event.visibility] ?? event.visibility}
                                        </span>
                                    </div>
                                    <h4 className="mt-4 text-2xl font-semibold text-white">{event.name}</h4>
                                    {event.public_url ? (
                                        <div className="mt-3 space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => copyPublicUrl(event)}
                                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20"
                                                >
                                                    <FiCopy className="h-4 w-4" />
                                                    {copiedEventId === event.id ? 'Enlace copiado' : 'Copiar enlace'}
                                                </button>
                                                <a
                                                    href={event.public_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-stone-100 transition hover:border-white/20 hover:bg-white/10"
                                                >
                                                    <FiExternalLink className="h-4 w-4" />
                                                    Ver pagina publica
                                                </a>
                                            </div>
                                            <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
                                                SEO y redes: esta URL ya entrega `canonical`, Open Graph, Twitter Cards y datos estructurados.
                                                {event.share_image_label ? ` Imagen activa: ${event.share_image_label}.` : ' Sube banner o portada para compartir con imagen.'}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-2 text-sm text-stone-500">
                                            Publica el evento para habilitar su URL compartible.
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-3 text-sm text-stone-300">
                                    <div className="flex items-center gap-3">
                                        <FiCalendar className="h-4 w-4 text-amber-300" />
                                        <span>{event.starts_at ?? 'Fecha por definir'}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiMapPin className="h-4 w-4 text-amber-300" />
                                        <span>{event.venue_name || event.location || event.city || 'Venue sin definir'}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiMapPin className="h-4 w-4 text-sky-300" />
                                        <span>{[event.city, event.country].filter(Boolean).join(', ') || 'Ubicacion sin detalle'}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiEye className="h-4 w-4 text-amber-300" />
                                        <span>Ventas: {event.sales_window}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiImage className="h-4 w-4 text-sky-300" />
                                        <span>{event.share_image_label ? `Imagen social: ${event.share_image_label}` : 'Imagen social sin configurar'}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <FiCalendar className="h-4 w-4 text-emerald-300" />
                                        <span>Tickets activos: {event.ticket_types_count}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 lg:items-end">
                                    <Link
                                        href={route('events.edit', event.id)}
                                        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-stone-100 transition hover:border-white/20 hover:bg-white/10"
                                    >
                                        <FiEdit className="h-4 w-4" />
                                        Editar
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => deleteEvent(event)}
                                        className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-300/20 bg-rose-300/10 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-300/15"
                                    >
                                        <FiTrash className="h-4 w-4" />
                                        Eliminar
                                    </button>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </section>
        </AuthenticatedLayout>
    );
}
