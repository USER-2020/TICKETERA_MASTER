import { useEffect } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, useForm } from '@inertiajs/react';
import { FiLock, FiMail, FiRefreshCw, FiShield } from 'react-icons/fi';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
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

        post(route('password.store'));
    };

    return (
        <GuestLayout
            title="Define una nueva contrasena"
            description="Protege la operacion de tu organizacion con una credencial nueva y segura."
            eyebrow="Restablecimiento"
        >
            <Head title="Restablecer contrasena" />

            <form onSubmit={submit} className="space-y-5">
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
                        />
                    </div>

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Nueva contrasena" />

                    <PasswordInput
                        id="password"
                        name="password"
                        value={data.password}
                        icon={FiLock}
                        autoComplete="new-password"
                        placeholder="Crea una nueva contrasena"
                        isFocused={true}
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password_confirmation" value="Confirmar contrasena" />

                    <PasswordInput
                        name="password_confirmation"
                        value={data.password_confirmation}
                        icon={FiShield}
                        autoComplete="new-password"
                        placeholder="Repite la nueva contrasena"
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                    />

                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <PrimaryButton className="w-full" disabled={processing}>
                    <FiRefreshCw className="me-2" />
                    Guardar nueva contrasena
                </PrimaryButton>
            </form>
        </GuestLayout>
    );
}
