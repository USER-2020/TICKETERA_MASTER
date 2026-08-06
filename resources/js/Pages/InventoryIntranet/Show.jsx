import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import ToggleSwitch from '@/Components/ToggleSwitch';
import InventoryIntranetLayout from '@/Layouts/InventoryIntranetLayout';
import { buildToastOptions, copyToClipboardWithToast } from '@/lib/appToast';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { ColorPicker, useColor } from 'react-color-palette';
import 'react-color-palette/css';
import {
    FiActivity,
    FiAlertTriangle,
    FiCalendar,
    FiCheckCircle,
    FiClipboard,
    FiCopy,
    FiEdit3,
    FiExternalLink,
    FiLayers,
    FiPackage,
    FiPlus,
    FiSettings,
    FiShoppingBag,
    FiTrash2,
    FiTrendingUp,
} from 'react-icons/fi';

const sectionRouteNames = {
    summary: 'inventory.summary',
    products: 'inventory.products',
    categories: 'inventory.categories',
    entries: 'inventory.entries',
    exits: 'inventory.exits',
    adjustments: 'inventory.adjustments',
    suppliers: 'inventory.suppliers',
    movements: 'inventory.movements',
    alerts: 'inventory.alerts',
    reports: 'inventory.reports',
    settings: 'inventory.settings',
};

const itemStatusOptions = [
    { value: 'active', label: 'Activo' },
    { value: 'inactive', label: 'Inactivo' },
];

const movementTypeOptions = [
    { value: 'purchase', label: 'Compra' },
    { value: 'restock', label: 'Reposicion' },
    { value: 'sale', label: 'Venta' },
    { value: 'consumption', label: 'Consumo' },
    { value: 'courtesy', label: 'Cortesia' },
    { value: 'loss', label: 'Perdida' },
    { value: 'damage', label: 'Dano' },
    { value: 'return', label: 'Devolucion' },
    { value: 'adjustment-positive', label: 'Ajuste positivo' },
    { value: 'adjustment-negative', label: 'Ajuste negativo' },
];

const inventoryStatusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
];

const approvalStatusOptions = [
    { value: 'pending', label: 'Pendiente' },
    { value: 'approved', label: 'Aprobado' },
    { value: 'rejected', label: 'Rechazado' },
];

const stockPolicyOptions = [
    { value: 'strict', label: 'Estricta' },
    { value: 'flexible', label: 'Flexible' },
];

function emptyItemForm() {
    return {
        name: '',
        barcode: '',
        inventory_category_id: '',
        inventory_supplier_id: '',
        category: '',
        supplier: '',
        unit: 'unidad',
        cost_price: '',
        sale_price: '',
        minimum_stock: 0,
        maximum_stock: '',
        current_stock: 0,
        status: 'active',
        is_visible_in_menu: true,
        is_featured: false,
        notes: '',
    };
}

function emptyCategoryForm() {
    return {
        name: '',
        description: '',
        sort_order: 0,
        status: 'active',
        is_visible_in_menu: true,
    };
}

function emptySupplierForm() {
    return {
        name: '',
        contact_name: '',
        email: '',
        phone: '',
        city: '',
        address: '',
        notes: '',
        status: 'active',
    };
}

function formatMoney(value) {
    const amount = Number(value ?? 0);

    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
    }).format(Number.isNaN(amount) ? 0 : amount);
}

function normalizePriceInput(value) {
    return String(value ?? '').replace(/[^\d]/g, '');
}

function formatPriceInput(value) {
    const normalized = normalizePriceInput(value);

    if (!normalized) {
        return '';
    }

    return new Intl.NumberFormat('es-CO', {
        maximumFractionDigits: 0,
    }).format(Number(normalized));
}

function SectionShell({ eyebrow, title, copy, actions = null, children }) {
    return (
        <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{eyebrow}</p>
                    <h2 className="mt-2 text-3xl font-semibold text-white">{title}</h2>
                    {copy && <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-400">{copy}</p>}
                </div>
                {actions}
            </div>
            <div className="mt-8">{children}</div>
        </section>
    );
}

function ColorPaletteField({ label, value, onChange }) {
    const [isOpen, setIsOpen] = useState(false);
    const [color, setColor] = useColor(value || '#000000');

    useEffect(() => {
        if ((value || '').toLowerCase() !== color.hex.toLowerCase()) {
            setColor(value || '#000000');
        }
    }, [value]);

    return (
        <div className="space-y-3">
            <InputLabel value={label} />
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={() => setIsOpen((current) => !current)}
                    className="h-11 w-11 shrink-0 rounded-2xl border border-white/10 shadow-[0_12px_24px_rgba(0,0,0,0.25)] transition hover:scale-[1.03]"
                    style={{ backgroundColor: value || '#000000' }}
                    aria-label={`Seleccionar ${label.toLowerCase()}`}
                />
                <TextInput
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className="flex-1"
                />
            </div>
            {isOpen && (
                <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#0b1018] p-3 shadow-[0_24px_55px_rgba(0,0,0,0.35)]">
                    <ColorPicker
                        color={color}
                        onChange={(nextColor) => {
                            setColor(nextColor);
                            onChange(nextColor.hex);
                        }}
                        hideInput={['rgb', 'hsv']}
                    />
                </div>
            )}
        </div>
    );
}

function EmptyInventoryState({ organization, selectedEvent, onCreate, processing }) {
    return (
        <section className="rounded-[2rem] border border-dashed border-amber-300/20 bg-amber-300/10 p-10 text-center">
            <p className="text-xs uppercase tracking-[0.28em] text-amber-200">Inventario no inicializado</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Este evento aun no tiene inventario propio</h2>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-stone-300">
                Para cumplir el aislamiento por evento en {organization.name}, primero debes crear el inventario independiente de {selectedEvent.name}. No existe inventario global ni productos compartidos automaticamente entre eventos.
            </p>
            <div className="mt-8">
                <PrimaryButton onClick={onCreate} disabled={processing} className="rounded-2xl">
                    Crear inventario del evento
                </PrimaryButton>
            </div>
        </section>
    );
}

export default function Show({
    auth,
    organization,
    events,
    selectedEvent,
    inventory,
    digitalMenu,
    sections,
    currentSection,
    canCreateInventory,
    summary,
    items,
    categories,
    suppliers,
    recentMovements,
    reconciliations,
    imports,
    status,
}) {
    const [showItemModal, setShowItemModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showMovementModal, setShowMovementModal] = useState(false);
    const [showEventPickerModal, setShowEventPickerModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [isLoadingEvent, setIsLoadingEvent] = useState(false);

    const categoryOptions = categories.map((category) => ({ value: category.id, label: category.name }));
    const supplierOptions = suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name }));
    const itemOptions = items.map((item) => ({ value: item.id, label: `${item.name}${item.sku ? ` · ${item.sku}` : ''}` }));

    const itemForm = useForm(emptyItemForm());
    const categoryForm = useForm(emptyCategoryForm());
    const supplierForm = useForm(emptySupplierForm());
    const movementForm = useForm({
        inventory_item_id: items[0]?.id ?? '',
        type: 'purchase',
        quantity: 1,
        reference: '',
        notes: '',
    });
    const createInventoryForm = useForm({});
    const settingsForm = useForm({
        status: inventory?.status ?? 'open',
        approval_status: inventory?.approval_status ?? 'pending',
        stock_policy: inventory?.stock_policy ?? 'strict',
        allow_negative_stock: Boolean(inventory?.allow_negative_stock),
        require_reference_on_movements: Boolean(inventory?.require_reference_on_movements),
        notes: inventory?.notes ?? '',
        menu_title: digitalMenu?.title ?? selectedEvent.name,
        menu_description: digitalMenu?.description ?? '',
        menu_accent_color: digitalMenu?.accent_color ?? '#f59e0b',
        menu_background_color: digitalMenu?.background_color ?? '#06070a',
        menu_show_out_of_stock: Boolean(digitalMenu?.show_out_of_stock),
        menu_published: Boolean(digitalMenu?.published),
    });
    const reconciliationForm = useForm({ notes: '' });

    useEffect(() => {
        movementForm.setData('inventory_item_id', items[0]?.id ?? '');
    }, [items]);

    useEffect(() => {
        settingsForm.setData({
            status: inventory?.status ?? 'open',
            approval_status: inventory?.approval_status ?? 'pending',
            stock_policy: inventory?.stock_policy ?? 'strict',
            allow_negative_stock: Boolean(inventory?.allow_negative_stock),
            require_reference_on_movements: Boolean(inventory?.require_reference_on_movements),
            notes: inventory?.notes ?? '',
            menu_title: digitalMenu?.title ?? selectedEvent.name,
            menu_description: digitalMenu?.description ?? '',
            menu_accent_color: digitalMenu?.accent_color ?? '#f59e0b',
            menu_background_color: digitalMenu?.background_color ?? '#06070a',
            menu_show_out_of_stock: Boolean(digitalMenu?.show_out_of_stock),
            menu_published: Boolean(digitalMenu?.published),
        });
    }, [inventory, digitalMenu, selectedEvent]);

    useEffect(() => {
        setIsLoadingEvent(false);
    }, [selectedEvent, currentSection]);

    const lowStockItems = useMemo(() => items.filter((item) => item.is_low_stock), [items]);
    const visibleMenuItems = useMemo(() => items.filter((item) => item.is_visible_in_menu), [items]);
    const adjustmentMovements = useMemo(
        () => recentMovements.filter((movement) => ['adjustment-positive', 'adjustment-negative'].includes(movement.type)),
        [recentMovements],
    );
    const canSharePublicMenu = Boolean(digitalMenu?.published && selectedEvent?.public_menu_url);

    const sectionUrlForEvent = (eventId) => route(sectionRouteNames[currentSection] ?? 'inventory.summary', {
        organization: organization.id,
        event: eventId,
    });

    const selectEvent = (eventId) => {
        setIsLoadingEvent(true);
        setShowEventPickerModal(false);
        router.get(sectionUrlForEvent(eventId));
    };

    const openEditItemModal = (item) => {
        setEditingItem(item);
        itemForm.setData({
            name: item.name ?? '',
            barcode: item.barcode ?? '',
            inventory_category_id: item.inventory_category_id ?? '',
            inventory_supplier_id: item.inventory_supplier_id ?? '',
            category: item.category ?? '',
            supplier: item.supplier ?? '',
            unit: item.unit ?? 'unidad',
            cost_price: item.cost_price ?? '',
            sale_price: item.sale_price ?? '',
            minimum_stock: item.minimum_stock ?? 0,
            maximum_stock: item.maximum_stock ?? '',
            current_stock: item.current_stock ?? 0,
            status: item.status ?? 'active',
            is_visible_in_menu: Boolean(item.is_visible_in_menu),
            is_featured: Boolean(item.is_featured),
            notes: item.notes ?? '',
        });
        setShowItemModal(true);
    };

    const openEditCategoryModal = (category) => {
        setEditingCategory(category);
        categoryForm.setData({
            name: category.name ?? '',
            description: category.description ?? '',
            sort_order: category.sort_order ?? 0,
            status: category.status ?? 'active',
            is_visible_in_menu: Boolean(category.is_visible_in_menu),
        });
        setShowCategoryModal(true);
    };

    const openEditSupplierModal = (supplier) => {
        setEditingSupplier(supplier);
        supplierForm.setData({
            name: supplier.name ?? '',
            contact_name: supplier.contact_name ?? '',
            email: supplier.email ?? '',
            phone: supplier.phone ?? '',
            city: supplier.city ?? '',
            address: supplier.address ?? '',
            notes: supplier.notes ?? '',
            status: supplier.status ?? 'active',
        });
        setShowSupplierModal(true);
    };

    const submitCreateInventory = () => {
        createInventoryForm.post(route('inventory.create', { organization: organization.id, event: selectedEvent.id }), buildToastOptions({
            loading: 'Creando inventario del evento...',
            preserveScroll: true,
        }));
    };

    const submitItem = (event) => {
        event.preventDefault();
        const options = buildToastOptions({
            loading: editingItem ? 'Actualizando producto...' : 'Creando producto...',
            preserveScroll: true,
            onSuccess: () => {
                setShowItemModal(false);
                setEditingItem(null);
                itemForm.setData(emptyItemForm());
            },
        });

        if (editingItem) {
            itemForm.put(route('inventory.products.update', { organization: organization.id, event: selectedEvent.id, item: editingItem.id }), options);
            return;
        }

        itemForm.post(route('inventory.products.store', { organization: organization.id, event: selectedEvent.id }), options);
    };

    const submitCategory = (event) => {
        event.preventDefault();
        const options = buildToastOptions({
            loading: editingCategory ? 'Actualizando categoria...' : 'Creando categoria...',
            preserveScroll: true,
            onSuccess: () => {
                setShowCategoryModal(false);
                setEditingCategory(null);
                categoryForm.setData(emptyCategoryForm());
            },
        });

        if (editingCategory) {
            categoryForm.put(route('inventory.categories.update', { organization: organization.id, event: selectedEvent.id, category: editingCategory.id }), options);
            return;
        }

        categoryForm.post(route('inventory.categories.store', { organization: organization.id, event: selectedEvent.id }), options);
    };

    const submitSupplier = (event) => {
        event.preventDefault();
        const options = buildToastOptions({
            loading: editingSupplier ? 'Actualizando proveedor...' : 'Creando proveedor...',
            preserveScroll: true,
            onSuccess: () => {
                setShowSupplierModal(false);
                setEditingSupplier(null);
                supplierForm.setData(emptySupplierForm());
            },
        });

        if (editingSupplier) {
            supplierForm.put(route('inventory.suppliers.update', { organization: organization.id, event: selectedEvent.id, supplier: editingSupplier.id }), options);
            return;
        }

        supplierForm.post(route('inventory.suppliers.store', { organization: organization.id, event: selectedEvent.id }), options);
    };

    const submitMovement = (event) => {
        event.preventDefault();
        movementForm.post(route('inventory.movements.store', { organization: organization.id, event: selectedEvent.id }), buildToastOptions({
            loading: 'Registrando movimiento...',
            preserveScroll: true,
            onSuccess: () => {
                setShowMovementModal(false);
                movementForm.reset('quantity', 'reference', 'notes');
            },
        }));
    };

    const submitSettings = (event) => {
        event.preventDefault();
        settingsForm.put(route('inventory.settings.update', { organization: organization.id, event: selectedEvent.id }), buildToastOptions({
            loading: 'Actualizando configuracion...',
            preserveScroll: true,
        }));
    };

    const submitReconciliation = (event) => {
        event.preventDefault();
        reconciliationForm.post(route('inventory.reconciliations.store', { organization: organization.id, event: selectedEvent.id }), buildToastOptions({
            loading: 'Generando cuadre...',
            preserveScroll: true,
            onSuccess: () => reconciliationForm.reset(),
        }));
    };

    const approveReconciliation = (reconciliationId) => {
        router.patch(
            route('inventory.reconciliations.approve', { organization: organization.id, event: selectedEvent.id, reconciliation: reconciliationId }),
            {},
            buildToastOptions({ loading: 'Aprobando cuadre...', preserveScroll: true }),
        );
    };

    const destroyItem = (item) => {
        router.delete(route('inventory.products.destroy', { organization: organization.id, event: selectedEvent.id, item: item.id }), buildToastOptions({
            loading: 'Eliminando producto...',
            preserveScroll: true,
        }));
    };

    const destroyCategory = (category) => {
        router.delete(route('inventory.categories.destroy', { organization: organization.id, event: selectedEvent.id, category: category.id }), buildToastOptions({
            loading: 'Eliminando categoria...',
            preserveScroll: true,
        }));
    };

    const destroySupplier = (supplier) => {
        router.delete(route('inventory.suppliers.destroy', { organization: organization.id, event: selectedEvent.id, supplier: supplier.id }), buildToastOptions({
            loading: 'Eliminando proveedor...',
            preserveScroll: true,
        }));
    };

    const renderInventoryRequired = () => (
        <EmptyInventoryState
            organization={organization}
            selectedEvent={selectedEvent}
            onCreate={submitCreateInventory}
            processing={createInventoryForm.processing}
        />
    );

    const renderSummary = () => (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {[
                    ['Productos', summary.items_count, FiPackage],
                    ['Categorias', summary.categories_count, FiLayers],
                    ['Proveedores', summary.suppliers_count, FiShoppingBag],
                    ['Stock bajo', summary.low_stock_count, FiAlertTriangle],
                ].map(([label, value, Icon]) => (
                    <div key={label} className="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/75 p-6">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                            <Icon className="h-5 w-5" />
                        </div>
                        <p className="mt-5 text-3xl font-semibold text-white">{value}</p>
                        <p className="mt-2 text-sm text-stone-400">{label}</p>
                    </div>
                ))}
            </div>

            <SectionShell
                eyebrow="Resumen ejecutivo"
                title={`Inventario de ${selectedEvent.name}`}
                copy="Todo lo que ves en esta intranet corresponde exclusivamente al evento activo. No existe transferencia automatica ni reutilizacion global entre eventos."
                actions={(
                    <button
                        type="button"
                        onClick={() => {
                            if (canSharePublicMenu) {
                                copyToClipboardWithToast(selectedEvent.public_menu_url);
                            }
                        }}
                        disabled={!canSharePublicMenu}
                        title={canSharePublicMenu ? 'Copiar enlace publico del menu digital' : 'Primero debes configurar y publicar el menu digital.'}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                            canSharePublicMenu
                                ? 'border-white/10 bg-black/20 text-stone-100 hover:bg-black/30'
                                : 'cursor-not-allowed border-white/5 bg-white/[0.03] text-stone-500 opacity-60'
                        }`}
                    >
                        <FiCopy className="h-4 w-4" />
                        Copiar menu publico
                    </button>
                )}
            >
                <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
                    <div className="space-y-4">
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            Estado del inventario: <span className="font-semibold text-white">{inventory?.status}</span>
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            Productos visibles en menu digital: <span className="font-semibold text-white">{summary.published_products_count}</span>
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            Valor teorico del inventario: <span className="font-semibold text-white">{formatMoney(summary.inventory_value)}</span>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {[
                            'El menu interno es fijo y cada opcion tiene su propia ruta.',
                            'El usuario autenticado opera sobre el evento activo visible en todo momento.',
                            'El panel principal de ROOTS queda fuera de esta intranet.',
                        ].map((item) => (
                            <div key={item} className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4 text-sm text-stone-300">
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            </SectionShell>
        </div>
    );

    const renderProducts = () => (
        <SectionShell
            eyebrow="Productos"
            title="Catalogo del evento"
            copy="Cada producto pertenece exclusivamente al evento seleccionado."
            actions={(
                <PrimaryButton type="button" onClick={() => { setEditingItem(null); itemForm.setData(emptyItemForm()); setShowItemModal(true); }} className="rounded-2xl">
                    <FiPlus className="mr-2 h-4 w-4" />
                    Producto
                </PrimaryButton>
            )}
        >
            <div className="space-y-4">
                {items.length === 0 && <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">No hay productos creados para este evento.</div>}
                {items.map((item) => (
                    <div key={item.id} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/70 p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-lg font-semibold text-white">{item.name}</h4>
                                    {item.is_low_stock && <span className="rounded-full border border-rose-300/20 bg-rose-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-rose-200">Stock bajo</span>}
                                </div>
                                <p className="mt-2 text-sm text-stone-400">{[item.category || 'Sin categoria', item.supplier || 'Sin proveedor', item.sku || 'Sin SKU'].join(' · ')}</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button type="button" onClick={() => openEditItemModal(item)} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200 transition hover:bg-white/[0.06]"><FiEdit3 className="h-4 w-4" />Editar</button>
                                <button type="button" onClick={() => destroyItem(item)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-300/15"><FiTrash2 className="h-4 w-4" />Eliminar</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </SectionShell>
    );

    const renderCategories = () => (
        <SectionShell
            eyebrow="Categorias"
            title="Clasificacion del inventario"
            actions={(
                <PrimaryButton type="button" onClick={() => { setEditingCategory(null); categoryForm.setData(emptyCategoryForm()); setShowCategoryModal(true); }} className="rounded-2xl">
                    <FiPlus className="mr-2 h-4 w-4" />
                    Categoria
                </PrimaryButton>
            )}
        >
            <div className="space-y-4">
                {categories.length === 0 && <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">No hay categorias creadas para este evento.</div>}
                {categories.map((category) => (
                    <div key={category.id} className="flex flex-col gap-4 rounded-[1.5rem] border border-white/10 bg-black/20 p-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <h4 className="text-lg font-semibold text-white">{category.name}</h4>
                            <p className="mt-2 text-sm text-stone-400">Orden {category.sort_order} · {category.items_count} productos</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={() => openEditCategoryModal(category)} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200 transition hover:bg-white/[0.06]"><FiEdit3 className="h-4 w-4" />Editar</button>
                            <button type="button" onClick={() => destroyCategory(category)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-300/15"><FiTrash2 className="h-4 w-4" />Eliminar</button>
                        </div>
                    </div>
                ))}
            </div>
        </SectionShell>
    );

    const renderSuppliers = () => (
        <SectionShell
            eyebrow="Proveedores"
            title="Abastecimiento del evento"
            actions={(
                <PrimaryButton type="button" onClick={() => { setEditingSupplier(null); supplierForm.setData(emptySupplierForm()); setShowSupplierModal(true); }} className="rounded-2xl">
                    <FiPlus className="mr-2 h-4 w-4" />
                    Proveedor
                </PrimaryButton>
            )}
        >
            <div className="space-y-4">
                {suppliers.length === 0 && <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">No hay proveedores creados para este evento.</div>}
                {suppliers.map((supplier) => (
                    <div key={supplier.id} className="flex flex-col gap-4 rounded-[1.5rem] border border-white/10 bg-black/20 p-5 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                            <h4 className="text-lg font-semibold text-white">{supplier.name}</h4>
                            <p className="mt-2 text-sm text-stone-400">{[supplier.contact_name || 'Sin contacto', supplier.phone || 'Sin telefono', supplier.city || 'Sin ciudad'].join(' · ')}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={() => openEditSupplierModal(supplier)} className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200 transition hover:bg-white/[0.06]"><FiEdit3 className="h-4 w-4" />Editar</button>
                            <button type="button" onClick={() => destroySupplier(supplier)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-300/15"><FiTrash2 className="h-4 w-4" />Eliminar</button>
                        </div>
                    </div>
                ))}
            </div>
        </SectionShell>
    );

    const renderMovementList = (title, eyebrow, filterFn = null) => {
        const list = filterFn ? recentMovements.filter(filterFn) : recentMovements;

        return (
            <SectionShell
                eyebrow={eyebrow}
                title={title}
                actions={(
                    <PrimaryButton type="button" onClick={() => setShowMovementModal(true)} className="rounded-2xl">
                        <FiPlus className="mr-2 h-4 w-4" />
                        Movimiento
                    </PrimaryButton>
                )}
            >
                <div className="space-y-4">
                    {list.length === 0 && <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">No hay movimientos en esta vista.</div>}
                    {list.map((movement) => (
                        <div key={movement.id} className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h4 className="font-semibold text-white">{movement.item_name}</h4>
                                    <p className="mt-1 text-sm text-stone-500">{movement.created_at} · {movement.user_name}</p>
                                    <div className="mt-3 space-y-1 text-sm text-stone-300">
                                        <div>Tipo: {movement.type}</div>
                                        <div>Delta: {movement.delta > 0 ? '+' : ''}{movement.delta} {movement.item_unit}</div>
                                        <div>Balance: {movement.balance_after} {movement.item_unit}</div>
                                        {movement.reference && <div>Referencia: {movement.reference}</div>}
                                    </div>
                                </div>
                                <div className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300">{movement.quantity}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </SectionShell>
        );
    };

    const renderAlerts = () => (
        <SectionShell eyebrow="Alertas" title="Riesgos operativos del inventario">
            <div className="space-y-4">
                {lowStockItems.length === 0 && <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">No hay alertas activas para este evento.</div>}
                {lowStockItems.map((item) => (
                    <div key={item.id} className="rounded-[1.5rem] border border-rose-300/20 bg-rose-300/10 p-5">
                        <h4 className="font-semibold text-white">{item.name}</h4>
                        <p className="mt-2 text-sm text-rose-100">Stock actual {item.current_stock} · Minimo {item.minimum_stock}</p>
                    </div>
                ))}
            </div>
        </SectionShell>
    );

    const renderReports = () => (
        <div className="space-y-6">
            <SectionShell eyebrow="Reportes" title="Snapshot exportable del evento">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {[
                        ['Valor teorico', formatMoney(summary.inventory_value), FiClipboard],
                        ['Movimientos', recentMovements.length, FiTrendingUp],
                        ['Cuadres', reconciliations.length, FiCheckCircle],
                        ['Importaciones', imports.length, FiPackage],
                    ].map(([label, value, Icon]) => (
                        <div key={label} className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 p-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200"><Icon className="h-4 w-4" /></div>
                            <div className="mt-4 text-2xl font-semibold text-white">{value}</div>
                            <div className="mt-2 text-sm text-stone-400">{label}</div>
                        </div>
                    ))}
                </div>
            </SectionShell>

            <SectionShell eyebrow="Cuadre" title="Cierre administrativo del inventario">
                <form onSubmit={submitReconciliation} className="space-y-5">
                    <div>
                        <InputLabel value="Notas del cuadre" />
                        <textarea value={reconciliationForm.data.notes} onChange={(event) => reconciliationForm.setData('notes', event.target.value)} className="mt-2 min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20" />
                        <InputError message={reconciliationForm.errors.notes} className="mt-2" />
                    </div>
                    <PrimaryButton disabled={reconciliationForm.processing} className="rounded-2xl">Generar cuadre</PrimaryButton>
                </form>

                <div className="mt-8 space-y-4">
                    {reconciliations.map((reconciliation) => (
                        <div key={reconciliation.id} className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <h4 className="font-semibold text-white">Cuadre #{reconciliation.id}</h4>
                                    <p className="mt-2 text-sm text-stone-400">Creado por {reconciliation.created_by_name} · Estado {reconciliation.status}</p>
                                </div>
                                {reconciliation.can_approve && (
                                    <button type="button" onClick={() => approveReconciliation(reconciliation.id)} className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100 transition hover:bg-emerald-300/15">
                                        Aprobar y cerrar inventario
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </SectionShell>
        </div>
    );

    const renderSettings = () => (
        <SectionShell eyebrow="Configuracion" title="Reglas del inventario y menu digital">
            <form onSubmit={submitSettings} className="space-y-8">
                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <InputLabel value="Estado del inventario" />
                        <SelectInput value={settingsForm.data.status} onChange={(value) => settingsForm.setData('status', value)} options={inventoryStatusOptions} icon={FiPackage} />
                    </div>
                    <div>
                        <InputLabel value="Estado de aprobacion" />
                        <SelectInput value={settingsForm.data.approval_status} onChange={(value) => settingsForm.setData('approval_status', value)} options={approvalStatusOptions} icon={FiCheckCircle} />
                    </div>
                </div>

                <div>
                    <InputLabel value="Politica de stock" />
                    <SelectInput value={settingsForm.data.stock_policy} onChange={(value) => settingsForm.setData('stock_policy', value)} options={stockPolicyOptions} icon={FiSettings} />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                        <span>Permitir stock negativo</span>
                        <ToggleSwitch
                            checked={settingsForm.data.allow_negative_stock}
                            onChange={(checked) => settingsForm.setData('allow_negative_stock', checked)}
                            onLabel="Si"
                            offLabel="No"
                            tooltip="Si activas esta opcion, el sistema permitira registrar salidas o ajustes aunque el stock del producto quede por debajo de cero."
                        />
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                        <span>Exigir referencia en movimientos</span>
                        <ToggleSwitch
                            checked={settingsForm.data.require_reference_on_movements}
                            onChange={(checked) => settingsForm.setData('require_reference_on_movements', checked)}
                            onLabel="Si"
                            offLabel="No"
                            tooltip="Cuando esta opcion esta activa, cada entrada, salida o ajuste debe registrar una referencia para mantener trazabilidad operativa."
                        />
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <InputLabel value="Titulo menu digital" />
                        <TextInput value={settingsForm.data.menu_title} onChange={(event) => settingsForm.setData('menu_title', event.target.value)} className="mt-2" />
                    </div>
                    <div>
                        <InputLabel value="Descripcion menu digital" />
                        <TextInput value={settingsForm.data.menu_description} onChange={(event) => settingsForm.setData('menu_description', event.target.value)} className="mt-2" />
                    </div>
                    <ColorPaletteField
                        label="Color acento"
                        value={settingsForm.data.menu_accent_color}
                        onChange={(nextColor) => settingsForm.setData('menu_accent_color', nextColor)}
                    />
                    <ColorPaletteField
                        label="Color fondo"
                        value={settingsForm.data.menu_background_color}
                        onChange={(nextColor) => settingsForm.setData('menu_background_color', nextColor)}
                    />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                        <span>Mostrar agotados en menu</span>
                        <ToggleSwitch
                            checked={settingsForm.data.menu_show_out_of_stock}
                            onChange={(checked) => settingsForm.setData('menu_show_out_of_stock', checked)}
                            onLabel="Si"
                            offLabel="No"
                            tooltip="Si lo activas, los productos agotados seguiran apareciendo en el menu digital publico. Si no, se ocultaran al cliente."
                        />
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                        <span>Publicar menu digital</span>
                        <ToggleSwitch
                            checked={settingsForm.data.menu_published}
                            onChange={(checked) => settingsForm.setData('menu_published', checked)}
                            onLabel="Si"
                            offLabel="No"
                            tooltip="Al activarlo, el menu digital del evento quedara disponible para abrirse y compartirse con su enlace publico."
                        />
                    </div>
                </div>

                <div>
                    <InputLabel value="Notas operativas" />
                    <textarea value={settingsForm.data.notes} onChange={(event) => settingsForm.setData('notes', event.target.value)} className="mt-2 min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20" />
                </div>

                <div className="flex flex-wrap gap-3">
                    <PrimaryButton disabled={settingsForm.processing} className="rounded-2xl">Guardar configuracion</PrimaryButton>
                    <button
                        type="button"
                        onClick={() => {
                            if (canSharePublicMenu) {
                                copyToClipboardWithToast(selectedEvent.public_menu_url);
                            }
                        }}
                        disabled={!canSharePublicMenu}
                        title={canSharePublicMenu ? 'Copiar enlace publico del menu digital' : 'Primero debes configurar y publicar el menu digital.'}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                            canSharePublicMenu
                                ? 'border-white/10 bg-black/20 text-stone-100 hover:bg-black/30'
                                : 'cursor-not-allowed border-white/5 bg-white/[0.03] text-stone-500 opacity-60'
                        }`}
                    >
                        <FiCopy className="h-4 w-4" />
                        Copiar menu
                    </button>
                    {canSharePublicMenu ? (
                        <a href={selectedEvent.public_menu_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-stone-100 transition hover:bg-black/30"><FiExternalLink className="h-4 w-4" />Abrir menu</a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            title="Primero debes configurar y publicar el menu digital."
                            className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-white/5 bg-white/[0.03] px-4 py-2 text-sm text-stone-500 opacity-60"
                        >
                            <FiExternalLink className="h-4 w-4" />
                            Abrir menu
                        </button>
                    )}
                </div>
            </form>
        </SectionShell>
    );

    const renderContent = () => {
        if (!inventory) {
            return renderInventoryRequired();
        }

        switch (currentSection) {
            case 'summary':
                return renderSummary();
            case 'products':
                return renderProducts();
            case 'categories':
                return renderCategories();
            case 'entries':
                return renderMovementList('Entradas del evento', 'Entradas', (movement) => ['purchase', 'restock', 'return', 'stock-initial'].includes(movement.type));
            case 'exits':
                return renderMovementList('Salidas del evento', 'Salidas', (movement) => ['sale', 'consumption', 'courtesy', 'loss', 'damage'].includes(movement.type));
            case 'adjustments':
                return renderMovementList('Ajustes del inventario', 'Ajustes', (movement) => ['adjustment-positive', 'adjustment-negative'].includes(movement.type));
            case 'suppliers':
                return renderSuppliers();
            case 'movements':
                return renderMovementList('Trazabilidad completa', 'Movimientos');
            case 'alerts':
                return renderAlerts();
            case 'reports':
                return renderReports();
            case 'settings':
                return renderSettings();
            default:
                return renderSummary();
        }
    };

    return (
        <InventoryIntranetLayout
            user={auth.user}
            organization={organization}
            selectedEvent={selectedEvent}
            inventory={inventory}
            sections={sections}
            currentSection={currentSection}
            onOpenEventPicker={() => setShowEventPickerModal(true)}
        >
            <Head title={`Inventario - ${selectedEvent.name}`} />

            {isLoadingEvent && (
                <div className="fixed inset-0 z-40 bg-[#050608]/78 backdrop-blur-sm">
                    <div className="flex min-h-screen items-center justify-center px-4">
                        <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#0b1018]/96 p-8 text-center shadow-2xl shadow-black/40">
                            <div className="mx-auto flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                                <FiCalendar className="h-6 w-6" />
                            </div>
                            <p className="mt-6 text-xs uppercase tracking-[0.28em] text-amber-300">Cargando intranet</p>
                            <h3 className="mt-3 text-2xl font-semibold text-white">Preparando el evento seleccionado</h3>
                            <p className="mt-3 text-sm leading-7 text-stone-400">Estamos cargando toda la informacion del inventario del evento para mantener el contexto administrativo completo.</p>
                        </div>
                    </div>
                </div>
            )}

            {renderContent()}

            <Modal show={showEventPickerModal} onClose={() => setShowEventPickerModal(false)} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Cambiar evento</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">Selecciona otro evento para abrir su intranet</h3>
                    <div className="mt-8 space-y-4">
                        {events.map((event) => (
                            <button key={event.id} type="button" onClick={() => selectEvent(event.id)} className="flex w-full items-start justify-between gap-4 rounded-[1.6rem] border border-white/10 bg-white/[0.03] px-5 py-5 text-left transition hover:border-amber-300/25 hover:bg-amber-300/10">
                                <div>
                                    <div className="text-lg font-semibold text-white">{event.name}</div>
                                    <div className="mt-2 text-sm text-stone-400">{event.status} · {event.starts_at || 'Fecha por definir'}</div>
                                </div>
                                <div className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-amber-200">Abrir</div>
                            </button>
                        ))}
                    </div>
                </div>
            </Modal>

            <Modal show={showItemModal} onClose={() => setShowItemModal(false)} maxWidth="2xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{editingItem ? 'Editar producto' : 'Nuevo producto'}</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">{editingItem ? `Actualizar ${editingItem.name}` : `Crear producto para ${selectedEvent.name}`}</h3>
                    <form onSubmit={submitItem} className="mt-8 space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div><InputLabel value="Nombre" /><TextInput value={itemForm.data.name} onChange={(event) => itemForm.setData('name', event.target.value)} className="mt-2" /><InputError message={itemForm.errors.name} className="mt-2" /></div>
                            <div><InputLabel value="Codigo de barras (opcional)" /><TextInput value={itemForm.data.barcode} onChange={(event) => itemForm.setData('barcode', event.target.value)} className="mt-2" /></div>
                            <div><InputLabel value="Categoria" /><SelectInput value={itemForm.data.inventory_category_id} onChange={(value) => itemForm.setData('inventory_category_id', value)} options={categoryOptions} icon={FiLayers} placeholder="Selecciona una categoria" /></div>
                            <div><InputLabel value="Proveedor" /><SelectInput value={itemForm.data.inventory_supplier_id} onChange={(value) => itemForm.setData('inventory_supplier_id', value)} options={supplierOptions} icon={FiShoppingBag} placeholder="Selecciona un proveedor" /></div>
                            <div><InputLabel value="Unidad" /><TextInput value={itemForm.data.unit} onChange={(event) => itemForm.setData('unit', event.target.value)} className="mt-2" /></div>
                            <div><InputLabel value="Precio de compra (opcional)" /><TextInput type="text" inputMode="numeric" value={formatPriceInput(itemForm.data.cost_price)} onChange={(event) => itemForm.setData('cost_price', normalizePriceInput(event.target.value))} className="mt-2" placeholder="0" /></div>
                            <div><InputLabel value="Precio de venta" /><TextInput type="text" inputMode="numeric" value={formatPriceInput(itemForm.data.sale_price)} onChange={(event) => itemForm.setData('sale_price', normalizePriceInput(event.target.value))} className="mt-2" placeholder="0" /></div>
                            <div><InputLabel value="Stock inicial" /><TextInput type="number" min="0" disabled={Boolean(editingItem)} value={itemForm.data.current_stock} onChange={(event) => itemForm.setData('current_stock', event.target.value)} className="mt-2" /></div>
                            <div><InputLabel value="Stock minimo" /><TextInput type="number" min="0" value={itemForm.data.minimum_stock} onChange={(event) => itemForm.setData('minimum_stock', event.target.value)} className="mt-2" /></div>
                            <div><InputLabel value="Stock maximo" /><TextInput type="number" min="0" value={itemForm.data.maximum_stock} onChange={(event) => itemForm.setData('maximum_stock', event.target.value)} className="mt-2" /></div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                                <span>Visible en menu digital</span>
                                <ToggleSwitch
                                    checked={itemForm.data.is_visible_in_menu}
                                    onChange={(checked) => itemForm.setData('is_visible_in_menu', checked)}
                                    onLabel="Si"
                                    offLabel="No"
                                    tooltip="Si esta opcion esta activa, el producto podra mostrarse en el menu digital publico del evento cuando el menu este publicado."
                                />
                            </div>
                            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                                <span>Destacado en menu digital</span>
                                <ToggleSwitch
                                    checked={itemForm.data.is_featured}
                                    onChange={(checked) => itemForm.setData('is_featured', checked)}
                                    onLabel="Si"
                                    offLabel="No"
                                    tooltip="Activa esta opcion si quieres resaltar este producto dentro del menu digital del evento."
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={() => setShowItemModal(false)} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">Cancelar</button>
                            <PrimaryButton disabled={itemForm.processing} className="rounded-2xl">{editingItem ? 'Guardar cambios' : 'Crear producto'}</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showCategoryModal} onClose={() => setShowCategoryModal(false)} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{editingCategory ? 'Editar categoria' : 'Nueva categoria'}</p>
                    <form onSubmit={submitCategory} className="mt-8 space-y-5">
                        <div className="grid gap-5 md:grid-cols-1">
                            <div><InputLabel value="Nombre" /><TextInput value={categoryForm.data.name} onChange={(event) => categoryForm.setData('name', event.target.value)} className="mt-2" /></div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={() => setShowCategoryModal(false)} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">Cancelar</button>
                            <PrimaryButton disabled={categoryForm.processing} className="rounded-2xl">{editingCategory ? 'Guardar cambios' : 'Crear categoria'}</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showSupplierModal} onClose={() => setShowSupplierModal(false)} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{editingSupplier ? 'Editar proveedor' : 'Nuevo proveedor'}</p>
                    <form onSubmit={submitSupplier} className="mt-8 space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div><InputLabel value="Nombre" /><TextInput value={supplierForm.data.name} onChange={(event) => supplierForm.setData('name', event.target.value)} className="mt-2" /></div>
                            <div><InputLabel value="Contacto" /><TextInput value={supplierForm.data.contact_name} onChange={(event) => supplierForm.setData('contact_name', event.target.value)} className="mt-2" /></div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={() => setShowSupplierModal(false)} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">Cancelar</button>
                            <PrimaryButton disabled={supplierForm.processing} className="rounded-2xl">{editingSupplier ? 'Guardar cambios' : 'Crear proveedor'}</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showMovementModal} onClose={() => setShowMovementModal(false)} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Movimiento</p>
                    <form onSubmit={submitMovement} className="mt-8 space-y-5">
                        <div><InputLabel value="Producto" /><SelectInput value={movementForm.data.inventory_item_id} onChange={(value) => movementForm.setData('inventory_item_id', value)} options={itemOptions} icon={FiPackage} placeholder="Selecciona un producto" /></div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div><InputLabel value="Tipo" /><SelectInput value={movementForm.data.type} onChange={(value) => movementForm.setData('type', value)} options={movementTypeOptions} icon={FiActivity} /></div>
                            <div><InputLabel value="Cantidad" /><TextInput type="number" min="1" value={movementForm.data.quantity} onChange={(event) => movementForm.setData('quantity', event.target.value)} className="mt-2" /></div>
                        </div>
                        <div><InputLabel value="Referencia" /><TextInput value={movementForm.data.reference} onChange={(event) => movementForm.setData('reference', event.target.value)} className="mt-2" /></div>
                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={() => setShowMovementModal(false)} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">Cancelar</button>
                            <PrimaryButton disabled={movementForm.processing} className="rounded-2xl">Registrar</PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </InventoryIntranetLayout>
    );
}
