import { useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { resolveFlashToast } from '@/lib/flashToast';
import { resolveErrorMessage } from '@/lib/appToast';

export default function AppToaster() {
    const { props } = usePage();
    const lastStatusRef = useRef(null);
    const lastErrorRef = useRef(null);

    const flashStatus = props.flash?.status ?? null;
    const flashStatusKey = typeof flashStatus === 'string' ? flashStatus : flashStatus?.key ?? null;
    const flashStatusId = typeof flashStatus === 'string' ? flashStatus : flashStatus?.id ?? null;
    const errors = props.errors ?? {};

    useEffect(() => {
        if (!flashStatusKey || flashStatusId === lastStatusRef.current) {
            return;
        }

        const notification = resolveFlashToast(flashStatusKey);
        toast[notification.type === 'error' ? 'error' : 'success'](notification.message, {
            toastId: `flash:${flashStatusId}`,
        });
        lastStatusRef.current = flashStatusId;
    }, [flashStatusId, flashStatusKey]);

    useEffect(() => {
        const firstError = resolveErrorMessage(errors, null);

        if (!firstError) {
            lastErrorRef.current = null;

            return;
        }

        if (firstError === lastErrorRef.current) {
            return;
        }

        toast.error(firstError, {
            toastId: `error:${firstError}`,
        });
        lastErrorRef.current = firstError;
    }, [errors]);

    return (
        <ToastContainer
            position="top-right"
            autoClose={3500}
            limit={4}
            newestOnTop
            pauseOnFocusLoss={false}
            closeOnClick
            draggable
            theme="dark"
            className="!top-4 !right-4 !z-[9999] !w-[min(24rem,calc(100vw-1.5rem))]"
            toastClassName={() => '!min-h-0 !flex !items-center !gap-3 !rounded-[18px] !border !border-white/10 !bg-[#10151d] !shadow-[0_18px_45px_rgba(0,0,0,0.35)]'}
            bodyClassName={() => '!m-0 !flex !flex-1 !items-center !p-0 !text-sm !leading-6 !text-stone-100'}
            progressClassName="!h-1 !bg-amber-300"
            style={{
                zIndex: 9999,
            }}
            toastStyle={{
                padding: '14px 16px',
                backdropFilter: 'blur(10px)',
            }}
        />
    );
}
