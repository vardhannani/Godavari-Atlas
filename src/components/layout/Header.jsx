import { useEffect, useState } from 'react';
import { Activity, BookOpen, Factory, FileText, LayoutDashboard, Map, Menu, Waves, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLang, LANGS } from '../../context/LangContext';

function Brand() {
    return (
        <NavLink to="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-accent text-white">
                <Activity size={21} strokeWidth={2.2} />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
                <span className="font-display text-body font-semibold leading-[1.25] tracking-tight text-ink">Godavari Basin Industries Atlas</span>
            </span>
        </NavLink>
    );
}

export default function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const { lang, setLang, t } = useLang();
    const navLinks = [
        { to: '/', label: t.nav.overview, icon: LayoutDashboard },
        { to: '/map', label: t.nav.map, icon: Map },
        { to: '/factories', label: t.nav.industries, icon: Factory },
        { to: '/pollution', label: t.nav.pollution, icon: Waves },
        { to: '/report', label: t.nav.report, icon: FileText },
        { to: '/about', label: t.nav.methodology, icon: BookOpen },
    ];

    useEffect(() => setMenuOpen(false), [location.pathname]);

    const navigation = (mobile = false) => (
        <nav aria-label="Main navigation" className={`flex flex-col gap-1 ${mobile ? 'px-3 pb-3' : ''}`}>
            <p className="mb-2 px-3 pt-1 text-tick tracking-[.18em] text-ink-faint font-medium">Workspace</p>
            {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) => `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-dense font-medium transition-colors ${
                        isActive ? 'bg-accent/15 text-white shadow-[inset_3px_0_0_0_var(--accent)]' : 'text-ink-muted hover:bg-white/[.045] hover:text-ink' }`}
                >
                    <Icon size={17} className="shrink-0 opacity-90" />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    );

    const languages = (
        <div className="flex items-center gap-1 rounded-lg border border-sheet-rule bg-sheet-sunk p-1">
            {Object.values(LANGS).map(l => (
                <button
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    title={l.full}
                    aria-pressed={lang === l.code}
                    className={`min-w-9 rounded-md px-2 py-1.5 text-tick transition-colors ${lang === l.code ? 'bg-accent text-white' : 'text-ink-muted hover:text-ink'}`}
                >
                    {l.label}
                </button>
            ))}
        </div>
    );

    return (
        <header className="fixed inset-x-0 top-0 z-[1000] border-b border-sheet-rule bg-sheet/95 backdrop-blur-xl lg:inset-y-0 lg:right-auto lg:w-64 lg:border-b-0 lg:border-r">
            <div className="flex h-16 items-center justify-between px-4 lg:h-full lg:flex-col lg:items-stretch lg:justify-start lg:px-4 lg:py-5">
                <Brand />

                <button
                    className="rounded-lg border border-sheet-rule p-2 text-ink-muted transition-colors hover:bg-white/[.05] hover:text-ink lg:hidden"
                    onClick={() => setMenuOpen(v => !v)}
                    aria-expanded={menuOpen}
                    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                >
                    {menuOpen ? <X size={18} /> : <Menu size={18} />}
                </button>

                <div className="mt-9 hidden lg:block">{navigation()}</div>

                <div className="mt-auto hidden border-t border-sheet-rule pt-4 lg:flex lg:flex-col lg:gap-4">
                    <div className="rounded-xl border border-sheet-rule bg-sheet-sunk p-3">
                        <div className="mb-2 flex items-center gap-2 text-cat-green">
                            <span className="h-2 w-2 rounded-full bg-current" />
                            <span className="text-tick font-medium">Atlas register</span>
                        </div>
                        <p className="text-tick leading-relaxed text-ink-muted">Industrial and water quality data for the Godavari basin.</p>
                    </div>
                    {languages}
                    <p className="px-1 text-tick text-ink-faint">Godavari basin · India</p>
                </div>
            </div>

            {menuOpen && (
                <div className="absolute left-0 right-0 top-16 border-b border-sheet-rule bg-sheet shadow-lift lg:hidden">
                    {navigation(true)}
                    <div className="px-4 pb-4">{languages}</div>
                </div>
            )}
        </header>
    );
}
