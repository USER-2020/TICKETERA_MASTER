import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, useForm } from '@inertiajs/react';
import { FiKey, FiMail, FiSend, FiShield } from 'react-icons/fi';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout
            title="Recupera el acceso"
            description="Te enviaremos un enlace seguro para restablecer tu contrasena y volver al panel operativo."
            eyebrow="Recuperacion"
        >
            <Head title="Recuperar contrasena" />

            <div className="mb-5 flex items-start gap-3 text-sm leading-6 text-stone-400">
                <FiKey className="mt-1 shrink-0 text-cyan-300" />
                <span>Comparte el correo asociado a tu cuenta y te enviaremos un enlace para definir una nueva contrasena.</span>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-stone-200">
                        Correo
                    </label>

                    <div className="relative mt-2">
                        <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="block pl-11"
                            isFocused={true}
                            placeholder="admin@organizacion.com"
                            onChange={(e) => setData('email', e.target.value)}
                        />
                    </div>
                </div>

                <InputError message={errors.email} className="mt-2" />

                <PrimaryButton className="w-full" disabled={processing}>
                    <FiSend className="me-2" />
                    Enviar enlace de recuperacion
                </PrimaryButton>
            </form>
        </GuestLayout>
    );
}
