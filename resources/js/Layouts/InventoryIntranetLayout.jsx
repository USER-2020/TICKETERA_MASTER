import AppToaster from '@/Components/AppToaster';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import { FiArrowLeft, FiCalendar, FiGrid, FiUser } from 'react-icons/fi';

const sectionIcons = {
    summary: FiGrid,
    products: FiGrid,
    categories: FiGrid,
    entries: FiGrid,
    exits: FiGrid,
    adjustments: FiGrid,
    suppliers: FiGrid,
    movements: FiGrid,
    alerts: FiGrid,
    reports: FiGrid,
    settings: FiGrid,
};

export default function InventoryIntranetLayout({
    user,
    organization,
    selectedEvent = null,
    inventory = null,
    sections = [],
    currentSection = null,
    children,
    onOpenEventPicker,
}) {
    const breadcrumb = selectedEvent
        ? `${organization.name} / ${selectedEvent.name} / Inventario`
        : `${organization.name} / Inventario`;

    return (
        <div className="min-h-screen bg-[#06070a] text-stone-100">
            <AppToaster />
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.10),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.06),_transparent_24%),linear-gradient(180deg,#050608_0%,#0a0e14_100%)]" />

            <div className="relative z-10">
                <header className="border-b border-white/10 bg-[#0a0d12]/85 backdrop-blur-xl">
                    <div className="mx-auto flex max-w-[1800px] flex-col gap-6 px-4 py-5 sm:px-6 xl:px-10">
                        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                            <div className="flex items-center gap-4">
                                <Link href="/" className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                                        <ApplicationLogo className="block h-8 w-auto fill-current text-amber-400" />
                                    </div>
                                    <div>
                                        <div className="text-[13px] font-semibold tracking-[0.32em] text-amber-300">TIKETERA</div>
                                        <div className="mt-1 text-xs text-stone-500">Inventory Intranet</div>
                                    </div>
                                </Link>
                                <div className="hidden h-10 w-px bg-white/10 xl:block" />
                                <div className="hidden xl:block">
                                    <div className="text-xs uppercase tracking-[0.28em] text-stone-500">Organizacion activa</div>
                                    <div className="mt-1 text-sm text-stone-300">{organization.name}</div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <Link
                                    href={organization.panel_url}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-200 transition hover:bg-white/[0.06]"
                                >
                                    <FiArrowLeft className="h-4 w-4" />
                                    Volver al panel principal
                                </Link>
                                {selectedEvent && (
                                    <button
                                        type="button"
                                        onClick={onOpenEventPicker}
                                        className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm text-amber-100 transition hover:bg-amber-300/15"
                                    >
                                        <FiCalendar className="h-4 w-4" />
                                        Cambiar evento
                                    </button>
                                )}
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-300">
                                    <FiUser className="h-4 w-4" />
                                    {user.name}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto_auto_auto] xl:items-center">
                            <div>
                                <div className="text-xs uppercase tracking-[0.28em] text-stone-500">Ruta activa</div>
                                <div className="mt-2 text-sm text-stone-300">{breadcrumb}{currentSection ? ` / ${sections.find((section) => section.key === currentSection)?.label ?? ''}` : ''}</div>
                            </div>
                            {selectedEvent && (
                                <>
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Evento</div>
                                        <div className="mt-2 text-sm font-semibold text-white">{selectedEvent.name}</div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Estado evento</div>
                                        <div className="mt-2 text-sm font-semibold text-white">{selectedEvent.status}</div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Estado inventario</div>
                                        <div className="mt-2 text-sm font-semibold text-white">{inventory?.status ?? 'sin crear'}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-[1800px] px-4 py-6 sm:px-6 xl:px-10 xl:py-8">
                    {selectedEvent && (
                        <aside className="xl:fixed xl:left-10 xl:top-[12.75rem] xl:z-20 xl:h-[calc(100vh-14.75rem)] xl:w-[280px]">
                            <div className="flex h-full flex-col rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(11,16,24,0.98),rgba(11,16,24,0.90))] p-4 shadow-2xl shadow-black/20">
                                <div className="rounded-[1.6rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-5">
                                    <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">Intranet del evento</p>
                                    <h2 className="mt-3 text-2xl font-semibold text-white">{selectedEvent.name}</h2>
                                    <p className="mt-3 text-sm leading-7 text-stone-400">
                                        El inventario de este evento vive aislado del resto de ROOTS y usa su propia navegacion administrativa.
                                    </p>
                                </div>

                                <div className="mt-5 px-2 text-[11px] uppercase tracking-[0.28em] text-stone-500">Menu interno</div>
                                <nav className="hide-scrollbar mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
                                    {sections.map((section) => {
                                        const Icon = sectionIcons[section.key] ?? FiGrid;

                                        return (
                                            <Link
                                                key={section.key}
                                                href={section.route}
                                                className={`group flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${
                                                    currentSection === section.key
                                                        ? 'border-amber-300/20 bg-amber-300/10 text-white'
                                                        : 'border-white/10 bg-white/[0.03] text-stone-400 hover:border-white/15 hover:text-white'
                                                }`}
                                            >
                                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                                                    currentSection === section.key
                                                        ? 'border-amber-300/20 bg-amber-300/10 text-amber-200'
                                                        : 'border-white/10 bg-white/[0.03] text-stone-500'
                                                }`}>
                                                    <Icon className="h-4 w-4" />
                                                </div>
                                                <div className="font-medium">{section.label}</div>
                                            </Link>
                                        );
                                    })}
                                </nav>
                            </div>
                        </aside>
                    )}

                    <main className={`space-y-6 ${selectedEvent ? 'xl:ml-[316px]' : ''}`}>
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
