import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CATEGORY, MAP } from '../../theme/palette';

function Group({ label, children }) {
    return (
        <div className="flex flex-col gap-2">
            <p className="text-tick tracking-[0.1em] text-ink-muted font-medium">{label}</p>
            <div className="flex flex-col gap-1.5">{children}</div>
        </div>
    );
}

function Row({ swatch, label }) {
    return (
        <div className="flex items-center gap-2.5 text-dense text-ink-muted">
            <span className="flex w-5 flex-none justify-center">{swatch}</span>
            <span className="leading-snug">{label}</span>
        </div>
    );
}

// Plate tunings — these are the colours drawn on the dark map canvas.
const REGISTER = [
    { key: 'Red',    plate: CATEGORY.Red,    label: 'Highly polluting' },
    { key: 'Orange', plate: CATEGORY.Orange, label: 'Moderately polluting' },
    { key: 'Green',  plate: CATEGORY.Green,  label: 'Low potential' },
    { key: 'Blue',   plate: CATEGORY.Blue,   label: 'Essential services' },
    { key: 'White',  plate: CATEGORY.White,  label: 'Non-polluting' },
];

export default function MapLegend() {
    const [open, setOpen] = useState(true);

    return (
        <div className="flex flex-col gap-3">
            <button
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
                className="tick tick-accent flex items-center justify-between"
            >
                // Legend
                <ChevronDown size={13} className={`text-ink-muted ${open ? '' : '-rotate-90'}`} />
            </button>

            {open && (
                <div className="flex flex-col gap-4 pb-1">
                    <Group label="Register class">
                        {REGISTER.map(c => (
                            <Row
                                key={c.key}
                                swatch={
                                    <span
                                        className="h-2.5 w-2.5 rounded-full border border-ink"
                                        style={{ background: c.plate }}
                                    />
                                }
                                label={<><span className="text-ink">{c.key}</span> — {c.label}</>}
                            />
                        ))}
                    </Group>

                    <Group label="Hydrography">
                        <Row swatch={<span className="h-[3px] w-5" style={{ background: MAP.riverMain }} />} label="Main stem" />
                        <Row swatch={<span className="h-[2px] w-5" style={{ background: MAP.riverMajor }} />} label="Major tributary" />
                        <Row swatch={<span className="h-px w-5" style={{ background: MAP.riverMinor }} />} label="Minor tributary" />
                        <Row
                            swatch={<span className="h-px w-5" style={{ background: MAP.riverMinor, opacity: 0.4 }} />}
                            label="Minor stream"
                        />
                        <Row
                            swatch={<span className="h-3 w-4 border border-dashed" style={{ borderColor: MAP.subbasinLine, background: MAP.subbasinFill + '66' }} />}
                            label="Sub-basin"
                        />
                    </Group>

                    <Group label="Infrastructure">
                        <Row swatch={<span className="h-2.5 w-2.5" style={{ background: MAP.dam }} />} label="Dam or barrage" />
                        <Row swatch={<span className="h-2.5 w-2.5 rounded-full" style={{ background: MAP.stp }} />} label="Treatment plant" />
                        <Row swatch={<span className="text-dense leading-none" style={{ color: MAP.ghat }}>✦</span>} label="Sacred ghat" />
                        <Row
                            swatch={<span className="h-2.5 w-2.5 rounded-full border border-white" style={{ background: MAP.monitor }} />}
                            label="Monitoring station"
                        />
                    </Group>

                    <p className="border-t border-sheet-rule pt-3 text-tick leading-relaxed text-ink-muted">
                        Cluster rings show the register composition of the facilities they contain.
                    </p>
                </div>
            )}
        </div>
    );
}
