import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const LOGO_COLOR  = [6, 182, 212];   // cyan
const DARK        = [15, 23, 42];    // slate-900
const MID         = [30, 41, 59];    // slate-800
const TEXT_MAIN   = [226, 232, 240]; // slate-200
const TEXT_MUTED  = [100, 116, 139]; // slate-500
const RED         = [239, 68, 68];
const ORANGE      = [249, 115, 22];
const GREEN       = [34, 197, 94];
const AMBER       = [245, 158, 11];

const CAT_RGB = { Red: RED, Orange: ORANGE, Green: GREEN, White: [226,232,240], Blue: [59,130,246] };
const RISK    = { Red: 88, Orange: 62, Green: 22, White: 10, Blue: 30 };

function header(doc, title, subtitle) {
    const W = doc.internal.pageSize.getWidth();
    // Dark banner
    doc.setFillColor(...DARK);
    doc.rect(0, 0, W, 28, 'F');
    // Cyan left accent
    doc.setFillColor(...LOGO_COLOR);
    doc.rect(0, 0, 4, 28, 'F');
    // Title
    doc.setTextColor(...LOGO_COLOR);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('// GODAVARI BASIN INDUSTRIES ATLAS', 10, 9);
    doc.setTextColor(...TEXT_MAIN);
    doc.setFontSize(13);
    doc.text(title, 10, 17);
    doc.setTextColor(...TEXT_MUTED);
    doc.setFontSize(8);
    doc.text(subtitle, 10, 23);
    // Right: NRCD tag
    doc.setTextColor(...TEXT_MUTED);
    doc.setFontSize(7);
    doc.text('NRCD · CSIR-NEERI · IIT Hyderabad', W - 10, 12, { align: 'right' });
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, W - 10, 18, { align: 'right' });
    doc.text('Official Use Only · Ministry of Jal Shakti', W - 10, 24, { align: 'right' });
}

function footer(doc) {
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    doc.setFillColor(...DARK);
    doc.rect(0, H - 10, W, 10, 'F');
    doc.setTextColor(...TEXT_MUTED);
    doc.setFontSize(6.5);
    doc.text('Godavari Basin Industries Atlas — Confidential Government Document — Data: CPCB 2022–2023', W / 2, H - 4, { align: 'center' });
    doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber}`, W - 8, H - 4, { align: 'right' });
}

export function generateFactoryPDF(factory) {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();

    header(doc, factory.name, `Industrial Facility Profile · ID: ${factory.id}`);

    let y = 34;

    // Category risk band
    const catColor = CAT_RGB[factory.category] || TEXT_MUTED;
    doc.setFillColor(...catColor);
    doc.rect(0, y, W, 1.5, 'F');
    y += 5;

    // Summary chips
    const chips = [
        { label: 'Category', val: factory.category || 'N/A' },
        { label: 'State', val: factory.state || 'N/A' },
        { label: 'District', val: factory.district || 'N/A' },
        { label: 'Risk Index', val: `${RISK[factory.category] ?? '—'} / 100` },
    ];
    let cx = 10;
    chips.forEach(chip => {
        doc.setFillColor(...MID);
        doc.roundedRect(cx, y, 42, 10, 1.5, 1.5, 'F');
        doc.setTextColor(...TEXT_MUTED);
        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.text(chip.label.toUpperCase(), cx + 3, y + 4);
        doc.setTextColor(...TEXT_MAIN);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(chip.val, cx + 3, y + 8.5);
        cx += 46;
    });
    y += 16;

    // Location & Identification table
    autoTable(doc, {
        startY: y,
        head: [['LOCATION & IDENTIFICATION', '']],
        body: [
            ['Registered Address', factory.address || 'Not Available'],
            ['District', factory.district || '—'],
            ['State', factory.state || '—'],
            ['Facility ID', factory.id],
            ['Coordinates', factory.lat && factory.lon ? `${parseFloat(factory.lat).toFixed(5)}°N, ${parseFloat(factory.lon).toFixed(5)}°E` : '—'],
        ],
        headStyles: { fillColor: MID, textColor: LOGO_COLOR, fontSize: 7, fontStyle: 'bold', cellPadding: 3 },
        columnStyles: { 0: { cellWidth: 55, textColor: TEXT_MUTED, fontSize: 7.5, fontStyle: 'normal' }, 1: { textColor: TEXT_MAIN, fontSize: 7.5 } },
        bodyStyles: { fillColor: [17, 24, 39], lineColor: [51, 65, 85], lineWidth: 0.2 },
        alternateRowStyles: { fillColor: MID },
        margin: { left: 10, right: 10 },
    });
    y = doc.lastAutoTable.finalY + 6;

    // Industrial profile table
    autoTable(doc, {
        startY: y,
        head: [['INDUSTRIAL PROFILE', '']],
        body: [
            ['Industry Type', factory.industry_type || '—'],
            ['Industry Base', factory.industry_base || '—'],
            ['Waste Type', factory.waste_type || '—'],
            ['Distance to Godavari', factory.distance_to_godavari_km ? `${factory.distance_to_godavari_km} km` : '—'],
        ],
        headStyles: { fillColor: MID, textColor: AMBER, fontSize: 7, fontStyle: 'bold', cellPadding: 3 },
        columnStyles: { 0: { cellWidth: 55, textColor: TEXT_MUTED, fontSize: 7.5 }, 1: { textColor: TEXT_MAIN, fontSize: 7.5 } },
        bodyStyles: { fillColor: [17, 24, 39], lineColor: [51, 65, 85], lineWidth: 0.2 },
        alternateRowStyles: { fillColor: MID },
        margin: { left: 10, right: 10 },
    });
    y = doc.lastAutoTable.finalY + 6;

    // Risk assessment block
    doc.setFillColor(...MID);
    doc.roundedRect(10, y, W - 20, 22, 2, 2, 'F');
    doc.setFillColor(...DARK);
    doc.roundedRect(11, y + 1, W - 22, 20, 1.5, 1.5, 'F');
    doc.setTextColor(...LOGO_COLOR);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('// RISK ASSESSMENT', 15, y + 6);
    const riskScore = RISK[factory.category] ?? 5;
    doc.setTextColor(...catColor);
    doc.setFontSize(16);
    doc.text(`${riskScore}`, 15, y + 16);
    doc.setTextColor(...TEXT_MUTED);
    doc.setFontSize(7);
    doc.text('/ 100 — Based on CPCB Pollution Category Classification', 28, y + 16);
    // Risk bar
    doc.setFillColor(51, 65, 85);
    doc.roundedRect(80, y + 12, W - 95, 3, 1, 1, 'F');
    doc.setFillColor(...catColor);
    doc.roundedRect(80, y + 12, (W - 95) * (riskScore / 100), 3, 1, 1, 'F');
    y += 30;

    // Data sources note
    doc.setFillColor(...MID);
    doc.roundedRect(10, y, W - 20, 16, 1.5, 1.5, 'F');
    doc.setTextColor(...TEXT_MUTED);
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.text('Data Sources: CPCB National Industrial Database · State PCB Inventories · MoEF&CC Parivesh Portal', 14, y + 5);
    doc.text('Geographic Data: India-WRIS (CWC) · Survey of India Administrative Boundaries', 14, y + 10);
    doc.setFillColor(...LOGO_COLOR);
    doc.circle(11.5, y + 7.5, 1, 'F');
    y += 20;

    footer(doc);
    doc.save(`godavari-atlas-${factory.id}-profile.pdf`);
}

export function generateComparisonPDF(factories) {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();

    header(doc, 'Factory Comparison Report', `${factories.length} Industrial Facilities · Godavari Basin`);

    const rows = [
        ['Category',       ...factories.map(f => f.category || '—')],
        ['State',          ...factories.map(f => f.state || '—')],
        ['District',       ...factories.map(f => f.district || '—')],
        ['Industry Type',  ...factories.map(f => f.industry_type || '—')],
        ['Waste Type',     ...factories.map(f => f.waste_type || '—')],
        ['Dist. to River', ...factories.map(f => f.distance_to_godavari_km ? `${f.distance_to_godavari_km} km` : '—')],
        ['Risk Index',     ...factories.map(f => `${RISK[f.category] ?? '—'} / 100`)],
    ];

    autoTable(doc, {
        startY: 34,
        head: [['Parameter', ...factories.map(f => f.name)]],
        body: rows,
        headStyles: { fillColor: MID, textColor: LOGO_COLOR, fontSize: 7, fontStyle: 'bold' },
        columnStyles: { 0: { cellWidth: 40, textColor: TEXT_MUTED, fontStyle: 'bold', fontSize: 7 } },
        bodyStyles: { fillColor: [17, 24, 39], textColor: TEXT_MAIN, fontSize: 7, lineColor: [51, 65, 85], lineWidth: 0.2 },
        alternateRowStyles: { fillColor: MID },
        margin: { left: 10, right: 10 },
    });

    footer(doc);
    doc.save(`godavari-atlas-comparison-${Date.now()}.pdf`);
}

export function generateRegionReport({ state, district, category, factories, generatedBy }) {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();

    const subtitle = [state, district, category].filter(Boolean).join(' · ') || 'All Regions';
    header(doc, 'Ministry Environmental Report', subtitle);

    let y = 34;

    // Summary chips
    const chips = [
        { label: 'Total Facilities', val: String(factories.length) },
        { label: 'Red Category',     val: String(factories.filter(f => f.category === 'Red').length) },
        { label: 'Orange Category',  val: String(factories.filter(f => f.category === 'Orange').length) },
        { label: 'Green Category',   val: String(factories.filter(f => f.category === 'Green').length) },
    ];
    let cx = 10;
    chips.forEach(chip => {
        doc.setFillColor(...MID);
        doc.roundedRect(cx, y, 42, 10, 1.5, 1.5, 'F');
        doc.setTextColor(...TEXT_MUTED);
        doc.setFontSize(6.5);
        doc.text(chip.label.toUpperCase(), cx + 3, y + 4);
        doc.setTextColor(...TEXT_MAIN);
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.text(chip.val, cx + 3, y + 8.5);
        cx += 46;
    });
    y += 16;

    // Filters applied note
    if (generatedBy) {
        doc.setFillColor(...MID);
        doc.roundedRect(10, y, W - 20, 8, 1, 1, 'F');
        doc.setTextColor(...TEXT_MUTED);
        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'normal');
        doc.text(`Report prepared by: ${generatedBy}  ·  Filters: ${subtitle}  ·  Date: ${new Date().toLocaleDateString('en-IN')}`, 14, y + 5);
        y += 12;
    }

    // Factory table (max 200 rows for PDF size)
    autoTable(doc, {
        startY: y,
        head: [['ID', 'Facility Name', 'State', 'District', 'Category', 'Industry Type', 'Dist. to River']],
        body: factories.slice(0, 200).map(f => [
            f.id, f.name, f.state || '—', f.district || '—', f.category || '—',
            f.industry_type || '—', f.distance_to_godavari_km ? `${f.distance_to_godavari_km} km` : '—',
        ]),
        headStyles: { fillColor: MID, textColor: LOGO_COLOR, fontSize: 6.5, fontStyle: 'bold' },
        bodyStyles: { fillColor: [17, 24, 39], textColor: TEXT_MAIN, fontSize: 6, lineColor: [51, 65, 85], lineWidth: 0.15 },
        alternateRowStyles: { fillColor: MID },
        columnStyles: {
            0: { cellWidth: 20 },
            1: { cellWidth: 50 },
            4: { cellWidth: 16 },
            6: { cellWidth: 18 },
        },
        didParseCell(data) {
            if (data.section === 'body' && data.column.index === 4) {
                const cat = data.cell.raw;
                if (cat === 'Red')    data.cell.styles.textColor = RED;
                if (cat === 'Orange') data.cell.styles.textColor = ORANGE;
                if (cat === 'Green')  data.cell.styles.textColor = GREEN;
            }
        },
        margin: { left: 10, right: 10 },
    });

    if (factories.length > 200) {
        const fy = doc.lastAutoTable.finalY + 5;
        doc.setTextColor(...TEXT_MUTED);
        doc.setFontSize(7);
        doc.text(`Note: Report shows first 200 of ${factories.length} facilities. Export CSV for full dataset.`, 10, fy);
    }

    footer(doc);
    doc.save(`godavari-atlas-region-report-${Date.now()}.pdf`);
}
