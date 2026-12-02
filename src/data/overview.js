// `source` on each entry is a key into src/data/sources.js, so every figure
// shown on the overview can be traced to the body that published it.
export const OVERVIEW_CONFIG = {
    quickLinks: [
        { label: 'Explore Interactive Map', to: '/map', primary: true },
        { label: 'View Factory Directory', to: '/factories', primary: false }
    ],
    stats: [
        { label: 'Catchment Area (km²)', value: '3,12,812', icon: 'Map', color: 'teal' },
        { label: 'Districts in Basin', value: 53, icon: 'MapPin', color: 'gold' },
        { label: 'Named Sub-basins', value: 12, icon: 'Waves', color: 'teal' },
        { label: 'Critical Industries', value: 18, icon: 'Factory', color: 'gold' },
        { label: 'Major Dams', value: 8, icon: 'Landmark', color: 'gold' },
        { label: 'Pushkar Ghats', value: 7, icon: 'Waves', color: 'teal' },
        { label: 'Critical Pollution Zones', value: 10, icon: 'AlertTriangle', color: 'red', badge: 'PRIORITY' },
        { label: 'Monitored Rivers', value: 7, icon: 'MapPin', color: 'teal' }
    ],
    highlights: [
        { title: 'Priority-I Stretches', value: 'Manair & Godavari Confluence', sub: 'Critical BOD Levels > 30mg/L', severity: 'critical', source: 'cpcbNwmp' },
        { title: 'Major Deficit', value: 'Nasik Municipal STP', sub: 'Gap of 150 MLD Untreated Sewage', severity: 'critical', source: 'mpcb' },
        { title: 'Regulatory Action', value: '14 Units Suspended', sub: 'Under NGT Direction via CPCB', severity: 'alert', source: 'ngt' }
    ]
};
