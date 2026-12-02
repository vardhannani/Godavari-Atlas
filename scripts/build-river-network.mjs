/**
 * Turn the India-WRIS river network export into a web-deliverable layer.
 *
 *   node scripts/build-river-network.mjs <source.geojson> [tolerance] [--write]
 *
 * The source (Rivers_within_subbasin.geojson, ~79 MB, 2,618 rivers,
 * 1.54 M vertices) is unusable in a browser as-is, and its coordinates are
 * projected, not lat/lng:
 *
 *   - Coordinates are EPSG:7755 (WGS 84 / India NSF LCC) in metres — the
 *     national framework projection, central meridian 80°E, false easting and
 *     northing both 4,000,000 m. Confirmed by transforming the file's bounding
 *     box and matching it against the basin extent in subbasins.json. Leaflet
 *     needs EPSG:4326, so every vertex is reprojected.
 *   - Geometry is simplified with Ramer–Douglas–Peucker. Tolerance is in
 *     degrees; 0.001° is roughly 110 m, which is well under one screen pixel
 *     at the zoom levels this layer is shown at.
 *   - Coordinates are rounded to 4 decimal places (~11 m). Source precision ran
 *     to 12 decimals, i.e. micrometres, which is noise.
 *   - Only the properties the map actually uses are kept; the source carries
 *     several columns that are null throughout.
 *
 * Without --write it reports what it would produce and changes nothing, so
 * tolerances can be compared before picking one.
 */
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'fs';
import { dirname } from 'path';
import proj4 from 'proj4';

const INDIA_NSF_LCC =
    '+proj=lcc +lat_0=24 +lon_0=80 +lat_1=12.4729444444444 +lat_2=35.1728055555556 ' +
    '+x_0=4000000 +y_0=4000000 +datum=WGS84 +units=m +no_defs';

const OUT = 'public/data/geo/river_network.json';

const [src, tolArg, ...flags] = process.argv.slice(2);
if (!src) {
    console.error('usage: node scripts/build-river-network.mjs <source.geojson> [tolerance] [--write]');
    process.exit(1);
}
const tolerance = Number(tolArg ?? 0.001);
const write = flags.includes('--write');

/** Perpendicular distance from p to the segment ab, in degrees. */
function segmentDistance(p, a, b) {
    let [x, y] = a;
    const dx = b[0] - x;
    const dy = b[1] - y;
    if (dx !== 0 || dy !== 0) {
        const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
        if (t > 1) { [x, y] = b; }
        else if (t > 0) { x += dx * t; y += dy * t; }
    }
    return Math.hypot(p[0] - x, p[1] - y);
}

/** Ramer–Douglas–Peucker, iterative so a 10,000-vertex river cannot blow the stack. */
function simplify(points, tol) {
    if (points.length < 3) return points;
    const keep = new Uint8Array(points.length);
    keep[0] = keep[points.length - 1] = 1;
    const stack = [[0, points.length - 1]];
    while (stack.length) {
        const [first, last] = stack.pop();
        let maxDist = 0;
        let index = -1;
        for (let i = first + 1; i < last; i++) {
            const d = segmentDistance(points[i], points[first], points[last]);
            if (d > maxDist) { maxDist = d; index = i; }
        }
        if (maxDist > tol && index !== -1) {
            keep[index] = 1;
            stack.push([first, index], [index, last]);
        }
    }
    return points.filter((_, i) => keep[i]);
}

const round = n => Math.round(n * 1e4) / 1e4;

console.log(`source      : ${src}`);
console.log(`size        : ${(statSync(src).size / 1024 / 1024).toFixed(1)} MB`);
console.log(`tolerance   : ${tolerance}°  (~${Math.round(tolerance * 111320)} m)`);

const input = JSON.parse(readFileSync(src, 'utf8'));

let vertsIn = 0;
let vertsOut = 0;
let dropped = 0;
const features = [];

for (const f of input.features) {
    const g = f.geometry;
    if (!g) continue;
    const parts = g.type === 'MultiLineString' ? g.coordinates
                : g.type === 'LineString' ? [g.coordinates]
                : [];

    const out = [];
    for (const part of parts) {
        vertsIn += part.length;
        const lonlat = part.map(([x, y]) => {
            const [lon, lat] = proj4(INDIA_NSF_LCC, 'EPSG:4326', [x, y]);
            return [round(lon), round(lat)];
        });
        // drop consecutive duplicates created by rounding
        const deduped = lonlat.filter((p, i) => i === 0 || p[0] !== lonlat[i - 1][0] || p[1] !== lonlat[i - 1][1]);
        const thinned = simplify(deduped, tolerance);
        if (thinned.length >= 2) { out.push(thinned); vertsOut += thinned.length; }
    }
    if (!out.length) { dropped++; continue; }

    const p = f.properties || {};
    features.push({
        type: 'Feature',
        properties: {
            name: p.rivname || null,
            sub_basin: p.sub_basin || null,
            // source stores rilcode as a string, and null for minor streams
            order: p.rilcode == null ? null : Number(p.rilcode),
            length_km: p.st_length_ == null ? null : Math.round(p.st_length_ / 100) / 10,
        },
        geometry: out.length === 1
            ? { type: 'LineString', coordinates: out[0] }
            : { type: 'MultiLineString', coordinates: out },
    });
}

const result = { type: 'FeatureCollection', name: 'Godavari river network', features };
const json = JSON.stringify(result);

console.log(`features    : ${features.length.toLocaleString()}${dropped ? ` (${dropped} dropped as empty)` : ''}`);
console.log(`vertices    : ${vertsIn.toLocaleString()} -> ${vertsOut.toLocaleString()}  (${(100 - vertsOut / vertsIn * 100).toFixed(1)}% removed)`);
console.log(`output size : ${(json.length / 1024 / 1024).toFixed(2)} MB`);

if (write) {
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, json);
    console.log(`written     : ${OUT}`);
} else {
    console.log('(dry run — pass --write to emit the file)');
}
