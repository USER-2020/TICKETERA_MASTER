import { useEffect } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import { Head, useForm } from '@inertiajs/react';
import { FiCheckCircle, FiLock } from 'react-icons/fi';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();

        post(route('password.confirm'));
    };

    return (
        <GuestLayout
            title="Confirma tu identidad"
            description="Antes de entrar a una accion sensible, valida tu contrasena para mantener segura la operacion."
            eyebrow="Zona segura"
        >
            <Head title="Confirmar contrasena" />

            <div className="mb-5 text-sm leading-6 text-stone-400">
                Esta accion requiere una verificacion adicional. Ingresa tu contrasena para continuar.
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="password" value="Contrasena" />

                    <PasswordInput
                        id="password"
                        name="password"
                        value={data.password}
                        icon={FiLock}
                        placeholder="Confirma tu contrasena"
                        isFocused={true}
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <PrimaryButton className="w-full" disabled={processing}>
                    <FiCheckCircle className="me-2" />
                    Confirmar acceso
                </PrimaryButton>
            </form>
        </GuestLayout>
    );
}
