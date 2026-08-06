import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { buildToastOptions } from '@/lib/appToast';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import ToggleSwitch from '@/Components/ToggleSwitch';
import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { FiEdit3, FiKey, FiMail, FiPlus, FiRefreshCw, FiShield, FiUser, FiUsers } from 'react-icons/fi';

const statusMessages = {
    'organization-user-created': 'Usuario creado',
    'organization-user-updated': 'Usuario actualizado',
    'organization-user-role-updated': 'Rol actualizado',
    'organization-user-status-updated': 'Estado actualizado',
    'organization-user-password-reset-sent': 'Correo de reseteo enviado',
};

const filterOptions = [
    { value: 'all', label: 'Todos' },
    { value: 'admin', label: 'Admins' },
    { value: 'operario', label: 'Operarios' },
    { value: 'promotor', label: 'Promotores' },
    { value: 'socio', label: 'Socios' },
];

export default function Index({ auth, organization, users, roleOptions, filterOptions: serverFilterOptions, filters, status }) {
    const [editingUser, setEditingUser] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'operario',
    });

    const editForm = useForm({
        name: '',
        email: '',
    });

    useEffect(() => {
        if (!editingUser) {
            editForm.reset();
            editForm.clearErrors();

            return;
        }

        editForm.setData({
            name: editingUser.name,
            email: editingUser.email,
        });
    }, [editingUser]);

    const submit = (event) => {
        event.preventDefault();

        post(route('users.store'), {
            ...buildToastOptions({
                loading: 'Creando usuario...',
                preserveScroll: true,
                onSuccess: () => reset('name', 'email', 'password', 'password_confirmation', 'role'),
            }),
        });
    };

    const closeEditModal = () => setEditingUser(null);

    const submitEdit = (event) => {
        event.preventDefault();

        editForm.put(route('users.update', editingUser.id), {
            ...buildToastOptions({
                loading: 'Guardando cambios del usuario...',
                preserveScroll: true,
                onSuccess: () => closeEditModal(),
            }),
        });
    };

    const changeFilter = (role) => {
        router.get(route('users.index'), { role }, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const updateRole = (userId, role) => {
        router.patch(route('users.role.update', userId), { role }, {
            ...buildToastOptions({
                loading: 'Actualizando rol...',
                preserveScroll: true,
            }),
        });
    };

    const updateStatus = (userId, currentStatus) => {
        router.patch(route('users.status.update', userId), {
            status: currentStatus === 'active' ? 'inactive' : 'active',
        }, {
            ...buildToastOptions({
                loading: 'Actualizando estado...',
                preserveScroll: true,
            }),
        });
    };

    const sendPasswordReset = (userId) => {
        router.post(route('users.password-reset', userId), {}, {
            ...buildToastOptions({
                loading: 'Enviando correo de reseteo...',
                preserveScroll: true,
            }),
        });
    };

    const stats = [
        { label: 'Operarios', value: organization.users_count, icon: FiUsers },
        { label: 'Admins', value: organization.admins_count, icon: FiShield },
        { label: 'Slug tenant', value: organization.slug, icon: FiUser },
    ];

    const statusLabel = statusMessages[status] ?? null;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Operarios por organizacion</p>
                    <h2 className="text-2xl font-semibold text-white">Crea y administra usuarios internos del tenant</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Los admins de la organizacion pueden crear otros admins y usuarios internos con perfil operario, promotor o socio para distribuir la operacion del tenant.
                    </p>
                </div>
            }
        >
            <Head title="Usuarios" />

            <div className="space-y-6">
                <section className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
                    <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                        <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Team workspace</p>
                        <h3 className="mt-3 text-3xl font-semibold text-white">{organization.name}</h3>
                        <p className="mt-3 text-sm leading-7 text-stone-300">
                            Desde aqui controlas el equipo operativo que entra al dashboard de la organizacion.
                        </p>

                        <div className="mt-8 grid gap-4 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                            {stats.map((stat) => (
                                <div key={stat.label} className="rounded-[1.7rem] border border-white/10 bg-[#0b1018]/82 p-5">
                                    <stat.icon className="h-5 w-5 text-amber-300" />
                                    <p className="mt-4 text-3xl font-semibold text-white">{stat.value}</p>
                                    <p className="mt-2 text-sm text-stone-400">{stat.label}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 rounded-[1.8rem] border border-amber-300/20 bg-amber-300/10 p-5">
                            <p className="text-xs uppercase tracking-[0.24em] text-amber-200">Roles operativos</p>
                            <div className="mt-4 space-y-3 text-sm text-stone-200">
                                <div>owner: fundador de la organizacion, conserva control total del tenant y no se puede degradar desde este panel.</div>
                                <div>admin: gestiona organizacion, usuarios, eventos y pagos.</div>
                                <div>operario: ejecuta operacion diaria, validaciones, accesos y reportes operativos.</div>
                                <div>promotor: impulsa ventas, eventos y visibilidad comercial del tenant.</div>
                                <div>socio: consulta informacion clave y participa en el seguimiento comercial.</div>
                                <div>Los usuarios inactivos no pueden volver a iniciar sesion.</div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Nuevo usuario interno</p>
                                <h3 className="mt-3 text-2xl font-semibold text-white">Crear usuario interno</h3>
                            </div>
                        </div>

                        <form onSubmit={submit} className="mt-8 space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                <div>
                                    <InputLabel value="Nombre completo" />
                                    <div className="relative mt-2">
                                        <FiUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                        <TextInput
                                            value={data.name}
                                            onChange={(event) => setData('name', event.target.value)}
                                            className="pl-11"
                                            placeholder="Usuario Ticketera"
                                        />
                                    </div>
                                    <InputError message={errors.name} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel value="Correo" />
                                    <div className="relative mt-2">
                                        <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                        <TextInput
                                            type="email"
                                            value={data.email}
                                            onChange={(event) => setData('email', event.target.value)}
                                            className="pl-11"
                                            placeholder="usuario@tuorganizacion.com"
                                        />
                                    </div>
                                    <InputError message={errors.email} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel value="Rol" />
                                    <SelectInput
                                        value={data.role}
                                        onChange={(value) => setData('role', value)}
                                        options={roleOptions}
                                        icon={FiShield}
                                    />
                                    <InputError message={errors.role} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel value="Contrasena" />
                                    <PasswordInput
                                        name="password"
                                        value={data.password}
                                        onChange={(event) => setData('password', event.target.value)}
                                        icon={FiShield}
                                        placeholder="Minimo 8 caracteres"
                                    />
                                    <InputError message={errors.password} className="mt-2" />
                                </div>
                            </div>

                            <div className="max-w-md">
                                <InputLabel value="Confirmar contrasena" />
                                <PasswordInput
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(event) => setData('password_confirmation', event.target.value)}
                                    icon={FiShield}
                                    placeholder="Repite la contrasena"
                                />
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    <FiPlus className="h-4 w-4" />
                                    {processing ? 'Creando...' : 'Crear usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>

                <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Equipo actual</p>
                            <h3 className="mt-2 text-2xl font-semibold text-white">Usuarios internos de la organizacion</h3>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {(serverFilterOptions ?? filterOptions).map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => changeFilter(option.value)}
                                    className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.22em] transition ${
                                        filters.role === option.value
                                            ? 'border border-amber-300/30 bg-amber-300/15 text-amber-200'
                                            : 'border border-white/10 bg-white/[0.03] text-stone-400 hover:text-white'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6 overflow-visible rounded-[1.8rem] border border-white/10">
                        <div className="hidden grid-cols-[1.2fr_0.85fr_0.8fr_0.7fr_1.1fr] gap-4 bg-white/[0.03] px-4 py-3 text-xs uppercase tracking-[0.24em] text-stone-500 lg:grid">
                            <span>Usuario</span>
                            <span>Rol</span>
                            <span>Registro</span>
                            <span>Estado</span>
                            <span>Acciones</span>
                        </div>

                        {users.length === 0 && (
                            <div className="bg-[#0b1018]/55 px-6 py-10 text-center text-sm text-stone-400">
                                No hay usuarios para este filtro.
                            </div>
                        )}

                        {users.map((tenantUser) => (
                            <div
                                key={tenantUser.id}
                                className="relative grid gap-4 border-t border-white/10 bg-[#0b1018]/55 px-4 py-4 text-sm text-stone-200 lg:grid-cols-[1.2fr_0.85fr_0.8fr_0.7fr_1.1fr]"
                            >
                                <div>
                                    <div className="font-medium text-white">{tenantUser.name}</div>
                                    <div className="text-stone-500">{tenantUser.email}</div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {tenantUser.roles.map((role) => (
                                            <span key={role} className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-sky-200">
                                                {tenantUser.primary_role === role ? tenantUser.primary_role_label : role}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="relative z-20 max-w-[220px]">
                                        {tenantUser.can_change_role ? (
                                            <SelectInput
                                                value={tenantUser.primary_role}
                                                onChange={(value) => updateRole(tenantUser.id, value)}
                                                options={roleOptions}
                                                icon={FiShield}
                                                disabled={!tenantUser.can_change_role}
                                            />
                                        ) : (
                                            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-400">
                                                {tenantUser.primary_role_label}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center text-stone-400">{tenantUser.created_at}</div>

                                <div className="flex flex-col gap-3">
                                    <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                                        tenantUser.status === 'active'
                                            ? 'border border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                            : 'border border-rose-300/20 bg-rose-300/10 text-rose-200'
                                    }`}>
                                        {tenantUser.status === 'active' ? 'Activo' : 'Inactivo'}
                                    </span>
                                    <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                                        tenantUser.verified
                                            ? 'border border-sky-300/20 bg-sky-300/10 text-sky-200'
                                            : 'border border-amber-300/20 bg-amber-300/10 text-amber-200'
                                    }`}>
                                        {tenantUser.verified ? 'Verificado' : 'Pendiente'}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setEditingUser(tenantUser)}
                                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-2 text-xs uppercase tracking-[0.18em] text-stone-200 transition hover:bg-white/[0.09]"
                                    >
                                        <FiEdit3 className="h-3.5 w-3.5" />
                                        Editar
                                    </button>

                                    <ToggleSwitch
                                        checked={tenantUser.status === 'active'}
                                        onChange={() => updateStatus(tenantUser.id, tenantUser.status)}
                                        disabled={!tenantUser.can_toggle_status}
                                        onLabel="Activo"
                                        offLabel="Inactivo"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => sendPasswordReset(tenantUser.id)}
                                        className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-2 text-xs uppercase tracking-[0.18em] text-amber-100 transition hover:bg-amber-300/20"
                                    >
                                        <FiKey className="h-3.5 w-3.5" />
                                        Reset
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <Modal show={Boolean(editingUser)} onClose={closeEditModal} maxWidth="lg">
                <div className="bg-[#0d131c] p-6 text-stone-100">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Editar usuario</p>
                            <h3 className="mt-2 text-2xl font-semibold text-white">{editingUser?.name}</h3>
                        </div>
                    </div>

                    <form onSubmit={submitEdit} className="mt-6 space-y-5">
                        <div>
                            <InputLabel value="Nombre completo" />
                            <div className="relative mt-2">
                                <FiUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                <TextInput
                                    value={editForm.data.name}
                                    onChange={(event) => editForm.setData('name', event.target.value)}
                                    className="pl-11"
                                />
                            </div>
                            <InputError message={editForm.errors.name} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Correo" />
                            <div className="relative mt-2">
                                <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                <TextInput
                                    type="email"
                                    value={editForm.data.email}
                                    onChange={(event) => editForm.setData('email', event.target.value)}
                                    className="pl-11"
                                />
                            </div>
                            <InputError message={editForm.errors.email} className="mt-2" />
                        </div>

                        <div className="flex justify-end gap-3">
                            <SecondaryButton type="button" onClick={closeEditModal} className="rounded-2xl border-0 bg-white/10 px-4 py-3 text-stone-200 hover:bg-white/15">
                                Cerrar
                            </SecondaryButton>
                            <PrimaryButton disabled={editForm.processing} className="rounded-2xl px-4 py-3">
                                {editForm.processing ? (
                                    <>
                                        <FiRefreshCw className="mr-2 h-4 w-4 animate-spin" />
                                        Guardando...
                                    </>
                                ) : (
                                    'Guardar cambios'
                                )}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
