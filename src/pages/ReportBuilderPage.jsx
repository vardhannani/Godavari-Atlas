import { useState, useMemo } from 'react';
import { FileText, Download, Filter, AlertTriangle, CheckCircle, Loader } from 'lucide-react';
import GlassCard from '../components/shared/GlassCard';
import ScrollReveal from '../components/shared/ScrollReveal';
import { useFactoryFilter } from '../hooks/useFactoryFilter';
import { generateRegionReport } from '../utils/pdfReport';
import { CATEGORY, CATEGORY_UNKNOWN } from '../theme/palette';
import { exportCSV } from '../utils/csvExport';

const STATES = ['All', 'Telangana', 'Maharashtra', 'Andhra Pradesh', 'Odisha', 'Madhya Pradesh', 'Karnataka', 'Chhattisgarh', 'Puducherry (Yanam)'];
const CATS   = ['All', 'Red', 'Orange', 'Green', 'White', 'Blue'];
const CAT_COLOR = CATEGORY;

function StatChip({ label, value, color = 'text-accent' }) {
    return (
        <div className="bg-sheet-sunk border border-sheet-rule2 p-3 text-center">
            <p className={`font-bold text-sub ${color}`}>{value}</p>
            <p className="text-tick text-ink-muted mt-0.5 font-medium">{label}</p>
        </div>
    );
}

export default function ReportBuilderPage() {
    const { allFactories, loading } = useFactoryFilter();

    const [selectedState, setSelectedState]   = useState('All');
    const [selectedCat,   setSelectedCat]     = useState('All');
    const [preparedBy,    setPreparedBy]      = useState('');
    const [generating,    setGenerating]      = useState(false);

    const filtered = useMemo(() => {
        let f = allFactories || [];
        if (selectedState !== 'All') f = f.filter(x => x.state === selectedState);
        if (selectedCat   !== 'All') f = f.filter(x => x.category === selectedCat);
        return f;
    }, [allFactories, selectedState, selectedCat]);

    const stats = useMemo(() => ({
        total:  filtered.length,
        red:    filtered.filter(f => f.category === 'Red').length,
        orange: filtered.filter(f => f.category === 'Orange').length,
        green:  filtered.filter(f => f.category === 'Green').length,
    }), [filtered]);

    const handleGeneratePDF = async () => {
        if (!filtered.length) return;
        setGenerating(true);
        await new Promise(r => setTimeout(r, 300));
        generateRegionReport({
            state:    selectedState !== 'All' ? selectedState : null,
            district: null,
            category: selectedCat !== 'All' ? selectedCat : null,
            factories: filtered,
            generatedBy: preparedBy || 'Godavari Basin Industries Atlas',
        });
        setGenerating(false);
    };

    const subtitle = [selectedState !== 'All' && selectedState, selectedCat !== 'All' && `${selectedCat} Category`].filter(Boolean).join(' · ') || 'All Regions & Categories';

    return (
        <div className="max-w-[1000px] mx-auto px-4 md:px-6 py-8 flex flex-col gap-6">

            {/* Header */}
            <ScrollReveal className="page-heading mb-2">
                <div className="flex flex-col gap-1">
                    <p className="text-tick text-accent">Report builder</p>
                    <h1 className="font-display font-semibold text-ink">Generate formal report</h1>
                    <p className="text-ink-muted text-body">Configure filters below and export a Ministry of Jal Shakti formatted PDF or CSV dataset.</p>
                </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">

                {/* Left: filters + preview */}
                <div className="flex flex-col gap-5">

                    {/* Filters */}
                    <ScrollReveal>
                        <GlassCard className="paper-panel p-4 sm:p-5" hover={false}>
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-sheet-rule2">
                                <Filter size={13} className="text-accent" />
                                <p className="text-tick text-accent font-medium">Report scope</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                {/* State */}
                                <div>
                                    <label className="text-tick text-ink-muted block mb-2 font-medium">State / UT</label>
                                    <select value={selectedState} onChange={e => setSelectedState(e.target.value)}
                                        className="w-full bg-sheet-sunk border border-sheet-rule2 rounded px-3 py-2 text-body text-ink-body focus:outline-none focus:border-accent transition-colors">
                                        {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                {/* Category */}
                                <div>
                                    <label className="text-tick text-ink-muted block mb-2 font-medium">Pollution Category</label>
                                    <select value={selectedCat} onChange={e => setSelectedCat(e.target.value)}
                                        className="w-full bg-sheet-sunk border border-sheet-rule2 rounded px-3 py-2 text-body text-ink-body focus:outline-none focus:border-accent transition-colors">
                                        {CATS.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : `${c} Category`}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Prepared by */}
                            <div>
                                <label className="text-tick text-ink-muted block mb-2 font-medium">Prepared By (Optional)</label>
                                <input type="text" value={preparedBy} onChange={e => setPreparedBy(e.target.value)}
                                    placeholder="Officer name / designation"
                                    className="w-full bg-sheet-sunk border border-sheet-rule2 rounded px-3 py-2 text-body text-ink-body placeholder-ink-faint focus:outline-none focus:border-accent transition-colors" />
                            </div>
                        </GlassCard>
                    </ScrollReveal>

                    {/* Live preview stats */}
                    <ScrollReveal>
                        <GlassCard className="paper-panel p-4 sm:p-5" hover={false}>
                            <p className="text-tick text-accent mb-3 font-medium">Dataset preview — {subtitle}</p>
                            {loading ? (
                                <div className="flex items-center gap-2 text-accent text-body py-4">
                                    <Loader size={14} className="animate-spin" /> Loading database…
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                        <StatChip label="Total"  value={stats.total.toLocaleString()} color="text-accent" />
                                        <StatChip label="Red"    value={stats.red.toLocaleString()}   color="text-cat-red" />
                                        <StatChip label="Orange" value={stats.orange.toLocaleString()} color="text-cat-orange" />
                                        <StatChip label="Green"  value={stats.green.toLocaleString()} color="text-cat-green" />
                                    </div>

                                    {/* Category bar chart */}
                                    <div className="space-y-2">
                                        {['Red','Orange','Green','White','Blue'].map(cat => {
                                            const count = filtered.filter(f => f.category === cat).length;
                                            const pct   = stats.total > 0 ? (count / stats.total) * 100 : 0;
                                            return (
                                                <div key={cat} className="flex items-center gap-3">
                                                    <span className="text-tick text-ink-muted w-14 text-right">{cat}</span>
                                                    <div className="flex-1 h-1.5 bg-sheet-sunk rounded-full overflow-hidden">
                                                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: CAT_COLOR[cat] || CATEGORY_UNKNOWN }} />
                                                    </div>
                                                    <span className="text-tick text-ink-muted w-10 text-right">{count.toLocaleString()}</span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {stats.total > 200 && (
                                        <div className="mt-3 flex items-center gap-2 text-tick text-ink bg-sheet-sunk border border-sheet-rule rounded px-3 py-2">
                                            <AlertTriangle size={11} /> PDF shows first 200 facilities — use CSV for full {stats.total.toLocaleString()} record export.
                                        </div>
                                    )}
                                    {stats.total === 0 && (
                                        <div className="mt-3 flex items-center gap-2 text-tick text-ink-muted border border-sheet-rule2 rounded px-3 py-2">
                                            No facilities match the selected filters.
                                        </div>
                                    )}
                                </>
                            )}
                        </GlassCard>
                    </ScrollReveal>
                </div>

                {/* Right: export panel */}
                <div className="flex flex-col gap-4">
                    <ScrollReveal>
                        <GlassCard className="paper-panel p-4 sm:p-5 lg:sticky lg:top-20" hover={false}>
                            <p className="text-tick text-accent mb-4 pb-3 border-b border-sheet-rule2 font-medium">Export options</p>

                            {/* Report preview card */}
                            <div className="bg-sheet-sunk border border-sheet-rule2 rounded p-4 mb-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-1 h-8 bg-accent rounded" />
                                    <div>
                                        <p className="text-tick text-accent">Godavari Basin Industries Atlas</p>
                                        <p className="text-tick text-ink font-bold">Ministry Environmental Report</p>
                                    </div>
                                </div>
                                <p className="text-tick text-ink-muted">{subtitle}</p>
                                <p className="text-tick text-ink-muted mt-1">
                                    NRCD · CSIR-NEERI · IIT Hyderabad<br />
                                    {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </p>
                            </div>

                            <div className="space-y-3">
                                <button
                                    onClick={handleGeneratePDF}
                                    disabled={generating || !stats.total || loading}
                                    className="w-full flex items-center justify-center gap-2 rounded-lg py-3 bg-accent text-white font-display font-semibold text-body hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {generating ? <Loader size={14} className="animate-spin" /> : <FileText size={14} />}
                                    {generating ? 'Generating…' : 'Download PDF Report'}
                                </button>

                                <button
                                    onClick={() => exportCSV(filtered)}
                                    disabled={!stats.total || loading}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 border border-sheet-rule2 text-ink text-tick rounded hover:bg-sheet-sunk transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Download size={13} /> Export Full CSV ({stats.total.toLocaleString()} rows)
                                </button>
                            </div>

                            <div className="mt-4 pt-4 border-t border-sheet-rule2 space-y-2">
                                {[
                                    'NRCD-compliant PDF format',
                                    'Ministry header & footer',
                                    'Category color-coding',
                                    'Category classification per facility',
                                    'Verified data sources cited',
                                ].map(f => (
                                    <div key={f} className="flex items-center gap-2">
                                        <CheckCircle size={10} className="text-cat-green flex-shrink-0" />
                                        <span className="text-tick text-ink-muted">{f}</span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </ScrollReveal>
                </div>
            </div>
        </div>
    );
}
