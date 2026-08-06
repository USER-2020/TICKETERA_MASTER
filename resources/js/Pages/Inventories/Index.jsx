import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SelectInput from '@/Components/SelectInput';
import TextInput from '@/Components/TextInput';
import { buildToastOptions, copyToClipboardWithToast } from '@/lib/appToast';
import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import {
    FiActivity,
    FiAlertTriangle,
    FiArrowLeft,
    FiArrowRight,
    FiBox,
    FiCalendar,
    FiCheckCircle,
    FiClipboard,
    FiCopy,
    FiEdit3,
    FiExternalLink,
    FiGrid,
    FiLayers,
    FiPackage,
    FiPlus,
    FiSettings,
    FiShoppingBag,
    FiTrash2,
    FiTrendingUp,
} from 'react-icons/fi';

const itemStatusOptions = [
    { value: 'active', label: 'Activo' },
    { value: 'inactive', label: 'Inactivo' },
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

const importStatusOptions = [
    { value: 'completed', label: 'Completada' },
    { value: 'processing', label: 'En proceso' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'failed', label: 'Fallida' },
];

const importFileTypeOptions = [
    { value: 'xlsx', label: 'XLSX' },
    { value: 'xls', label: 'XLS' },
    { value: 'csv', label: 'CSV' },
];

const sectionIcons = {
    summary: FiGrid,
    products: FiPackage,
    categories: FiLayers,
    suppliers: FiShoppingBag,
    stock: FiBox,
    entries: FiTrendingUp,
    outputs: FiActivity,
    movements: FiActivity,
    reconciliation: FiCheckCircle,
    'digital-menu': FiExternalLink,
    imports: FiClipboard,
    reports: FiClipboard,
    settings: FiSettings,
};

function emptyItemForm() {
    return {
        name: '',
        code: '',
        sku: '',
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
        is_visible_in_menu: false,
        is_featured: false,
        notes: '',
    };
}

function emptyCategoryForm() {
    return {
        name: '',
        code: '',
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

function InfoCard({ label, value, sublabel, icon: Icon, tone = 'default' }) {
    const toneClass = tone === 'alert'
        ? 'border-rose-300/20 bg-rose-300/10 text-rose-100'
        : 'border-amber-300/20 bg-amber-300/10 text-amber-200';

    return (
        <div className="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/75 p-6">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${toneClass}`}>
                <Icon className="h-5 w-5" />
            </div>
            <p className="mt-5 text-3xl font-semibold text-white">{value}</p>
            <p className="mt-2 text-sm text-stone-400">{label}</p>
            {sublabel && <p className="mt-1 text-xs uppercase tracking-[0.18em] text-stone-500">{sublabel}</p>}
        </div>
    );
}

function EmptyState({ title, copy }) {
    return (
        <div className="rounded-[1.6rem] border border-dashed border-white/10 bg-[#0b1018]/55 px-6 py-10 text-center text-sm text-stone-400">
            <div className="font-medium text-white">{title}</div>
            <p className="mt-2">{copy}</p>
        </div>
    );
}

function CollapsedHint({ label }) {
    return (
        <span className="pointer-events-none absolute left-full top-1/2 z-20 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#0f141d]/96 px-3 py-1.5 text-xs font-medium text-stone-100 shadow-[0_12px_30px_rgba(0,0,0,0.35)] group-hover:inline-flex">
            {label}
        </span>
    );
}

export default function Index({
    auth,
    organization,
    events,
    selectedEvent,
    inventory,
    digitalMenu,
    sections,
    currentSection,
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
    const [showMovementModal, setShowMovementModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [showEventPickerModal, setShowEventPickerModal] = useState(!selectedEvent);
    const [editingItem, setEditingItem] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [moduleSidebarCollapsed, setModuleSidebarCollapsed] = useState(false);
    const [isLoadingEvent, setIsLoadingEvent] = useState(false);

    useEffect(() => {
        const storedValue = window.localStorage.getItem('inventory-module-sidebar-collapsed');

        if (storedValue !== null) {
            setModuleSidebarCollapsed(storedValue === 'true');
        }
    }, []);

    useEffect(() => {
        window.localStorage.setItem('inventory-module-sidebar-collapsed', String(moduleSidebarCollapsed));
    }, [moduleSidebarCollapsed]);

    useEffect(() => {
        setShowEventPickerModal(!selectedEvent);
        setIsLoadingEvent(false);
    }, [selectedEvent]);

    const itemForm = useForm(emptyItemForm());
    const movementForm = useForm({
        inventory_item_id: items[0]?.id ?? '',
        type: 'purchase',
        quantity: 1,
        reference: '',
        notes: '',
    });
    const categoryForm = useForm(emptyCategoryForm());
    const supplierForm = useForm(emptySupplierForm());
    const menuForm = useForm({
        title: digitalMenu?.title ?? selectedEvent?.name ?? '',
        description: digitalMenu?.description ?? '',
        accent_color: digitalMenu?.accent_color ?? '#f59e0b',
        background_color: digitalMenu?.background_color ?? '#06070a',
        show_out_of_stock: Boolean(digitalMenu?.show_out_of_stock),
        published: Boolean(digitalMenu?.published),
    });
    const settingsForm = useForm({
        status: inventory?.status ?? 'open',
        approval_status: inventory?.approval_status ?? 'pending',
        stock_policy: inventory?.stock_policy ?? 'strict',
        allow_negative_stock: Boolean(inventory?.allow_negative_stock),
        require_reference_on_movements: Boolean(inventory?.require_reference_on_movements),
        notes: inventory?.notes ?? '',
    });
    const importForm = useForm({
        file_name: '',
        file_type: 'xlsx',
        status: 'completed',
        rows_total: 0,
        rows_processed: 0,
        rows_rejected: 0,
        notes: '',
    });
    const reconciliationForm = useForm({
        notes: '',
    });

    useEffect(() => {
        movementForm.setData('inventory_item_id', items[0]?.id ?? '');
    }, [items]);

    useEffect(() => {
        menuForm.setData({
            title: digitalMenu?.title ?? selectedEvent?.name ?? '',
            description: digitalMenu?.description ?? '',
            accent_color: digitalMenu?.accent_color ?? '#f59e0b',
            background_color: digitalMenu?.background_color ?? '#06070a',
            show_out_of_stock: Boolean(digitalMenu?.show_out_of_stock),
            published: Boolean(digitalMenu?.published),
        });
    }, [digitalMenu, selectedEvent]);

    useEffect(() => {
        settingsForm.setData({
            status: inventory?.status ?? 'open',
            approval_status: inventory?.approval_status ?? 'pending',
            stock_policy: inventory?.stock_policy ?? 'strict',
            allow_negative_stock: Boolean(inventory?.allow_negative_stock),
            require_reference_on_movements: Boolean(inventory?.require_reference_on_movements),
            notes: inventory?.notes ?? '',
        });
    }, [inventory]);

    const eventOptions = events.map((event) => ({
        value: event.id,
        label: `${event.name} · ${event.status}`,
    }));

    const categoryOptions = categories.map((category) => ({
        value: category.id,
        label: category.name,
    }));

    const supplierOptions = suppliers.map((supplier) => ({
        value: supplier.id,
        label: supplier.name,
    }));

    const inventoryItemOptions = items.map((item) => ({
        value: item.id,
        label: `${item.name}${item.sku ? ` · ${item.sku}` : ''}`,
    }));

    const stats = [
        { label: 'Productos del evento', value: summary.items_count, icon: FiPackage },
        { label: 'Activos', value: summary.active_items_count, icon: FiCheckCircle },
        { label: 'Unidades', value: summary.total_units, icon: FiLayers },
        { label: 'Stock bajo', value: summary.low_stock_count, icon: FiAlertTriangle, tone: 'alert' },
    ];

    const lowStockItems = useMemo(
        () => items.filter((item) => item.is_low_stock),
        [items],
    );

    const visibleMenuItems = useMemo(
        () => items.filter((item) => item.is_visible_in_menu),
        [items],
    );

    const currentSectionLabel = sections.find((section) => section.key === currentSection)?.label ?? 'Resumen';
    const CurrentSectionIcon = sectionIcons[currentSection] ?? FiGrid;

    const selectEvent = (eventId) => {
        if (!eventId) {
            return;
        }

        setIsLoadingEvent(true);
        setShowEventPickerModal(false);

        router.get(route('inventories.show', { event: eventId }), { section: currentSection }, { preserveScroll: true });
    };

    const goToSection = (sectionKey) => {
        if (!selectedEvent) {
            router.get(route('inventories.index'), { section: sectionKey }, { preserveScroll: true });
            return;
        }

        router.get(route('inventories.show', { event: selectedEvent.id }), { section: sectionKey }, { preserveScroll: true });
    };

    const openCreateItemModal = () => {
        setEditingItem(null);
        itemForm.setData(emptyItemForm());
        setShowItemModal(true);
    };

    const openEditItemModal = (item) => {
        setEditingItem(item);
        itemForm.setData({
            name: item.name ?? '',
            code: item.code ?? '',
            sku: item.sku ?? '',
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

    const openCreateCategoryModal = () => {
        setEditingCategory(null);
        categoryForm.setData(emptyCategoryForm());
        setShowCategoryModal(true);
    };

    const openEditCategoryModal = (category) => {
        setEditingCategory(category);
        categoryForm.setData({
            name: category.name ?? '',
            code: category.code ?? '',
            description: category.description ?? '',
            sort_order: category.sort_order ?? 0,
            status: category.status ?? 'active',
            is_visible_in_menu: Boolean(category.is_visible_in_menu),
        });
        setShowCategoryModal(true);
    };

    const openCreateSupplierModal = () => {
        setEditingSupplier(null);
        supplierForm.setData(emptySupplierForm());
        setShowSupplierModal(true);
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

    const closeItemModal = () => {
        setShowItemModal(false);
        setEditingItem(null);
        itemForm.clearErrors();
        itemForm.setData(emptyItemForm());
    };

    const closeCategoryModal = () => {
        setShowCategoryModal(false);
        setEditingCategory(null);
        categoryForm.clearErrors();
        categoryForm.setData(emptyCategoryForm());
    };

    const closeSupplierModal = () => {
        setShowSupplierModal(false);
        setEditingSupplier(null);
        supplierForm.clearErrors();
        supplierForm.setData(emptySupplierForm());
    };

    const closeMovementModal = () => {
        setShowMovementModal(false);
        movementForm.clearErrors();
        movementForm.setData({
            inventory_item_id: items[0]?.id ?? '',
            type: 'purchase',
            quantity: 1,
            reference: '',
            notes: '',
        });
    };

    const submitItem = (event) => {
        event.preventDefault();

        const options = buildToastOptions({
            loading: editingItem ? 'Actualizando producto...' : 'Creando producto...',
            preserveScroll: true,
            onSuccess: closeItemModal,
        });

        if (editingItem) {
            itemForm.put(route('inventories.items.update', { event: selectedEvent.id, item: editingItem.id }), options);
            return;
        }

        itemForm.post(route('inventories.items.store', { event: selectedEvent.id }), options);
    };

    const submitCategory = (event) => {
        event.preventDefault();

        const options = buildToastOptions({
            loading: editingCategory ? 'Actualizando categoria...' : 'Creando categoria...',
            preserveScroll: true,
            onSuccess: closeCategoryModal,
        });

        if (editingCategory) {
            categoryForm.put(route('inventories.categories.update', { event: selectedEvent.id, category: editingCategory.id }), options);
            return;
        }

        categoryForm.post(route('inventories.categories.store', { event: selectedEvent.id }), options);
    };

    const submitSupplier = (event) => {
        event.preventDefault();

        const options = buildToastOptions({
            loading: editingSupplier ? 'Actualizando proveedor...' : 'Creando proveedor...',
            preserveScroll: true,
            onSuccess: closeSupplierModal,
        });

        if (editingSupplier) {
            supplierForm.put(route('inventories.suppliers.update', { event: selectedEvent.id, supplier: editingSupplier.id }), options);
            return;
        }

        supplierForm.post(route('inventories.suppliers.store', { event: selectedEvent.id }), options);
    };

    const submitMovement = (event) => {
        event.preventDefault();

        movementForm.post(route('inventories.movements.store', { event: selectedEvent.id }), buildToastOptions({
            loading: 'Registrando movimiento...',
            preserveScroll: true,
            onSuccess: closeMovementModal,
        }));
    };

    const submitMenuSettings = (event) => {
        event.preventDefault();

        menuForm.put(route('inventories.digital-menu.update', { event: selectedEvent.id }), buildToastOptions({
            loading: 'Guardando menu digital...',
            preserveScroll: true,
        }));
    };

    const submitInventorySettings = (event) => {
        event.preventDefault();

        settingsForm.put(route('inventories.settings.update', { event: selectedEvent.id }), buildToastOptions({
            loading: 'Actualizando configuracion...',
            preserveScroll: true,
        }));
    };

    const submitImportLog = (event) => {
        event.preventDefault();

        importForm.post(route('inventories.imports.store', { event: selectedEvent.id }), buildToastOptions({
            loading: 'Registrando importacion...',
            preserveScroll: true,
            onSuccess: () => importForm.reset(),
        }));
    };

    const submitReconciliation = (event) => {
        event.preventDefault();

        reconciliationForm.post(route('inventories.reconciliations.store', { event: selectedEvent.id }), buildToastOptions({
            loading: 'Generando cuadre...',
            preserveScroll: true,
            onSuccess: () => reconciliationForm.reset(),
        }));
    };

    const approveReconciliation = (reconciliationId) => {
        router.patch(route('inventories.reconciliations.approve', { event: selectedEvent.id, reconciliation: reconciliationId }), {}, buildToastOptions({
            loading: 'Aprobando cuadre...',
            preserveScroll: true,
        }));
    };

    const deleteItem = (item) => {
        router.delete(route('inventories.items.destroy', { event: selectedEvent.id, item: item.id }), buildToastOptions({
            loading: `Eliminando ${item.name}...`,
            preserveScroll: true,
        }));
    };

    const deleteCategory = (category) => {
        router.delete(route('inventories.categories.destroy', { event: selectedEvent.id, category: category.id }), buildToastOptions({
            loading: `Eliminando ${category.name}...`,
            preserveScroll: true,
        }));
    };

    const deleteSupplier = (supplier) => {
        router.delete(route('inventories.suppliers.destroy', { event: selectedEvent.id, supplier: supplier.id }), buildToastOptions({
            loading: `Eliminando ${supplier.name}...`,
            preserveScroll: true,
        }));
    };

    const movementFilters = {
        entries: ['purchase', 'restock', 'return', 'adjustment-positive', 'stock-initial'],
        outputs: ['sale', 'consumption', 'courtesy', 'loss', 'damage', 'adjustment-negative'],
    };

    const renderSummary = () => (
        <div className="space-y-6">
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <InfoCard
                        key={stat.label}
                        label={stat.label}
                        value={stat.value}
                        icon={stat.icon}
                        tone={stat.tone}
                    />
                ))}
            </section>

            <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Snapshot del evento</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">Todo el inventario operativo de {selectedEvent.name}</h3>
                    <p className="mt-3 text-sm leading-7 text-stone-400">
                        El inventario ya vive aislado por evento. Desde aqui controlas catalogo, abastecimiento, stock, cuadre y publicacion del menu digital.
                    </p>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Categorias</div>
                            <div className="mt-2 text-3xl font-semibold text-white">{summary.categories_count}</div>
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Proveedores</div>
                            <div className="mt-2 text-3xl font-semibold text-white">{summary.suppliers_count}</div>
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Menu visible</div>
                            <div className="mt-2 text-3xl font-semibold text-white">{summary.published_products_count}</div>
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4 text-sm text-stone-300">
                            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Valor teorico</div>
                            <div className="mt-2 text-2xl font-semibold text-white">{formatMoney(summary.inventory_value)}</div>
                        </div>
                    </div>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Roadmap aplicado</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">Secciones ya vivas</h3>
                    <div className="mt-6 space-y-3">
                        {[
                            'CRUD de productos con categoria y proveedor por ID',
                            'Cuadre que cierra el inventario del evento',
                            'Menu digital con estado de publicacion propio',
                            'Registro operativo de importaciones y movimientos',
                        ].map((item) => (
                            <div key={item} className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4 text-sm text-stone-300">
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );

    const renderProducts = () => (
        <section className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-amber-300">CRUD de productos</p>
                        <h3 className="mt-2 text-2xl font-semibold text-white">Catalogo del evento</h3>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    {items.length === 0 && (
                        <EmptyState title="Aun no hay productos" copy="Inicializa el inventario creando el primer producto de este evento." />
                    )}

                    {items.map((item) => (
                        <div key={item.id} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/70 p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="text-lg font-semibold text-white">{item.name}</h4>
                                        <span className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em] ${
                                            item.status === 'active'
                                                ? 'border border-emerald-300/20 bg-emerald-300/10 text-emerald-200'
                                                : 'border border-stone-300/20 bg-stone-300/10 text-stone-300'
                                        }`}>
                                            {item.status === 'active' ? 'Activo' : 'Inactivo'}
                                        </span>
                                        {item.is_low_stock && (
                                            <span className="rounded-full border border-rose-300/20 bg-rose-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-rose-200">
                                                Stock bajo
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 text-sm text-stone-400">
                                        {[item.category || 'Sin categoria', item.sku || 'Sin SKU', item.supplier || 'Sin proveedor'].join(' · ')}
                                    </p>
                                    {item.notes && <p className="mt-3 text-sm leading-6 text-stone-300">{item.notes}</p>}
                                </div>

                                <div className="flex flex-col gap-3">
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={() => openEditItemModal(item)}
                                            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200 transition hover:bg-white/[0.06]"
                                        >
                                            <FiEdit3 className="h-4 w-4" />
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteItem(item)}
                                            className="inline-flex items-center gap-2 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-300/15"
                                        >
                                            <FiTrash2 className="h-4 w-4" />
                                            Eliminar
                                        </button>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                                            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Stock</p>
                                            <p className="mt-2 text-2xl font-semibold text-white">{item.current_stock}</p>
                                            <p className="text-xs text-stone-500">{item.unit}</p>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                                            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Minimo</p>
                                            <p className="mt-2 text-2xl font-semibold text-white">{item.minimum_stock}</p>
                                            <p className="text-xs text-stone-500">{item.unit}</p>
                                        </div>
                                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                                            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Venta</p>
                                            <p className="mt-2 text-sm font-semibold text-white">{item.sale_price ? formatMoney(item.sale_price) : 'Sin precio'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    const renderCategories = () => (
        <section className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">CRUD de categorias</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Taxonomia del evento</h3>

                <div className="mt-6 space-y-4">
                    {categories.length === 0 && (
                        <EmptyState title="No hay categorias" copy="Crea categorias propias del evento para ordenar catalogo, stock y menu digital." />
                    )}

                    {categories.map((category) => (
                        <div key={category.id} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/70 p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-lg font-semibold text-white">{category.name}</h4>
                                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-stone-300">
                                            {category.status}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-stone-400">
                                        Codigo: {category.code || 'Sin codigo'} · Orden: {category.sort_order} · Items: {category.items_count}
                                    </p>
                                    {category.description && <p className="mt-3 text-sm leading-6 text-stone-300">{category.description}</p>}
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        onClick={() => openEditCategoryModal(category)}
                                        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200 transition hover:bg-white/[0.06]"
                                    >
                                        <FiEdit3 className="h-4 w-4" />
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteCategory(category)}
                                        className="inline-flex items-center gap-2 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-300/15"
                                    >
                                        <FiTrash2 className="h-4 w-4" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    const renderSuppliers = () => (
        <section className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">CRUD de proveedores</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Abastecimiento del evento</h3>

                <div className="mt-6 space-y-4">
                    {suppliers.length === 0 && (
                        <EmptyState title="No hay proveedores" copy="Registra los proveedores que abastecen este evento y conectalos con los productos." />
                    )}

                    {suppliers.map((supplier) => (
                        <div key={supplier.id} className="rounded-[1.6rem] border border-white/10 bg-[#0b1018]/70 p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-lg font-semibold text-white">{supplier.name}</h4>
                                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-stone-300">
                                            {supplier.status}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-stone-400">
                                        {[supplier.contact_name || 'Sin contacto', supplier.phone || 'Sin telefono', supplier.city || 'Sin ciudad'].join(' · ')}
                                    </p>
                                    <p className="mt-2 text-sm text-stone-500">Items asociados: {supplier.items_count}</p>
                                    {supplier.notes && <p className="mt-3 text-sm leading-6 text-stone-300">{supplier.notes}</p>}
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        onClick={() => openEditSupplierModal(supplier)}
                                        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200 transition hover:bg-white/[0.06]"
                                    >
                                        <FiEdit3 className="h-4 w-4" />
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteSupplier(supplier)}
                                        className="inline-flex items-center gap-2 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-300/15"
                                    >
                                        <FiTrash2 className="h-4 w-4" />
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    const renderStock = () => (
        <section className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <InfoCard label="Productos con stock bajo" value={summary.low_stock_count} icon={FiAlertTriangle} tone="alert" />
                <InfoCard label="Productos visibles en menu" value={summary.published_products_count} icon={FiExternalLink} />
                <InfoCard label="Valor total" value={formatMoney(summary.inventory_value)} icon={FiBox} />
                <InfoCard label="Movimientos recientes" value={recentMovements.length} icon={FiActivity} />
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Concentrado de existencias</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Estado de stock por producto</h3>

                <div className="mt-6 space-y-4">
                    {items.length === 0 && (
                        <EmptyState title="No hay stock para mostrar" copy="Agrega productos y movimientos para ver la concentracion operativa del evento." />
                    )}

                    {items.map((item) => (
                        <div key={item.id} className="grid gap-4 rounded-[1.4rem] border border-white/10 bg-[#0b1018]/72 p-5 md:grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,0.6fr))]">
                            <div>
                                <div className="font-semibold text-white">{item.name}</div>
                                <div className="mt-2 text-sm text-stone-400">{item.category || 'Sin categoria'} · {item.supplier || 'Sin proveedor'}</div>
                            </div>
                            <div>
                                <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Actual</div>
                                <div className="mt-2 text-xl font-semibold text-white">{item.current_stock}</div>
                            </div>
                            <div>
                                <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Minimo</div>
                                <div className="mt-2 text-xl font-semibold text-white">{item.minimum_stock}</div>
                            </div>
                            <div>
                                <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Maximo</div>
                                <div className="mt-2 text-xl font-semibold text-white">{item.maximum_stock || '-'}</div>
                            </div>
                            <div>
                                <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Unidad</div>
                                <div className="mt-2 text-xl font-semibold text-white">{item.unit}</div>
                            </div>
                            <div>
                                <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Estado</div>
                                <div className={`mt-2 text-sm font-semibold ${item.is_low_stock ? 'text-rose-200' : 'text-emerald-200'}`}>
                                    {item.is_low_stock ? 'Alerta' : 'Estable'}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    const renderMovements = ({ title, eyebrow, filterTypes = null }) => {
        const filteredMovements = filterTypes
            ? recentMovements.filter((movement) => filterTypes.includes(movement.type))
            : recentMovements;

        return (
            <section className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{eyebrow}</p>
                        <h3 className="mt-2 text-2xl font-semibold text-white">{title}</h3>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    {filteredMovements.length === 0 && (
                        <EmptyState title="Sin movimientos en esta vista" copy="Cuando registres operaciones del evento apareceran aqui con su trazabilidad." />
                    )}

                    {filteredMovements.map((movement) => (
                        <div key={movement.id} className="rounded-[1.6rem] border border-white/10 bg-black/20 p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h4 className="font-semibold text-white">{movement.item_name}</h4>
                                    <p className="mt-1 text-sm text-stone-500">{movement.created_at} · {movement.user_name}</p>
                                    <div className="mt-4 space-y-1 text-sm text-stone-300">
                                        <div>Tipo: {movement.type}</div>
                                        <div>Delta: {movement.delta > 0 ? '+' : ''}{movement.delta} {movement.item_unit}</div>
                                        <div>Balance: {movement.balance_after} {movement.item_unit}</div>
                                        {movement.reference && <div>Referencia: {movement.reference}</div>}
                                        {movement.notes && <div>Nota: {movement.notes}</div>}
                                    </div>
                                </div>
                                <div className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300">
                                    {movement.quantity}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        );
    };

    const renderReconciliation = () => (
        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Cuadre operativo</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Generar snapshot del cierre</h3>
                <p className="mt-3 text-sm leading-7 text-stone-400">
                    El cuadre toma el estado actual del inventario del evento. Al aprobarse, el inventario pasa a estado cerrado.
                </p>

                <form onSubmit={submitReconciliation} className="mt-6 space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4">
                            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Items actuales</div>
                            <div className="mt-2 text-3xl font-semibold text-white">{summary.items_count}</div>
                        </div>
                        <div className="rounded-[1.5rem] border border-white/10 bg-[#0b1018]/80 px-5 py-4">
                            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Estado inventario</div>
                            <div className="mt-2 text-2xl font-semibold text-white">{inventory?.status || 'open'}</div>
                        </div>
                    </div>

                    <div>
                        <InputLabel value="Notas del cuadre" />
                        <textarea
                            value={reconciliationForm.data.notes}
                            onChange={(event) => reconciliationForm.setData('notes', event.target.value)}
                            className="mt-2 min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                        />
                        <InputError message={reconciliationForm.errors.notes} className="mt-2" />
                    </div>

                    <PrimaryButton disabled={reconciliationForm.processing} className="rounded-2xl">
                        Crear cuadre
                    </PrimaryButton>
                </form>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Historial</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Cuadres emitidos</h3>

                <div className="mt-6 space-y-4">
                    {reconciliations.length === 0 && (
                        <EmptyState title="Aun no hay cuadres" copy="Genera el primer cuadre cuando el evento entre en fase de cierre." />
                    )}

                    {reconciliations.map((reconciliation) => (
                        <div key={reconciliation.id} className="rounded-[1.6rem] border border-white/10 bg-black/20 p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h4 className="font-semibold text-white">Cuadre #{reconciliation.id}</h4>
                                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-stone-300">
                                            {reconciliation.status}
                                        </span>
                                    </div>
                                    <div className="mt-3 space-y-1 text-sm text-stone-300">
                                        <div>Items: {reconciliation.items_count}</div>
                                        <div>Diferencia total: {reconciliation.total_difference}</div>
                                        <div>Creado por: {reconciliation.created_by_name || 'N/A'}</div>
                                        {reconciliation.approved_by_name && <div>Aprobado por: {reconciliation.approved_by_name}</div>}
                                        {reconciliation.approved_at && <div>Aprobado: {reconciliation.approved_at}</div>}
                                        {reconciliation.notes && <div>Notas: {reconciliation.notes}</div>}
                                    </div>
                                </div>

                                {reconciliation.can_approve && (
                                    <button
                                        type="button"
                                        onClick={() => approveReconciliation(reconciliation.id)}
                                        className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100 transition hover:bg-emerald-300/15"
                                    >
                                        Aprobar y cerrar
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    const renderDigitalMenu = () => (
        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Menu digital por evento</p>
                <h3 className="mt-3 text-2xl font-semibold text-white">Publicacion y apariencia</h3>

                <form onSubmit={submitMenuSettings} className="mt-6 space-y-5">
                    <div>
                        <InputLabel value="Titulo" />
                        <TextInput value={menuForm.data.title} onChange={(event) => menuForm.setData('title', event.target.value)} className="mt-2" />
                        <InputError message={menuForm.errors.title} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel value="Descripcion" />
                        <textarea
                            value={menuForm.data.description}
                            onChange={(event) => menuForm.setData('description', event.target.value)}
                            className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                        />
                        <InputError message={menuForm.errors.description} className="mt-2" />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <InputLabel value="Color acento" />
                            <TextInput value={menuForm.data.accent_color} onChange={(event) => menuForm.setData('accent_color', event.target.value)} className="mt-2" />
                            <InputError message={menuForm.errors.accent_color} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel value="Color fondo" />
                            <TextInput value={menuForm.data.background_color} onChange={(event) => menuForm.setData('background_color', event.target.value)} className="mt-2" />
                            <InputError message={menuForm.errors.background_color} className="mt-2" />
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                            <input
                                type="checkbox"
                                checked={menuForm.data.show_out_of_stock}
                                onChange={(event) => menuForm.setData('show_out_of_stock', event.target.checked)}
                                className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                            />
                            Mostrar agotados
                        </label>
                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                            <input
                                type="checkbox"
                                checked={menuForm.data.published}
                                onChange={(event) => menuForm.setData('published', event.target.checked)}
                                className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                            />
                            Publicado
                        </label>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <PrimaryButton disabled={menuForm.processing} className="rounded-2xl">
                            Guardar menu
                        </PrimaryButton>
                        <button
                            type="button"
                            onClick={() => copyToClipboardWithToast(digitalMenu?.url || selectedEvent.public_menu_url)}
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-stone-100 transition hover:bg-black/30"
                        >
                            <FiCopy className="h-4 w-4" />
                            Copiar enlace
                        </button>
                        <a
                            href={digitalMenu?.url || selectedEvent.public_menu_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-stone-100 transition hover:bg-black/30"
                        >
                            <FiExternalLink className="h-4 w-4" />
                            Abrir menu
                        </a>
                    </div>
                </form>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Preview operativo</p>
                <div className="mt-6 space-y-4">
                    <div className="rounded-[1.6rem] border border-white/10 p-5" style={{ background: `linear-gradient(135deg, ${menuForm.data.background_color}, rgba(15, 23, 42, 0.96))` }}>
                        <div className="text-xs uppercase tracking-[0.24em]" style={{ color: menuForm.data.accent_color }}>
                            Menu digital
                        </div>
                        <h4 className="mt-3 text-2xl font-semibold text-white">{menuForm.data.title || selectedEvent.name}</h4>
                        <p className="mt-3 text-sm leading-7 text-stone-300">
                            {menuForm.data.description || 'Sin descripcion configurada para este evento.'}
                        </p>
                        <div className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">
                            {menuForm.data.published ? 'Publicado' : 'Borrador'} · {visibleMenuItems.length} items visibles
                        </div>
                    </div>

                    {visibleMenuItems.slice(0, 6).map((item) => (
                        <div key={item.id} className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <div className="font-semibold text-white">{item.name}</div>
                                    <div className="mt-1 text-sm text-stone-400">{item.category || 'Producto del evento'}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-semibold text-white">{item.sale_price ? formatMoney(item.sale_price) : 'Sin precio'}</div>
                                    {item.is_featured && (
                                        <span className="mt-2 inline-flex rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-amber-200">
                                            Destacado
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {visibleMenuItems.length === 0 && (
                        <EmptyState title="No hay productos visibles" copy="Marca productos como visibles en menu digital desde el CRUD de productos." />
                    )}
                </div>
            </div>
        </section>
    );

    const renderImports = () => (
        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Registro de importaciones</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Bitacora por evento</h3>

                <form onSubmit={submitImportLog} className="mt-6 space-y-5">
                    <div>
                        <InputLabel value="Nombre del archivo" />
                        <TextInput value={importForm.data.file_name} onChange={(event) => importForm.setData('file_name', event.target.value)} className="mt-2" />
                        <InputError message={importForm.errors.file_name} className="mt-2" />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <InputLabel value="Tipo de archivo" />
                            <SelectInput value={importForm.data.file_type} onChange={(value) => importForm.setData('file_type', value)} options={importFileTypeOptions} icon={FiClipboard} />
                            <InputError message={importForm.errors.file_type} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel value="Estado" />
                            <SelectInput value={importForm.data.status} onChange={(value) => importForm.setData('status', value)} options={importStatusOptions} icon={FiCheckCircle} />
                            <InputError message={importForm.errors.status} className="mt-2" />
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        <div>
                            <InputLabel value="Filas totales" />
                            <TextInput type="number" min="0" value={importForm.data.rows_total} onChange={(event) => importForm.setData('rows_total', event.target.value)} className="mt-2" />
                            <InputError message={importForm.errors.rows_total} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel value="Procesadas" />
                            <TextInput type="number" min="0" value={importForm.data.rows_processed} onChange={(event) => importForm.setData('rows_processed', event.target.value)} className="mt-2" />
                            <InputError message={importForm.errors.rows_processed} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel value="Rechazadas" />
                            <TextInput type="number" min="0" value={importForm.data.rows_rejected} onChange={(event) => importForm.setData('rows_rejected', event.target.value)} className="mt-2" />
                            <InputError message={importForm.errors.rows_rejected} className="mt-2" />
                        </div>
                    </div>

                    <div>
                        <InputLabel value="Notas" />
                        <textarea
                            value={importForm.data.notes}
                            onChange={(event) => importForm.setData('notes', event.target.value)}
                            className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                        />
                        <InputError message={importForm.errors.notes} className="mt-2" />
                    </div>

                    <PrimaryButton disabled={importForm.processing} className="rounded-2xl">
                        Registrar importacion
                    </PrimaryButton>
                </form>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Historial</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Importaciones del evento</h3>

                <div className="mt-6 space-y-4">
                    {imports.length === 0 && (
                        <EmptyState title="Sin importaciones registradas" copy="Cuando ejecutes cargas masivas o documentes una importacion apareceran aqui." />
                    )}

                    {imports.map((item) => (
                        <div key={item.id} className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div>
                                    <div className="font-semibold text-white">{item.file_name}</div>
                                    <div className="mt-2 text-sm text-stone-400">{item.file_type?.toUpperCase()} · {item.status} · {item.created_at}</div>
                                    <div className="mt-3 text-sm text-stone-300">
                                        {item.rows_processed}/{item.rows_total} procesadas · {item.rows_rejected} rechazadas
                                    </div>
                                    {item.notes && <p className="mt-3 text-sm leading-6 text-stone-300">{item.notes}</p>}
                                </div>
                                <div className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-300">
                                    {item.user_name}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );

    const renderReports = () => (
        <section className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <InfoCard label="Valor teorico" value={formatMoney(summary.inventory_value)} icon={FiClipboard} />
                <InfoCard label="Bajo stock" value={summary.low_stock_count} icon={FiAlertTriangle} tone="alert" />
                <InfoCard label="Cuadres" value={reconciliations.length} icon={FiCheckCircle} />
                <InfoCard label="Importaciones" value={imports.length} icon={FiTrendingUp} />
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Alertas del reporte</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">Productos criticos</h3>
                    <div className="mt-6 space-y-3">
                        {lowStockItems.length === 0 && (
                            <EmptyState title="Sin alertas" copy="No hay productos por debajo del minimo configurado en este evento." />
                        )}
                        {lowStockItems.map((item) => (
                            <div key={item.id} className="rounded-[1.4rem] border border-white/10 bg-[#0b1018]/80 px-4 py-4 text-sm text-stone-300">
                                {item.name} · actual {item.current_stock} / minimo {item.minimum_stock}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Snapshot exportable</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">Resumen ejecutivo</h3>
                    <div className="mt-6 space-y-4 text-sm text-stone-300">
                        <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">Evento: {selectedEvent.name}</div>
                        <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">Inventario: {inventory?.status || 'open'} · Aprobacion: {inventory?.approval_status || 'pending'}</div>
                        <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">Productos: {summary.items_count} · Categorias: {summary.categories_count} · Proveedores: {summary.suppliers_count}</div>
                        <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">Movimientos recientes: {recentMovements.length} · Menu visible: {summary.published_products_count}</div>
                    </div>
                </div>
            </div>
        </section>
    );

    const renderSettings = () => (
        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Configuracion del inventario</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Reglas operativas del evento</h3>

                <form onSubmit={submitInventorySettings} className="mt-6 space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <InputLabel value="Estado del inventario" />
                            <SelectInput value={settingsForm.data.status} onChange={(value) => settingsForm.setData('status', value)} options={inventoryStatusOptions} icon={FiBox} />
                            <InputError message={settingsForm.errors.status} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel value="Estado de aprobacion" />
                            <SelectInput value={settingsForm.data.approval_status} onChange={(value) => settingsForm.setData('approval_status', value)} options={approvalStatusOptions} icon={FiCheckCircle} />
                            <InputError message={settingsForm.errors.approval_status} className="mt-2" />
                        </div>
                    </div>

                    <div>
                        <InputLabel value="Politica de stock" />
                        <SelectInput value={settingsForm.data.stock_policy} onChange={(value) => settingsForm.setData('stock_policy', value)} options={stockPolicyOptions} icon={FiSettings} />
                        <InputError message={settingsForm.errors.stock_policy} className="mt-2" />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                            <input
                                type="checkbox"
                                checked={settingsForm.data.allow_negative_stock}
                                onChange={(event) => settingsForm.setData('allow_negative_stock', event.target.checked)}
                                className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                            />
                            Permitir stock negativo
                        </label>
                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                            <input
                                type="checkbox"
                                checked={settingsForm.data.require_reference_on_movements}
                                onChange={(event) => settingsForm.setData('require_reference_on_movements', event.target.checked)}
                                className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                            />
                            Exigir referencia en movimientos
                        </label>
                    </div>

                    <div>
                        <InputLabel value="Notas operativas" />
                        <textarea
                            value={settingsForm.data.notes}
                            onChange={(event) => settingsForm.setData('notes', event.target.value)}
                            className="mt-2 min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                        />
                        <InputError message={settingsForm.errors.notes} className="mt-2" />
                    </div>

                    <PrimaryButton disabled={settingsForm.processing} className="rounded-2xl">
                        Guardar configuracion
                    </PrimaryButton>
                </form>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-[#0b1018]/82 p-8 shadow-2xl shadow-black/10">
                <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Estado actual</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">Reglas vigentes</h3>
                <div className="mt-6 space-y-4 text-sm text-stone-300">
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">
                        Estado: <span className="font-semibold text-white">{inventory?.status || 'open'}</span>
                    </div>
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">
                        Aprobacion: <span className="font-semibold text-white">{inventory?.approval_status || 'pending'}</span>
                    </div>
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">
                        Politica: <span className="font-semibold text-white">{inventory?.stock_policy || 'strict'}</span>
                    </div>
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">
                        Referencia obligatoria: <span className="font-semibold text-white">{inventory?.require_reference_on_movements ? 'Si' : 'No'}</span>
                    </div>
                    <div className="rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-4">
                        Cierre: <span className="font-semibold text-white">{inventory?.closed_at || 'Aun abierto'}</span>
                    </div>
                </div>
            </div>
        </section>
    );

    const renderSectionContent = () => {
        switch (currentSection) {
            case 'summary':
                return renderSummary();
            case 'products':
                return renderProducts();
            case 'categories':
                return renderCategories();
            case 'suppliers':
                return renderSuppliers();
            case 'stock':
                return renderStock();
            case 'entries':
                return renderMovements({ title: 'Entradas y reposiciones', eyebrow: 'Entradas del evento', filterTypes: movementFilters.entries });
            case 'outputs':
                return renderMovements({ title: 'Salidas operativas y comerciales', eyebrow: 'Salidas del evento', filterTypes: movementFilters.outputs });
            case 'movements':
                return renderMovements({ title: 'Trazabilidad completa del inventario', eyebrow: 'Movimientos del evento' });
            case 'reconciliation':
                return renderReconciliation();
            case 'digital-menu':
                return renderDigitalMenu();
            case 'imports':
                return renderImports();
            case 'reports':
                return renderReports();
            case 'settings':
                return renderSettings();
            default:
                return renderSummary();
        }
    };

    const actionButtons = {
        products: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={openCreateItemModal}>
                <FiPlus className="mr-2 h-4 w-4" />
                Producto
            </PrimaryButton>
        ),
        categories: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={openCreateCategoryModal}>
                <FiPlus className="mr-2 h-4 w-4" />
                Categoria
            </PrimaryButton>
        ),
        suppliers: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={openCreateSupplierModal}>
                <FiPlus className="mr-2 h-4 w-4" />
                Proveedor
            </PrimaryButton>
        ),
        entries: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={() => setShowMovementModal(true)}>
                <FiPlus className="mr-2 h-4 w-4" />
                Entrada
            </PrimaryButton>
        ),
        outputs: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={() => setShowMovementModal(true)}>
                <FiPlus className="mr-2 h-4 w-4" />
                Salida
            </PrimaryButton>
        ),
        movements: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={() => setShowMovementModal(true)}>
                <FiPlus className="mr-2 h-4 w-4" />
                Movimiento
            </PrimaryButton>
        ),
        reconciliation: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={() => goToSection('reconciliation')}>
                <FiCheckCircle className="mr-2 h-4 w-4" />
                Cuadre
            </PrimaryButton>
        ),
        imports: (
            <PrimaryButton type="button" className="rounded-2xl" onClick={() => goToSection('imports')}>
                <FiClipboard className="mr-2 h-4 w-4" />
                Importacion
            </PrimaryButton>
        ),
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={(
                <div className="flex flex-col gap-2">
                    <p className="text-xs uppercase tracking-[0.28em] text-amber-300">Inventarios por evento</p>
                    <h2 className="text-2xl font-semibold text-white">Inventario independiente para cada evento de {organization.name}</h2>
                    <p className="max-w-3xl text-sm leading-7 text-stone-400">
                        El flujo ahora es organizacion, evento e inventario propio. No existe inventario global ni transferencia automatica entre eventos.
                    </p>
                </div>
            )}
        >
            <Head title="Inventarios" />

            <div className="relative space-y-6">
                {isLoadingEvent && (
                    <div className="fixed inset-0 z-40 bg-[#050608]/78 backdrop-blur-sm">
                        <div className="flex min-h-screen items-center justify-center px-4">
                            <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-[#0b1018]/96 p-8 text-center shadow-2xl shadow-black/40">
                                <div className="mx-auto flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                                    <FiCalendar className="h-6 w-6" />
                                </div>
                                <p className="mt-6 text-xs uppercase tracking-[0.28em] text-amber-300">Cargando inventario</p>
                                <h3 className="mt-3 text-2xl font-semibold text-white">Preparando la operacion del evento</h3>
                                <p className="mt-3 text-sm leading-7 text-stone-400">
                                    Estamos cargando productos, movimientos, categorias, proveedores, menu digital y configuracion del inventario asociado al evento seleccionado.
                                </p>
                                <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/5">
                                    <div className="h-full w-1/2 animate-[pulse_1.2s_ease-in-out_infinite] rounded-full bg-[linear-gradient(90deg,rgba(245,158,11,0.35),rgba(251,191,36,0.95))]" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {!selectedEvent && (
                    <section className="rounded-[2rem] border border-dashed border-white/10 bg-white/[0.02] px-8 py-20 text-center opacity-40 blur-[1px]">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-amber-300">
                            <FiCalendar className="h-6 w-6" />
                        </div>
                        <h3 className="mt-6 text-2xl font-semibold text-white">Selecciona un evento antes de operar inventario</h3>
                        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-stone-400">
                            Cada menu del modulo responde al evento activo. Primero elige un evento valido de la organizacion para cargar su contexto completo.
                        </p>
                    </section>
                )}

                {selectedEvent && (
                    <div className={`grid gap-6 ${moduleSidebarCollapsed ? 'xl:grid-cols-[116px_minmax(0,1fr)]' : 'xl:grid-cols-[320px_minmax(0,1fr)]'}`}>
                        <aside className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(11,16,24,0.98),rgba(11,16,24,0.88))] p-4 shadow-2xl shadow-black/20">
                            <div className="flex items-center justify-between gap-3 rounded-[1.6rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] px-4 py-4">
                                <div className={moduleSidebarCollapsed ? 'hidden' : 'block'}>
                                    <p className="text-[11px] uppercase tracking-[0.28em] text-stone-500">Workspace</p>
                                    <div className="mt-2 text-sm font-semibold text-white">Inventarios</div>
                                </div>
                                {moduleSidebarCollapsed && (
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-sm font-semibold uppercase tracking-[0.18em] text-amber-200">
                                        {selectedEvent.name.slice(0, 2)}
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setModuleSidebarCollapsed((value) => !value)}
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-stone-300 transition hover:border-amber-300/30 hover:bg-amber-300/10 hover:text-white"
                                    title={moduleSidebarCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
                                >
                                    {moduleSidebarCollapsed ? <FiArrowRight className="h-4 w-4" /> : <FiArrowLeft className="h-4 w-4" />}
                                </button>
                            </div>

                            <div className={`mt-4 rounded-[1.6rem] border border-white/10 bg-white/[0.03] p-5 ${moduleSidebarCollapsed ? 'px-3 py-4' : ''}`}>
                                <p className={`text-xs uppercase tracking-[0.24em] text-amber-300 ${moduleSidebarCollapsed ? 'text-center' : ''}`}>Evento seleccionado</p>
                                {!moduleSidebarCollapsed && (
                                    <>
                                        <h3 className="mt-3 text-2xl font-semibold text-white">{selectedEvent.name}</h3>
                                        <p className="mt-3 text-sm leading-7 text-stone-400">
                                            Toda la informacion del inventario cargada en este workspace corresponde a este evento.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setShowEventPickerModal(true)}
                                            className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-100 transition hover:bg-white/[0.06]"
                                        >
                                            <FiCalendar className="h-4 w-4" />
                                            Cambiar evento
                                        </button>
                                    </>
                                )}
                                {moduleSidebarCollapsed && (
                                    <button
                                        type="button"
                                        onClick={() => setShowEventPickerModal(true)}
                                        className="mt-4 block w-full rounded-2xl border border-white/10 bg-[#0b1018]/80 px-3 py-4 text-center transition hover:bg-white/[0.05]"
                                        title="Cambiar evento"
                                    >
                                        <div className="text-lg font-semibold text-white">{selectedEvent.name.slice(0, 1)}</div>
                                        <div className="mt-2 text-[11px] uppercase tracking-[0.2em] text-stone-500">{selectedEvent.status}</div>
                                    </button>
                                )}

                                <div className={`mt-6 grid gap-3 ${moduleSidebarCollapsed ? 'grid-cols-1' : ''}`}>
                                    <div className="rounded-2xl border border-white/10 bg-[#0b1018]/80 px-4 py-4">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">{moduleSidebarCollapsed ? 'Evt' : 'Estado evento'}</div>
                                        <div className="mt-2 text-sm font-semibold text-white">{moduleSidebarCollapsed ? selectedEvent.status.slice(0, 4) : selectedEvent.status}</div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-[#0b1018]/80 px-4 py-4">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">{moduleSidebarCollapsed ? 'Inv' : 'Inventario'}</div>
                                        <div className="mt-2 text-sm font-semibold text-white">{moduleSidebarCollapsed ? selectedEvent.inventory_status.slice(0, 4) : selectedEvent.inventory_status}</div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-[#0b1018]/80 px-4 py-4">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">{moduleSidebarCollapsed ? 'Fch' : 'Fecha'}</div>
                                        <div className="mt-2 text-sm font-semibold text-white">{moduleSidebarCollapsed ? 'Ver' : (selectedEvent.starts_at || 'Por definir')}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4">
                                <div className={`px-3 text-[11px] uppercase tracking-[0.28em] text-stone-500 ${moduleSidebarCollapsed ? 'text-center' : ''}`}>Modulo</div>
                                <nav className="mt-3 space-y-1.5">
                                    {sections.map((section) => {
                                        const Icon = sectionIcons[section.key] ?? FiGrid;

                                        return (
                                            <button
                                                key={section.key}
                                                type="button"
                                                onClick={() => goToSection(section.key)}
                                                title={section.label}
                                                className={`group relative flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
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
                                                {!moduleSidebarCollapsed && (
                                                    <div className="flex-1">
                                                        <div className="font-medium">{section.label}</div>
                                                    </div>
                                                )}
                                                {moduleSidebarCollapsed && <CollapsedHint label={section.label} />}
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>
                        </aside>

                        <div className="space-y-6">
                            <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/10">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Evento seleccionado</p>
                                        <h3 className="mt-2 text-2xl font-semibold text-white">{selectedEvent.name}</h3>
                                        <p className="mt-2 text-sm leading-7 text-stone-400">
                                            Inventario de {organization.name} cargado para el evento {selectedEvent.status} con estado {selectedEvent.inventory_status}.
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setShowEventPickerModal(true)}
                                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-stone-100 transition hover:bg-white/[0.06]"
                                        >
                                            <FiCalendar className="h-4 w-4" />
                                            Cambiar evento
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboardWithToast(digitalMenu?.url || selectedEvent.public_menu_url)}
                                            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm text-stone-100 transition hover:bg-black/30"
                                        >
                                            <FiCopy className="h-4 w-4" />
                                            Copiar menu publico
                                        </button>
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-[2rem] border border-amber-300/20 bg-amber-300/10 p-8">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.24em] text-amber-200">Seccion activa</p>
                                        <div className="mt-3 flex items-center gap-3">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                                                <CurrentSectionIcon className="h-5 w-5" />
                                            </div>
                                            <h3 className="text-3xl font-semibold text-white">{currentSectionLabel}</h3>
                                        </div>
                                        <p className="mt-4 max-w-3xl text-sm leading-7 text-stone-300">
                                            Cada item del menu ya carga una vista distinta y persistida por evento. El workspace interno conserva el contexto del evento activo en todas las operaciones.
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        {actionButtons[currentSection] ?? null}
                                    </div>
                                </div>
                            </section>

                            {renderSectionContent()}
                        </div>
                    </div>
                )}
            </div>

            <Modal show={showItemModal} onClose={closeItemModal} maxWidth="2xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{editingItem ? 'Editar producto' : 'Nuevo producto'}</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">
                        {editingItem ? `Actualizar ${editingItem.name}` : `Crear producto para ${selectedEvent?.name ?? 'el evento'}`}
                    </h3>

                    <form onSubmit={submitItem} className="mt-8 space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <InputLabel value="Nombre" />
                                <TextInput value={itemForm.data.name} onChange={(event) => itemForm.setData('name', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.name} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Codigo interno" />
                                <TextInput value={itemForm.data.code} onChange={(event) => itemForm.setData('code', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.code} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="SKU" />
                                <TextInput value={itemForm.data.sku} onChange={(event) => itemForm.setData('sku', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.sku} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Codigo de barras" />
                                <TextInput value={itemForm.data.barcode} onChange={(event) => itemForm.setData('barcode', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.barcode} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Categoria" />
                                <SelectInput
                                    value={itemForm.data.inventory_category_id}
                                    onChange={(value) => itemForm.setData('inventory_category_id', value)}
                                    options={categoryOptions}
                                    icon={FiLayers}
                                    placeholder={categoryOptions.length ? 'Selecciona una categoria' : 'No hay categorias creadas'}
                                />
                                <InputError message={itemForm.errors.inventory_category_id} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Proveedor" />
                                <SelectInput
                                    value={itemForm.data.inventory_supplier_id}
                                    onChange={(value) => itemForm.setData('inventory_supplier_id', value)}
                                    options={supplierOptions}
                                    icon={FiShoppingBag}
                                    placeholder={supplierOptions.length ? 'Selecciona un proveedor' : 'No hay proveedores creados'}
                                />
                                <InputError message={itemForm.errors.inventory_supplier_id} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Unidad" />
                                <TextInput value={itemForm.data.unit} onChange={(event) => itemForm.setData('unit', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.unit} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Stock inicial" />
                                <TextInput
                                    type="number"
                                    min="0"
                                    value={itemForm.data.current_stock}
                                    onChange={(event) => itemForm.setData('current_stock', event.target.value)}
                                    className="mt-2"
                                    disabled={Boolean(editingItem)}
                                />
                                <InputError message={itemForm.errors.current_stock} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Stock minimo" />
                                <TextInput type="number" min="0" value={itemForm.data.minimum_stock} onChange={(event) => itemForm.setData('minimum_stock', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.minimum_stock} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Stock maximo" />
                                <TextInput type="number" min="0" value={itemForm.data.maximum_stock} onChange={(event) => itemForm.setData('maximum_stock', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.maximum_stock} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Costo" />
                                <TextInput type="number" min="0" step="0.01" value={itemForm.data.cost_price} onChange={(event) => itemForm.setData('cost_price', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.cost_price} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Precio de venta" />
                                <TextInput type="number" min="0" step="0.01" value={itemForm.data.sale_price} onChange={(event) => itemForm.setData('sale_price', event.target.value)} className="mt-2" />
                                <InputError message={itemForm.errors.sale_price} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel value="Estado" />
                            <SelectInput value={itemForm.data.status} onChange={(value) => itemForm.setData('status', value)} options={itemStatusOptions} icon={FiPackage} />
                            <InputError message={itemForm.errors.status} className="mt-2" />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                                <input
                                    type="checkbox"
                                    checked={itemForm.data.is_visible_in_menu}
                                    onChange={(event) => itemForm.setData('is_visible_in_menu', event.target.checked)}
                                    className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                                />
                                Visible en menu digital
                            </label>
                            <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                                <input
                                    type="checkbox"
                                    checked={itemForm.data.is_featured}
                                    onChange={(event) => itemForm.setData('is_featured', event.target.checked)}
                                    className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                                />
                                Destacado en menu digital
                            </label>
                        </div>

                        <div>
                            <InputLabel value="Notas" />
                            <textarea
                                value={itemForm.data.notes}
                                onChange={(event) => itemForm.setData('notes', event.target.value)}
                                className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                            />
                            <InputError message={itemForm.errors.notes} className="mt-2" />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={closeItemModal} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">
                                Cancelar
                            </button>
                            <PrimaryButton disabled={itemForm.processing} className="rounded-2xl">
                                {editingItem ? 'Guardar cambios' : 'Crear producto'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showCategoryModal} onClose={closeCategoryModal} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{editingCategory ? 'Editar categoria' : 'Nueva categoria'}</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">{editingCategory ? `Actualizar ${editingCategory.name}` : 'Crear categoria del evento'}</h3>

                    <form onSubmit={submitCategory} className="mt-8 space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <InputLabel value="Nombre" />
                                <TextInput value={categoryForm.data.name} onChange={(event) => categoryForm.setData('name', event.target.value)} className="mt-2" />
                                <InputError message={categoryForm.errors.name} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Codigo" />
                                <TextInput value={categoryForm.data.code} onChange={(event) => categoryForm.setData('code', event.target.value)} className="mt-2" />
                                <InputError message={categoryForm.errors.code} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Orden" />
                                <TextInput type="number" min="0" value={categoryForm.data.sort_order} onChange={(event) => categoryForm.setData('sort_order', event.target.value)} className="mt-2" />
                                <InputError message={categoryForm.errors.sort_order} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Estado" />
                                <SelectInput value={categoryForm.data.status} onChange={(value) => categoryForm.setData('status', value)} options={itemStatusOptions} icon={FiLayers} />
                                <InputError message={categoryForm.errors.status} className="mt-2" />
                            </div>
                        </div>

                        <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-stone-200">
                            <input
                                type="checkbox"
                                checked={categoryForm.data.is_visible_in_menu}
                                onChange={(event) => categoryForm.setData('is_visible_in_menu', event.target.checked)}
                                className="rounded border-white/20 bg-white/5 text-amber-300 focus:ring-amber-300/20"
                            />
                            Visible para menu digital
                        </label>

                        <div>
                            <InputLabel value="Descripcion" />
                            <textarea
                                value={categoryForm.data.description}
                                onChange={(event) => categoryForm.setData('description', event.target.value)}
                                className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                            />
                            <InputError message={categoryForm.errors.description} className="mt-2" />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={closeCategoryModal} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">
                                Cancelar
                            </button>
                            <PrimaryButton disabled={categoryForm.processing} className="rounded-2xl">
                                {editingCategory ? 'Guardar cambios' : 'Crear categoria'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showSupplierModal} onClose={closeSupplierModal} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">{editingSupplier ? 'Editar proveedor' : 'Nuevo proveedor'}</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">{editingSupplier ? `Actualizar ${editingSupplier.name}` : 'Crear proveedor del evento'}</h3>

                    <form onSubmit={submitSupplier} className="mt-8 space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <InputLabel value="Nombre" />
                                <TextInput value={supplierForm.data.name} onChange={(event) => supplierForm.setData('name', event.target.value)} className="mt-2" />
                                <InputError message={supplierForm.errors.name} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Contacto" />
                                <TextInput value={supplierForm.data.contact_name} onChange={(event) => supplierForm.setData('contact_name', event.target.value)} className="mt-2" />
                                <InputError message={supplierForm.errors.contact_name} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Correo" />
                                <TextInput value={supplierForm.data.email} onChange={(event) => supplierForm.setData('email', event.target.value)} className="mt-2" />
                                <InputError message={supplierForm.errors.email} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Telefono" />
                                <TextInput value={supplierForm.data.phone} onChange={(event) => supplierForm.setData('phone', event.target.value)} className="mt-2" />
                                <InputError message={supplierForm.errors.phone} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Ciudad" />
                                <TextInput value={supplierForm.data.city} onChange={(event) => supplierForm.setData('city', event.target.value)} className="mt-2" />
                                <InputError message={supplierForm.errors.city} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Estado" />
                                <SelectInput value={supplierForm.data.status} onChange={(value) => supplierForm.setData('status', value)} options={itemStatusOptions} icon={FiShoppingBag} />
                                <InputError message={supplierForm.errors.status} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel value="Direccion" />
                            <textarea
                                value={supplierForm.data.address}
                                onChange={(event) => supplierForm.setData('address', event.target.value)}
                                className="mt-2 min-h-[90px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                            />
                            <InputError message={supplierForm.errors.address} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Notas" />
                            <textarea
                                value={supplierForm.data.notes}
                                onChange={(event) => supplierForm.setData('notes', event.target.value)}
                                className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                            />
                            <InputError message={supplierForm.errors.notes} className="mt-2" />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={closeSupplierModal} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">
                                Cancelar
                            </button>
                            <PrimaryButton disabled={supplierForm.processing} className="rounded-2xl">
                                {editingSupplier ? 'Guardar cambios' : 'Crear proveedor'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showMovementModal} onClose={closeMovementModal} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Movimiento trazable</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">Registrar operacion de stock</h3>

                    <form onSubmit={submitMovement} className="mt-8 space-y-5">
                        <div>
                            <InputLabel value="Producto" />
                            <SelectInput
                                value={movementForm.data.inventory_item_id}
                                onChange={(value) => movementForm.setData('inventory_item_id', value)}
                                options={inventoryItemOptions}
                                icon={FiPackage}
                                placeholder={inventoryItemOptions.length ? 'Selecciona un producto' : 'Primero crea un producto'}
                                disabled={inventoryItemOptions.length === 0}
                            />
                            <InputError message={movementForm.errors.inventory_item_id} className="mt-2" />
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <InputLabel value="Tipo" />
                                <SelectInput value={movementForm.data.type} onChange={(value) => movementForm.setData('type', value)} options={movementTypeOptions} icon={FiActivity} disabled={inventoryItemOptions.length === 0} />
                                <InputError message={movementForm.errors.type} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel value="Cantidad" />
                                <TextInput type="number" min="1" value={movementForm.data.quantity} onChange={(event) => movementForm.setData('quantity', event.target.value)} className="mt-2" />
                                <InputError message={movementForm.errors.quantity} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel value="Referencia" />
                            <TextInput value={movementForm.data.reference} onChange={(event) => movementForm.setData('reference', event.target.value)} className="mt-2" placeholder="Factura, consumo interno, cortesia, ajuste..." />
                            <InputError message={movementForm.errors.reference} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel value="Notas" />
                            <textarea
                                value={movementForm.data.notes}
                                onChange={(event) => movementForm.setData('notes', event.target.value)}
                                className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                            />
                            <InputError message={movementForm.errors.notes} className="mt-2" />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button type="button" onClick={closeMovementModal} className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-stone-300 transition hover:bg-white/[0.04]">
                                Cancelar
                            </button>
                            <PrimaryButton disabled={movementForm.processing || inventoryItemOptions.length === 0} className="rounded-2xl">
                                Registrar movimiento
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>

            <Modal show={showEventPickerModal} closeable={!!selectedEvent} onClose={() => selectedEvent ? setShowEventPickerModal(false) : null} maxWidth="xl">
                <div className="bg-[#0b1018] px-6 py-6 text-stone-100">
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-300">Seleccion obligatoria</p>
                    <h3 className="mt-3 text-2xl font-semibold text-white">Elige el evento para cargar su inventario</h3>
                    <p className="mt-3 text-sm leading-7 text-stone-400">
                        Cada inventario es independiente por evento. Antes de mostrar el workspace debemos cargar toda la informacion asociada al evento de la organizacion activa.
                    </p>

                    {events.length === 0 ? (
                        <div className="mt-8 rounded-[1.6rem] border border-dashed border-white/10 bg-black/20 px-6 py-10 text-center text-sm text-stone-400">
                            No hay eventos disponibles en esta organizacion para inicializar inventario.
                        </div>
                    ) : (
                        <div className="mt-8 space-y-4">
                            {events.map((event) => (
                                <button
                                    key={event.id}
                                    type="button"
                                    onClick={() => selectEvent(event.id)}
                                    className="flex w-full items-start justify-between gap-4 rounded-[1.6rem] border border-white/10 bg-white/[0.03] px-5 py-5 text-left transition hover:border-amber-300/25 hover:bg-amber-300/10"
                                >
                                    <div>
                                        <div className="text-lg font-semibold text-white">{event.name}</div>
                                        <div className="mt-2 text-sm text-stone-400">
                                            {event.status} · {event.starts_at || 'Fecha por definir'}
                                        </div>
                                        <div className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-500">
                                            Inventario {event.inventory_status}
                                        </div>
                                    </div>
                                    <div className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.2em] text-amber-200">
                                        Cargar
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
