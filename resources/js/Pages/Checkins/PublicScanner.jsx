import GuestLayout from '@/Layouts/GuestLayout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCamera, FiCheckCircle, FiClock, FiShield, FiXCircle } from 'react-icons/fi';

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

export default function PublicScanner({ organization, event, checker }) {
    const [value, setValue] = useState('');
    const [result, setResult] = useState(null);
    const [scannerEnabled, setScannerEnabled] = useState(false);
    const [scannerMessage, setScannerMessage] = useState('Activa la camara para comenzar a validar QR automaticamente.');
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

    useEffect(() => {
        if (!result) {
            return undefined;
        }

        const timeout = window.setTimeout(() => {
            setResult(null);
        }, 4500);

        return () => window.clearTimeout(timeout);
    }, [result]);

    const submitValidation = async (submittedValue, method = 'manual') => {
        const normalizedValue = submittedValue.trim();

        if (!normalizedValue || processing) {
            return;
        }

        setProcessing(true);

        try {
            const response = await axios.post(checker.validate_url, {
                value: normalizedValue,
                method,
            });

            setResult(response.data);
            toast.success(response.data.message);
        } catch (error) {
            const payload = error.response?.data ?? {
                result: 'invalid',
                message: 'No fue posible validar este ticket.',
            };

            setResult(payload);
            toast.error(payload.message);
        } finally {
            setProcessing(false);
        }
    };

    const beginScanner = async () => {
        if (!('BarcodeDetector' in window)) {
            setScannerMessage('Este navegador no soporta lectura automatica por camara. Usa el codigo manual.');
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
            setScannerMessage('Escaner externo activo. Al detectar un QR valido se procesa automaticamente.');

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
                } catch {
                    setScannerMessage('La camara esta activa, pero no fue posible leer el QR en este momento.');
                }

                frameRef.current = requestAnimationFrame(scanFrame);
            };

            frameRef.current = requestAnimationFrame(scanFrame);
        } catch {
            setScannerMessage('No pudimos abrir la camara. Usa la validacion manual con el codigo del correo.');
            toast.error('No fue posible activar la camara para el lector QR.');
            stopScanner();
        }
    };

    return (
        <GuestLayout
            eyebrow="Checker QR protegido"
            title={`Acceso operativo para ${event.name}`}
            description="Esta vista externa valida tickets del evento seleccionado sin mostrar el dashboard administrativo completo."
        >
            <Head title={`Checker QR - ${event.name}`} />

            <div className="space-y-5 sm:space-y-6">
                <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
                    <div className="rounded-[1.35rem] border border-white/10 bg-white/[0.03] p-4 sm:rounded-[1.6rem] sm:p-5">
                        <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Organizacion</div>
                        <div className="mt-2 text-base font-semibold text-white sm:text-lg">{organization.name}</div>
                    </div>
                    <div className="rounded-[1.35rem] border border-white/10 bg-white/[0.03] p-4 sm:rounded-[1.6rem] sm:p-5">
                        <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Evento</div>
                        <div className="mt-2 text-base font-semibold text-white sm:text-lg">{event.name}</div>
                    </div>
                    <div className="rounded-[1.35rem] border border-white/10 bg-white/[0.03] p-4 sm:rounded-[1.6rem] sm:p-5">
                        <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Modo</div>
                        <div className="mt-2 text-base font-semibold text-white sm:text-lg">Validacion automatica</div>
                    </div>
                </div>

                <section className="rounded-[1.65rem] border border-white/10 bg-white/[0.03] p-4 shadow-2xl shadow-black/10 sm:rounded-[2rem] sm:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <div className="text-xs uppercase tracking-[0.24em] text-amber-300">Scanner externo</div>
                            <h2 className="mt-2 text-[1.75rem] font-semibold leading-tight text-white sm:text-2xl">Lectura automatica de QR</h2>
                            <p className="mt-2 max-w-xl text-sm leading-7 text-stone-400">Cuando detecta un QR, lo valida automaticamente. Solo usa el codigo manual si necesitas respaldo.</p>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            {!scannerEnabled ? (
                                <button
                                    type="button"
                                    onClick={beginScanner}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm font-medium text-amber-100 transition hover:bg-amber-300/15 sm:w-auto sm:py-2"
                                >
                                    <FiCamera className="h-4 w-4" />
                                    Activar camara
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={stopScanner}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-stone-100 transition hover:bg-white/[0.06] sm:w-auto sm:py-2"
                                >
                                    <FiXCircle className="h-4 w-4" />
                                    Detener camara
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="mt-5 rounded-[1.45rem] border border-white/10 bg-[#0b1018]/85 p-3 sm:mt-6 sm:rounded-[1.6rem] sm:p-4">
                        <div className="overflow-hidden rounded-[1.2rem] border border-white/10 bg-black/40">
                            <video ref={videoRef} className="aspect-[4/3] w-full object-cover sm:aspect-video" muted playsInline />
                        </div>
                        <p className="mt-3 text-sm leading-7 text-stone-400 sm:mt-4">{scannerMessage}</p>
                    </div>

                    <form
                        onSubmit={(eventSubmit) => {
                            eventSubmit.preventDefault();
                            submitValidation(value, 'manual');
                        }}
                        className="mt-5 rounded-[1.45rem] border border-white/10 bg-[#0b1018]/85 p-4 sm:mt-6 sm:rounded-[1.6rem] sm:p-5"
                    >
                        <div className="text-xs uppercase tracking-[0.24em] text-stone-500">Respaldo manual</div>
                        <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-[1fr_auto]">
                            <input
                                type="text"
                                value={value}
                                onChange={(eventInput) => setValue(eventInput.target.value.toUpperCase())}
                                placeholder="Escribe el codigo manual enviado al correo"
                                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                            />
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-2xl border border-amber-300/20 bg-amber-300/15 px-5 py-3 text-sm font-medium text-amber-100 transition hover:bg-amber-300/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Validando...' : 'Validar manualmente'}
                            </button>
                        </div>
                    </form>

                    {result && (
                        <div className={`mt-5 rounded-[1.45rem] border p-4 sm:mt-6 sm:rounded-[1.6rem] sm:p-5 ${resultStyles(result.result)}`}>
                            <div className="flex items-center gap-3">
                                {result.result === 'valid' ? <FiCheckCircle className="h-5 w-5" /> : <FiShield className="h-5 w-5" />}
                                <div className="text-base font-semibold sm:text-lg">
                                    {result.result === 'valid' && 'Ingreso aprobado'}
                                    {result.result === 'already_used' && 'Ticket ya utilizado'}
                                    {result.result === 'blocked' && 'Ticket bloqueado'}
                                    {result.result === 'invalid' && 'Ticket no reconocido'}
                                </div>
                            </div>
                            <p className="mt-3 text-sm leading-7">{result.message}</p>
                            {result.ticket && (
                                <div className="mt-5 grid gap-3 sm:grid-cols-2">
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
            </div>

            {result && (
                <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:hidden">
                    <div className={`overflow-hidden rounded-[1.8rem] border shadow-[0_28px_60px_rgba(0,0,0,0.45)] ${resultStyles(result.result)}`}>
                        <div className="px-5 pb-6 pt-5">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-current/20 bg-black/15">
                                        {result.result === 'valid' ? (
                                            <FiCheckCircle className="h-6 w-6" />
                                        ) : result.result === 'already_used' ? (
                                            <FiClock className="h-6 w-6" />
                                        ) : (
                                            <FiShield className="h-6 w-6" />
                                        )}
                                    </div>
                                    <div className="text-[11px] uppercase tracking-[0.26em] opacity-80">
                                        Resultado del escaneo
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setResult(null)}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-current/20 bg-black/10"
                                    aria-label="Cerrar resultado"
                                >
                                    <FiXCircle className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="mt-5">
                                <div className="text-[2rem] font-black uppercase leading-none tracking-[0.02em]">
                                    {result.result === 'valid' && 'Acceso aprobado'}
                                    {result.result === 'already_used' && 'Ya utilizado'}
                                    {result.result === 'blocked' && 'Acceso bloqueado'}
                                    {result.result === 'invalid' && 'QR no valido'}
                                </div>
                                <p className="mt-3 text-sm leading-7 opacity-95">{result.message}</p>
                            </div>

                            {result.ticket && (
                                <div className="mt-5 grid gap-3">
                                    <div className="rounded-[1.2rem] border border-current/15 bg-black/15 px-4 py-3">
                                        <div className="text-[11px] uppercase tracking-[0.22em] opacity-75">Ticket</div>
                                        <div className="mt-2 text-lg font-semibold text-white">{result.ticket.ticket_name}</div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-[1.2rem] border border-current/15 bg-black/15 px-4 py-3">
                                            <div className="text-[11px] uppercase tracking-[0.22em] opacity-75">Codigo manual</div>
                                            <div className="mt-2 text-sm font-semibold text-white">{result.ticket.manual_validation_code}</div>
                                        </div>
                                        <div className="rounded-[1.2rem] border border-current/15 bg-black/15 px-4 py-3">
                                            <div className="text-[11px] uppercase tracking-[0.22em] opacity-75">Hora</div>
                                            <div className="mt-2 text-sm font-semibold text-white">{result.ticket.checked_in_at || 'Pendiente'}</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </GuestLayout>
    );
}
