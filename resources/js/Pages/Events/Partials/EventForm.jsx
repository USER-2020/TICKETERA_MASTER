import { useEffect, useRef, useState } from 'react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import RichTextInput from '@/Components/RichTextInput';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import { colombiaDepartments } from '@/lib/colombiaDepartments';
import { FiCalendar, FiEye, FiFileText, FiImage, FiMapPin, FiPlus, FiSave, FiTag, FiTrash } from 'react-icons/fi';

const statusOptions = [
    { value: 'draft', label: 'Borrador' },
    { value: 'published', label: 'Publicado' },
    { value: 'archived', label: 'Archivado' },
];

const visibilityOptions = [
    { value: 'public', label: 'Publico' },
    { value: 'private', label: 'Privado' },
    { value: 'hidden', label: 'Oculto' },
];

const ticketStatusOptions = [
    { value: 'active', label: 'Activo' },
    { value: 'inactive', label: 'Inactivo' },
];

function slugify(value) {
    return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function buildComposedAddress(data) {
    return [
        data.venue_name,
        data.street_address,
        data.city,
        data.department,
        data.country,
    ].filter(Boolean).join(', ');
}

function buildMapEmbedUrl(query) {
    if (!query) {
        return null;
    }

    return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

function buildMapExternalUrl(query) {
    if (!query) {
        return null;
    }

    return `https://www.google.com/maps?q=${encodeURIComponent(query)}`;
}

export default function EventForm({ data, setData, errors, processing, onSubmit, submitLabel, mode = 'create', existingImages = {} }) {
    const [coverPreview, setCoverPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const lastAutoSlugRef = useRef(data.slug ?? '');

    useEffect(() => {
        if (!data.cover_image) {
            setCoverPreview(null);

            return undefined;
        }

        const previewUrl = URL.createObjectURL(data.cover_image);
        setCoverPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [data.cover_image]);

    useEffect(() => {
        if (!data.banner_image) {
            setBannerPreview(null);

            return undefined;
        }

        const previewUrl = URL.createObjectURL(data.banner_image);
        setBannerPreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [data.banner_image]);

    const composedAddress = buildComposedAddress(data);
    const mapEmbedUrl = buildMapEmbedUrl(composedAddress);
    const mapExternalUrl = buildMapExternalUrl(composedAddress);

    const handleNameChange = (event) => {
        const nextName = event.target.value;
        const nextSlug = slugify(nextName);
        const currentSlug = data.slug ?? '';
        const shouldSyncSlug = currentSlug === '' || currentSlug === lastAutoSlugRef.current;

        if (shouldSyncSlug) {
            lastAutoSlugRef.current = nextSlug;
            setData((currentData) => ({
                ...currentData,
                name: nextName,
                slug: nextSlug,
            }));

            return;
        }

        setData('name', nextName);
    };

    const handleSlugChange = (event) => {
        const nextSlug = slugify(event.target.value);
        setData('slug', nextSlug);
    };

    const updateTicketType = (index, field, value) => {
        setData('ticket_types', data.ticket_types.map((ticketType, ticketIndex) => (
            ticketIndex === index
                ? { ...ticketType, [field]: value }
                : ticketType
        )));
    };

    const addTicketType = () => {
        setData('ticket_types', [
            ...data.ticket_types,
            {
                id: null,
                name: '',
                description: '',
                price: '',
                quantity_total: '',
                status: 'active',
            },
        ]);
    };

    const removeTicketType = (index) => {
        setData('ticket_types', data.ticket_types.filter((_, ticketIndex) => ticketIndex !== index));
    };

    return (
        <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-[2rem] border border-white/10 bg-[#10151d]/85 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Configuracion principal</p>
                    <h3 className="text-2xl font-semibold text-white">
                        {mode === 'edit' ? 'Actualiza la ficha del evento' : 'Crea un evento listo para publicar'}
                    </h3>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    <div className="md:col-span-2">
                        <InputLabel value="Nombre del evento" />
                        <TextInput
                            value={data.name}
                            onChange={handleNameChange}
                            className="mt-2"
                            placeholder="Festival Electronico de Bogota"
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Slug publico" />
                        <div className="relative mt-2">
                            <FiTag className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                            <TextInput
                                value={data.slug}
                                onChange={handleSlugChange}
                                className="pl-11"
                                placeholder="festival-electronico-bogota"
                            />
                        </div>
                        <InputError message={errors.slug} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Moneda" />
                        <TextInput
                            value={data.currency}
                            onChange={(event) => setData('currency', event.target.value.toUpperCase())}
                            className="mt-2 uppercase"
                            maxLength={3}
                            placeholder="COP"
                        />
                        <InputError message={errors.currency} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Estado" />
                        <SelectInput value={data.status} onChange={(value) => setData('status', value)} options={statusOptions} icon={FiCalendar} />
                        <InputError message={errors.status} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Visibilidad" />
                        <SelectInput value={data.visibility} onChange={(value) => setData('visibility', value)} options={visibilityOptions} icon={FiEye} />
                        <InputError message={errors.visibility} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Venue" />
                        <div className="relative mt-2">
                            <FiMapPin className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                            <TextInput
                                value={data.venue_name}
                                onChange={(event) => setData('venue_name', event.target.value)}
                                className="pl-11"
                                placeholder="Centro de Eventos TIKETERA"
                            />
                        </div>
                        <InputError message={errors.venue_name} className="mt-2" />
                    </div>

                    <div className="md:col-span-2">
                        <InputLabel value="Direccion" />
                        <div className="relative mt-2">
                            <FiMapPin className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                            <TextInput
                                value={data.street_address}
                                onChange={(event) => setData('street_address', event.target.value)}
                                className="pl-11"
                                placeholder="Cra 7 # 71-21"
                            />
                        </div>
                        <InputError message={errors.address} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Ciudad" />
                        <TextInput
                            value={data.city}
                            onChange={(event) => setData('city', event.target.value)}
                            className="mt-2"
                            placeholder="Bogota"
                        />
                        <InputError message={errors.city} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Departamento" />
                        <div className="mt-2">
                            <TextInput
                                value={data.department}
                                onChange={(event) => setData('department', event.target.value)}
                                className=""
                                placeholder="Caldas"
                                list="colombia-departments"
                            />
                            <datalist id="colombia-departments">
                                {colombiaDepartments.map((department) => (
                                    <option key={department} value={department} />
                                ))}
                            </datalist>
                        </div>
                        <p className="mt-2 text-xs leading-6 text-stone-500">
                            Sugerencia: usa el nombre oficial del departamento para mejorar la precisión de la búsqueda.
                        </p>
                        <InputError message={errors.department} className="mt-2" />
                    </div>

                    <input type="hidden" value={data.country || 'Colombia'} readOnly />
                    <input type="hidden" value={composedAddress} readOnly />

                    <div className="md:col-span-2 rounded-[1.6rem] border border-sky-300/15 bg-sky-300/[0.06] p-5">
                        <div className="text-xs uppercase tracking-[0.24em] text-sky-200">Dirección para mapa</div>
                        <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-300">
                            La dirección final se arma manualmente con venue, dirección, ciudad, departamento y país. Ese texto se guarda y luego Google Maps lo usa tal cual.
                        </p>

                        <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-sm text-stone-400">
                            Dirección compuesta: <span className="text-stone-200">{composedAddress || 'Aún sin datos suficientes para armar la dirección.'}</span>
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <InputLabel value="Resumen comercial" />
                        <div className="relative mt-2">
                            <FiFileText className="pointer-events-none absolute left-4 top-4 z-10 text-stone-500" />
                            <RichTextInput
                                value={data.summary}
                                onChange={(nextValue) => setData('summary', nextValue)}
                                className="pl-7"
                                placeholder="Describe el evento, el concepto, highlights y cualquier detalle que ayude a la venta."
                            />
                        </div>
                        <InputError message={errors.summary} className="mt-2" />
                    </div>
                </div>
            </section>

            <section className="space-y-6">
                <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/20">
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Fechas operativas</p>
                    <div className="mt-6 space-y-5">
                        <div>
                            <InputLabel value="Inicio del evento" />
                            <TextInput
                                type="datetime-local"
                                value={data.starts_at}
                                onChange={(event) => setData('starts_at', event.target.value)}
                                className="mt-2"
                            />
                            <InputError message={errors.starts_at} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Fin del evento" />
                            <TextInput
                                type="datetime-local"
                                value={data.ends_at}
                                onChange={(event) => setData('ends_at', event.target.value)}
                                className="mt-2"
                            />
                            <InputError message={errors.ends_at} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Inicio de ventas" />
                            <TextInput
                                type="datetime-local"
                                value={data.sales_start_at}
                                onChange={(event) => setData('sales_start_at', event.target.value)}
                                className="mt-2"
                            />
                            <InputError message={errors.sales_start_at} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Fin de ventas" />
                            <TextInput
                                type="datetime-local"
                                value={data.sales_end_at}
                                onChange={(event) => setData('sales_end_at', event.target.value)}
                                className="mt-2"
                            />
                            <InputError message={errors.sales_end_at} className="mt-2" />
                        </div>
                    </div>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/20">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Opciones de compra</p>
                            <p className="mt-2 text-sm leading-7 text-stone-300">
                                Define los tipos de ticket que apareceran en la landing publica del evento.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={addTicketType}
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20"
                        >
                            <FiPlus className="h-4 w-4" />
                            Agregar ticket
                        </button>
                    </div>

                    <div className="mt-6 space-y-4">
                        {data.ticket_types.map((ticketType, index) => (
                            <div key={ticketType.id ?? `new-${index}`} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/60 p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="text-sm font-semibold text-white">Ticket #{index + 1}</div>
                                    {data.ticket_types.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeTicketType(index)}
                                            className="inline-flex items-center gap-2 rounded-full border border-rose-300/20 bg-rose-300/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-rose-100 transition hover:bg-rose-300/20"
                                        >
                                            <FiTrash className="h-3.5 w-3.5" />
                                            Quitar
                                        </button>
                                    )}
                                </div>

                                <div className="mt-5 grid gap-4 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                        <InputLabel value="Nombre del ticket" />
                                        <TextInput
                                            value={ticketType.name}
                                            onChange={(event) => updateTicketType(index, 'name', event.target.value)}
                                            className="mt-2"
                                            placeholder="General, VIP, Early Bird"
                                        />
                                        <InputError message={errors[`ticket_types.${index}.name`]} className="mt-2" />
                                    </div>

                                    <div className="md:col-span-2">
                                        <InputLabel value="Descripcion" />
                                        <TextInput
                                            value={ticketType.description}
                                            onChange={(event) => updateTicketType(index, 'description', event.target.value)}
                                            className="mt-2"
                                            placeholder="Incluye acceso, zona o beneficios del ticket"
                                        />
                                        <InputError message={errors[`ticket_types.${index}.description`]} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel value="Precio" />
                                        <TextInput
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={ticketType.price}
                                            onChange={(event) => updateTicketType(index, 'price', event.target.value)}
                                            className="mt-2"
                                            placeholder="120000"
                                        />
                                        <InputError message={errors[`ticket_types.${index}.price`]} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel value="Cantidad disponible" />
                                        <TextInput
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={ticketType.quantity_total}
                                            onChange={(event) => updateTicketType(index, 'quantity_total', event.target.value)}
                                            className="mt-2"
                                            placeholder="500"
                                        />
                                        <InputError message={errors[`ticket_types.${index}.quantity_total`]} className="mt-2" />
                                    </div>

                                    <div className="md:col-span-2">
                                        <InputLabel value="Estado comercial" />
                                        <SelectInput
                                            value={ticketType.status}
                                            onChange={(value) => updateTicketType(index, 'status', value)}
                                            options={ticketStatusOptions}
                                            icon={FiTag}
                                        />
                                        <InputError message={errors[`ticket_types.${index}.status`]} className="mt-2" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/20">
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Ubicación en mapa</p>
                    <div className="mt-6">
                        {mapEmbedUrl ? (
                            <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/20">
                                <iframe
                                    title="Mapa del evento"
                                    src={mapEmbedUrl}
                                    className="h-72 w-full border-0"
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                                <div className="flex flex-col gap-3 border-t border-white/10 bg-black/20 px-4 py-4 text-sm text-stone-300 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <div className="font-medium text-white">Vista previa del mapa</div>
                                        <div className="mt-1 text-stone-400">
                                            {composedAddress}
                                        </div>
                                    </div>

                                    {mapExternalUrl && (
                                        <a
                                            href={mapExternalUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-stone-200 transition hover:bg-white/[0.08]"
                                        >
                                            Ver en Google Maps
                                        </a>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-[#0b1018]/55 px-5 py-10 text-center text-sm leading-7 text-stone-400">
                                Completa venue, dirección, ciudad o país para mostrar la ubicación del evento en el mapa.
                            </div>
                        )}
                    </div>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/20">
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Imagenes del evento</p>
                    <div className="mt-6 space-y-5">
                        <div>
                            <InputLabel value="Portada para cards" />
                            <div className="mt-2 rounded-[1.4rem] border border-dashed border-white/15 bg-[#0b1018]/65 p-4">
                                {(coverPreview || existingImages.cover) && (
                                    <div className="mb-4 overflow-hidden rounded-[1rem] border border-white/10 bg-black/20">
                                        <img
                                            src={coverPreview ?? existingImages.cover}
                                            alt={coverPreview ? 'Nueva portada seleccionada' : 'Portada actual'}
                                            className="h-44 w-full object-cover"
                                        />
                                        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-black/25 px-4 py-3 text-xs text-stone-300">
                                            <span>{coverPreview ? 'Vista previa nueva' : 'Portada actual'}</span>
                                            {data.cover_image && <span className="truncate text-stone-400">{data.cover_image.name}</span>}
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 text-sm text-stone-300">
                                    <FiImage className="h-4 w-4 text-amber-300" />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) => setData('cover_image', event.target.files[0] ?? null)}
                                        className="block w-full text-sm text-stone-300 file:mr-4 file:rounded-full file:border-0 file:bg-amber-300 file:px-4 file:py-2 file:font-semibold file:text-stone-950"
                                    />
                                </div>
                            </div>
                            <InputError message={errors.cover_image} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Banner para landing" />
                            <div className="mt-2 rounded-[1.4rem] border border-dashed border-white/15 bg-[#0b1018]/65 p-4">
                                {(bannerPreview || existingImages.banner) && (
                                    <div className="mb-4 overflow-hidden rounded-[1rem] border border-white/10 bg-black/20">
                                        <img
                                            src={bannerPreview ?? existingImages.banner}
                                            alt={bannerPreview ? 'Nuevo banner seleccionado' : 'Banner actual'}
                                            className="h-44 w-full object-cover"
                                        />
                                        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-black/25 px-4 py-3 text-xs text-stone-300">
                                            <span>{bannerPreview ? 'Vista previa nueva' : 'Banner actual'}</span>
                                            {data.banner_image && <span className="truncate text-stone-400">{data.banner_image.name}</span>}
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 text-sm text-stone-300">
                                    <FiImage className="h-4 w-4 text-sky-300" />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(event) => setData('banner_image', event.target.files[0] ?? null)}
                                        className="block w-full text-sm text-stone-300 file:mr-4 file:rounded-full file:border-0 file:bg-sky-300 file:px-4 file:py-2 file:font-semibold file:text-stone-950"
                                    />
                                </div>
                            </div>
                            <InputError message={errors.banner_image} className="mt-2" />
                        </div>
                    </div>
                </div>

                <div className="rounded-[2rem] border border-amber-300/20 bg-amber-300/10 p-8">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-200">Listo para crecer</p>
                    <p className="mt-3 text-sm leading-7 text-stone-200">
                        Este evento queda preparado para conectar luego tickets, cortesias, ordenes, check-ins QR y reportes por
                        organizacion.
                    </p>

                    <button
                        type="submit"
                        disabled={processing}
                        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        <FiSave className="h-4 w-4" />
                        {processing ? 'Guardando...' : submitLabel}
                    </button>
                </div>
            </section>
        </form>
    );
}
