import { Link } from 'react-router-dom';
import { TOTAL_FACILITIES, TOTAL_STATES, TOTAL_DISTRICTS, DATA_VINTAGE } from '../../data/datasetStats';
import { SOURCES } from '../../data/sources';

const NAV = [
    { to: '/',          label: 'Overview' },
    { to: '/map',       label: 'Map explorer' },
    { to: '/factories', label: 'Industrial register' },
    { to: '/pollution', label: 'Water quality' },
    { to: '/report',    label: 'Issue report' },
    { to: '/about',     label: 'Methodology & sources' },
];

// Linked rather than named, so a reader can reach the issuing body from any
// page. Definitions live in src/data/sources.js.
const FOOTER_SOURCES = [
    SOURCES.nrcd,
    SOURCES.cpcbNwmp,
    SOURCES.cpcbOcmms,
    SOURCES.neeri,
    SOURCES.wris,
];

export default function Footer() {
    return (
        <footer className="mt-auto w-full border-t border-sheet-rule bg-sheet-sunk">
            <div className="mx-auto max-w-[1400px] px-5 py-12">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-12">

                    <div className="md:col-span-5">
                        <p className="font-display text-body font-semibold tracking-tight text-ink">
                            Godavari Basin Industries Atlas
                        </p>
                        <p className="mt-3 max-w-sm text-dense leading-relaxed text-ink-muted">
                            Environmental register for the Godavari River Basin —{' '}
                            <span className="num text-ink-body">{TOTAL_FACILITIES.toLocaleString('en-IN')}</span>{' '}
                            industrial point sources across {TOTAL_STATES} states and {TOTAL_DISTRICTS} districts,
                            compiled for river rejuvenation policy.
                        </p>
                        <p className="mt-5 text-tick text-ink-muted">
                            {DATA_VINTAGE.primary} · {DATA_VINTAGE.window}
                        </p>
                    </div>

                    <nav className="md:col-span-3" aria-label="Footer">
                        <p className="tick mb-4">Explore</p>
                        <ul className="flex flex-col gap-2.5">
                            {NAV.map(l => (
                                <li key={l.to}>
                                    <Link to={l.to} className="text-dense text-ink-muted transition-colors hover:text-accent">
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="md:col-span-4">
                        <p className="tick mb-4">Sources</p>
                        <ul className="flex flex-col gap-2.5">
                            {FOOTER_SOURCES.map(src => (
                                <li key={src.id} className="text-dense leading-snug text-ink-muted">
                                    <a
                                        href={src.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={src.title}
                                        className="transition-colors hover:text-ink"
                                    >
                                        {src.title.split(' — ')[0]}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-sheet-rule2 pt-6 sm:flex-row">
                    <p className="text-tick text-ink-muted">
                        © {new Date().getFullYear()} Godavari Basin Industries Atlas · research &amp; policy use
                    </p>
                    <div className="flex gap-5">
                        {['Privacy policy', 'Terms of use', 'Accessibility'].map(label => (
                            <Link key={label} to="#" className="text-tick text-ink-muted transition-colors hover:text-ink-muted">
                            {label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
