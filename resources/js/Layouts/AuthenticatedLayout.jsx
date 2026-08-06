import { useState } from 'react';
import AppToaster from '@/Components/AppToaster';
import ApplicationLogo from '@/Components/ApplicationLogo';
import CheckinLaunchModal from '@/Components/CheckinLaunchModal';
import Dropdown from '@/Components/Dropdown';
import InventoryLaunchModal from '@/Components/InventoryLaunchModal';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link } from '@inertiajs/react';
import {
    FiArrowUpRight,
    FiChevronsLeft,
    FiChevronsRight,
    FiBriefcase,
    FiCalendar,
    FiChevronUp,
    FiCreditCard,
    FiGrid,
    FiMenu,
    FiLogOut,
    FiSettings,
    FiShield,
    FiUser,
    FiUsers,
    FiX,
    FiShieldOff,
} from 'react-icons/fi';

export default function Authenticated({ user, header, children }) {
    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [showInventoryLaunchModal, setShowInventoryLaunchModal] = useState(false);
    const [showCheckinLaunchModal, setShowCheckinLaunchModal] = useState(false);
    const organization = user.organization;
    const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
    const accountLabel = user.is_super_admin ? 'Super Admin Global' : (organization?.name ?? 'Sin organizacion');
    const canAccessInventories = user.can_access_inventories;
    const canAccessCheckins = user.can_access_checkins;
    const inventoryLaunchEvents = user.inventory_launch_events ?? [];
    const checkinLaunchEvents = user.checkin_launch_events ?? [];
    const navigationItems = user.is_super_admin
        ? [
              { label: 'Dashboard', href: route('dashboard'), active: route().current('dashboard'), icon: FiGrid },
              {
                  label: 'Organizaciones',
                  href: route('super-admin.organizations.index'),
                  active: route().current('super-admin.organizations.*'),
                  icon: FiBriefcase,
              },
          ]
        : [
              { label: 'Dashboard', href: route('dashboard'), active: route().current('dashboard'), icon: FiGrid },
              {
                  label: 'Organizacion',
                  href: route('organization.edit'),
                  active: route().current('organization.*'),
                  icon: FiBriefcase,
              },
              {
                  label: 'Pagos',
                  href: route('payment-gateways.index'),
                  active: route().current('payment-gateways.*'),
                  icon: FiCreditCard,
              },
              ...(user.roles?.includes('admin') || user.roles?.includes('organization-owner')
                  ? [
                        {
                            label: 'Usuarios',
                            href: route('users.index'),
                            active: route().current('users.*'),
                            icon: FiUsers,
                        },
                    ]
                  : []),
              { label: 'Eventos', href: route('events.index'), active: route().current('events.*'), icon: FiCalendar },
              ...(canAccessInventories
                  ? [
                        {
                            label: 'Inventarios',
                            href: '#',
                            active: false,
                            icon: FiBriefcase,
                            external: true,
                        },
                    ]
                  : []),
              ...(canAccessCheckins
                  ? [
                        {
                            label: 'Check-ins QR',
                            href: '#',
                            active: false,
                            icon: FiShield,
                            external: true,
                            externalType: 'checkins',
                        },
                    ]
                  : []),
          ];

    const workspacePillClasses = user.is_super_admin
        ? 'border-sky-300/20 bg-sky-300/10 text-sky-100'
        : 'border-amber-300/20 bg-amber-300/10 text-amber-100';
    const WorkspaceIcon = user.is_super_admin ? FiShield : FiBriefcase;

    return (
        <div className="min-h-screen bg-[#06070a] text-stone-100">
            <AppToaster />
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.10),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.08),_transparent_24%),linear-gradient(180deg,#050608_0%,#0a0e14_100%)]" />

            <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-[#090b10]/90 backdrop-blur-xl lg:flex lg:flex-col ${desktopSidebarCollapsed ? 'w-24' : 'w-80'}`}>
                <div className="border-b border-white/10 px-6 py-6">
                    <Link href="/" className={`flex items-center ${desktopSidebarCollapsed ? 'justify-center' : 'gap-4'}`}>
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                            <ApplicationLogo className="block h-8 w-auto fill-current text-amber-400" />
                        </div>
                        <div className={desktopSidebarCollapsed ? 'hidden' : 'block'}>
                            <div className="text-[13px] font-semibold tracking-[0.32em] text-amber-300">TIKETERA</div>
                            <div className="mt-1 text-xs text-stone-500">Ticketing SaaS Workspace</div>
                        </div>
                    </Link>
                </div>

                <div className="px-4 py-5">
                    <div className="flex items-center justify-between gap-3">
                        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-[0.24em] ${workspacePillClasses} ${desktopSidebarCollapsed ? 'justify-center' : ''}`}>
                            <WorkspaceIcon className="h-3.5 w-3.5" />
                            <span className={desktopSidebarCollapsed ? 'hidden' : 'inline'}>{user.is_super_admin ? 'Global workspace' : 'Tenant activo'}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDesktopSidebarCollapsed((value) => !value)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-stone-300 transition hover:border-amber-300/30 hover:bg-amber-300/10 hover:text-white"
                            title={desktopSidebarCollapsed ? 'Expandir menu principal' : 'Colapsar menu principal'}
                        >
                            {desktopSidebarCollapsed ? <FiChevronsRight className="h-4 w-4" /> : <FiChevronsLeft className="h-4 w-4" />}
                        </button>
                    </div>
                    {!desktopSidebarCollapsed && (
                        <div className="mt-4 rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-4">
                            <div className="text-sm font-semibold text-white">{accountLabel}</div>
                            <div className="mt-1 text-sm text-stone-400">{user.email}</div>
                            <div className="mt-4 text-xs uppercase tracking-[0.22em] text-stone-500">
                                {user.is_super_admin ? 'Acceso total a la plataforma' : 'Espacio privado por organizacion'}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto px-4 pb-6">
                    <div className={`px-3 text-[11px] uppercase tracking-[0.28em] text-stone-500 ${desktopSidebarCollapsed ? 'text-center' : ''}`}>
                        {desktopSidebarCollapsed ? 'Menu' : 'Workspace'}
                    </div>
                    <nav className="mt-3 space-y-1.5">
                        {navigationItems.map((item) => (
                            item.external ? (
                            <button
                                key={item.label}
                                type="button"
                                onClick={() => {
                                    if (item.externalType === 'checkins') {
                                        setShowCheckinLaunchModal(true);
                                        return;
                                    }

                                    setShowInventoryLaunchModal(true);
                                }}
                                title={item.label}
                                className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
                                    item.active
                                        ? user.is_super_admin
                                            ? 'border border-sky-300/20 bg-sky-300/10 text-white shadow-[0_0_0_1px_rgba(125,211,252,0.08)]'
                                            : 'border border-amber-300/20 bg-amber-300/10 text-white shadow-[0_0_0_1px_rgba(252,211,77,0.08)]'
                                        : 'border border-transparent text-stone-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
                                }`}
                                >
                                    <div
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                                        item.active
                                            ? user.is_super_admin
                                                ? 'border-sky-300/20 bg-sky-300/15 text-sky-200'
                                                : 'border-amber-300/20 bg-amber-300/15 text-amber-200'
                                            : 'border-white/10 bg-white/[0.03] text-stone-500 group-hover:text-white'
                                    }`}
                                    >
                                        <item.icon className="h-4 w-4" />
                                    </div>
                                {!desktopSidebarCollapsed && (
                                    <>
                                        <div className="flex-1">
                                            <div className="font-medium">{item.label}</div>
                                            <div className="text-xs text-stone-500">
                                                {item.label === 'Dashboard' && 'Resumen ejecutivo y actividad'}
                                                {item.label === 'Organizaciones' && 'Modulos, admins y tenant access'}
                                                {item.label === 'Organizacion' && 'Datos base del tenant'}
                                                {item.label === 'Pagos' && 'Gateways y credenciales privadas'}
                                                {item.label === 'Usuarios' && 'Operarios y admins internos'}
                                                {item.label === 'Eventos' && 'Calendario y operacion comercial'}
                                                {item.label === 'Inventarios' && 'Stock y activos del tenant'}
                                                {item.label === 'Check-ins QR' && 'Escaneo y validacion de accesos'}
                                            </div>
                                        </div>
                                        <FiArrowUpRight className={`h-4 w-4 transition ${item.active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                                    </>
                                )}
                            </button>
                            ) : (
                            <Link
                                key={item.label}
                                href={item.href}
                                title={item.label}
                                className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                                    item.active
                                        ? user.is_super_admin
                                            ? 'border border-sky-300/20 bg-sky-300/10 text-white shadow-[0_0_0_1px_rgba(125,211,252,0.08)]'
                                            : 'border border-amber-300/20 bg-amber-300/10 text-white shadow-[0_0_0_1px_rgba(252,211,77,0.08)]'
                                        : 'border border-transparent text-stone-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
                                }`}
                                >
                                    <div
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                                        item.active
                                            ? user.is_super_admin
                                                ? 'border-sky-300/20 bg-sky-300/15 text-sky-200'
                                                : 'border-amber-300/20 bg-amber-300/15 text-amber-200'
                                            : 'border-white/10 bg-white/[0.03] text-stone-500 group-hover:text-white'
                                    }`}
                                    >
                                        <item.icon className="h-4 w-4" />
                                    </div>
                                {!desktopSidebarCollapsed && (
                                    <>
                                        <div className="flex-1">
                                            <div className="font-medium">{item.label}</div>
                                            <div className="text-xs text-stone-500">
                                                {item.label === 'Dashboard' && 'Resumen ejecutivo y actividad'}
                                                {item.label === 'Organizaciones' && 'Modulos, admins y tenant access'}
                                                {item.label === 'Organizacion' && 'Datos base del tenant'}
                                                {item.label === 'Pagos' && 'Gateways y credenciales privadas'}
                                                {item.label === 'Usuarios' && 'Operarios y admins internos'}
                                                {item.label === 'Eventos' && 'Calendario y operacion comercial'}
                                                {item.label === 'Inventarios' && 'Intranet operativa por evento'}
                                                {item.label === 'Check-ins QR' && 'Operacion QR por evento'}
                                            </div>
                                        </div>
                                        <FiArrowUpRight className={`h-4 w-4 transition ${item.active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                                    </>
                                )}
                            </Link>
                            )
                        ))}
                    </nav>
                </div>

                <div className="border-t border-white/10 p-4">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className={`flex w-full items-center rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition hover:border-white/20 hover:bg-white/[0.06] focus:outline-none ${desktopSidebarCollapsed ? 'justify-center' : 'gap-3'}`}
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-stone-200">
                                    <FiUser className="h-4 w-4" />
                                </div>
                                <div className={`min-w-0 flex-1 ${desktopSidebarCollapsed ? 'hidden' : 'block'}`}>
                                    <div className="truncate text-sm font-medium text-white">{user.name}</div>
                                    <div className="truncate text-xs text-stone-300">{user.is_super_admin ? 'Perfil global' : 'Administrador tenant'}</div>
                                </div>
                                <div className={`flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-stone-300 ${desktopSidebarCollapsed ? 'hidden' : 'flex'}`}>
                                    <FiChevronUp className="h-4 w-4" />
                                </div>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content width="48" position="top">
                            <Dropdown.Link href={route('profile.edit')} className="text-stone-100">
                                <span className="flex items-center gap-3">
                                    <FiSettings className="h-4 w-4 text-stone-400" />
                                    Perfil
                                </span>
                            </Dropdown.Link>
                            <Dropdown.Link href={route('logout')} method="post" as="button" className="text-stone-100">
                                <span className="flex items-center gap-3">
                                    <FiLogOut className="h-4 w-4 text-stone-400" />
                                    Cerrar sesion
                                </span>
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </aside>

            <div className={`relative z-10 ${desktopSidebarCollapsed ? 'lg:pl-24' : 'lg:pl-80'}`}>
                <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0d12]/75 backdrop-blur-xl">
                    <div className="flex h-20 items-center justify-between px-4 sm:px-6 lg:px-10">
                        <div className="flex items-center gap-3 lg:hidden">
                            <button
                                onClick={() => setShowingNavigationDropdown((previousState) => !previousState)}
                                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-stone-300 transition hover:bg-white/[0.08] hover:text-white"
                            >
                                {showingNavigationDropdown ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
                            </button>
                            <Link href="/" className="flex items-center gap-3">
                                <ApplicationLogo className="block h-8 w-auto fill-current text-amber-400" />
                                <div>
                                    <div className="text-[13px] font-semibold tracking-[0.28em] text-amber-300">TIKETERA</div>
                                    <div className="text-xs text-stone-500">{accountLabel}</div>
                                </div>
                            </Link>
                        </div>

                        <div className="hidden lg:block">
                            <div className="text-xs uppercase tracking-[0.28em] text-stone-500">
                                {user.is_super_admin ? 'Panel Global' : 'Workspace por organizacion'}
                            </div>
                            <div className="mt-1 text-sm text-stone-300">
                                {user.is_super_admin ? 'Monitorea la plataforma completa' : `Operando como ${accountLabel}`}
                            </div>
                        </div>

                        <div className="hidden items-center gap-3 lg:flex">
                            <div className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-300">
                                {user.name}
                            </div>
                        </div>
                    </div>

                    {showingNavigationDropdown && (
                        <div className="border-t border-white/10 px-4 py-4 lg:hidden">
                            <div className="space-y-1">
                                {navigationItems.map((item) => (
                                    item.external ? (
                                        <button
                                            key={item.label}
                                            type="button"
                                            onClick={() => {
                                                if (item.externalType === 'checkins') {
                                                    setShowCheckinLaunchModal(true);
                                                    return;
                                                }

                                                setShowInventoryLaunchModal(true);
                                            }}
                                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-stone-300 transition hover:bg-white/[0.04] hover:text-white"
                                        >
                                            <item.icon className="mt-0.5 h-4 w-4" />
                                            {item.label}
                                        </button>
                                    ) : (
                                        <ResponsiveNavLink key={item.label} href={item.href} active={item.active}>
                                            <span className="flex items-center gap-2">
                                                <item.icon className="mt-0.5 h-4 w-4" />
                                                {item.label}
                                            </span>
                                        </ResponsiveNavLink>
                                    )
                                ))}
                            </div>

                            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                                <div className="font-medium text-white">{user.name}</div>
                                <div className="mt-1 text-sm text-stone-400">{user.email}</div>
                                <div className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-500">{accountLabel}</div>
                                <div className="mt-4 space-y-1">
                                    <ResponsiveNavLink href={route('profile.edit')}>
                                        <span className="flex items-center gap-2">
                                            <FiUser className="mt-0.5 h-4 w-4" />
                                            Perfil
                                        </span>
                                    </ResponsiveNavLink>
                                    <ResponsiveNavLink method="post" href={route('logout')} as="button">
                                        Cerrar sesion
                                    </ResponsiveNavLink>
                                </div>
                            </div>
                        </div>
                    )}
                </header>

                <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
                    {header && (
                        <div className="mb-6 rounded-[2rem] border border-white/10 bg-white/[0.03] px-6 py-6 shadow-2xl shadow-black/10">
                            {header}
                        </div>
                    )}
                    {children}
                </main>
            </div>

            <InventoryLaunchModal
                show={showInventoryLaunchModal}
                onClose={() => setShowInventoryLaunchModal(false)}
                organizationId={organization?.id}
                events={inventoryLaunchEvents}
            />
            <CheckinLaunchModal
                show={showCheckinLaunchModal}
                onClose={() => setShowCheckinLaunchModal(false)}
                organizationId={organization?.id}
                events={checkinLaunchEvents}
            />
        </div>
    );
}
