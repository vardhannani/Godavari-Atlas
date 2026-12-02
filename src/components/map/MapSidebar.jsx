import { Search, X } from 'lucide-react';
import MapLegend from './MapLegend';
import CategoryChip from '../shared/CategoryChip';
import { STATE_BREAKDOWN } from '../../data/datasetStats';
import { ALL_CATEGORIES } from '../../hooks/useFactoryFilter';

const LAYER_OPTIONS = [
    { key: 'river',    label: 'Rivers & water' },
    { key: 'network',  label: 'Stream network' },
    { key: 'subbasin', label: 'Sub-basins' },
    { key: 'district', label: 'Districts' },
    { key: 'dam',      label: 'Dams & barrages' },
    { key: 'ind',      label: 'Industries' },
    { key: 'heatmap',  label: 'Density heatmap' },
    { key: 'ghat',     label: 'Sacred ghats' },
    { key: 'stp',      label: 'Treatment plants' },
];

export default function MapSidebar({
    search, setSearch,
    selectedStates, setSelectedStates,
    selectedCategories, setSelectedCategories,
    layers, toggleLayer,
    filteredItems, total, isFiltered, resetFilters,
}) {
    const toggleState = label => setSelectedStates(prev =>
        prev.includes(label) ? prev.filter(s => s !== label) : [...prev, label]);
    const toggleCategory = val => setSelectedCategories(prev =>
        prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]);

    return (
        <div className="flex flex-col gap-6 p-4 pb-10">

            <div className="flex flex-col gap-2">
                <label htmlFor="map-search" className="tick tick-accent">Search facilities</label>
                <div className="relative">
                    <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                        id="map-search"
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Name, district, type"
                        className="w-full border border-sheet-rule2 bg-sheet-raised py-2 pl-9 pr-8 text-dense text-ink placeholder-ink-faint transition-colors focus:border-accent"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            aria-label="Clear search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>
            </div>

            <fieldset>
                <legend className="tick tick-accent mb-2">Map layers</legend>
                <div className="flex flex-col border-t border-sheet-rule">
                    {LAYER_OPTIONS.map(opt => {
                        const active = !!layers[opt.key];
                        return (
                            <button
                                key={opt.key}
                                type="button"
                                onClick={() => toggleLayer(opt.key)}
                                aria-pressed={active}
                                className="group flex w-full items-center gap-2.5 border-b border-sheet-rule py-2 text-left transition-colors hover:bg-accent-tint"
                            >
                                <span
                                    className={`flex h-3.5 w-3.5 flex-none items-center justify-center border transition-colors ${
                                        active ? 'border-accent bg-accent' : 'border-ink-faint group-hover:border-accent' }`}
                                >
                                    {active && <span className="h-1.5 w-1.5 bg-sheet" />}
                                </span>
                                <span className={`text-dense ${active ? 'text-ink' : 'text-ink-muted'}`}>
                                    {opt.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </fieldset>

            <fieldset>
                <legend className="tick tick-accent mb-2">Register class</legend>
                <div className="flex flex-wrap gap-1.5">
                    {ALL_CATEGORIES.map(cat => (
                        <CategoryChip
                            key={cat}
                            category={cat}
                            muted={!selectedCategories.includes(cat)}
                            pressed={selectedCategories.includes(cat)}
                            onClick={() => toggleCategory(cat)}
                        />
                    ))}
                </div>
            </fieldset>

            <fieldset>
                <legend className="tick tick-accent mb-2">State</legend>
                <div className="flex flex-wrap gap-1.5">
                    {STATE_BREAKDOWN.map(s => {
                        const active = selectedStates.includes(s.name);
                        return (
                            <button
                                key={s.code}
                                type="button"
                                onClick={() => toggleState(s.name)}
                                aria-pressed={active}
                                title={s.name}
                                className={`border px-2.5 py-1 text-tick transition-colors ${
                                    active
                                        ? 'border-accent bg-accent text-white' : 'border-sheet-rule2 text-ink-muted hover:border-ink hover:text-ink' }`}
                            >
                                {s.code}
                            </button>
                        );
                    })}
                </div>
            </fieldset>

            <div className="flex flex-col gap-2.5 border-t border-ink pt-4">
                <p className="text-dense text-ink-body">
                    Plotting <span className="num font-medium text-ink">{(filteredItems?.length ?? 0).toLocaleString('en-IN')}</span>
                    {total ? <> of <span className="num">{total.toLocaleString('en-IN')}</span></> : null} facilities
                </p>
                {isFiltered && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="flex items-center justify-center gap-1.5 border border-sheet-rule2 py-1.5 text-tick text-ink-muted transition-colors hover:border-ink hover:text-ink font-medium"
                    >
                        <X size={11} /> Clear
                    </button>
                )}
            </div>

            <div className="border-t border-sheet-rule pt-4">
                <MapLegend />
            </div>
        </div>
    );
}
