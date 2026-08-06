export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-white/20 bg-white/5 text-amber-400 shadow-sm focus:ring-amber-300/40 ' +
                className
            }
        />
    );
}
