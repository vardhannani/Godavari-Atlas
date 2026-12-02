import { SOURCES } from '../../data/sources';
import Cite from '../shared/Cite';

/**
 * Critical metrics.
 *
 * Each statement carries its issuing authority as a link, and the reference
 * list at the foot is now clickable rather than three lines of prose naming
 * bodies the reader has no way to reach.
 */
const FACTS = [
    {
        title: 'Primary sources',
        items: [
            {
                label: 'Untreated sewage',
                desc: 'Domestic wastewater forms a large share of the load. Urban centres discharge to the Godavari without adequate treatment.',
                source: SOURCES.cpcbNwmp,
            },
            {
                label: 'Industrial effluent',
                desc: 'Chemical manufacturing, pharmaceuticals and power generation contribute toxic chemicals and heavy metals to specific stretches.',
                source: SOURCES.cpcbOcmms,
            },
        ],
    },
    {
        title: 'Quality indicators',
        items: [
            {
                label: 'BOD and DO',
                desc: 'Several stretches show biochemical oxygen demand above 30 mg/L and dissolved oxygen below 2 mg/L, compromising aquatic life.',
                source: SOURCES.cpcbNwmp,
            },
            {
                label: 'Heavy metals',
                desc: 'Pb, Cd, Hg and Cr(VI) detected downstream of industrial zones and urban areas.',
                source: SOURCES.neeri,
            },
        ],
    },
];

const REFS = [
    { source: SOURCES.cpcbNwmp, note: 'Godavari stretches classified Priority I on BOD parameters.' },
    { source: SOURCES.ngt,      note: 'Directions against unchecked industrial and municipal discharge in Maharashtra and Telangana stretches.' },
    { source: SOURCES.neeri,    note: 'Heavy metal concentrations and physico-chemical degradation studies.' },
];

export default function PollutionFacts() {
    return (
        <section className="neatline p-5 sm:p-7">
            <div className="mb-6 flex items-baseline justify-between gap-3">
                <h2 className="tick" style={{ color: 'var(--cat-red)' }}>Critical metrics</h2>
                <span className="text-tick text-ink-muted">Notes &amp; references</span>
            </div>

            <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
                {FACTS.map(section => (
                    <div key={section.title} className="flex flex-col gap-4">
                        <p className="figure-label">{section.title}</p>
                        {section.items.map(item => (
                            <div key={item.label} className="border-l-2 border-sheet-rule2 pl-4">
                                <p className="mb-1 font-display text-body font-semibold text-ink">{item.label}</p>
                                <p className="max-w-[52ch] text-dense leading-relaxed text-ink-muted">
                                    {item.desc}{' '}
                                    <Cite source={item.source} />
                                </p>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            <div className="well mt-8 p-5">
                <p className="figure-label mb-3">References</p>
                <ol className="flex flex-col gap-2">
                    {REFS.map((r, i) => (
                        <li key={r.source.id} className="flex gap-3 text-dense leading-relaxed text-ink-muted">
                            <span className="num text-ink-muted">{String(i + 1).padStart(2, '0')}</span>
                            <span>
                                <Cite source={r.source} /> — {r.note}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
