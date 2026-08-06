import { useEffect } from 'react';
import Checkbox from '@/Components/Checkbox';
import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { FiArrowRight, FiKey, FiLock, FiLogIn, FiMail, FiShield } from 'react-icons/fi';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();

        post(route('login'));
    };

    return (
        <GuestLayout
            title="Ingresa al centro de control"
            description="Monitorea ventas, órdenes, tickets y validaciones QR desde una interfaz pensada para operar eventos en tiempo real."
            eyebrow="Acceso de operadores"
        >
            <Head title="Ingresar" />

            <form onSubmit={submit} className="space-y-6">
                <div className="rounded-[1.7rem] border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-[11px] uppercase tracking-[0.24em] text-amber-200">
                        <FiShield className="h-3.5 w-3.5" />
                        Acceso seguro
                    </div>

                    <div className="space-y-5">
                        <div>
                            <InputLabel htmlFor="email" value="Correo de acceso" />

                            <div className="relative mt-2">
                                <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                <TextInput
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    className="block pl-11"
                                    autoComplete="username"
                                    placeholder="equipo@tuorganización.com"
                                    isFocused={true}
                                    onChange={(e) => setData('email', e.target.value)}
                                />
                            </div>

                            <InputError message={errors.email} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="password" value="Contraseña" />

                            <PasswordInput
                                id="password"
                                name="password"
                                value={data.password}
                                icon={FiLock}
                                autoComplete="current-password"
                                placeholder="Ingresa tu contraseña"
                                onChange={(e) => setData('password', e.target.value)}
                            />

                            <InputError message={errors.password} className="mt-2" />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4 rounded-[1.7rem] border border-white/10 bg-gradient-to-r from-white/[0.04] to-white/[0.02] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex items-center">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />
                        <span className="ms-3 text-sm text-stone-300">Mantener sesión activa</span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="inline-flex items-center gap-2 text-sm text-stone-300 underline decoration-white/20 underline-offset-4 transition hover:text-white hover:decoration-amber-300/50"
                        >
                            <FiKey className="h-4 w-4 text-amber-300" />
                            Recuperar contraseña
                        </Link>
                    )}
                </div>

                <div className="rounded-[1.7rem] border border-sky-300/10 bg-sky-300/[0.05] px-4 py-4 text-sm leading-6 text-stone-300">
                    <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-sky-200">
                        <FiShield className="h-3.5 w-3.5" />
                        Recomendación
                    </div>
                    <p className="mt-2">
                        Usa el correo asignado a tu organización y mantén activa la sesión solo en dispositivos de confianza.
                    </p>
                </div>

                <div className="space-y-4 pt-1">
                    <PrimaryButton className="group w-full justify-center" disabled={processing}>
                        <FiLogIn className="me-2" />
                        {processing ? 'Ingresando...' : 'Ingresar al dashboard'}
                        <FiArrowRight className="ms-2 transition group-hover:translate-x-0.5" />
                    </PrimaryButton>

                    <div className="text-center text-sm text-stone-400">
                        ¿Aún no tienes tenant activo?{' '}
                        <Link href={route('register')} className="font-medium text-amber-300 transition hover:text-amber-200">
                            Crear organización
                        </Link>
                    </div>
                </div>
            </form>
        </GuestLayout>
    );
}
