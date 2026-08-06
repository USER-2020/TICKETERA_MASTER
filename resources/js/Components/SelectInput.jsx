import { Fragment, useEffect, useRef, useState } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { createPortal } from 'react-dom';
import { FiCheck, FiChevronDown } from 'react-icons/fi';

export default function SelectInput({
    value,
    onChange,
    options,
    icon: Icon,
    placeholder = 'Selecciona una opcion',
    disabled = false,
}) {
    const selectedOption = options.find((option) => option.value === value) ?? null;
    const containerRef = useRef(null);
    const [dropdownConfig, setDropdownConfig] = useState(null);
    const [search, setSearch] = useState('');

    const normalizedSearch = search.trim().toLowerCase();
    const filteredOptions = normalizedSearch
        ? options.filter((option) => option.label.toLowerCase().includes(normalizedSearch))
        : options;

    const updateDropdownPosition = () => {
        if (!containerRef.current) {
            return;
        }

        const rect = containerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        const spaceBelow = viewportHeight - rect.bottom - 16;
        const spaceAbove = rect.top - 16;
        const openUpwards = spaceBelow < 220 && spaceAbove > spaceBelow;
        const maxHeight = Math.max(160, Math.min(288, openUpwards ? spaceAbove : spaceBelow));
        const width = Math.min(rect.width, viewportWidth - rect.left - 16);

        setDropdownConfig({
            openUpwards,
            style: openUpwards
                ? {
                    position: 'fixed',
                    left: rect.left,
                    bottom: viewportHeight - rect.top + 8,
                    width,
                    maxHeight,
                }
                : {
                    position: 'fixed',
                    left: rect.left,
                    top: rect.bottom + 8,
                    width,
                    maxHeight,
                },
        });
    };

    useEffect(() => {
        if (!dropdownConfig) {
            return undefined;
        }

        const handleReposition = () => updateDropdownPosition();

        window.addEventListener('resize', handleReposition);
        window.addEventListener('scroll', handleReposition, true);

        return () => {
            window.removeEventListener('resize', handleReposition);
            window.removeEventListener('scroll', handleReposition, true);
        };
    }, [dropdownConfig]);

    useEffect(() => {
        if (!dropdownConfig) {
            setSearch('');
        }
    }, [dropdownConfig]);

    return (
        <Listbox value={value} onChange={onChange} disabled={disabled}>
            {({ open }) => (
                <div ref={containerRef} className="relative mt-2">
                    {Icon && (
                        <Icon className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-stone-500" />
                    )}

                    <Listbox.Button
                        onClick={() => {
                            window.requestAnimationFrame(() => updateDropdownPosition());
                        }}
                        className={`relative w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-12 text-left text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20 ${
                            disabled ? 'cursor-not-allowed opacity-50' : ''
                        }`}
                    >
                        <span className={selectedOption ? 'block truncate text-stone-100' : 'block truncate text-stone-500'}>
                            {selectedOption?.label ?? placeholder}
                        </span>
                        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-stone-400">
                            <FiChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
                        </span>
                    </Listbox.Button>

                    {typeof window !== 'undefined' && createPortal(
                        <Transition
                            as={Fragment}
                            show={open}
                            enter="transition ease-out duration-120"
                            enterFrom="opacity-0 translate-y-1"
                            enterTo="opacity-100 translate-y-0"
                            leave="transition ease-in duration-100"
                            leaveFrom="opacity-100 translate-y-0"
                            leaveTo="opacity-0 translate-y-1"
                            afterLeave={() => setDropdownConfig(null)}
                        >
                            <Listbox.Options
                                className="hide-scrollbar z-[90] overflow-y-auto rounded-2xl border border-white/10 bg-[#11161f]/98 p-2 shadow-[0_22px_55px_rgba(0,0,0,0.45)] backdrop-blur-xl focus:outline-none"
                                style={dropdownConfig?.style}
                            >
                                <div className="sticky top-0 z-10 mb-2 rounded-xl bg-[#11161f]/98 pb-2">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Buscar opcion..."
                                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                                    />
                                </div>

                                {filteredOptions.length === 0 ? (
                                    <div className="rounded-xl px-4 py-3 text-sm text-stone-400">
                                        No encontramos resultados.
                                    </div>
                                ) : (
                                    filteredOptions.map((option) => (
                                        <Listbox.Option
                                            key={option.value}
                                            value={option.value}
                                            className={({ active }) =>
                                                `relative cursor-pointer select-none rounded-xl px-4 py-3 pr-10 text-sm transition ${
                                                    active ? 'bg-amber-300/12 text-white' : 'text-stone-300'
                                                }`
                                            }
                                        >
                                            {({ selected }) => (
                                                <>
                                                    <span className={`block truncate ${selected ? 'font-medium text-white' : 'font-normal'}`}>
                                                        {option.label}
                                                    </span>

                                                    {selected ? (
                                                        <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-amber-300">
                                                            <FiCheck className="h-4 w-4" />
                                                        </span>
                                                    ) : null}
                                                </>
                                            )}
                                        </Listbox.Option>
                                    ))
                                )}
                            </Listbox.Options>
                        </Transition>,
                        document.body,
                    )}
                </div>
            )}
        </Listbox>
    );
}
