import { toast } from 'react-toastify';

export function resolveErrorMessage(errors, fallback = 'No pudimos completar la operacion.') {
    if (!errors) {
        return fallback;
    }

    if (typeof errors === 'string') {
        return errors;
    }

    if (Array.isArray(errors)) {
        return errors.find(Boolean) ?? fallback;
    }

    const firstError = Object.values(errors).flat().find(Boolean);

    return firstError ?? fallback;
}

export function buildToastOptions({
    loading = 'Procesando...',
    error = 'No pudimos completar la operacion.',
    onSuccess,
    onError,
    onFinish,
    ...visitOptions
} = {}) {
    let loadingToastId = null;

    return {
        ...visitOptions,
        onStart: (...args) => {
            loadingToastId = toast.loading(loading);
            visitOptions.onStart?.(...args);
        },
        onSuccess: (...args) => {
            if (loadingToastId !== null) {
                toast.dismiss(loadingToastId);
                loadingToastId = null;
            }

            onSuccess?.(...args);
            visitOptions.onSuccess?.(...args);
        },
        onError: (errors) => {
            if (loadingToastId !== null) {
                toast.dismiss(loadingToastId);
                loadingToastId = null;
            }

            toast.error(resolveErrorMessage(errors, error));
            onError?.(errors);
            visitOptions.onError?.(errors);
        },
        onFinish: (...args) => {
            if (loadingToastId !== null) {
                toast.dismiss(loadingToastId);
                loadingToastId = null;
            }

            onFinish?.(...args);
            visitOptions.onFinish?.(...args);
        },
    };
}

export async function copyToClipboardWithToast(text, {
    success = 'Enlace copiado al portapapeles.',
    error = 'No pudimos copiar el enlace.',
} = {}) {
    if (!navigator?.clipboard) {
        toast.error(error);
        return false;
    }

    try {
        await navigator.clipboard.writeText(text);
        toast.success(success);
        return true;
    } catch {
        toast.error(error);
        return false;
    }
}
