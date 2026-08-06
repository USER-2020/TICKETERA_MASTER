import GuestLayout from '@/Layouts/GuestLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import { Head, Link, useForm } from '@inertiajs/react';
import { FiLogOut, FiMail, FiRefreshCw, FiShield } from 'react-icons/fi';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout
            title="Verifica tu correo"
            description="Activa la cuenta principal de tu organizacion para habilitar accesos, sesiones y operaciones sensibles."
            eyebrow="Validacion inicial"
        >
            <Head title="Verificar correo" />

            <div className="mb-5 flex items-start gap-3 text-sm leading-6 text-stone-400">
                <FiMail className="mt-1 shrink-0 text-cyan-300" />
                <span>Revisa tu bandeja de entrada y confirma tu correo con el enlace enviado. Si no lo recibiste, puedes solicitar uno nuevo.</span>
            </div>

            <form onSubmit={submit}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <PrimaryButton className="sm:w-auto" disabled={processing}><FiRefreshCw className="me-2" />Reenviar verificacion</PrimaryButton>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="inline-flex items-center gap-2 text-sm text-stone-400 underline transition hover:text-white"
                    >
                        <FiLogOut />
                        Cerrar sesion
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
