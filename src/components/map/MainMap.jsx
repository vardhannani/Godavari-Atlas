import { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, LayerGroup, GeoJSON, useMap, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

import { CATEGORY, CATEGORY_UNKNOWN, categoryColor, MAP, PLATE, RIVER_WEIGHT } from '../../theme/palette';
import { DAMS } from '../../data/dams';
import { GHATS } from '../../data/ghats';
import { STPS } from '../../data/stps';
import { asset } from '../../utils/assetUrl';

// ─── Canvas heatmap (no external plugin needed) ───────────────────────────────
function HeatmapLayer({ factories }) {
    const map = useMap();
    useEffect(() => {
        if (!factories?.length) return;
        const canvas = L.canvas({ padding: 0.5 });
        const points = factories
            .filter(f => f.lat && f.lng)
            .map(f => ({
                lat: f.lat, lng: f.lng,
                weight: f.category === 'Red' ? 1 : f.category === 'Orange' ? 0.5 : 0.15,
            }));

        const layer = L.layerGroup();
        points.forEach(p => {
            L.circleMarker([p.lat, p.lng], {
                renderer: canvas,
                radius: 18,
                fillColor: p.weight === 1 ? CATEGORY.Red : p.weight === 0.5 ? CATEGORY.Orange : CATEGORY.Green,
                fillOpacity: 0.06 * (p.weight + 0.2),
                stroke: false,
            }).addTo(layer);
            L.circleMarker([p.lat, p.lng], {
                renderer: canvas,
                radius: 8,
                fillColor: p.weight === 1 ? CATEGORY.Red : p.weight === 0.5 ? CATEGORY.Orange : CATEGORY.Green,
                fillOpacity: 0.12 * (p.weight + 0.2),
                stroke: false,
            }).addTo(layer);
        });
        layer.addTo(map);
        return () => map.removeLayer(layer);
    }, [factories, map]);
    return null;
}

// ─── Colour helpers ───────────────────────────────────────────────────────────
const RIVER_COLORS = { 1: MAP.riverMain, 2: MAP.riverMajor, 3: MAP.riverMinor };
const RIVER_WEIGHTS = RIVER_WEIGHT;

// One CPCB register, shared with every other surface in the app.
// Values come from src/theme/palette.js so the map, the legend, the chips
// and the charts can never disagree about what 'Red' looks like.
const CAT_COLORS = { ...CATEGORY, 'Unclassified': CATEGORY_UNKNOWN };

const getCatColor = categoryColor;

// ─── Map view updater ─────────────────────────────────────────────────────────
// MapContainer already honours the initial center/zoom, so flying on mount is
// both redundant and unsafe: before Leaflet has measured its container the fly
// maths divides by a zero size and throws "Invalid LatLng object: (NaN, NaN)",
// taking the whole route down with it. Fly only on genuine view changes, and
// only once the map reports a real size.
function ViewUpdater({ center, zoom }) {
    const map = useMap();
    const isFirst = useRef(true);

    useEffect(() => {
        if (isFirst.current) {
            isFirst.current = false;
            return;
        }
        const [lat, lng] = center || [];
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(zoom)) return;

        const size = map.getSize();
        if (!size || size.x === 0 || size.y === 0) {
            map.invalidateSize();
            map.setView([lat, lng], zoom);
            return;
        }
        map.flyTo([lat, lng], zoom, { duration: 1.5, easeLinearity: 0.25 });
    }, [center, zoom, map]);

    return null;
}

// Leaflet measures its container on creation. Inside an animated page wrapper
// that measurement can land while the element is still transformed, so re-measure
// once the transition has settled.
function SizeGuard() {
    const map = useMap();
    useEffect(() => {
        const t = setTimeout(() => map.invalidateSize(), 260);
        const onResize = () => map.invalidateSize();
        window.addEventListener('resize', onResize);
        return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
    }, [map]);
    return null;
}

// ─── Custom icon builders ─────────────────────────────────────────────────────
function makeDamIcon() {
    return L.divIcon({
        className: '',
        html: `<div style="width:12px;height:12px;background:${MAP.dam};border:2px solid #fff;box-shadow:0 0 6px ${MAP.dam}88;"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
    });
}

function makeGhatIcon() {
    return L.divIcon({
        className: '',
        html: `<div style="font-size:16px;line-height:1;filter:drop-shadow(0 0 4px ${MAP.ghat});">✦</div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
}

function makeStpIcon() {
    return L.divIcon({
        className: '',
        html: `<div style="width:12px;height:12px;background:${MAP.stp};border-radius:50%;border:2px solid #fff;box-shadow:0 0 5px ${MAP.stp}88;"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
    });
}

function makeClusterIcon(cluster) {
    const markers = cluster.getAllChildMarkers();
    const count = markers.length;
    
    let red = 0, orange = 0, green = 0, white = 0, blue = 0, unclassified = 0;
    const industryCounts = {};

    markers.forEach(m => {
        const f = m.options.factory;
        if (!f) return;
        
        const cat = f.category || 'Unclassified';
        if (cat === 'Red') red++;
        else if (cat === 'Orange') orange++;
        else if (cat === 'Green') green++;
        else if (cat === 'White') white++;
        else if (cat === 'Blue') blue++;
        else unclassified++;

        const ind = f.industry_type || 'Other';
        industryCounts[ind] = (industryCounts[ind] || 0) + 1;
    });

    let currentDegree = 0;
    const slices = [];
    const addSlice = (val, color) => {
        if (val === 0) return;
        const deg = (val / count) * 360;
        slices.push(`${color} ${currentDegree}deg ${currentDegree + deg}deg`);
        currentDegree += deg;
    };

    // Use our CAT_COLORS
    addSlice(red,    CAT_COLORS['Red']);
    addSlice(orange, CAT_COLORS['Orange']);
    addSlice(green,  CAT_COLORS['Green']);
    addSlice(blue,   CAT_COLORS['Blue']);
    addSlice(white,  CAT_COLORS['White']);
    addSlice(unclassified, CAT_COLORS['Unclassified']);

    const bgGradient = `conic-gradient(${slices.join(', ')})`;

    // All Industries for Tooltip (Scrollable)
    const allIndustries = Object.entries(industryCounts)
        .sort((a, b) => b[1] - a[1]);
        
    const tooltipHtml = `
        <div class="absolute hidden -top-2 left-full pl-2 z-[9999] group-hover:block transition-all">
            <div style="background:${PLATE.rise};border:1px solid ${PLATE.rule};border-radius:6px;padding:12px;width:16rem;box-shadow:0 18px 44px -28px rgba(0,0,0,.9)" class="pointer-events-auto cursor-default" onmousedown="event.stopPropagation();">
                <h4 style="font-size:12px;font-weight:500;color:${PLATE.muted};margin-bottom:8px;border-bottom:1px solid ${PLATE.rule};padding-bottom:6px">Cluster Breakdown (${allIndustries.length} types)</h4>
                <div class="flex flex-col gap-1 text-tick max-h-52 overflow-y-auto pr-1" style="scrollbar-width: thin; scrollbar-color: ${PLATE.rule} transparent;">
                    ${allIndustries.map(([ind, c]) => `
                        <div class="flex justify-between items-center gap-2">
                            <span style="color:${PLATE.muted};overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${ind}">${ind}</span>
                            <span style="color:${PLATE.ink};font-family:monospace;flex:none">${c}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    const size = count > 500 ? 46 : count > 100 ? 40 : count > 20 ? 34 : 28;
    return L.divIcon({
        html: `<div class="group relative" style="
            width:${size}px;height:${size}px;border-radius:50%;
            background: ${bgGradient};
            padding: 3px;
            box-shadow: 0 0 10px rgba(0,0,0,0.5);
            display:flex;align-items:center;justify-content:center;
        ">
            <div style="
                width: 100%; height: 100%; border-radius: 50%;
                background: ${PLATE.rise};
                display:flex;align-items:center;justify-content:center;
                color:#fff;font-weight:bold;font-size:${size < 30 ? 10 : 12}px;
                box-shadow: inset 0 0 5px rgba(0,0,0,0.8);
            ">${count}</div>
            ${tooltipHtml}
        </div>`,
        className: 'custom-cluster-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
}

// ─── River GeoJSON styling ─────────────────────────────────────────────────────
function riverStyle(feature) {
    const code = feature.properties?.rilcode || 3;
    return {
        color: RIVER_COLORS[code] || MAP.riverMinor,
        weight: RIVER_WEIGHTS[code] || 1,
        opacity: code === 1 ? 0.9 : code === 2 ? 0.75 : 0.55,
    };
}

/**
 * The full stream network — 2,618 watercourses.
 *
 * Only 61 carry a Strahler-style order in the source (rilcode 1–3); the other
 * 2,557 are unclassified minor streams. Ordered reaches reuse the named-river
 * hierarchy so the two layers agree, and the unclassified remainder is drawn as
 * a hairline so it reads as texture rather than competing with the main stem.
 */
function networkStyle(feature) {
    const order = feature.properties?.order;
    if (order === 1 || order === 2 || order === 3) {
        return { color: RIVER_COLORS[order], weight: RIVER_WEIGHTS[order] * 0.75, opacity: 0.75 };
    }
    return { color: MAP.riverMinor, weight: 0.55, opacity: 0.4 };
}

function subbasinStyle() {
    return { color: MAP.subbasinLine, weight: 1, fillColor: MAP.subbasinFill, fillOpacity: 0.18, dashArray: '4 3' };
}

function districtStyle() {
    return { color: MAP.districtLine, weight: 0.7, fillColor: 'transparent', fillOpacity: 0, dashArray: '2 4' };
}

function onEachDistrict(feature, layer) {
    if (feature.properties) {
        const { name, state, area_sqkm } = feature.properties;
        const tooltipHtml = `
            <div style="text-align:center;min-width:120px">
                <div style="font-weight:600;color:${PLATE.ink};margin-bottom:4px">${name}</div>
                <div style="font-size:12px;color:${PLATE.muted};font-weight:500">${state}</div>
                ${area_sqkm ? `<div style="font-size:12px;color:${PLATE.ink};margin-top:6px;border-top:1px solid ${PLATE.rule};padding-top:6px"><span style="color:${MAP.monitor}">${area_sqkm.toLocaleString()}</span> sq km</div>` : ''}
            </div>
        `;
        layer.bindTooltip(tooltipHtml, {
            sticky: true,
            className: 'custom-leaflet-tooltip'
        });
        
        layer.on({
            mouseover: (e) => {
                const l = e.target;
                l.setStyle({ weight: 2.5, fillOpacity: 0.2, color: MAP.districtHover });
                l.bringToFront();
            },
            mouseout: (e) => {
                e.target.setStyle(districtStyle());
            }
        });
    }
}

// ─── Native Marker Cluster Component ───────────────────────────────────────────
function NativeCluster({ factories, onSelectFactory }) {
    const map = useMap();

    // Precompute icons for performance (saves creating 67k instances)
    const categoryIcons = useMemo(() => {
        const icons = {};
        Object.keys(CAT_COLORS).forEach(cat => {
            const color = CAT_COLORS[cat];
            icons[color] = L.divIcon({
                className: '',
                html: `<div style="width:10px;height:10px;border-radius:50%;background:${color};border:1.5px solid rgba(255,255,255,0.5);box-shadow:0 0 4px ${color}88;opacity:0.9;"></div>`,
                iconSize: [10, 10],
                iconAnchor: [5, 5],
            });
        });
        return icons;
    }, []);

    useEffect(() => {
        if (!factories || factories.length === 0) return;

        const clusterGroup = L.markerClusterGroup({
            chunkedLoading: true,
            iconCreateFunction: makeClusterIcon,
            maxClusterRadius: 40,
            showCoverageOnHover: false,
            spiderfyOnMaxZoom: false
        });

        const validFactories = factories.filter(f => f.lat && f.lng && Math.abs(f.lat) < 90 && Math.abs(f.lng) < 180);
        
        const markers = validFactories.map(factory => {
            const color = getCatColor(factory);
            const icon = categoryIcons[color];
            
            const marker = L.marker([factory.lat, factory.lng], { icon, factory });
            marker.on('click', (e) => {
                L.DomEvent.stopPropagation(e); // prevent map click from firing
                if (onSelectFactory) onSelectFactory(factory);
            });
            marker.bindTooltip(factory.name, { direction: 'top', offset: [0, -6], opacity: 0.85, className: 'text-tick' });
            
            return marker;
        });

        clusterGroup.addLayers(markers);
        map.addLayer(clusterGroup);

        return () => {
            map.removeLayer(clusterGroup);
        };
    }, [factories, map, onSelectFactory, categoryIcons]);

    return null;
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function MainMap({ layers, filteredFactories, center, zoom, activeFactory, onSelectFactory, setActiveFactory }) {
    const damIcon  = makeDamIcon();
    const ghatIcon = makeGhatIcon();
    const stpIcon  = makeStpIcon();

    const [stretchData,  setStretchData]  = useState(null);
    const [riversData,   setRiversData]   = useState(null);
    const [subbasinsData,setSubbasinsData]= useState(null);
    const [districtsData,setDistrictsData]= useState(null);
    const [networkData,  setNetworkData]  = useState(null);

    // Refs prevent duplicate fetches without stale-closure bugs
    const riversFetched   = useRef(false);
    const subbasinsFetched= useRef(false);
    const districtsFetched= useRef(false);
    const networkFetched  = useRef(false);

    // 159k vertices across 2,618 features. Leaflet's default SVG renderer makes
    // a DOM node per feature and pans at a crawl; a canvas renderer draws the
    // whole layer in one pass.
    const networkRenderer = useMemo(() => L.canvas({ padding: 0.5 }), []);

    useEffect(() => {
        fetch(asset('data/pollution_stretch.geojson'))
            .then(r => r.json())
            .then(setStretchData)
            .catch(err => console.error('Error loading pollution stretch:', err));
    }, []);

    useEffect(() => {
        if (layers.river && !riversFetched.current) {
            riversFetched.current = true;
            fetch(asset('data/geo/rivers.json'))
                .then(r => r.json())
                .then(setRiversData)
                .catch(err => { riversFetched.current = false; console.error('Error loading rivers:', err); });
        }
    }, [layers.river]);

    useEffect(() => {
        if (layers.network && !networkFetched.current) {
            networkFetched.current = true;
            fetch(asset('data/geo/river_network.json'))
                .then(r => r.json())
                .then(setNetworkData)
                .catch(err => { networkFetched.current = false; console.error('Error loading river network:', err); });
        }
    }, [layers.network]);

    useEffect(() => {
        if (layers.subbasin && !subbasinsFetched.current) {
            subbasinsFetched.current = true;
            fetch(asset('data/geo/subbasins.json'))
                .then(r => r.json())
                .then(setSubbasinsData)
                .catch(err => { subbasinsFetched.current = false; console.error('Error loading subbasins:', err); });
        }
    }, [layers.subbasin]);

    useEffect(() => {
        if (layers.district && !districtsFetched.current) {
            districtsFetched.current = true;
            fetch(asset('data/geo/districts.json'))
                .then(r => r.json())
                .then(setDistrictsData)
                .catch(err => { districtsFetched.current = false; console.error('Error loading districts:', err); });
        }
    }, [layers.district]);

    return (
        <MapContainer
            center={center || [18.5, 79.5]}
            zoom={zoom || 6}
            style={{ height: '100%', width: '100%', background: PLATE.DEFAULT }}
            zoomControl={true}
            attributionControl={true}
            zoomSnap={0.25}
            zoomDelta={0.5}
            wheelPxPerZoomLevel={60}
            markerZoomAnimation={true}
            fadeAnimation={true}
        >
            <SizeGuard />
            <ViewUpdater center={center || [18.5, 79.5]} zoom={zoom || 6} />

            {/* Base tile layer */}
            <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
                attribution='&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, METI, NRCAN, GEBCO, NOAA, iPC'
                maxNativeZoom={16}
                maxZoom={19}
            />

            {/* 0. Full stream network — drawn first so the named rivers sit on top */}
            {layers.network && networkData && (
                <GeoJSON
                    key="river-network"
                    data={networkData}
                    style={networkStyle}
                    renderer={networkRenderer}
                    interactive={false}
                />
            )}

            {/* 1. Rivers */}
            {layers.river && riversData && (
                <GeoJSON
                    key="rivers"
                    data={riversData}
                    style={riverStyle}
                />
            )}

            {/* 2. Sub-basins */}
            {layers.subbasin && subbasinsData && (
                <GeoJSON
                    key="subbasins"
                    data={subbasinsData}
                    style={subbasinStyle}
                />
            )}

            {/* 3. Districts */}
            {layers.district && districtsData && (
                <GeoJSON
                    key="districts"
                    data={districtsData}
                    style={districtStyle}
                    onEachFeature={onEachDistrict}
                />
            )}

            {/* Pollution Stretch GeoJSON Points (Always visible or toggleable, let's make it always visible like ghats if river is visible, or just standalone. Let's make it standalone always visible for now) */}
            {stretchData && stretchData.features.map((feat, i) => {
                const coords = feat.geometry.coordinates;
                const props = feat.properties;
                return (
                    <CircleMarker
                        key={`stretch-main-${i}`}
                        center={[coords[1], coords[0]]}
                        radius={6}
                        color="#fff"
                        fillColor={MAP.monitor}
                        fillOpacity={1}
                        weight={1.5}
                        className="animate-pulse"
                    >
                        <Tooltip direction="top" >
                            <strong className="mb-1 block text-dense" style={{color: MAP.monitor}}>{props['sampling stations']} (Monitoring Node)</strong>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-tick">
                                <span style={{color: PLATE.muted}}>pH Level:</span>
                                <span className="font-mono" style={{color: PLATE.ink}}>{props.pH}</span>
                                <span style={{color: PLATE.muted}}>BOD (mg/L):</span>
                                <span className="font-mono" style={{color: CATEGORY.Red}}>{props.BOD}</span>
                                <span style={{color: PLATE.muted}}>COD (mg/L):</span>
                                <span className="font-mono" style={{color: CATEGORY.Orange}}>{props.COD}</span>
                                <span style={{color: PLATE.muted}}>DO (mg/L):</span>
                                <span className="font-mono" style={{color: CATEGORY.Blue}}>{props.DO}</span>
                            </div>
                        </Tooltip>
                    </CircleMarker>
                );
            })}

            {/* 4. Dams */}
            {layers.dam && (
                <LayerGroup>
                    {DAMS.map(dam => (
                        <Marker key={dam.id} position={[dam.lat, dam.lng]} icon={damIcon}>
                            <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
                                <span className="font-bold" style={{color: MAP.riverMain}}>{dam.name}</span>
                                <br /><span className="text-tick">{dam.loc}</span>
                            </Tooltip>
                            <Popup maxWidth={280}>
                                <div className="plate-popup">
                                    <h4 className="mb-1 block font-display text-body font-semibold" style={{color: MAP.riverMajor}}>{dam.name}</h4>
                                    <p className="mb-1 text-plate-muted">{dam.loc}</p>
                                    {dam.gov && <p className="text-plate-muted">{dam.gov}</p>}
                                    {dam.note && <p className="mt-1 text-tick italic" style={{color: MAP.ghat}}>{dam.note}</p>}
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </LayerGroup>
            )}

            {/* 5. Industries (clustered native implementation) */}
            {layers.ind && (
                <NativeCluster factories={filteredFactories} onSelectFactory={onSelectFactory} />
            )}

            {/* 5b. Heatmap density overlay */}
            {layers.heatmap && (
                <HeatmapLayer factories={filteredFactories} />
            )}

            {/* Info panel is rendered in MapPage, outside the Leaflet canvas */}

            {/* 6. Sacred Ghats */}
            {layers.ghat && (
                <LayerGroup>
                    {GHATS.map(ghat => (
                        <Marker key={ghat.id} position={[ghat.lat, ghat.lng]} icon={ghatIcon}>
                            <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
                                <span className="font-bold" style={{color: MAP.ghat}}>{ghat.name}</span>
                                <br /><span className="text-tick">{ghat.cat}</span>
                            </Tooltip>
                            <Popup maxWidth={300}>
                                <div className="plate-popup">
                                    <h4 className="mb-1 block font-display text-body font-semibold" style={{color: MAP.ghat}}>{ghat.name}</h4>
                                    <p className="mb-1 text-plate-muted">{ghat.loc}</p>
                                    {ghat.pol && <p className="mb-1 text-cat-red"><strong>Pollution:</strong> {ghat.pol}</p>}
                                    {ghat.gov && <p className="mb-1" style={{color: MAP.riverMinor}}>{ghat.gov}</p>}
                                    {ghat.note && <p className="text-tick italic" style={{color: MAP.ghat}}>{ghat.note}</p>}
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </LayerGroup>
            )}

            {/* 7. STPs */}
            {layers.stp && (
                <LayerGroup>
                    {STPS.map((stp, i) => (
                        <Marker key={i} position={[stp.lat, stp.lng]} icon={stpIcon}>
                            <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
                                <span className="text-dense font-semibold" style={{color: MAP.stp}}>{stp.name}</span>
                                <br /><span className="text-tick">Capacity: {stp.cap}</span>
                            </Tooltip>
                            <Popup>
                                <div className="plate-popup">
                                    <h4 className="mb-1 block font-display text-body font-semibold" style={{color: MAP.stp}}>{stp.name}</h4>
                                    <p className="text-plate-muted">Capacity: {stp.cap}</p>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </LayerGroup>
            )}
        </MapContainer>
    );
}
