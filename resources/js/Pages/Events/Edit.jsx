import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { buildToastOptions } from '@/lib/appToast';
import EventForm from './Partials/EventForm';
import { Head, useForm } from '@inertiajs/react';

function extractStreetAddress(event) {
    const parts = String(event.address ?? '')
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean);

    const removableParts = new Set(
        [
            event.venue_name,
            event.city,
            event.department,
            event.country,
        ]
            .map((value) => String(value ?? '').trim())
            .filter(Boolean),
    );

    const streetParts = parts.filter((part) => !removableParts.has(part));

    if (streetParts.length > 0) {
        return streetParts.join(', ');
    }

    return event.address ?? '';
}

export default function Edit({ auth, event }) {
    const { data, setData, post, processing, errors, transform } = useForm({
        name: event.name ?? '',
        slug: event.slug ?? '',
        status: event.status ?? 'draft',
        visibility: event.visibility ?? 'public',
        summary: event.summary ?? '',
        venue_name: event.venue_name ?? '',
        location: event.location ?? '',
        street_address: extractStreetAddress(event),
        address: event.address ?? '',
        city: event.city ?? '',
        department: event.department ?? '',
        country: event.country ?? '',
        latitude: event.latitude ?? '',
        longitude: event.longitude ?? '',
        currency: event.currency ?? 'COP',
        starts_at: event.starts_at ?? '',
        ends_at: event.ends_at ?? '',
        sales_start_at: event.sales_start_at ?? '',
        sales_end_at: event.sales_end_at ?? '',
        cover_image: null,
        banner_image: null,
        ticket_types: event.ticket_types?.length
            ? event.ticket_types
            : [
                  {
                      id: null,
                      name: '',
                      description: '',
                      price: '',
                      quantity_total: '',
                      status: 'active',
                  },
              ],
    });

    const submit = (formEvent) => {
        formEvent.preventDefault();
        transform((currentData) => ({
            ...currentData,
            _method: 'put',
        }));
        post(route('events.update', event.id), {
            forceFormData: true,
            ...buildToastOptions({
                loading: `Guardando ${event.name}...`,
            }),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Modulo de eventos</p>
                    <h2 className="text-2xl font-semibold text-white">Actualiza la operacion de {event.name}</h2>
                </div>
            }
        >
            <Head title={`Editar ${event.name}`} />

            <div className="bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.16),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_34%),linear-gradient(180deg,#0c0a09_0%,#111827_100%)] py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <EventForm
                        data={data}
                        setData={setData}
                        errors={errors}
                        processing={processing}
                        onSubmit={submit}
                        submitLabel="Guardar cambios"
                        mode="edit"
                        existingImages={{
                            cover: event.cover_image_url,
                            banner: event.banner_image_url,
                        }}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
