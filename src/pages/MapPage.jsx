import { useState, useRef, useCallback } from 'react';
import { Menu, X, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import MainMap from '../components/map/MainMap';
import MapSidebar from '../components/map/MapSidebar';
import FactoryInfoPanel from '../components/map/FactoryInfoPanel';
import { useFactoryFilter } from '../hooks/useFactoryFilter';

export default function MapPage() {
    const mapRef = useRef(null);

    const {
        search, setSearch,
        selectedStates, setSelectedStates,
        selectedCategories, setSelectedCategories,
        filtered: filteredItems, loading, total, isFiltered, resetFilters,
    } = useFactoryFilter();

    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [layers, setLayers] = useState({
        river: true, network: false, subbasin: false, district: false, dam: true,
        ind: true, heatmap: false, ghat: true, stp: true,
    });
    const [mapView, setMapView] = useState({ center: [18.5, 79.5], zoom: 6 });
    // Dark canvas is the working view; imagery is for checking what is actually
    // on the ground around a facility.
    const [basemap, setBasemap] = useState('dark');
    const [activeFactory, setActiveFactory] = useState(null);

    const toggleLayer = useCallback(key => setLayers(prev => ({ ...prev, [key]: !prev[key] })), []);

    const handleSelectFactory = useCallback(factory => {
        if (!factory.lat || !factory.lng) return;
        setMapView({ center: [factory.lat, factory.lng], zoom: 14 });
        setActiveFactory(factory);
    }, []);

    const handleDownload = async () => {
        if (!mapRef.current) return;
        try {
            const canvas = await html2canvas(mapRef.current, { useCORS: true, scale: 2 });
            const link = document.createElement('a');
            link.download = 'godavari-atlas-plate.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (e) {
            console.error('Plate export failed:', e);
        }
    };

    return (
        <div className="flex h-[calc(100vh-64px)] flex-col bg-sheet lg:h-screen">

            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-sheet-rule bg-sheet-rise/70 px-4 py-2.5 sm:px-5">
                <div className="flex items-baseline gap-4">
                    <button
                        onClick={() => setSidebarOpen(v => !v)}
                        className="flex items-center gap-2 border border-sheet-rule2 px-2.5 py-1 text-tick text-ink-muted transition-colors hover:border-ink hover:text-ink font-medium"
                        aria-expanded={sidebarOpen}
                    >
                        {sidebarOpen ? <X size={12} /> : <Menu size={12} />} Controls
                    </button>
                    <p className="tick tick-accent hidden sm:block">Godavari basin · spatial intelligence</p>
                    <p className="num hidden text-tick text-ink-muted lg:block">
                        {loading ? 'reading…' : `${filteredItems.length.toLocaleString('en-IN')} plotted`}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex overflow-hidden rounded-md border border-sheet-rule2" role="group" aria-label="Base layer">
                        {[['dark', 'Map'], ['satellite', 'Satellite']].map(([key, label]) => (
                            <button
                                key={key}
                                onClick={() => setBasemap(key)}
                                aria-pressed={basemap === key}
                                className={`px-3 py-1 text-tick font-medium transition-colors ${
                                    basemap === key
                                        ? 'bg-accent text-white'
                                        : 'text-ink-muted hover:text-ink'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 border border-sheet-rule2 px-3 py-1 text-tick text-ink-muted transition-colors hover:border-ink hover:text-ink font-medium"
                    >
                        <Download size={13} /> <span className="hidden sm:inline">Export map</span>
                    </button>
                </div>
            </div>

            <div className="relative flex flex-1 overflow-hidden">

                <div
                    className={`z-[500] h-full flex-shrink-0 overflow-hidden border-r border-sheet-rule bg-sheet transition-all duration-150 ${
                        sidebarOpen ? 'w-[300px]' : 'w-0' }`}
                >
                    {sidebarOpen && (
                        <div className="h-full overflow-y-auto overflow-x-hidden">
                            <MapSidebar
                                search={search}
                                setSearch={setSearch}
                                selectedStates={selectedStates}
                                setSelectedStates={setSelectedStates}
                                selectedCategories={selectedCategories}
                                setSelectedCategories={setSelectedCategories}
                                layers={layers}
                                toggleLayer={toggleLayer}
                                filteredItems={filteredItems}
                                total={total}
                                isFiltered={isFiltered}
                                resetFilters={resetFilters}
                            />
                        </div>
                    )}
                </div>

                <div ref={mapRef} className="plate-frame relative z-0 flex-1">
                    {loading && (
                        <div className="absolute inset-0 z-[2000] flex flex-col items-center justify-center gap-3 bg-plate/95">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-plate-rule border-t-plate-ink" />
                            <span className="text-tick tracking-[0.15em] text-plate-muted font-medium">
                                Reading register
                            </span>
                        </div>
                    )}

                    <MainMap
                        layers={layers}
                        filteredFactories={filteredItems}
                        center={mapView.center}
                        zoom={mapView.zoom}
                        basemap={basemap}
                        activeFactory={activeFactory}
                        onSelectFactory={handleSelectFactory}
                        setActiveFactory={setActiveFactory}
                    />

                    <FactoryInfoPanel factory={activeFactory} onClose={() => setActiveFactory(null)} />
                </div>
            </div>
        </div>
    );
}
