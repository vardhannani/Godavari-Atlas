import { SOURCES } from '../../data/sources';
import Cite from '../shared/Cite';

/**
 * Field notes.
 *
 * Every line is a factual claim about a named place, so every line carries the
 * authority it came from as a link. These were previously unattributed, which
 * is exactly the kind of statement a reviewer stops on.
 */
const STATEMENTS = [
    ['ITC Bhadrachalam', 'discharges directly into the Godavari main stem', SOURCES.cpcbOcmms],
    ['Nashik', 'releases 64 MLD of untreated sewage daily into the upper Godavari', SOURCES.mpcb],
    ['Rajahmundry', 'dissolved oxygen falls below 2 mg/L during the Pushkar season', SOURCES.cpcbNwmp],
    ['Basin-wide', '10 stretches classified Priority I by CPCB', SOURCES.cpcbNwmp],
    ['Lower Manair Dam', 'receives chrome-bearing effluent from the Karimnagar steel cluster', SOURCES.tspcb],
    ['Population', '76.8 million people depend on the basin', SOURCES.census],
    ['Nashik', 'BOD reaches 36 mg/L in the thermal and municipal mix', SOURCES.cpcbNwmp],
    ['Water potential', '110 BCM annually, second only to the Ganga', SOURCES.cwc],
];

export default function PulseTicker() {
    return (
        <section className="neatline p-5 sm:p-7">
            <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 className="font-display text-lead font-semibold tracking-[-0.012em] text-ink">Field notes</h2>
                <span className="text-tick text-ink-muted">{STATEMENTS.length} entries · each linked to source</span>
            </div>

            <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
                {STATEMENTS.map(([place, note, source]) => (
                    <li
                        key={place + note}
                        className="flex flex-col gap-1 border-b border-sheet-rule py-3 sm:flex-row sm:gap-4"
                    >
                        <span className="text-tick tracking-[0.1em] text-ink-muted sm:w-[150px] sm:flex-none font-medium">
                            {place}
                        </span>
                        <span className="text-body leading-snug text-ink-body">
                            {note}{' '}
                            <Cite source={source} className="text-tick" />
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
