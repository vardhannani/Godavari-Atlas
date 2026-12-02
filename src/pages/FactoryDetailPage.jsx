import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { ChevronLeft, Printer, Map as MapIcon, Download, GitCompare, ExternalLink } from 'lucide-react';
import MiniMap from '../components/map/MiniMap';
import { generateFactoryPDF } from '../utils/pdfReport';
import { useCompare } from '../context/CompareContext';
import { loadIndustries } from '../data/industryStore';
import CategoryChip from '../components/shared/CategoryChip';
import { SOURCES } from '../data/sources';

function RecordSection({ title, children }) {
    return (
        <section className="paper-panel p-5 sm:p-6">
            <div className="panel-heading">
                <h2 className="font-display text-lead font-semibold text-ink">{title}</h2>
            </div>
            {children}
        </section>
    );
}

function DataRow({ label, value, mono = false }) {
    return (
        <div className="grid grid-cols-[minmax(110px,0.7fr)_minmax(0,1.5fr)] gap-3 border-b border-sheet-rule py-3 last:border-b-0">
            <dt className="text-dense text-ink-muted">{label}</dt>
            <dd className={`${mono ? 'font-mono text-tick' : 'text-body'} break-words text-ink`}>{value || 'Not listed'}</dd>
        </div>
    );
}

// Drawn from the central registry rather than redeclared here, so a URL change
// lands in one place. This page previously held its own SOURCES array, which
// shadowed the registry name and duplicated four of its entries.
const RECORD_SOURCES = [
    SOURCES.cpcbNwmp,
    SOURCES.cpcbOcmms,
    SOURCES.parivesh,
    SOURCES.wris,
    SOURCES.ngt,
];

export default function FactoryDetailPage() {
    const { id } = useParams();
    const { state } = useLocation();
    const { toggleCompare, isCompared } = useCompare();
    const [factory, setFactory] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (state?.factory) {
            setFactory({ ...state.factory, lng: state.factory.lng || state.factory.lon, cat: state.factory.category || 'Unclassified' });
            setLoading(false);
            return;
        }

        let cancelled = false;
        loadIndustries()
            .then(records => {
                if (cancelled) return;
                const found = records.find(x => String(x.id) === String(id));
                if (found) setFactory({ ...found, lng: found.lng || found.lon, cat: found.category || 'Unclassified' });
            })
            .catch(console.error)
            .finally(() => { if (!cancelled) setLoading(false); });

        return () => { cancelled = true; };
    }, [id, state]);

    if (loading) {
        return (
            <div className="mx-auto flex min-h-[55vh] max-w-6xl items-center justify-center px-5">
                <div className="paper-panel flex items-center gap-3 px-6 py-5" aria-live="polite">
                    <span className="h-4 w-4 animate-spin border-2 border-sheet-rule2 border-t-accent" />
                    <span className="text-tick text-ink-muted font-medium">Reading facility record</span>
                </div>
            </div>
        );
    }

    if (!factory) {
        return (
            <div className="mx-auto flex min-h-[55vh] max-w-6xl items-center justify-center px-5">
                <div className="paper-panel max-w-lg p-7 text-center sm:p-9">
                    <p className="tick mb-3 text-cat-red">Record unavailable</p>
                    <h1 className="font-display text-sect font-semibold text-ink">Facility not found</h1>
                    <p className="mt-2 text-body text-ink-muted">This registry ID is not present in the loaded dataset.</p>
                    <Link to="/factories" className="primary-button mt-6 inline-flex items-center gap-2 px-4 py-2.5 text-tick font-medium">
                        <ChevronLeft size={14} /> Return to register
                    </Link>
                </div>
            </div>
        );
    }

    const category = factory.category || factory.cat || 'Unclassified';
    const compared = isCompared(factory.id);
    const latitude = Number(factory.lat);
    const longitude = Number(factory.lng || factory.lon);
    const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);

    return (
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-5 py-8">
            <header className="page-heading">
                <p className="tick tick-accent">Facility record</p>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center gap-3">
                            <CategoryChip category={category} />
                            <span className="font-mono text-tick text-ink-muted">Record {factory.id}</span>
                        </div>
                        <h1 className="max-w-4xl break-words font-display font-semibold leading-tight text-ink">
                            {factory.name}
                        </h1>
                        <p className="mt-2 text-body text-ink-body">
                            {[factory.district, factory.state].filter(Boolean).join(', ') || 'Location not listed'}
                        </p>
                    </div>
                    <Link to="/factories" className="quiet-button inline-flex w-fit flex-none items-center gap-2 px-3 py-2 text-tick font-medium">
                        <ChevronLeft size={13} /> Register
                    </Link>
                </div>
            </header>

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
                <div className="flex flex-col gap-5">
                    <RecordSection title="Location and identification">
                        <dl>
                            <DataRow label="Registered address" value={factory.address} />
                            <DataRow label="District" value={factory.district} />
                            <DataRow label="State / UT" value={factory.state} />
                            <DataRow label="Registry ID" value={factory.id} mono />
                            <DataRow label="Coordinates" value={hasCoordinates ? `${latitude.toFixed(5)}° N, ${longitude.toFixed(5)}° E` : null} mono />
                        </dl>
                    </RecordSection>

                    <RecordSection title="Industrial profile">
                        <dl>
                            <DataRow label="CPCB category" value={category} />
                            <DataRow label="Industry type" value={factory.industry_type} />
                            <DataRow label="Waste type" value={factory.waste_type} />
                            <DataRow label="Distance to river" value={factory.distance_to_godavari_km != null ? `${factory.distance_to_godavari_km} km` : null} mono />
                        </dl>
                    </RecordSection>

                    <RecordSection title="Data sources">
                        <p className="mb-4 text-dense leading-relaxed text-ink-muted">Source links are provided for reference; facility-level verification may vary by record.</p>
                        <div className="flex flex-wrap gap-2">
                            {RECORD_SOURCES.map(source => (
                                <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer"
                                   title={source.title}
                                   className="quiet-button inline-flex items-center gap-1.5 px-2.5 py-1.5 text-tick">
                                    {source.label}<ExternalLink size={11} />
                                </a>
                            ))}
                        </div>
                    </RecordSection>
                </div>

                <div className="flex flex-col gap-5">
                    <section className="paper-panel p-3">
                        <div className="panel-heading mb-3 px-2 pt-1">
                            <h2 className="font-display text-lead font-semibold text-ink">Mapped location</h2>
                            <span className="text-tick text-ink-muted">WGS 84</span>
                        </div>
                        {hasCoordinates ? (
                            <MiniMap lat={latitude} lng={longitude} />
                        ) : (
                            <div className="flex h-[220px] items-center justify-center border border-sheet-rule bg-sheet-sunk px-5 text-center text-dense text-ink-muted">
                                Coordinates are not available for this record.
                            </div>
                        )}
                        {hasCoordinates && (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-sheet-rule pt-3">
                                <span className="num font-mono text-tick text-ink-body">{latitude.toFixed(5)}, {longitude.toFixed(5)}</span>
                                <a href={`https://www.google.com/maps?q=${latitude},${longitude}`} target="_blank" rel="noreferrer"
                                   className="quiet-button inline-flex items-center gap-2 px-3 py-2 text-tick font-medium">
                                    Open map <ExternalLink size={12} />
                                </a>
                            </div>
                        )}
                    </section>

                    <section className="paper-panel p-5">
                        <p className="tick mb-3">Record actions</p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <button onClick={() => toggleCompare(factory)} aria-pressed={compared}
                                className={compared ? 'primary-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-tick font-medium' : 'quiet-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-tick font-medium'}>
                                <GitCompare size={13} /> {compared ? 'In comparison' : 'Compare'}
                            </button>
                            <button onClick={() => generateFactoryPDF(factory)} className="quiet-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-tick font-medium">
                                <Download size={13} /> Download PDF
                            </button>
                            <button onClick={() => window.print()} className="quiet-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-tick font-medium">
                                <Printer size={13} /> Print record
                            </button>
                            <Link to={`/map?focus=${factory.id}`} className="quiet-button inline-flex items-center justify-center gap-2 px-3 py-2.5 text-tick font-medium">
                                <MapIcon size={13} /> Map view
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
