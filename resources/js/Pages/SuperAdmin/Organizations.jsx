import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { buildToastOptions } from '@/lib/appToast';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import ToggleSwitch from '@/Components/ToggleSwitch';
import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const statusMessages = {
    'superadmin-user-status-updated': 'Estado de usuario actualizado',
    'superadmin-user-email-updated': 'Correo actualizado',
    'superadmin-organization-modules-updated': 'Modulos actualizados',
};

export default function Organizations({ auth, organizations, status }) {
    const [editingUser, setEditingUser] = useState(null);
    const emailForm = useForm({
        email: '',
    });

    useEffect(() => {
        if (!editingUser) {
            emailForm.reset();
            emailForm.clearErrors();

            return;
        }

        emailForm.setData({
            email: editingUser.email,
        });
    }, [editingUser]);

    const updateUserStatus = (userId, currentStatus) => {
        router.patch(route('super-admin.users.status.update', userId), {
            status: currentStatus === 'active' ? 'inactive' : 'active',
        }, {
            ...buildToastOptions({
                loading: 'Actualizando estado global...',
                preserveScroll: true,
            }),
        });
    };

    const submitEmailUpdate = (event) => {
        event.preventDefault();

        emailForm.patch(route('super-admin.users.email.update', editingUser.id), {
            ...buildToastOptions({
                loading: 'Guardando correo del usuario...',
                preserveScroll: true,
                onSuccess: () => setEditingUser(null),
            }),
        });
    };

    const toggleOrganizationModule = (organization, moduleKey) => {
        const enabledModules = organization.modules
            .filter((module) => module.enabled)
            .map((module) => module.key);

        const modules = enabledModules.includes(moduleKey)
            ? enabledModules.filter((key) => key !== moduleKey)
            : [...enabledModules, moduleKey];

        router.patch(route('super-admin.organizations.modules.update', organization.id), {
            modules,
        }, {
            ...buildToastOptions({
                loading: 'Actualizando modulos de la organizacion...',
                preserveScroll: true,
            }),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={(
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Gestion global</p>
                    <h2 className="text-2xl font-semibold text-white">Organizaciones, modulos y admins</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Desde aqui el super admin habilita modulos por tenant y administra los usuarios owner o admin de cada organizacion.
                    </p>
                </div>
            )}
        >
            <Head title="Super Admin Organizaciones" />

            <div className="space-y-6">
                {statusMessages[status] && (
                    <div className="inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-emerald-200">
                        {statusMessages[status]}
                    </div>
                )}

                <section className="rounded-[2rem] border border-sky-300/20 bg-sky-300/10 p-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-sky-200">Tenants activos</p>
                            <h3 className="mt-3 text-2xl font-semibold text-white">Autorizaciones por organizacion</h3>
                        </div>
                        <div className="max-w-xl text-sm leading-7 text-stone-300">
                            Este panel separa la operacion del SaaS por tenant para que el acceso a modulos como Inventarios no quede escondido en el dashboard general.
                        </div>
                    </div>

                    <div className="mt-6 space-y-3">
                        {organizations.map((organization) => (
                            <div key={organization.id} className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4 text-sm text-stone-200">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <div className="font-semibold text-white">{organization.name}</div>
                                        <div className="mt-1 text-xs uppercase tracking-[0.24em] text-stone-500">
                                            {organization.type} · {organization.status}
                                        </div>
                                        <div className="mt-2 text-xs text-stone-400">Slug publico: /{organization.slug}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-semibold text-white">{organization.users_count}</div>
                                        <div className="text-xs text-stone-500">usuarios</div>
                                    </div>
                                </div>
                                <div className="mt-4 border-t border-white/10 pt-4">
                                    <div className="text-[11px] uppercase tracking-[0.24em] text-stone-500">Modulos habilitados</div>
                                    <div className="mt-3 grid gap-2 xl:grid-cols-2">
                                        {organization.modules.map((module) => (
                                            <div key={module.key} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="font-medium text-white">{module.label}</div>
                                                        <div className="mt-1 text-xs leading-6 text-stone-500">{module.description}</div>
                                                        <div className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.22em] ${
                                                            module.enabled
                                                                ? 'border border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                                                : 'border border-white/10 bg-white/[0.04] text-stone-400'
                                                        }`}>
                                                            {module.enabled ? 'Activo' : 'Inactivo'}
                                                        </div>
                                                    </div>
                                                    <ToggleSwitch
                                                        checked={module.enabled}
                                                        onChange={() => toggleOrganizationModule(organization, module.key)}
                                                        onLabel="Activo"
                                                        offLabel="Inactivo"
                                                        className="shrink-0"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-4 border-t border-white/10 pt-4">
                                    <div className="text-[11px] uppercase tracking-[0.24em] text-stone-500">Admins de la organizacion</div>
                                    <div className="mt-3 space-y-2">
                                        {organization.admins.length > 0 ? (
                                            organization.admins.map((admin) => (
                                                <div key={admin.id} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
                                                    <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                                                        <div>
                                                            <div className="font-medium text-white">{admin.name}</div>
                                                            <div className="text-xs text-stone-500">{admin.email}</div>
                                                            <div className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.22em] ${
                                                                admin.status === 'active'
                                                                    ? 'border border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                                                    : 'border border-rose-300/20 bg-rose-300/10 text-rose-200'
                                                            }`}>
                                                                {admin.status === 'active' ? 'Activo' : 'Inactivo'}
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            <ToggleSwitch
                                                                checked={admin.status === 'active'}
                                                                onChange={() => updateUserStatus(admin.id, admin.status)}
                                                                onLabel="Activo"
                                                                offLabel="Inactivo"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingUser(admin)}
                                                                className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-[11px] uppercase tracking-[0.2em] text-sky-100 transition hover:bg-sky-300/20"
                                                            >
                                                                Editar correo
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="rounded-xl border border-dashed border-white/10 px-3 py-3 text-xs text-stone-500">
                                                Sin admins asociados todavia
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <Modal show={Boolean(editingUser)} onClose={() => setEditingUser(null)} maxWidth="lg">
                <div className="bg-[#0d131c] p-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-sky-300">Edicion global</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">Actualizar correo del usuario</h3>
                    <p className="mt-2 text-sm text-stone-400">Disponible solo para admins registrados con su organizacion.</p>

                    <form onSubmit={submitEmailUpdate} className="mt-6 space-y-5">
                        <div>
                            <InputLabel value="Correo" />
                            <TextInput
                                type="email"
                                value={emailForm.data.email}
                                onChange={(event) => emailForm.setData('email', event.target.value)}
                                className="mt-2"
                                placeholder="admin@organizacion.com"
                            />
                            <InputError message={emailForm.errors.email} className="mt-2" />
                        </div>

                        <div className="flex justify-end gap-3">
                            <SecondaryButton type="button" onClick={() => setEditingUser(null)} className="rounded-2xl border-0 bg-white/10 px-4 py-3 text-stone-200 hover:bg-white/15">
                                Cerrar
                            </SecondaryButton>
                            <PrimaryButton disabled={emailForm.processing} className="rounded-2xl px-4 py-3">
                                {emailForm.processing ? 'Guardando...' : 'Guardar correo'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
