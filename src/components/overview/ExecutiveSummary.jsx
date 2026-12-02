import { TOTAL_FACILITIES, BASIN_AREA_KM2 } from '../../data/datasetStats';
import { SOURCES } from '../../data/sources';
import Cite from '../shared/Cite';

export default function ExecutiveSummary() {
    return (
        <section className="neatline grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[190px_1fr]">
            <div>
                <h2 className="font-display text-lead font-semibold tracking-[-0.012em] text-ink">Basin overview</h2>
                <p className="mt-2 text-tick leading-relaxed text-ink-muted">
                    Dakshin Ganga<br />Second largest basin<br />in India
                </p>
            </div>

            <div className="flex max-w-[68ch] flex-col gap-4 text-body leading-relaxed text-ink-body">
                <p>
                    The <strong className="font-semibold text-ink">Godavari</strong> drains{' '}
                    <span className="num">{BASIN_AREA_KM2.toLocaleString('en-IN')}</span> km² across Maharashtra,
                    Telangana, Andhra Pradesh, Chhattisgarh, Madhya Pradesh, Karnataka and Odisha. From
                    Trimbakeshwar in the Brahmagiri hills it passes through dense industrial corridors and
                    agricultural land before reaching the Bay of Bengal.{' '}
                    <Cite source={SOURCES.wris} className="text-tick" />
                </p>
                <p>
                    This register places{' '}
                    <span className="num font-medium text-ink">{TOTAL_FACILITIES.toLocaleString('en-IN')}</span>{' '}
                    industrial point sources — thermal power, petrochemicals, pharmaceuticals, agro-processing —
                    against the hydrological systems receiving their discharge.
                </p>
                <p>
                    Unifying <Cite source={SOURCES.cpcbNwmp} /> monitoring, <Cite source={SOURCES.ngt} /> directions
                    and state board records exposes the stress points of the basin: pollution load, treatment
                    capacity deficits, and the stretches classified{' '}
                    <strong className="font-semibold" style={{ color: 'var(--cat-red)' }}>Priority I</strong>.
                </p>
            </div>
        </section>
    );
}
