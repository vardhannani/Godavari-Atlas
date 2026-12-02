import PollutionMap from '../components/pollution/PollutionMap';
import PollutionCharts from '../components/pollution/PollutionCharts';
import GlassCard from '../components/shared/GlassCard';
import ScrollReveal from '../components/shared/ScrollReveal';

/**
 * Basin pollution profile.
 *
 * The constituent-flow table, the flow topology diagram and the top-5 critical
 * nodes list were removed. All three were hand-entered constants rather than
 * anything derived from the register — specific discharge routes, named
 * constituents and BOD figures typed into source files. In front of a ministry
 * that is a liability: everything on this page should trace back to a source
 * the methodology page cites.
 */
function SectionHeader({ title }) {
    return (
        <div className="panel-heading">
            <div>
                <h2 className="font-display text-lead font-semibold text-ink">{title}</h2>
            </div>
        </div>
    );
}

export default function PollutionPage() {
    return (
        <div className="mx-auto flex max-w-[1400px] flex-col gap-7 px-5 py-8">

            <ScrollReveal className="page-heading">
                <h1 className="font-display font-semibold text-ink">Basin pollution profile</h1>
                <p className="text-body text-ink-muted">
                    Critical stretches and STP capacity analysis — CPCB &amp; NGT monitoring data 2022–2023.
                </p>
            </ScrollReveal>

            <ScrollReveal delay={0.05}>
                <GlassCard className="p-5 sm:p-6" hover={false}>
                    <SectionHeader title="Critical regional zones (10 nodes)" />
                    <PollutionMap />
                </GlassCard>
            </ScrollReveal>

            <ScrollReveal>
                <PollutionCharts />
            </ScrollReveal>
        </div>
    );
}
