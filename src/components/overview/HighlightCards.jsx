import { OVERVIEW_CONFIG } from '../../data/overview';
import { SOURCES } from '../../data/sources';
import Cite from '../shared/Cite';

export default function HighlightCards() {
    const { highlights } = OVERVIEW_CONFIG;
    return (
        <section>
            <div className="mb-5 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-lead font-semibold tracking-[-0.012em] text-ink">Key findings</h2>
                <span className="text-tick text-ink-muted">Each finding linked to source</span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {highlights.map((h, i) => {
                    const mark = h.severity === 'critical' ? 'var(--cat-red)' : 'var(--cat-orange)';
                    return (
                        <article key={i} className="neatline flex flex-col gap-3 p-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="figure-label">{h.title}</span>
                                <span
                                    className="border px-1.5 py-0.5 text-tick font-medium"
                                    style={{ color: mark, borderColor: mark }}
                                >
                                    {h.severity}
                                </span>
                            </div>
                            <h3 className="font-display text-lead font-semibold leading-snug text-ink">
                                {h.value}
                            </h3>
                            <p className="text-tick leading-snug" style={{ color: mark }}>
                                {h.sub}
                            </p>
                            <p className="mt-auto border-t border-sheet-rule pt-2.5 text-tick text-ink-faint">
                                Source: <Cite source={SOURCES[h.source]} />
                            </p>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
