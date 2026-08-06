import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { buildToastOptions } from '@/lib/appToast';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import { Head, useForm } from '@inertiajs/react';
import { FiActivity, FiBriefcase, FiCalendar, FiCreditCard, FiGlobe, FiMail, FiSave, FiUsers } from 'react-icons/fi';

const accountTypes = [
    { value: 'promotor', label: 'Promotor' },
    { value: 'venue', label: 'Venue' },
    { value: 'marca', label: 'Marca' },
    { value: 'sociedad', label: 'Sociedad' },
    { value: 'aliado', label: 'Aliado' },
    { value: 'organizador', label: 'Organizador' },
];

const statusOptions = [
    { value: 'active', label: 'Activa' },
    { value: 'inactive', label: 'Inactiva' },
];

export default function Edit({ auth, organization, status }) {
    const { data, setData, patch, processing, errors, recentlySuccessful } = useForm({
        name: organization.name ?? '',
        legal_name: organization.legal_name ?? '',
        type: organization.type ?? 'organizador',
        status: organization.status ?? 'active',
        support_email: organization.support_email ?? '',
        currency: organization.currency ?? 'COP',
        timezone: organization.timezone ?? 'America/Bogota',
    });

    const submit = (event) => {
        event.preventDefault();
        patch(route('organization.update'), buildToastOptions({
            loading: 'Guardando datos de la organizacion...',
        }));
    };

    const stats = [
        { label: 'Usuarios activos', value: organization.users_count, icon: FiUsers },
        { label: 'Eventos creados', value: organization.events_count, icon: FiCalendar },
        { label: 'Gateways listos', value: organization.gateways_count, icon: FiCreditCard },
    ];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Cuenta de organizacion</p>
                    <h2 className="text-2xl font-semibold text-white">Configura tu operacion tenant y datos comerciales</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Unifica identidad, parametros base y configuracion operativa desde una sola vista de cuenta.
                    </p>
                </div>
            }
        >
            <Head title="Organizacion" />

            <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
                <section className="space-y-6 rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                    <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Workspace tenant</p>
                        <h3 className="mt-3 text-3xl font-semibold text-white">{organization.name}</h3>
                        <p className="mt-3 max-w-lg text-sm leading-7 text-stone-300">
                            Administra la identidad de la organizacion, sus ajustes base y la configuracion que luego
                            alimenta los modulos de eventos, pagos y accesos.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                        {stats.map((stat) => (
                            <div key={stat.label} className="rounded-[1.7rem] border border-white/10 bg-[#0b1018]/80 p-5">
                                <stat.icon className="h-5 w-5 text-amber-300" />
                                <p className="mt-4 text-3xl font-semibold text-white">{stat.value}</p>
                                <p className="mt-2 text-sm text-stone-400">{stat.label}</p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-[1.8rem] border border-amber-300/20 bg-amber-300/10 p-5">
                        <p className="text-xs uppercase tracking-[0.24em] text-amber-200">Resumen operativo</p>
                        <div className="mt-4 space-y-3 text-sm text-stone-200">
                            <div className="flex items-center gap-3">
                                <FiBriefcase className="h-4 w-4 text-amber-300" />
                                <span>Slug publico: {organization.slug}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FiActivity className="h-4 w-4 text-amber-300" />
                                <span>Estado actual: {organization.status === 'active' ? 'Activa' : 'Inactiva'}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FiGlobe className="h-4 w-4 text-amber-300" />
                                <span>Base operativa: {organization.currency} / {organization.timezone}</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-[2rem] border border-white/10 bg-[#0c1118]/88 p-8 shadow-2xl shadow-black/20">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Ajustes de cuenta</p>
                            <h3 className="mt-3 text-2xl font-semibold text-white">Informacion principal de la organizacion</h3>
                        </div>
                    </div>

                    <form onSubmit={submit} className="mt-8 space-y-6">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <InputLabel value="Nombre comercial" />
                                <TextInput
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    className="mt-2"
                                    placeholder="Tiketera Live"
                                />
                                <InputError message={errors.name} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel value="Razon social" />
                                <TextInput
                                    value={data.legal_name}
                                    onChange={(event) => setData('legal_name', event.target.value)}
                                    className="mt-2"
                                    placeholder="Tiketera SAS"
                                />
                                <InputError message={errors.legal_name} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel value="Tipo de cuenta" />
                                <SelectInput value={data.type} onChange={(value) => setData('type', value)} options={accountTypes} icon={FiBriefcase} />
                                <InputError message={errors.type} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel value="Estado" />
                                <SelectInput value={data.status} onChange={(value) => setData('status', value)} options={statusOptions} icon={FiActivity} />
                                <InputError message={errors.status} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel value="Email de soporte" />
                                <div className="relative mt-2">
                                    <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                    <TextInput
                                        type="email"
                                        value={data.support_email}
                                        onChange={(event) => setData('support_email', event.target.value)}
                                        className="pl-11"
                                        placeholder="soporte@tudominio.com"
                                    />
                                </div>
                                <InputError message={errors.support_email} className="mt-2" />
                            </div>

                            <div>
                                <InputLabel value="Moneda base" />
                                <div className="relative mt-2">
                                    <FiCreditCard className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                    <TextInput
                                        value={data.currency}
                                        onChange={(event) => setData('currency', event.target.value.toUpperCase())}
                                        className="pl-11 uppercase"
                                        maxLength={3}
                                        placeholder="COP"
                                    />
                                </div>
                                <InputError message={errors.currency} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel value="Zona horaria operativa" />
                            <div className="relative mt-2">
                                <FiGlobe className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                <TextInput
                                    value={data.timezone}
                                    onChange={(event) => setData('timezone', event.target.value)}
                                    className="pl-11"
                                    placeholder="America/Bogota"
                                />
                            </div>
                            <InputError message={errors.timezone} className="mt-2" />
                        </div>

                        <div className="flex flex-col gap-4 rounded-[1.8rem] border border-white/10 bg-white/[0.03] px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
                            <p className="max-w-2xl text-sm leading-7 text-stone-400">
                                Estos ajustes se usan como base para eventos, ordenes, pagos y futuras integraciones por tenant.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                <FiSave className="h-4 w-4" />
                                {processing ? 'Guardando...' : 'Guardar cambios'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
