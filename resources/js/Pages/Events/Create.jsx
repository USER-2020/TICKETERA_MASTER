import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { buildToastOptions } from '@/lib/appToast';
import EventForm from './Partials/EventForm';
import { Head, useForm } from '@inertiajs/react';

export default function Create({ auth, organizationDefaults }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        slug: '',
        status: 'draft',
        visibility: 'public',
        summary: '',
        venue_name: '',
        location: '',
        street_address: '',
        address: '',
        city: '',
        department: '',
        country: 'Colombia',
        latitude: '',
        longitude: '',
        currency: organizationDefaults.currency ?? 'COP',
        starts_at: '',
        ends_at: '',
        sales_start_at: '',
        sales_end_at: '',
        cover_image: null,
        banner_image: null,
        ticket_types: [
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

    const submit = (event) => {
        event.preventDefault();
        post(route('events.store'), {
            forceFormData: true,
            ...buildToastOptions({
                loading: 'Creando evento...',
            }),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Modulo de eventos</p>
                    <h2 className="text-2xl font-semibold text-white">Crea nuevos eventos dentro de tu organizacion</h2>
                </div>
            }
        >
            <Head title="Crear evento" />

            <div className="bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.16),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_34%),linear-gradient(180deg,#0c0a09_0%,#111827_100%)] py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <EventForm
                        data={data}
                        setData={setData}
                        errors={errors}
                        processing={processing}
                        onSubmit={submit}
                        submitLabel="Crear evento"
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
