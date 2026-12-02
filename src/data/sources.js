/**
 * The source registry — every citable authority in one place.
 *
 * Any factual statement the atlas makes should point at an entry here rather
 * than naming a source in prose. A reviewer should be able to click through
 * from the claim to the body that published it; a ministry audience will, and
 * an uncited figure is the first thing that gets questioned.
 *
 * Adding a claim: add its source here if missing, then cite it with
 * `<Cite source={SOURCES.x} />` or render the link directly.
 *
 * URL status at the time of writing, checked over HTTPS:
 *   All entries resolved 200 except cpcbNwmp — cpcb.nic.in serves a
 *   certificate chain that some trust stores reject (SEC_E_UNTRUSTED_ROOT),
 *   though the host itself answers. It is kept because it is the canonical
 *   home of the monitoring programme this register is built on; cpcbOcmms is
 *   the CPCB endpoint that is reliably reachable.
 */

export const SOURCES = {
    cpcbNwmp: {
        id: 'cpcb-nwmp',
        label: 'CPCB',
        title: 'National Water Quality Monitoring Programme — polluted river stretches and Priority I–V classification',
        url: 'https://cpcb.nic.in/namp-data/',
    },
    cpcbOcmms: {
        id: 'cpcb-ocmms',
        label: 'CPCB OCMMS',
        title: 'Online Continuous Monitoring System — live industry-wise effluent and emission dashboard',
        url: 'https://ocmms.nic.in/OCMMS_NEW/deshboardIndType.jsp',
    },
    nrcd: {
        id: 'nrcd',
        label: 'NRCD',
        title: 'National River Conservation Directorate, Ministry of Jal Shakti — River Conservation Plan',
        url: 'https://jalshakti-dowr.gov.in/nrcp',
    },
    ngt: {
        id: 'ngt',
        label: 'NGT',
        title: 'National Green Tribunal — orders and directions on industrial and municipal discharge',
        url: 'https://www.greentribunal.gov.in/',
    },
    parivesh: {
        id: 'parivesh',
        label: 'Parivesh',
        title: 'MoEF&CC Parivesh — environmental clearance submissions and compliance reports',
        url: 'https://parivesh.nic.in/',
    },
    wris: {
        id: 'india-wris',
        label: 'India-WRIS',
        title: 'India Water Resources Information System — basin and sub-basin boundaries, river network',
        url: 'https://indiawris.gov.in/wris/',
    },
    cwc: {
        id: 'cwc',
        label: 'CWC',
        title: 'Central Water Commission — basin water resource assessment',
        url: 'https://cwc.gov.in/',
    },
    surveyOfIndia: {
        id: 'survey-of-india',
        label: 'Survey of India',
        title: 'Survey of India — administrative boundaries',
        url: 'https://www.surveyofindia.gov.in/',
    },
    bhuvan: {
        id: 'bhuvan',
        label: 'Bhuvan (ISRO)',
        title: 'Bhuvan, ISRO — baseline topography and land use',
        url: 'https://bhuvan.nrsc.gov.in/',
    },
    neeri: {
        id: 'neeri',
        label: 'CSIR-NEERI',
        title: 'CSIR National Environmental Engineering Research Institute — heavy metal and physico-chemical studies',
        url: 'https://www.neeri.res.in/',
    },
    census: {
        id: 'census-2011',
        label: 'Census of India 2011',
        title: 'Census of India 2011 — district population',
        url: 'https://censusindia.gov.in/',
    },
    tspcb: {
        id: 'tspcb',
        label: 'TSPCB',
        title: 'Telangana State Pollution Control Board — consent and inventory records',
        url: 'https://tspcb.cgg.gov.in/',
    },
    mpcb: {
        id: 'mpcb',
        label: 'MPCB',
        title: 'Maharashtra Pollution Control Board — consent and inventory records',
        url: 'https://mpcb.gov.in/',
    },
};

/** Stable order for bibliographies. */
export const SOURCE_LIST = Object.values(SOURCES);

export default SOURCES;
