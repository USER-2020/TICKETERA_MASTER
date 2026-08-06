import SelectInput from '@/Components/SelectInput';
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { FiSearch } from 'react-icons/fi';

function formatPrice(value) {
    const amount = Number(value ?? 0);

    if (!value || Number.isNaN(amount)) {
        return 'Consultar';
    }

    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function PublicMenu({ organization, event, menu, items }) {
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');

    const categories = useMemo(
        () => ['all', ...new Set(items.map((item) => item.category).filter(Boolean))],
        [items],
    );
    const categoryOptions = useMemo(
        () => categories.map((category) => ({
            value: category,
            label: category === 'all' ? 'Todas las categorias' : category,
        })),
        [categories],
    );

    const filteredItems = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return items.filter((item) => {
            const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
            const matchesSearch = !normalizedSearch
                || item.name.toLowerCase().includes(normalizedSearch)
                || (item.category || '').toLowerCase().includes(normalizedSearch);

            return matchesCategory && matchesSearch;
        });
    }, [items, search, activeCategory]);

    return (
        <>
            <Head title={`${menu.title} | ${organization.name}`} />

            <div className="min-h-screen bg-[#06070a] text-stone-100">
                <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.12),_transparent_26%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.08),_transparent_22%),linear-gradient(180deg,#050608_0%,#0a0e14_100%)]" />

                <main className="relative z-10 mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
                    <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/20">
                        <p className="text-xs uppercase tracking-[0.28em] text-amber-300">{organization.name}</p>
                        <h1 className="mt-3 text-4xl font-semibold text-white">{menu.title}</h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-300">
                            {menu.description || `Catalogo publico de ${event.name}.`}
                        </p>

                        <div className="mt-8 space-y-4">
                            <div className="relative">
                                <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-500" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(eventInput) => setSearch(eventInput.target.value)}
                                    placeholder="Buscar productos o categorias..."
                                    className="w-full rounded-2xl border border-white/10 bg-[#0b1018]/82 py-3 pl-11 pr-4 text-sm text-stone-100 outline-none transition placeholder:text-stone-500 focus:border-amber-300/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-amber-300/20"
                                />
                            </div>

                            <div className="sm:hidden">
                                <SelectInput
                                    value={activeCategory}
                                    onChange={setActiveCategory}
                                    options={categoryOptions}
                                    placeholder="Filtrar por categoria"
                                />
                            </div>

                            <div className="hidden flex-wrap gap-2 sm:flex">
                                {categories.map((category) => (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => setActiveCategory(category)}
                                        className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                                            activeCategory === category
                                                ? 'border border-amber-300/30 bg-amber-300/15 text-amber-200'
                                                : 'border border-white/10 bg-white/[0.03] text-stone-400 hover:text-white'
                                        }`}
                                    >
                                        {category === 'all' ? 'Todas' : category}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section className="mt-6 grid gap-4 md:grid-cols-2">
                        {filteredItems.length === 0 && (
                            <div className="rounded-[1.8rem] border border-dashed border-white/10 bg-white/[0.03] px-6 py-12 text-center text-sm text-stone-400 md:col-span-2">
                                No encontramos productos que coincidan con tu busqueda o filtro.
                            </div>
                        )}

                        {filteredItems.map((item) => (
                            <article key={item.id} className="rounded-[1.8rem] border border-white/10 bg-[#0b1018]/82 p-6 shadow-2xl shadow-black/10">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold text-white">{item.name}</h2>
                                        <p className="mt-2 text-sm text-stone-400">{item.category || 'Producto del evento'}</p>
                                    </div>
                                    {item.is_featured && (
                                        <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-amber-200">
                                            Destacado
                                        </span>
                                    )}
                                </div>

                                <div className="mt-6 flex items-end justify-between gap-4">
                                    <div className="text-sm text-stone-500">{item.unit}</div>
                                    <div className="text-right">
                                        <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Precio</div>
                                        <div className="mt-1 text-2xl font-semibold text-white">
                                            {formatPrice(item.price)}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>
                </main>
            </div>
        </>
    );
}
