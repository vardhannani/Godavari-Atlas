import GlassCard from '../components/shared/GlassCard';
import ScrollReveal from '../components/shared/ScrollReveal';
import { ExternalLink } from 'lucide-react';

function SectionHeader({ label, title }) {
    return (
        <div className="mb-5 pb-4 border-b border-sheet-rule2">
            <p className="text-tick text-accent  mb-1">{label}</p>
            <h3 className="font-display font-bold text-lead text-ink">{title}</h3>
        </div>
    );
}

const METHODOLOGY = [
    { label: 'Hydrographic Layers', desc: 'River network and sub-basin polygons from CWC Godavari basin dataset. Rivers classified by hierarchical code (rilcode) — mainstem, major tributary, minor tributary. Geometry reprojected to WGS84 (EPSG:4326) and simplified at sub-100m tolerance for web rendering.' },
    { label: 'Spatial Data', desc: 'River tracks verified against open-source satellite imagery from Esri and Landsat datasets via GIS mapping.' },
    { label: 'Industrial Markers', desc: 'Factory coordinates cross-referenced between public Google Earth repositories and Ministry declarations.' },
    { label: 'Pollutant Indices', desc: 'BOD, dissolved oxygen thresholds, and heavy metal detection aggregated from the CPCB National Water Monitoring Programme network.' },
    { label: 'Corporate Data', desc: 'Regulatory standings drawn from annual reports, MoEF&CC clearances, and active NGT submissions.' },
];

const REFS = [
    { key: 'CPCB (2022–23)',        val: 'National Water Monitoring Programme (NWMP) — Priority I–V Polluted River Stretches.', url: 'https://cpcb.nic.in/namp-data/' },
    { key: 'CPCB OCMMS',            val: 'Online Continuous Monitoring System — live industry-wise effluent and emission dashboard.', url: 'https://ocmms.nic.in/OCMMS_NEW/deshboardIndType.jsp' },
    { key: 'NRCD / Jal Shakti',     val: 'National River Conservation Directorate — River Rejuvenation Programme.', url: 'https://jalshakti-dowr.gov.in/nrcp' },
    { key: 'MPCB / TSPCB / APPCB', val: 'State PCB Annual Inventories of Grossly Polluting Industries (GPI).', url: 'https://tspcb.cgg.gov.in/' },
    { key: 'MoEF&CC Parivesh',      val: 'Environmental Clearance submissions and compliance reports.', url: 'https://parivesh.nic.in/' },
    { key: 'NGT Portal',             val: 'National Green Tribunal — Judgments on Godavari industrial discharges.', url: 'https://www.greentribunal.gov.in/' },
    { key: 'Bhuvan (ISRO)',          val: 'Baseline topological and land-use maps for basin buffer analysis.', url: 'https://bhuvan.nrsc.gov.in/' },
    { key: 'India-WRIS / CWC',       val: 'Godavari basin boundary, sub-basin polygons, river network (QGIS-processed).', url: 'https://indiawris.gov.in/wris/' },
    { key: 'Survey of India',        val: '53 district boundaries across 7 states intersecting the Godavari basin.', url: 'https://www.surveyofindia.gov.in/' },
];

export default function AboutPage() {
    return (
        <div className="max-w-[1000px] mx-auto px-4 md:px-6 py-8 flex flex-col gap-6">

            {/* Page header */}
            <ScrollReveal className="page-heading mb-2">
                <p className="text-tick text-accent">Methodology</p>
                <h1 className="font-display font-semibold text-ink">About & resources</h1>
                <p className="text-ink-muted text-body">Data architecture and source veracity of the Godavari Basin Industries Atlas.</p>
            </ScrollReveal>

            {/* Project context */}
            <ScrollReveal delay={0.05}>
                <GlassCard className="paper-panel p-4 sm:p-6 border-l-4 border-l-accent" hover={false}>
                    <SectionHeader label="PROJECT" title="Project context" />
                    <p className="text-ink-muted text-body leading-relaxed mb-5">
                        This platform was developed as an academic flagship project for Ministry of Jal Shakti and NRCD officials — mapping industrial assets against environmental indicators across the Godavari River Basin to identify areas needing immediate intervention under the National River Conservation Plan (NRCP).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                            { label: 'Developed By', val: 'CSIR-NEERI & IIT Hyderabad' },
                            { label: 'Guidance',     val: 'NRCD · Ministry of Jal Shakti' },
                            {
                                label: 'Dataset',
                                val: 'Active · CPCB 2022–2023',
                                links: [
                                    { label: 'CPCB OCMMS', url: 'https://ocmms.nic.in/OCMMS_NEW/deshboardIndType.jsp' },
                                    { label: 'CPCB NWMP',  url: 'https://cpcb.nic.in/namp-data/' },
                                ],
                            },
                        ].map(item => (
                            <div key={item.label} className="bg-sheet-sunk border border-sheet-rule2 rounded p-3">
                                <p className="text-tick text-ink-muted mb-1 font-medium">{item.label}</p>
                                <p className="text-tick text-accent">{item.val}</p>
                                {item.links && (
                                    <div className="mt-2 flex flex-col gap-1 border-t border-sheet-rule pt-2">
                                        {item.links.map(link => (
                                            <a
                                                key={link.url}
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-tick text-accent hover:text-accent-hover flex items-center gap-1 w-fit"
                                            >
                                                {link.label} <ExternalLink size={9} />
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </ScrollReveal>

            {/* Methodology */}
            <ScrollReveal delay={0.1}>
                <GlassCard className="paper-panel p-4 sm:p-6" hover={false}>
                    <SectionHeader label="DATA PIPELINE" title="Methodology" />
                    <div className="space-y-4">
                        {METHODOLOGY.map((m, i) => (
                            <div key={i} className="flex gap-3">
                                <span className="text-ink-muted text-tick mt-0.5 flex-shrink-0">{String(i + 1).padStart(2, '0')}.</span>
                                <div>
                                    <p className="text-tick text-ink mb-0.5">{m.label}</p>
                                    <p className="text-ink-muted text-tick leading-relaxed">{m.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Limitations */}
                <ScrollReveal delay={0.15}>
                    <GlassCard className="paper-panel p-4 sm:p-6 h-full border-l-4 border-l-cat-red" hover={false}>
                        <SectionHeader label="CAVEATS" title="Limitations" />
                        <p className="text-ink-muted text-tick leading-relaxed">
                            Precision mapping is contingent on recent EIA submissions. Fields lacking publicly verifiable documentation are labelled <span className="text-ink">"To be verified"</span> to maintain integrity. STP capabilities represent installed operating capacities and do not deduce localised treatment efficiencies.
                        </p>
                    </GlassCard>
                </ScrollReveal>

                {/* References */}
                <ScrollReveal delay={0.2}>
                    <GlassCard className="paper-panel p-4 sm:p-6 h-full" hover={false}>
                        <SectionHeader label="CITATIONS" title="Source bibliography" />
                        <ul className="space-y-2.5">
                            {REFS.map(r => (
                                <li key={r.key} className="text-tick flex flex-col gap-0.5">
                                    <a href={r.url} target="_blank" rel="noopener noreferrer"
                                       className="text-tick text-accent hover:text-accent flex items-center gap-1 w-fit">
                                        {r.key} <ExternalLink size={9} />
                                    </a>
                                    <span className="text-ink-muted text-tick">{r.val}</span>
                                </li>
                            ))}
                        </ul>
                    </GlassCard>
                </ScrollReveal>
            </div>
        </div>
    );
}
