import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import GatewayCard from './Partials/GatewayCard';
import { Head } from '@inertiajs/react';
import { FiCheckCircle, FiCreditCard, FiShield } from 'react-icons/fi';

export default function Index({ auth, organization, gateways, status }) {
    const metrics = [
        { label: 'Gateways disponibles', value: gateways.length, icon: FiCreditCard },
        { label: 'Gateways activos', value: organization.gateways_enabled_count, icon: FiCheckCircle },
        { label: 'Default actual', value: organization.default_gateway ?? 'Sin definir', icon: FiShield },
    ];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Pasarelas por organizacion</p>
                    <h2 className="text-2xl font-semibold text-white">Configura credenciales privadas y entornos de cobro</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        Cada tenant administra sus propias llaves cifradas, su entorno de trabajo y su pasarela principal sin mezclarse con otras organizaciones.
                    </p>
                </div>
            }
        >
            <Head title="Pasarelas de pago" />

            <div className="space-y-6">
                <section className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
                    <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                        <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Tenant billing workspace</p>
                        <h3 className="mt-3 text-3xl font-semibold text-white">{organization.name}</h3>
                        <p className="mt-3 text-sm leading-7 text-stone-300">
                            Centraliza la configuracion de recaudo, define un gateway principal y prepara la base para el futuro checkout real por evento y orden.
                        </p>

                        <div className="mt-8 grid gap-4 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                            {metrics.map((metric) => (
                                <div key={metric.label} className="rounded-[1.7rem] border border-white/10 bg-[#0b1018]/82 p-5">
                                    <metric.icon className="h-5 w-5 text-amber-300" />
                                    <p className="mt-4 text-3xl font-semibold text-white">{metric.value}</p>
                                    <p className="mt-2 text-sm text-stone-400">{metric.label}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 rounded-[1.8rem] border border-amber-300/20 bg-amber-300/10 p-5">
                            <p className="text-xs uppercase tracking-[0.24em] text-amber-200">Aislamiento tenant</p>
                            <div className="mt-4 space-y-3 text-sm text-stone-200">
                                <div>Slug organizacion: {organization.slug}</div>
                                <div>Default actual: {organization.default_gateway ?? 'Aun no configurado'}</div>
                                <div>Credenciales guardadas cifradas y separadas por `organization_id`.</div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                        <div className="flex flex-col gap-3">
                            <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Stack de pagos</p>
                            <h3 className="text-2xl font-semibold text-white">Gateways listos para configurar</h3>
                            <p className="text-sm leading-7 text-stone-400">
                                Puedes activar Wompi, Mercado Pago, PayU, Stripe, ePayco, PlaceToPay y PayPal con credenciales propias por cliente.
                            </p>
                        </div>

                        <div className="mt-8 grid gap-4">
                            {gateways.map((gateway) => (
                                <div key={gateway.key} className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] px-4 py-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <div>
                                            <div className="font-medium text-white">{gateway.label}</div>
                                            <div className="mt-1 text-sm text-stone-500">{gateway.headline}</div>
                                        </div>
                                        <div className="text-xs uppercase tracking-[0.24em] text-stone-500">
                                            {gateway.is_enabled ? gateway.environment : 'Sin activar'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="space-y-6">
                    {gateways.map((gateway) => (
                        <GatewayCard key={gateway.key} gateway={gateway} />
                    ))}
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
