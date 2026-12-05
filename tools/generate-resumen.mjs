import fs from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import PDFDocument from 'pdfkit';

const rootDir = process.cwd();
const outputDir = resolve(rootDir, 'assets');
await mkdir(outputDir, { recursive: true });

const outputPath = resolve(outputDir, 'resumen-ejecutivo.pdf');
const heroImagePath = resolve(rootDir, 'og-image.jpg');

const COLORS = {
  navy: '#0b1929',
  navyMid: '#12263d',
  primary: '#0284c7',
  primaryLight: '#38bdf8',
  primarySoft: '#e0f2fe',
  amber: '#d97706',
  amberBright: '#fbbf24',
  amberSoft: '#fef3c7',
  emerald: '#059669',
  emeraldSoft: '#d1fae5',
  ink: '#0f172a',
  body: '#334155',
  muted: '#64748b',
  border: '#cbd5e1',
  surface: '#f8fafc',
  surfaceAlt: '#f1f5f9',
  white: '#ffffff',
};

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 44;
const CONTENT_W = PAGE_W - MARGIN * 2;

const doc = new PDFDocument({
  size: 'LETTER',
  autoFirstPage: false,
  info: {
    Title: 'Visión Teocuitatlán 2027-2030 — Resumen Ejecutivo',
    Author: 'Ing. Héctor Haro Hermosillo',
    Subject: 'Agenda ciudadana para Teocuitatlán de Corona 2027-2030',
    Keywords: 'Teocuitatlán, 2027-2030, Plan Ciudadano, Infraestructura, Seguridad, Salud',
  },
});

const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

function addPageBase(pageNum, totalPages) {
  doc.addPage({ size: 'LETTER', margin: 0 });
  // Fondo limpio muy sutil
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(COLORS.white);

  // Pie de página consistente
  const footerY = PAGE_H - 36;
  doc.moveTo(MARGIN, footerY - 8)
    .lineTo(PAGE_W - MARGIN, footerY - 8)
    .lineWidth(0.75)
    .strokeColor('#e2e8f0')
    .stroke();

  doc.fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(8.2)
    .text('Visión Teocuitatlán 2027–2030 · Iniciativa ciudadana independiente', MARGIN, footerY, {
      width: 340,
      lineBreak: false,
    });

  doc.fillColor(COLORS.primary)
    .font('Helvetica-Bold')
    .fontSize(8.2)
    .text(`Página ${pageNum} de ${totalPages}`, PAGE_W - MARGIN - 90, footerY, {
      width: 90,
      align: 'right',
      lineBreak: false,
    });
}

function drawPageHeader(eyebrow, title, subtitle) {
  // Franja superior delgada de marca
  doc.rect(0, 0, PAGE_W, 5).fill(COLORS.primary);
  doc.rect(PAGE_W - 140, 0, 140, 5).fill(COLORS.amberBright);

  doc.fillColor(COLORS.primary)
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(eyebrow.toUpperCase(), MARGIN, 28, { characterSpacing: 1.1, lineBreak: false });

  doc.fillColor(COLORS.ink)
    .font('Helvetica-Bold')
    .fontSize(19)
    .text(title, MARGIN, 43, { width: CONTENT_W, lineBreak: false });

  doc.fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(9.5)
    .text(subtitle, MARGIN, 68, { width: CONTENT_W, lineBreak: false });

  doc.moveTo(MARGIN, 88)
    .lineTo(PAGE_W - MARGIN, 88)
    .lineWidth(1)
    .strokeColor('#e2e8f0')
    .stroke();
}

// ============================================================================
// PÁGINA 1: PORTADA EDITORIAL + CIFRAS CLAVE + VISIÓN + 3 PRINCIPIOS
// ============================================================================
addPageBase(1, 3);

// Hero fotográfico superior
const HERO_H = 248;
doc.save();
doc.rect(0, 0, PAGE_W, HERO_H).clip();
doc.rect(0, 0, PAGE_W, HERO_H).fill(COLORS.navy);

if (fs.existsSync(heroImagePath)) {
  try {
    doc.image(heroImagePath, 0, 0, {
      cover: [PAGE_W, HERO_H],
      align: 'center',
      valign: 'center',
    });
  } catch {
    // Fallback a fondo navy sólido
  }
}

// Overlay degradado oscuro para máxima legibilidad
const heroGrad = doc.linearGradient(0, 0, PAGE_W, HERO_H);
heroGrad.stop(0, '#07121f', 0.92);
heroGrad.stop(0.55, '#0b1e33', 0.80);
heroGrad.stop(1, '#0369a1', 0.58);
doc.rect(0, 0, PAGE_W, HERO_H).fill(heroGrad);
doc.restore();

// Línea de acento superior e inferior del Hero
doc.rect(0, 0, PAGE_W, 5).fill(COLORS.primaryLight);
doc.rect(PAGE_W - 150, 0, 150, 5).fill(COLORS.amberBright);

// Pill superior dentro del Hero
doc.roundedRect(MARGIN, 30, 246, 22, 11).fillOpacity(0.22).fill(COLORS.white).fillOpacity(1);
doc.roundedRect(MARGIN, 30, 246, 22, 11).lineWidth(0.75).strokeOpacity(0.35).stroke(COLORS.white).strokeOpacity(1);
doc.circle(MARGIN + 13, 41, 3.5).fill(COLORS.primaryLight);
doc.fillColor('#e2e8f0')
  .font('Helvetica-Bold')
  .fontSize(8)
  .text('INICIATIVA CIUDADANA · TEOCUITATLÁN, JALISCO', MARGIN + 23, 37.5, { lineBreak: false });

// Título principal del Hero
doc.fillColor(COLORS.white)
  .font('Helvetica-Bold')
  .fontSize(31)
  .text('Visión Teocuitatlán', MARGIN, 70, { lineBreak: false });

doc.fillColor(COLORS.primaryLight)
  .font('Helvetica-Bold')
  .fontSize(31)
  .text('2027–2030', MARGIN, 104, { lineBreak: false });

doc.fillColor(COLORS.amberBright)
  .font('Helvetica-Bold')
  .fontSize(12.5)
  .text('Futuro Compartido  ·  Resumen Ejecutivo', MARGIN, 144, { lineBreak: false });

doc.fillColor('#dbeafe')
  .font('Helvetica')
  .fontSize(10.5)
  .text(
    'Una agenda ciudadana pensada desde la realidad diaria de nuestras familias: mejores traslados, calles y servicios que funcionen, tranquilidad en tu colonia y oportunidades reales en la cabecera y en cada comunidad.',
    MARGIN,
    170,
    { width: 470, lineGap: 3.5 }
  );

// Franja de 4 KPIs debajo del Hero
const kpiY = HERO_H + 18;
const kpiGap = 10;
const kpiW = (CONTENT_W - kpiGap * 3) / 4;
const kpiH = 62;
const kpis = [
  { value: '7', label: 'Ejes prioritarios', color: COLORS.primary },
  { value: '28', label: 'Acciones concretas', color: COLORS.primary },
  { value: '100%', label: 'Cabecera y comunidades', color: COLORS.emerald },
  { value: 'Abierta', label: 'Escucha ciudadana real', color: COLORS.amber },
];

kpis.forEach((item, idx) => {
  const x = MARGIN + idx * (kpiW + kpiGap);
  doc.roundedRect(x, kpiY, kpiW, kpiH, 10).fill(COLORS.surface);
  doc.roundedRect(x, kpiY, kpiW, kpiH, 10).lineWidth(0.9).strokeColor('#e2e8f0').stroke();
  doc.rect(x + 12, kpiY, 34, 3).fill(item.color);

  doc.fillColor(item.color)
    .font('Helvetica-Bold')
    .fontSize(19)
    .text(item.value, x + 12, kpiY + 13, { width: kpiW - 24, lineBreak: false });

  doc.fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(8.2)
    .text(item.label, x + 12, kpiY + 39, { width: kpiW - 20 });
});

// Tarjeta Editorial de Visión
const visionY = kpiY + kpiH + 20;
const visionH = 224;
doc.roundedRect(MARGIN, visionY, CONTENT_W, visionH, 12).fill(COLORS.surface);
doc.roundedRect(MARGIN, visionY, CONTENT_W, visionH, 12).lineWidth(1).strokeColor('#dbeafe').stroke();
// Barra lateral de marca
doc.roundedRect(MARGIN, visionY, 5, visionH, 2.5).fill(COLORS.primary);

doc.fillColor(COLORS.primary)
  .font('Helvetica-Bold')
  .fontSize(8.5)
  .text('NUESTRA VISIÓN', MARGIN + 20, visionY + 18, { characterSpacing: 1.1, lineBreak: false });

doc.fillColor(COLORS.ink)
  .font('Helvetica-Bold')
  .fontSize(14.5)
  .text(
    'Un Teocuitatlán donde valga la pena quedarse, trabajar y ver crecer a la familia',
    MARGIN + 20,
    visionY + 34,
    { width: CONTENT_W - 40, lineGap: 2 }
  );

doc.fillColor(COLORS.body)
  .font('Helvetica')
  .fontSize(10)
  .text(
    'Imaginamos un Teocuitatlán de Corona renovado, ordenado y cercano, donde vivir bien no dependa de la colonia ni de la comunidad en la que naciste. Un municipio donde nuestras hijas e hijos encuentren oportunidades sin tener que irse, donde quienes trabajan el campo y el comercio cuenten con respaldo real, y donde nuestros adultos mayores vivan con tranquilidad y cuidado.',
    MARGIN + 20,
    visionY + 74,
    { width: CONTENT_W - 40, lineGap: 3.5 }
  );

doc.fillColor(COLORS.body)
  .font('Helvetica')
  .fontSize(10)
  .text(
    'Esta visión no nace en un escritorio cerrado: es una invitación a sumar experiencia, planeación seria y escucha honesta para que cada obra, servicio y peso público se traduzca en resultados que sí se sientan en casa.',
    MARGIN + 20,
    visionY + 136,
    { width: CONTENT_W - 40, lineGap: 3.5 }
  );

// Línea inferior + badge de autor
doc.moveTo(MARGIN + 20, visionY + 183)
  .lineTo(MARGIN + CONTENT_W - 20, visionY + 183)
  .lineWidth(0.75)
  .strokeColor('#e2e8f0')
  .stroke();

doc.fillColor(COLORS.muted)
  .font('Helvetica-Oblique')
  .fontSize(8.8)
  .text('Puertas abiertas, transparencia y trabajo constante con la gente.', MARGIN + 20, visionY + 196, {
    width: 300,
    lineBreak: false,
  });

const badgeW = 166;
const badgeX = MARGIN + CONTENT_W - badgeW - 20;
doc.roundedRect(badgeX, visionY + 190, badgeW, 22, 11).fill(COLORS.primary);
doc.fillColor(COLORS.white)
  .font('Helvetica-Bold')
  .fontSize(8.8)
  .text('Ing. Héctor Haro Hermosillo', badgeX, visionY + 196.5, {
    width: badgeW,
    align: 'center',
    lineBreak: false,
  });

// Sección 3 Principios de Trabajo
const prinTitleY = visionY + visionH + 20;
doc.fillColor(COLORS.primary)
  .font('Helvetica-Bold')
  .fontSize(8.5)
  .text('CÓMO PROPONEMOS TRABAJAR', MARGIN, prinTitleY, { characterSpacing: 1.1, lineBreak: false });

const prinY = prinTitleY + 16;
const prinGap = 11;
const prinW = (CONTENT_W - prinGap * 2) / 3;
const prinH = 124;

const principles = [
  {
    num: '01',
    title: 'Cabecera y comunidades por igual',
    desc: 'Cada eje incluye acciones directas para delegaciones y rancherías, no solo para el centro.',
    accent: COLORS.primary,
    bg: COLORS.primarySoft,
  },
  {
    num: '02',
    title: 'Planeación seria, no ocurrencias',
    desc: 'Soluciones prácticas con metas medibles, presupuesto responsable y seguimiento público.',
    accent: COLORS.amber,
    bg: COLORS.amberSoft,
  },
  {
    num: '03',
    title: 'Escucha abierta y permanente',
    desc: 'Este documento es un punto de partida vivo: tus ideas y prioridades ayudan a perfeccionarlo.',
    accent: COLORS.emerald,
    bg: COLORS.emeraldSoft,
  },
];

principles.forEach((p, idx) => {
  const x = MARGIN + idx * (prinW + prinGap);
  doc.roundedRect(x, prinY, prinW, prinH, 10).fill(COLORS.white);
  doc.roundedRect(x, prinY, prinW, prinH, 10).lineWidth(1).strokeColor('#e2e8f0').stroke();

  doc.roundedRect(x + 12, prinY + 12, 26, 18, 9).fill(p.bg);
  doc.fillColor(p.accent)
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(p.num, x + 12, prinY + 16.5, { width: 26, align: 'center', lineBreak: false });

  doc.fillColor(COLORS.ink)
    .font('Helvetica-Bold')
    .fontSize(9.8)
    .text(p.title, x + 12, prinY + 38, { width: prinW - 24, lineGap: 1.5 });

  doc.fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(8.6)
    .text(p.desc, x + 12, prinY + 68, { width: prinW - 24, lineGap: 2.5 });
});

// ============================================================================
// PÁGINA 2: MAPA VISUAL DE LOS 7 EJES Y 28 ACCIONES CONCRETAS
// ============================================================================
addPageBase(2, 3);
drawPageHeader(
  'Agenda 2027–2030 · Mapa Completo',
  'Los 7 Ejes de Trabajo y sus 28 Acciones',
  'Cada eje integra cuatro acciones prioritarias diseñadas para transformar la vida cotidiana en cabecera y comunidades.'
);

const axes = [
  {
    num: '01',
    title: 'Infraestructura que Conecta y Dignifica',
    subtitle: 'Obras duraderas, transporte confiable y espacios públicos bien iluminados.',
    color: '#0284c7',
    bg: '#e0f2fe',
    items: [
      'Movilidad para Todos: 4 eco-autobuses y app en vivo.',
      'Plazas y Espacios Dignos en cabecera y comunidades.',
      'Calles de concreto hidráulico y caminos rurales.',
      'Alumbrado Público 100% LED (+60% ahorro).',
    ],
  },
  {
    num: '02',
    title: 'Economía Local y Campo Fuerte',
    subtitle: 'Respaldo al campo, emprendedores y comercio para que el ingreso se quede en casa.',
    color: '#d97706',
    bg: '#fef3c7',
    items: [
      'Incubadora de Negocios Itinerante con microcréditos.',
      'Campo Fuerte: insumos accesibles y valor agregado.',
      'Ruta Turística Comunitaria cultural y gastronómica.',
      'Mercado renovado y Días de Plaza comunitarios.',
    ],
  },
  {
    num: '03',
    title: 'Seguridad Cercana e Inteligente',
    subtitle: 'Presencia policial constante, prevención vecinal y tecnología útil para la tranquilidad.',
    color: '#0369a1',
    bg: '#e0f2fe',
    items: [
      'Policía de Proximidad fija también en delegaciones.',
      'Red Vecinal de Alerta por colonia y comunidad.',
      'Escudo Urbano C5i con cámaras y arcos lectores.',
      'Justicia Cívica Itinerante para mediar conflictos.',
    ],
  },
  {
    num: '04',
    title: 'Gobierno Cercano y Transparente',
    subtitle: 'Atención directa en tu comunidad, trámites ágiles y cuentas claras peso por peso.',
    color: '#4f46e5',
    bg: '#e0e7ff',
    items: [
      'Despacho Itinerante mensual en plazas públicas.',
      'Cuentas Claras: portal público de obras y costos.',
      'Trámites sin Vueltas con quioscos en delegaciones.',
      'Reporta y Listo (Línea 072) con folio de seguimiento.',
    ],
  },
  {
    num: '05',
    title: 'Salud y Bienestar Familiar',
    subtitle: 'Atención oportuna, prevención real y cuidado digno para todas las edades.',
    color: '#e11d48',
    bg: '#ffe4e6',
    items: [
      'Brigadas médicas móviles permanentes en comunidades.',
      'Prevención anual contra el dengue y descacharrización.',
      'Centro de Bienestar Juvenil con psicología y talleres.',
      'Casa de Día para adultos mayores con transporte.',
    ],
  },
  {
    num: '06',
    title: 'Energía, Agua y Medio Ambiente',
    subtitle: 'Soluciones limpias que protegen nuestra tierra y ayudan a reducir gastos en casa.',
    color: '#059669',
    bg: '#d1fae5',
    items: [
      'Energía Solar Comunitaria para ahorro eléctrico.',
      'Captación de Agua de Lluvia con subsidios en casa.',
      'Comunidades Limpias: recolección puntual y composta.',
      'Teocuitatlán Verde: 10,000 árboles nativos cuidados.',
    ],
  },
  {
    num: '07',
    title: 'Deporte y Juventud',
    subtitle: 'Espacios seguros y apoyo real para que niñas, niños y jóvenes desarrollen su talento.',
    color: '#ea580c',
    bg: '#ffedd5',
    items: [
      'Unidad Deportiva Renovada con transporte a equipos.',
      'Ciclovía urbana y circuitos recreativos rurales.',
      'Cancha Digna rescatada en cada delegación.',
      'Semillero de Campeones: ligas, visorías y becas.',
    ],
  },
];

let cardY = 100;
const axisH = 84;
const axisGap = 9;

axes.forEach((ax) => {
  // Contenedor de eje
  doc.roundedRect(MARGIN, cardY, CONTENT_W, axisH, 9).fill(COLORS.surface);
  doc.roundedRect(MARGIN, cardY, CONTENT_W, axisH, 9).lineWidth(0.85).strokeColor('#e2e8f0').stroke();
  // Barra izquierda de color
  doc.roundedRect(MARGIN, cardY, 4.5, axisH, 2.25).fill(ax.color);

  // Badge número
  doc.roundedRect(MARGIN + 13, cardY + 10, 24, 17, 6).fill(ax.bg);
  doc.fillColor(ax.color)
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(ax.num, MARGIN + 13, cardY + 14.5, { width: 24, align: 'center', lineBreak: false });

  // Título y subtítulo del eje
  doc.fillColor(COLORS.ink)
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .text(ax.title, MARGIN + 44, cardY + 9.5, { width: CONTENT_W - 56, lineBreak: false });

  doc.fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(8.1)
    .text(ax.subtitle, MARGIN + 44, cardY + 23, { width: CONTENT_W - 56, lineBreak: false });

  // 4 acciones en grid 2x2
  const colW = (CONTENT_W - 58) / 2;
  ax.items.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ix = MARGIN + 16 + col * (colW + 14);
    const iy = cardY + 41 + row * 19;

    doc.circle(ix + 3, iy + 4.5, 2.3).fill(ax.color);
    doc.fillColor(COLORS.body)
      .font('Helvetica')
      .fontSize(8.3)
      .text(item, ix + 10, iy, { width: colW - 8, lineBreak: false });
  });

  cardY += axisH + axisGap;
});

// ============================================================================
// PÁGINA 3: METAS VISUALES + HOJA DE RUTA EN 3 ETAPAS + CONTACTO CIUDADANO
// ============================================================================
addPageBase(3, 3);
drawPageHeader(
  'Resultados Medibles y Hoja de Ruta',
  'Metas de Referencia e Implementación 2027–2030',
  'Objetivos concretos para evaluar avances trimestre a trimestre, afinados con diagnóstico técnico y participación vecinal.'
);

// SECCIÓN 1: 4 Tarjetas Infográficas (2x2) con barras comparativas vectoriales
const gridY = 104;
const boxGap = 12;
const boxW = (CONTENT_W - boxGap) / 2;
const boxH = 120;

function drawComparisonMetricCard(x, y, tag, headline, rows, footNote, accent) {
  doc.roundedRect(x, y, boxW, boxH, 10).fill(COLORS.surface);
  doc.roundedRect(x, y, boxW, boxH, 10).lineWidth(0.9).strokeColor('#e2e8f0').stroke();

  doc.fillColor(accent)
    .font('Helvetica-Bold')
    .fontSize(7.8)
    .text(tag.toUpperCase(), x + 14, y + 12, { characterSpacing: 0.8, lineBreak: false });

  doc.fillColor(COLORS.ink)
    .font('Helvetica-Bold')
    .fontSize(11.5)
    .text(headline, x + 14, y + 25, { width: boxW - 28, lineBreak: false });

  // Barras horizontales comparativas
  let ry = y + 48;
  const barMaxW = boxW - 92;
  rows.forEach((r) => {
    doc.fillColor(COLORS.body)
      .font('Helvetica-Bold')
      .fontSize(8)
      .text(r.label, x + 14, ry, { width: 66, lineBreak: false });

    const barX = x + 80;
    doc.roundedRect(barX, ry + 1, barMaxW, 8, 4).fill('#e2e8f0');
    doc.roundedRect(barX, ry + 1, Math.max(12, barMaxW * r.pct), 8, 4).fill(r.color);

    doc.fillColor(r.color === '#94a3b8' ? COLORS.muted : COLORS.ink)
      .font('Helvetica-Bold')
      .fontSize(8)
      .text(r.valueText, barX, ry - 9.5, { width: barMaxW, align: 'right', lineBreak: false });

    ry += 25;
  });

  doc.fillColor(COLORS.muted)
    .font('Helvetica')
    .fontSize(7.8)
    .text(footNote, x + 14, y + boxH - 17, { width: boxW - 28, lineBreak: false });
}

drawComparisonMetricCard(
  MARGIN,
  gridY,
  'Infraestructura Vial',
  'Vida útil de calles: 5 veces mayor',
  [
    { label: 'Asfalto', pct: 0.22, color: '#94a3b8', valueText: '4 años' },
    { label: 'Concreto', pct: 1.0, color: COLORS.primary, valueText: '20+ años' },
  ],
  'Menos baches y caminos rurales transitables todo el año.',
  COLORS.primary
);

drawComparisonMetricCard(
  MARGIN + boxW + boxGap,
  gridY,
  'Seguridad Cercana',
  'Respuesta policial más rápida',
  [
    { label: 'Actual', pct: 0.92, color: '#94a3b8', valueText: '15 min' },
    { label: 'Meta', pct: 0.32, color: COLORS.primary, valueText: '< 5 min' },
  ],
  'Presencia en delegaciones, red vecinal y arcos C5i.',
  '#0369a1'
);

drawComparisonMetricCard(
  MARGIN,
  gridY + boxH + boxGap,
  'Alumbrado y Energía',
  '100% LED y ahorro energético',
  [
    { label: 'Cobertura', pct: 1.0, color: COLORS.emerald, valueText: '100% LED' },
    { label: 'Ahorro luz', pct: 0.62, color: COLORS.amber, valueText: '+60% ahorro' },
  ],
  'Calles más seguras y ahorro municipal para más obras.',
  COLORS.emerald
);

drawComparisonMetricCard(
  MARGIN + boxW + boxGap,
  gridY + boxH + boxGap,
  'Gobierno Ágil',
  'Trámites sin filas ni vueltas',
  [
    { label: 'Antes', pct: 0.95, color: '#94a3b8', valueText: '4 horas' },
    { label: 'Quioscos', pct: 0.14, color: COLORS.amber, valueText: '15 min' },
  ],
  'Atención en delegaciones y reportes 072 con folio.',
  COLORS.amber
);

// SECCIÓN 2: Hoja de Ruta en 3 Etapas (Timeline visual)
const roadY = gridY + (boxH + boxGap) * 2 + 16;
doc.fillColor(COLORS.primary)
  .font('Helvetica-Bold')
  .fontSize(8.5)
  .text('HOJA DE RUTA DE IMPLEMENTACIÓN', MARGIN, roadY, { characterSpacing: 1.1, lineBreak: false });

doc.fillColor(COLORS.ink)
  .font('Helvetica-Bold')
  .fontSize(13.5)
  .text('De las prioridades inmediatas al legado municipal', MARGIN, roadY + 14, { lineBreak: false });

const stepY = roadY + 40;
const stepGap = 12;
const stepW = (CONTENT_W - stepGap * 2) / 3;
const stepH = 164;

// Línea horizontal conectando los 3 nodos
doc.moveTo(MARGIN + 22, stepY + 11)
  .lineTo(MARGIN + CONTENT_W - 22, stepY + 11)
  .lineWidth(2)
  .strokeColor('#bae6fd')
  .stroke();

const stages = [
  {
    badge: 'ETAPA 1',
    period: 'Primeros 6 meses',
    title: 'Arranque Inmediato',
    color: COLORS.primary,
    bullets: [
      'Diagnóstico abierto en comunidades.',
      'Ruta piloto de eco-autobuses.',
      'Primer paquete de alumbrado LED.',
      'Tablero Cuentas Claras y línea 072.',
    ],
  },
  {
    badge: 'ETAPA 2',
    period: 'Año 1 a 2',
    title: 'Consolidación',
    color: COLORS.amber,
    bullets: [
      'Concreto hidráulico y caminos rurales.',
      'Brigadas médicas y Casa de Día.',
      'Escudo C5i en accesos y Red Vecinal.',
      'Incubadora y apoyo directo al campo.',
    ],
  },
  {
    badge: 'ETAPA 3',
    period: 'Año 2 a 3',
    title: 'Legado Sostenible',
    color: COLORS.emerald,
    bullets: [
      'Parque solar y cosecha de lluvia.',
      '10,000 árboles nativos cuidados.',
      'Red deportiva y ciclovía concluidas.',
      'Evaluación ciudadana pública final.',
    ],
  },
];

stages.forEach((st, idx) => {
  const x = MARGIN + idx * (stepW + stepGap);
  // Nodo circular sobre la línea
  doc.circle(x + 18, stepY + 11, 8).fill(st.color);
  doc.fillColor(COLORS.white)
    .font('Helvetica-Bold')
    .fontSize(8.5)
    .text(String(idx + 1), x + 10, stepY + 7.5, { width: 16, align: 'center', lineBreak: false });

  // Tarjeta de etapa
  const cy = stepY + 26;
  doc.roundedRect(x, cy, stepW, stepH - 26, 10).fill(COLORS.white);
  doc.roundedRect(x, cy, stepW, stepH - 26, 10).lineWidth(0.9).strokeColor('#e2e8f0').stroke();

  doc.fillColor(st.color)
    .font('Helvetica-Bold')
    .fontSize(7.6)
    .text(`${st.badge} · ${st.period.toUpperCase()}`, x + 11, cy + 10, { width: stepW - 22, lineBreak: false });

  doc.fillColor(COLORS.ink)
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .text(st.title, x + 11, cy + 23, { width: stepW - 22, lineBreak: false });

  let by = cy + 43;
  st.bullets.forEach((b) => {
    doc.font('Helvetica').fontSize(8.1);
    const bh = doc.heightOfString(b, { width: stepW - 30, lineGap: 1.2 });
    doc.circle(x + 14, by + 4, 2).fill(st.color);
    doc.fillColor(COLORS.body)
      .text(b, x + 21, by, { width: stepW - 30, lineGap: 1.2 });
    by += bh + 6.5;
  });
});

// SECCIÓN 3: Bloque Final de Invitación y Contacto (Dark Navy Editorial Callout)
const ctaY = stepY + stepH + 16;
const ctaH = 148;
doc.roundedRect(MARGIN, ctaY, CONTENT_W, ctaH, 14).fill(COLORS.navy);
doc.rect(MARGIN + 22, ctaY, 72, 4).fill(COLORS.amberBright);

doc.fillColor(COLORS.amberBright)
  .font('Helvetica-Bold')
  .fontSize(8.2)
  .text('TU VOZ ENRIQUECE ESTA AGENDA', MARGIN + 22, ctaY + 18, { characterSpacing: 1, lineBreak: false });

doc.fillColor(COLORS.white)
  .font('Helvetica-Bold')
  .fontSize(15.5)
  .text('Construyamos juntos el Teocuitatlán que merecemos', MARGIN + 22, ctaY + 33, {
    width: CONTENT_W - 44,
    lineBreak: false,
  });

doc.fillColor('#cbd5e1')
  .font('Helvetica')
  .fontSize(9.4)
  .text(
    'Nadie conoce mejor lo que hace falta en tu calle, colonia o comunidad que quienes viven ahí todos los días. Comparte este resumen con tu familia y vecinos, y envíanos tus propuestas para fortalecer esta visión 2027–2030.',
    MARGIN + 22,
    ctaY + 55,
    { width: CONTENT_W - 44, lineGap: 3 }
  );

// Datos de contacto en 2 columnas bien holgadas dentro del bloque oscuro
doc.moveTo(MARGIN + 22, ctaY + 95)
  .lineTo(MARGIN + CONTENT_W - 22, ctaY + 95)
  .lineWidth(0.75)
  .strokeOpacity(0.22)
  .stroke(COLORS.white)
  .strokeOpacity(1);

doc.fillColor(COLORS.primaryLight)
  .font('Helvetica-Bold')
  .fontSize(8.2)
  .text('Sitio web interactivo:', MARGIN + 22, ctaY + 104, { lineBreak: false });
doc.fillColor(COLORS.white)
  .font('Helvetica')
  .fontSize(8.6)
  .text('https://plan-desarrollo-teocuitatlan.netlify.app/', MARGIN + 22, ctaY + 117, { lineBreak: false });

doc.fillColor(COLORS.primaryLight)
  .font('Helvetica-Bold')
  .fontSize(8.2)
  .text('Contacto ciudadano:', MARGIN + 286, ctaY + 104, { lineBreak: false });
doc.fillColor(COLORS.white)
  .font('Helvetica')
  .fontSize(8.6)
  .text('hector8.haro@gmail.com', MARGIN + 286, ctaY + 117, { lineBreak: false });
doc.fillColor('#94a3b8')
  .font('Helvetica-Bold')
  .fontSize(8)
  .text('Ing. Héctor Haro Hermosillo', MARGIN + 286, ctaY + 130, { lineBreak: false });

doc.end();

await new Promise((resolvePromise, rejectPromise) => {
  stream.on('finish', resolvePromise);
  stream.on('error', rejectPromise);
});

console.log(`Resumen ejecutivo editorial generado en ${outputPath}`);
