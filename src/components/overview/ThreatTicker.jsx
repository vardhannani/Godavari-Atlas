import { TOTAL_FACILITIES, DATA_VINTAGE } from '../../data/datasetStats';
import { SOURCES } from '../../data/sources';
import { Cites } from '../shared/Cite';

/**
 * Provenance block — replaces a simulated live feed. Everything here is
 * verifiable, which in front of a ministerial audience is the stronger claim.
 */
const FIELDS = [
    ['Primary source',    DATA_VINTAGE.primary,    [SOURCES.cpcbNwmp, SOURCES.cpcbOcmms, SOURCES.tspcb, SOURCES.mpcb]],
    ['Collection window', DATA_VINTAGE.window,     []],
    ['Compiled',          DATA_VINTAGE.compiled,   []],
    ['Geometry',          DATA_VINTAGE.geometry,   [SOURCES.wris, SOURCES.cwc, SOURCES.surveyOfIndia]],
    ['Water quality',     DATA_VINTAGE.monitoring, [SOURCES.cpcbNwmp]],
];

export default function ThreatTicker() {
    return (
        <section aria-labelledby="provenance" className="neatline">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sheet-rule px-5 py-3">
                <h2 id="provenance" className="font-display text-lead font-semibold tracking-[-0.012em] text-ink">Data provenance</h2>
                <p className="num text-tick text-ink-muted">
                    {TOTAL_FACILITIES.toLocaleString('en-IN')} records indexed
                </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
                {FIELDS.map(([label, value, cites], i) => (
                    <div
                        key={label}
                        className={`flex flex-col gap-1.5 px-5 py-4 ${i > 0 ? 'border-sheet-rule lg:border-l' : ''}`}
                    >
                        <dt className="figure-label">{label}</dt>
                        <dd className="text-dense leading-snug text-ink-body">{value}</dd>
                        {cites.length > 0 && <Cites sources={cites} className="mt-0.5 block" />}
                    </div>
                ))}
            </dl>
        </section>
    );
}
