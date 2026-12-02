import { useLocation } from 'react-router-dom';
import { DATA_VINTAGE } from '../../data/datasetStats';

const PAGE_LABELS = {
    '/': 'Overview',
    '/map': 'Spatial intelligence',
    '/factories': 'Facility register',
    '/pollution': 'Water quality',
    '/report': 'Report builder',
    '/about': 'Methodology & sources',
    '/compare': 'Facility comparison',
};

export default function PageWrapper({ children, fullWidth = false }) {
    const { pathname } = useLocation();
    const title = PAGE_LABELS[pathname] || (pathname.startsWith('/factory/') ? 'Facility profile' : 'Godavari Basin Industries Atlas');

    if (fullWidth) return <div>{children}</div>;

    return (
        <div>
            <div className="no-print border-b border-sheet-rule bg-sheet/70">
                <div className="mx-auto flex min-h-12 max-w-[1600px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 text-tick">
                        <span className="text-ink-muted">Godavari Basin</span>
                        <span className="text-ink-faint">/</span>
                        <span className="font-medium text-ink">{title}</span>
                    </div>
                    <div className="flex items-center gap-2 text-tick text-ink-muted font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-cat-green" />
                        Register · {DATA_VINTAGE.window}
                    </div>
                </div>
            </div>
            {children}
        </div>
    );
}
