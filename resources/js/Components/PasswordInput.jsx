import TextInput from '@/Components/TextInput';
import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function PasswordInput({
    id,
    name,
    value,
    className = '',
    icon: Icon,
    isFocused = false,
    ...props
}) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div className="relative mt-2">
            {Icon && <Icon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />}

            <TextInput
                id={id}
                type={isVisible ? 'text' : 'password'}
                name={name}
                value={value}
                className={`block pr-12 ${Icon ? 'pl-11' : ''} ${className}`.trim()}
                isFocused={isFocused}
                {...props}
            />

            <button
                type="button"
                onClick={() => setIsVisible((current) => !current)}
                className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:bg-white/5 hover:text-white"
                aria-label={isVisible ? 'Ocultar contrasena' : 'Mostrar contrasena'}
                aria-pressed={isVisible}
            >
                {isVisible ? <FiEyeOff /> : <FiEye />}
            </button>
        </div>
    );
}
