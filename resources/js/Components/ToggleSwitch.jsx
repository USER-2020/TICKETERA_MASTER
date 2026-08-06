export default function ToggleSwitch({
    checked = false,
    onChange,
    disabled = false,
    onLabel = 'Activo',
    offLabel = 'Inactivo',
    tooltip = '',
    className = '',
}) {
    return (
        <div className="group relative inline-flex">
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={checked ? onLabel : offLabel}
                onClick={() => {
                    if (!disabled) {
                        onChange?.(!checked);
                    }
                }}
                disabled={disabled}
                className={`inline-flex items-center gap-3 rounded-full border px-3 py-2 transition ${
                    checked
                        ? 'border-emerald-300/30 bg-emerald-300/10 text-emerald-100'
                        : 'border-white/10 bg-white/[0.05] text-stone-300'
                } ${disabled ? 'cursor-not-allowed opacity-40' : 'hover:border-amber-300/30 hover:bg-white/[0.08]'} ${className}`}
            >
                <span
                    className={`relative h-6 w-11 rounded-full transition ${
                        checked ? 'bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400' : 'bg-white/10'
                    }`}
                >
                    <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#0b1018] shadow-[0_4px_12px_rgba(0,0,0,0.35)] transition ${
                            checked ? 'left-[1.35rem]' : 'left-0.5'
                        }`}
                    />
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.22em]">
                    {checked ? onLabel : offLabel}
                </span>
            </button>

            {tooltip ? (
                <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-3 hidden w-64 -translate-x-1/2 rounded-2xl border border-amber-300/20 bg-[#0b1018]/96 px-4 py-3 text-left text-xs leading-5 text-stone-200 shadow-[0_18px_40px_rgba(0,0,0,0.4)] backdrop-blur-xl group-hover:block group-focus-within:block">
                    {tooltip}
                    <div className="absolute left-1/2 top-full h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-amber-300/20 bg-[#0b1018]/96" />
                </div>
            ) : null}
        </div>
    );
}
