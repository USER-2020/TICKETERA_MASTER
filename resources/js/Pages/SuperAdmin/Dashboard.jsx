import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const statusMessages = {
    'superadmin-user-status-updated': 'Estado de usuario actualizado',
    'superadmin-user-email-updated': 'Correo actualizado',
    'superadmin-organization-modules-updated': 'Modulos actualizados',
};

export default function Dashboard({ auth, stats, organizationSnapshot, users, status }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Backoffice Global</p>
                    <h2 className="text-2xl font-semibold text-white">Vista total de organizaciones y usuarios activos</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Un tablero central para monitorear el SaaS completo y auditar la actividad entre tenants.
                    </p>
                </div>
            }
        >
            <Head title="Super Admin Dashboard" />

            <div className="space-y-6">
                <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                    <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                        <div className="grid gap-4 md:grid-cols-2">
                            {stats.map((stat) => (
                                <div key={stat.label} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/82 p-5">
                                    <p className="text-sm text-stone-400">{stat.label}</p>
                                    <p className="mt-3 text-4xl font-semibold text-white">{stat.value}</p>
                                    <p className="mt-2 text-sm text-stone-500">{stat.hint}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 rounded-[1.6rem] border border-sky-300/15 bg-sky-300/10 p-4 text-sm text-sky-100">
                            Este dashboard no depende de una organizacion puntual. Sirve para monitorear el SaaS completo y auditar la actividad entre tenants.
                        </div>

                        {statusMessages[status] && (
                            <div className="mt-4 inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-emerald-200">
                                {statusMessages[status]}
                            </div>
                        )}
                    </section>

                    <section className="rounded-[2rem] border border-sky-300/20 bg-sky-300/10 p-8">
                        <p className="text-xs uppercase tracking-[0.28em] text-sky-200">Estado plataforma</p>
                        <h3 className="mt-3 text-2xl font-semibold text-white">Acceso rapido a tenants</h3>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-stone-300">
                            La gestion de modulos, owners y admins ya esta separada en un apartado propio de organizaciones.
                        </p>

                        <div className="mt-6 space-y-3">
                            {organizationSnapshot.map((organization) => (
                                <div key={organization.id} className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4 text-sm text-stone-200">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <div className="font-semibold text-white">{organization.name}</div>
                                            <div className="mt-1 text-xs uppercase tracking-[0.24em] text-stone-500">
                                                {organization.type} · {organization.status}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-semibold text-white">{organization.users_count}</div>
                                            <div className="text-xs text-stone-500">usuarios</div>
                                        </div>
                                    </div>

                                    <div className="mt-4 border-t border-white/10 pt-4">
                                        <div className="text-[11px] uppercase tracking-[0.24em] text-stone-500">Modulos visibles</div>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            {organization.modules.map((module) => (
                                                <div
                                                    key={module.key}
                                                    className={`inline-flex rounded-full px-3 py-1.5 text-[11px] uppercase tracking-[0.22em] ${
                                                        module.enabled
                                                            ? 'border border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                                            : 'border border-white/10 bg-white/[0.04] text-stone-400'
                                                    }`}
                                                >
                                                    {module.label}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link
                            href={route('super-admin.organizations.index')}
                            className="mt-6 inline-flex items-center justify-center rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-3 text-sm font-medium text-sky-100 transition hover:bg-sky-300/20"
                        >
                            Abrir gestion de organizaciones
                        </Link>
                    </section>
                </div>

                <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Usuarios activos</p>
                            <h3 className="mt-2 text-2xl font-semibold text-white">Ultimos admins registrados en organizaciones</h3>
                        </div>
                        <div className="text-sm text-stone-400">Aqui solo se listan admins y owners registrados con su organizacion. Los operarios no aparecen porque su gestion es interna.</div>
                    </div>

                    <div className="mt-6 overflow-hidden rounded-[1.8rem] border border-white/10">
                        <div className="grid grid-cols-[1.1fr_1.1fr_0.8fr_0.5fr] gap-4 bg-white/[0.03] px-4 py-3 text-xs uppercase tracking-[0.24em] text-stone-500">
                            <span>Usuario</span>
                            <span>Organizacion</span>
                            <span>Registro</span>
                            <span>Estado</span>
                        </div>
                        {users.map((tenantUser) => (
                            <div
                                key={tenantUser.id}
                                className="grid grid-cols-[1.1fr_1.1fr_0.8fr_0.5fr] gap-4 border-t border-white/10 bg-[#0b1018]/55 px-4 py-4 text-sm text-stone-200"
                            >
                                <div>
                                    <div className="font-medium text-white">{tenantUser.name}</div>
                                    <div className="text-stone-500">{tenantUser.email}</div>
                                </div>
                                <div className="flex items-center">{tenantUser.organization ?? 'Sin organizacion'}</div>
                                <div className="flex items-center text-stone-400">{tenantUser.created_at}</div>
                                <div className="flex items-center">
                                    <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                                        tenantUser.status === 'active'
                                            ? 'border border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                            : 'border border-rose-300/20 bg-rose-300/10 text-rose-200'
                                    }`}>
                                        {tenantUser.status === 'active' ? 'Activo' : 'Inactivo'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
