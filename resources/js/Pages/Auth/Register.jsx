import { useEffect } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { FiArrowRight, FiHome, FiLock, FiMail, FiShield, FiUser } from 'react-icons/fi';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        organization_name: '',
        organization_type: 'organizador',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();

        post(route('register'));
    };

    return (
        <GuestLayout
            title="Crea tu espacio de operacion"
            description="Activa tu organizacion, define su tipo y prepara una base moderna para ventas, accesos QR y administracion de eventos."
            eyebrow="Onboarding SaaS"
        >
            <Head title="Crear cuenta" />

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="organization_name" value="Organizacion" />

                    <div className="relative mt-2">
                        <FiHome className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                        <TextInput
                            id="organization_name"
                            name="organization_name"
                            value={data.organization_name}
                            className="block pl-11"
                            autoComplete="organization"
                            placeholder="Ej. Noches Capital"
                            isFocused={true}
                            onChange={(e) => setData('organization_name', e.target.value)}
                            required
                        />
                    </div>

                    <InputError message={errors.organization_name} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="name" value="Nombre del administrador" />

                    <div className="relative mt-2">
                        <FiUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                        <TextInput
                            id="name"
                            name="name"
                            value={data.name}
                            className="block pl-11"
                            autoComplete="name"
                            placeholder="Nombre de quien administrara la cuenta"
                            onChange={(e) => setData('name', e.target.value)}
                            required
                        />
                    </div>

                    <InputError message={errors.name} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Correo" />

                    <div className="relative mt-2">
                        <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="block pl-11"
                            autoComplete="username"
                            placeholder="admin@organizacion.com"
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                    </div>

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Contrasena" />

                    <PasswordInput
                        id="password"
                        name="password"
                        value={data.password}
                        icon={FiLock}
                        autoComplete="new-password"
                        placeholder="Minimo 8 caracteres"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password_confirmation" value="Confirmar contrasena" />

                    <PasswordInput
                        id="password_confirmation"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        icon={FiShield}
                        autoComplete="new-password"
                        placeholder="Repite la contrasena"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        required
                    />

                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-stone-400">
                    <FiShield className="mt-0.5 shrink-0 text-amber-300" />
                    <span>La solicitud se registra como organizador y quedara pendiente de aprobacion antes de habilitar el dashboard.</span>
                </div>

                <div className="space-y-4 pt-2">
                    <PrimaryButton className="w-full" disabled={processing}>
                        <FiArrowRight className="me-2" />
                        Crear organizacion
                    </PrimaryButton>

                    <div className="text-center text-sm text-stone-400">
                        Ya tienes acceso?{' '}
                        <Link
                            href={route('login')}
                            className="font-medium text-amber-300 transition hover:text-amber-200"
                        >
                            Ingresar aqui
                        </Link>
                    </div>
                </div>
            </form>
        </GuestLayout>
    );
}
