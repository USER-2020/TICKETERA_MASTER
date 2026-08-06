import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import ToggleSwitch from '@/Components/ToggleSwitch';
import { buildToastOptions, copyToClipboardWithToast } from '@/lib/appToast';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { FiCheckCircle, FiClipboard, FiCreditCard, FiEye, FiLock, FiSave, FiShield } from 'react-icons/fi';

const environmentOptions = [
    { value: 'sandbox', label: 'Sandbox' },
    { value: 'production', label: 'Produccion' },
];

const accentStyles = {
    amber: 'border-amber-300/20 bg-amber-300/10 text-amber-200',
    sky: 'border-sky-300/20 bg-sky-300/10 text-sky-200',
    emerald: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
    violet: 'border-violet-300/20 bg-violet-300/10 text-violet-200',
    rose: 'border-rose-300/20 bg-rose-300/10 text-rose-200',
    cyan: 'border-cyan-300/20 bg-cyan-300/10 text-cyan-200',
    blue: 'border-blue-300/20 bg-blue-300/10 text-blue-200',
};

const environmentCopy = {
    sandbox: {
        label: 'Sandbox',
        copy: 'Usa credenciales de prueba, webhooks de test y transacciones no reales. Ideal para integrar, depurar y validar el flujo sin recaudo efectivo.',
    },
    production: {
        label: 'Produccion',
        copy: 'Usa credenciales reales de la organizacion. Las transacciones y validaciones impactan cobros reales, conciliacion y operacion en vivo.',
    },
};

export default function GatewayCard({ gateway }) {
    const [showUnlockModal, setShowUnlockModal] = useState(false);
    const isLocked = gateway.credentials_locked ?? false;

    const { data, setData, put, processing, errors, recentlySuccessful } = useForm({
        display_name: gateway.display_name ?? gateway.label,
        environment: gateway.environment ?? 'sandbox',
        is_enabled: gateway.is_enabled ?? false,
        is_default: gateway.is_default ?? false,
        credentials: gateway.credentials ?? {},
        settings: gateway.settings ?? {
            webhook_url: '',
            notes: '',
        },
    });

    const unlockForm = useForm({
        password: '',
    });

    const submit = (event) => {
        event.preventDefault();

        if (isLocked) {
            setShowUnlockModal(true);
            return;
        }

        put(route('payment-gateways.update', gateway.key), {
            preserveScroll: true,
            ...buildToastOptions({
                loading: `Guardando ${gateway.label}...`,
            }),
        });
    };

    const badgeClasses = accentStyles[gateway.accent] ?? accentStyles.amber;
    const activeEnvironment = environmentCopy[data.environment] ?? environmentCopy.sandbox;

    const copyWebhookUrl = async () => {
        if (!data.settings.webhook_url) {
            return;
        }

        await copyToClipboardWithToast(data.settings.webhook_url, {
            success: 'Webhook copiado al portapapeles.',
            error: 'No pudimos copiar la URL del webhook.',
        });
    };

    const unlockCredentials = (event) => {
        event.preventDefault();

        unlockForm.post(route('payment-gateways.confirm-access', gateway.key), {
            preserveScroll: true,
            ...buildToastOptions({
                loading: 'Verificando contrasena...',
            }),
            onSuccess: () => {
                unlockForm.reset('password');
                unlockForm.clearErrors();
                setShowUnlockModal(false);
            },
        });
    };

    return (
        <>
            <article className="rounded-[2rem] border border-white/10 bg-[#0c1118]/88 p-6 shadow-2xl shadow-black/10">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.24em] ${badgeClasses}`}>
                            <FiCreditCard className="h-3.5 w-3.5" />
                            {gateway.label}
                        </div>
                        <h3 className="mt-4 text-2xl font-semibold text-white">{gateway.headline}</h3>
                        <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-400">{gateway.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {gateway.has_saved_credentials ? (
                            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.24em] text-amber-100">
                                <FiLock className="h-3.5 w-3.5" />
                                {isLocked ? 'Credenciales protegidas' : 'Credenciales visibles'}
                            </div>
                        ) : null}

                        {(gateway.is_default || data.is_default || recentlySuccessful) && (
                            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.24em] text-emerald-200">
                                <FiCheckCircle className="h-3.5 w-3.5" />
                                {data.is_default ? 'Pasarela principal' : 'Actualizada'}
                            </div>
                        )}
                    </div>
                </div>

                <form onSubmit={submit} className="mt-8 space-y-6">
                    {gateway.has_saved_credentials && isLocked ? (
                        <div className="rounded-[1.6rem] border border-amber-300/20 bg-amber-300/10 px-5 py-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.24em] text-amber-200">Acceso protegido</p>
                                    <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-200">
                                        Esta pasarela ya tiene credenciales guardadas. Para verlas o actualizarlas debes confirmar la contrasena del usuario logueado.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowUnlockModal(true)}
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-5 py-3 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/15"
                                >
                                    <FiEye className="h-4 w-4" />
                                    Ver o editar credenciales
                                </button>
                            </div>
                        </div>
                    ) : null}

                    <div className="grid gap-6 lg:grid-cols-2">
                        <div>
                            <InputLabel value="Nombre visible" />
                            <TextInput
                                value={data.display_name}
                                onChange={(event) => setData('display_name', event.target.value)}
                                className="mt-2"
                                placeholder={gateway.label}
                                disabled={isLocked}
                            />
                            <InputError message={errors.display_name} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Entorno" />
                            <SelectInput
                                value={data.environment}
                                onChange={(value) => setData('environment', value)}
                                options={environmentOptions}
                                icon={FiShield}
                                disabled={isLocked}
                            />
                            <InputError message={errors.environment} className="mt-2" />
                        </div>
                    </div>

                    <div className="rounded-[1.5rem] border border-sky-300/15 bg-sky-300/10 px-5 py-4">
                        <div className="text-xs uppercase tracking-[0.24em] text-sky-200">Entorno activo: {activeEnvironment.label}</div>
                        <p className="mt-3 text-sm leading-7 text-stone-200">{activeEnvironment.copy}</p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                        {gateway.fields.map((field) => (
                            <div key={field.key}>
                                <InputLabel value={field.label} />
                                <TextInput
                                    value={data.credentials[field.key] ?? ''}
                                    onChange={(event) =>
                                        setData('credentials', {
                                            ...data.credentials,
                                            [field.key]: event.target.value,
                                        })
                                    }
                                    className="mt-2"
                                    placeholder={field.placeholder}
                                    disabled={isLocked}
                                />
                                <InputError message={errors[`credentials.${field.key}`]} className="mt-2" />
                            </div>
                        ))}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                        <div>
                            <InputLabel value="Webhook URL" />
                            <div className="mt-2 flex flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-3">
                                <TextInput
                                    value={data.settings.webhook_url ?? ''}
                                    readOnly
                                    className="border-0 bg-transparent px-0 py-0 text-sm text-stone-200 shadow-none focus:border-transparent focus:ring-0"
                                />
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-xs leading-6 text-stone-400">
                                        Esta URL se genera automaticamente con el slug de la organizacion y la pasarela. Solo debes copiarla y registrarla en el panel del proveedor.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={copyWebhookUrl}
                                        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white transition hover:border-amber-300/30 hover:bg-amber-300/10"
                                    >
                                        <FiClipboard className="h-4 w-4" />
                                        Copiar URL
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div>
                            <InputLabel value="Notas internas" />
                            <TextInput
                                value={data.settings.notes ?? ''}
                                onChange={(event) =>
                                    setData('settings', {
                                        ...data.settings,
                                        notes: event.target.value,
                                    })
                                }
                                className="mt-2"
                                placeholder="Observaciones del tenant o del cliente"
                                disabled={isLocked}
                            />
                            <InputError message={errors['settings.notes']} className="mt-2" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 rounded-[1.6rem] border border-white/10 bg-white/[0.03] px-5 py-5 xl:flex-row xl:items-center xl:justify-between">
                        <div className="grid flex-1 gap-4 lg:grid-cols-2">
                            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                                <span>Habilitar cobros para esta organizacion</span>
                                <ToggleSwitch
                                    checked={data.is_enabled}
                                    onChange={(checked) => setData('is_enabled', checked)}
                                    onLabel="Si"
                                    offLabel="No"
                                    tooltip="Activa esta pasarela para que la organizacion pueda usar sus credenciales en el checkout. Si esta desactivada, no debe participar en cobros."
                                    disabled={isLocked}
                                />
                            </div>

                            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                                <span>Usar como pasarela principal</span>
                                <ToggleSwitch
                                    checked={data.is_default}
                                    onChange={(checked) => setData('is_default', checked)}
                                    onLabel="Si"
                                    offLabel="No"
                                    tooltip="Define esta pasarela como la predeterminada de la organizacion. Al marcarla, tambien debe quedar habilitada para cobro."
                                    disabled={isLocked}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing || isLocked}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-300 px-5 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <FiSave className="h-4 w-4" />
                            {isLocked ? 'Requiere verificacion' : processing ? 'Guardando...' : 'Guardar pasarela'}
                        </button>
                    </div>

                    <InputError message={errors.password} className="mt-2" />
                </form>
            </article>

            <Modal show={showUnlockModal} onClose={() => setShowUnlockModal(false)} maxWidth="md">
                <div className="rounded-[1.8rem] border border-white/10 bg-[#0b1018] p-6 text-stone-100">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                            <FiLock className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Verificacion segura</p>
                            <h3 className="mt-2 text-xl font-semibold text-white">Confirma tu contrasena</h3>
                        </div>
                    </div>

                    <p className="mt-5 text-sm leading-7 text-stone-400">
                        Para revelar o actualizar credenciales cifradas de {gateway.label}, confirma la contrasena del usuario autenticado. El desbloqueo quedara activo temporalmente en esta sesion.
                    </p>

                    <form onSubmit={unlockCredentials} className="mt-6 space-y-5">
                        <div>
                            <InputLabel value="Contrasena actual" />
                            <TextInput
                                type="password"
                                value={unlockForm.data.password}
                                onChange={(event) => unlockForm.setData('password', event.target.value)}
                                className="mt-2"
                                isFocused
                            />
                            <InputError message={unlockForm.errors.password} className="mt-2" />
                        </div>

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    unlockForm.reset('password');
                                    unlockForm.clearErrors();
                                    setShowUnlockModal(false);
                                }}
                                className="inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-stone-200 transition hover:border-white/20 hover:bg-white/[0.04]"
                            >
                                Cancelar
                            </button>

                            <PrimaryButton type="submit" disabled={unlockForm.processing}>
                                {unlockForm.processing ? 'Verificando...' : 'Desbloquear credenciales'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </>
    );
}
