import { Link } from '@inertiajs/react';

export default function NavLink({ active = false, className = '', children, ...props }) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-300/20 ' +
                (active
                    ? 'border-amber-300/40 bg-amber-300/10 text-amber-100 '
                    : 'border-white/10 bg-transparent text-stone-400 hover:border-white/20 hover:bg-white/5 hover:text-white ') +
                className
            }
        >
            {children}
        </Link>
    );
}
