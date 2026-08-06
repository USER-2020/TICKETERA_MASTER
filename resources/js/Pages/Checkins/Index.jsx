import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { copyToClipboardWithToast } from '@/lib/appToast';
import { Head, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCamera, FiCheckCircle, FiClock, FiCopy, FiExternalLink, FiHash, FiShield, FiXCircle } from 'react-icons/fi';

function resultStyles(result) {
    if (result === 'valid') {
        return 'border-emerald-300/20 bg-emerald-300/10 text-emerald-100';
    }

    if (result === 'already_used') {
        return 'border-amber-300/20 bg-amber-300/10 text-amber-100';
    }

    if (result === 'blocked') {
        return 'border-rose-300/20 bg-rose-300/10 text-rose-100';
    }

    return 'border-white/10 bg-white/[0.03] text-stone-200';
}

export default function Index({ organization, event, publicCheckerUrl, summary, recentValidations }) {
    const { auth } = usePage().props;
    const [value, setValue] = useState('');
    const [result, setResult] = useState(null);
    const [scannerEnabled, setScannerEnabled] = useState(false);
    const [scannerMessage, setScannerMessage] = useState('Activa la camara para leer codigos QR en tiempo real.');
    const [processing, setProcessing] = useState(false);
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const frameRef = useRef(null);
    const lastValueRef = useRef('');
    const cooldownRef = useRef(false);

    const stopScanner = () => {
        if (frameRef.current) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }

        setScannerEnabled(false);
    };

    useEffect(() => () => stopScanner(), []);

    const submitValidation = async (submittedValue, method = 'manual') => {
        const normalizedValue = submittedValue.trim();

        if (!normalizedValue || processing) {
            return;
        }

        setProcessing(true);

        try {
            const response = await axios.post(route('checkins.validate', {
                organization: organization.id,
                event: event.id,
            }), {
                value: normalizedValue,
                method,
            });

            setResult(response.data);
            toast.success(response.data.message);
            router.reload({ only: ['summary', 'recentValidations'] });
        } catch (error) {
            const payload = error.response?.data ?? {
                result: 'invalid',
                message: 'No fue posible validar este ticket.',
            };

            setResult(payload);
            toast.error(payload.message);
            router.reload({ only: ['summary', 'recentValidations'] });
        } finally {
            setProcessing(false);
        }
    };

    const beginScanner = async () => {
        if (!('BarcodeDetector' in window)) {
            setScannerMessage('Este navegador no soporta lectura directa por camara. Usa el codigo manual.');
            toast.error('Este navegador no soporta lector QR en camara.');
            return;
        }

        try {
            const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                },
                audio: false,
            });

            streamRef.current = stream;
            setScannerEnabled(true);
            setScannerMessage('Escaner activo. Apunta la camara al QR del ticket.');

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }

            const scanFrame = async () => {
                if (!videoRef.current || cooldownRef.current) {
                    frameRef.current = requestAnimationFrame(scanFrame);
                    return;
                }

                try {
                    const codes = await detector.detect(videoRef.current);

                    if (codes.length > 0) {
                        const detectedValue = codes[0]?.rawValue?.trim();

                        if (detectedValue && detectedValue !== lastValueRef.current) {
                            lastValueRef.current = detectedValue;
                            cooldownRef.current = true;
                            setValue(detectedValue);
                            await submitValidation(detectedValue, 'scanner');
                            window.setTimeout(() => {
                                cooldownRef.current = false;
                            }, 1500);
                        }
                    }
                } catch (error) {
                    setScannerMessage('La camara esta activa, pero no fue posible leer el QR en este momento.');
                }

                frameRef.current = requestAnimationFrame(scanFrame);
            };

            frameRef.current = requestAnimationFrame(scanFrame);
        } catch (error) {
            setScannerMessage('No pudimos abrir la camara. Usa el codigo manual de respaldo.');
            toast.error('No fue posible activar la camara para el lector QR.');
            stopScanner();
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={(
                <div>
                    <div className="text-xs uppercase tracking-[0.28em] text-amber-300">Validacion QR</div>
                    <div className="mt-2 text-2xl font-semibold text-white">{organization.name} / {event.name}</div>
                    <div className="mt-2 text-sm text-stone-400">Escanea, valida o consulta tickets individuales emitidos para este evento.</div>
                </div>
            )}
        >
            <Head title={`Check-ins - ${event.name}`} />

            <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                    {[
                        ['Emitidos', summary.issued, FiHash],
                        ['Validados', summary.checked_in, FiCheckCircle],
                        ['Pendientes', summary.pending, FiClock],
                    ].map(([label, valueCount, Icon]) => (
                        <div key={label} className="rounded-[1.8rem] border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/10">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                                <Icon className="h-5 w-5" />
                            </div>
                            <div className="mt-5 text-4xl font-semibold text-white">{valueCount}</div>
                            <div className="mt-2 text-sm text-stone-400">{label}</div>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                    <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/10">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <div className="text-xs uppercase tracking-[0.24em] text-amber-300">Scanner operativo</div>
                                <h2 className="mt-2 text-2xl font-semibold text-white">Lectura de QR y respaldo manual</h2>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => copyToClipboardWithToast(publicCheckerUrl, {
                                        success: 'Enlace del checker externo copiado.',
                                        error: 'No pudimos copiar el enlace del checker.',
                                    })}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-100 transition hover:bg-white/[0.06]"
                                >
                                    <FiCopy className="h-4 w-4" />
                                    Copiar checker
                                </button>
                                <a
                                    href={publicCheckerUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm text-sky-100 transition hover:bg-sky-300/15"
                                >
                                    <FiExternalLink className="h-4 w-4" />
                                    Abrir checker externo
                                </a>
                                {!scannerEnabled ? (
                                    <button
                                        type="button"
                                        onClick={beginScanner}
                                        className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm text-amber-100 transition hover:bg-amber-300/15"
                                    >
                                        <FiCamera className="h-4 w-4" />
                                        Activar camara
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={stopScanner}
                                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-100 transition hover:bg-white/[0.06]"
                                    >
                                        <FiXCircle className="h-4 w-4" />
                                        Detener camara
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 rounded-[1.6rem] border border-white/10 bg-[#0b1018]/85 p-4">
                            <div className="overflow-hidden rounded-[1.3rem] border border-white/10 bg-black/40">
                                <video ref={videoRef} className="aspect-video w-full object-cover" muted playsInline />
                            </div>
                            <p className="mt-4 text-sm text-stone-400">{scannerMessage}</p>
                        </div>

                        <form
                            onSubmit={(eventSubmit) => {
                                eventSubmit.preventDefault();
                                submitValidation(value, 'manual');
                            }}
                            className="mt-6 rounded-[1.6rem] border border-white/10 bg-[#0b1018]/85 p-5"
                        >
                            <div className="text-xs uppercase tracking-[0.24em] text-stone-500">Validacion manual</div>
                            <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
                                <input
                                    type="text"
                                    value={value}
                                    onChange={(eventInput) => setValue(eventInput.target.value.toUpperCase())}
                                    placeholder="Pega el QR o escribe el codigo manual"
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                                />
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-2xl border border-amber-300/20 bg-amber-300/15 px-5 py-3 text-sm font-medium text-amber-100 transition hover:bg-amber-300/20 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing ? 'Validando...' : 'Validar ticket'}
                                </button>
                            </div>
                        </form>

                        {result && (
                            <div className={`mt-6 rounded-[1.6rem] border p-5 ${resultStyles(result.result)}`}>
                                <div className="flex items-center gap-3">
                                    <FiShield className="h-5 w-5" />
                                    <div className="text-lg font-semibold">
                                        {result.result === 'valid' && 'Ingreso aprobado'}
                                        {result.result === 'already_used' && 'Ticket ya utilizado'}
                                        {result.result === 'blocked' && 'Ticket bloqueado'}
                                        {result.result === 'invalid' && 'Ticket no reconocido'}
                                    </div>
                                </div>
                                <p className="mt-3 text-sm leading-7">{result.message}</p>
                                {result.ticket && (
                                    <div className="mt-5 grid gap-3 md:grid-cols-2">
                                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                                            <div className="text-xs uppercase tracking-[0.22em] text-stone-400">Ticket</div>
                                            <div className="mt-2 text-sm font-medium text-white">{result.ticket.ticket_name}</div>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                                            <div className="text-xs uppercase tracking-[0.22em] text-stone-400">Codigo manual</div>
                                            <div className="mt-2 text-sm font-medium text-white">{result.ticket.manual_validation_code}</div>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                                            <div className="text-xs uppercase tracking-[0.22em] text-stone-400">Comprador</div>
                                            <div className="mt-2 text-sm font-medium text-white">{result.ticket.buyer_name}</div>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                                            <div className="text-xs uppercase tracking-[0.22em] text-stone-400">Hora de check-in</div>
                                            <div className="mt-2 text-sm font-medium text-white">{result.ticket.checked_in_at || 'Pendiente'}</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                    <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/10">
                        <div className="text-xs uppercase tracking-[0.24em] text-amber-300">Auditoria</div>
                        <h2 className="mt-2 text-2xl font-semibold text-white">Ultimas validaciones</h2>
                        <div className="mt-6 space-y-3">
                            {recentValidations.length === 0 && (
                                <div className="rounded-[1.4rem] border border-dashed border-white/10 bg-white/[0.02] px-5 py-10 text-center text-sm text-stone-400">
                                    Aun no existen validaciones registradas para este evento.
                                </div>
                            )}

                            {recentValidations.map((validation) => (
                                <div key={validation.id} className="rounded-[1.4rem] border border-white/10 bg-[#0b1018]/82 p-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="text-sm font-semibold text-white">
                                                {validation.ticket?.ticket_name || 'Codigo no reconocido'}
                                            </div>
                                            <div className="mt-1 text-xs uppercase tracking-[0.18em] text-stone-500">
                                                {validation.ticket?.ticket_code || validation.raw_value}
                                            </div>
                                        </div>
                                        <div className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.18em] ${resultStyles(validation.result)}`}>
                                            {validation.result}
                                        </div>
                                    </div>
                                    <div className="mt-3 text-sm text-stone-400">
                                        Metodo: {validation.method} · Operador: {validation.validator || 'Sistema'} · {validation.validated_at}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
