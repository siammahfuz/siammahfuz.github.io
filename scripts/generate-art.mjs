/**
 * Generates the original abstract SVG artwork used across the site.
 * Nothing here is a screenshot, stock photo, or copied template asset.
 * Each cover is a deterministic geometric composition.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const palettes = [
  { bg: '#0a0d12', ink: '#f4f1ea', dim: '#5f6268', accent: '#e8b06a', second: '#8fc7b6' },
  { bg: '#0d1015', ink: '#f1ece2', dim: '#565a60', accent: '#d9a35f', second: '#7fb6a6' },
  { bg: '#11100d', ink: '#f6f0e4', dim: '#625e55', accent: '#e0b878', second: '#9db9a8' },
  { bg: '#0b1013', ink: '#eef1ee', dim: '#576063', accent: '#dba96b', second: '#8ab7a8' },
  { bg: '#121014', ink: '#f5eee6', dim: '#5e5762', accent: '#e6ad74', second: '#94b8b4' },
];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 800;
const H = 500;

const xml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function frame(p, title, code) {
  return `<defs>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.accent}" stop-opacity="0.28"/>
      <stop offset="0.55" stop-color="${p.second}" stop-opacity="0.10"/>
      <stop offset="1" stop-color="${p.bg}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="42%" r="75%">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.42"/>
    </radialGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.05"/></feComponentTransfer>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="${p.bg}"/>`;
}

function close(p, title, code) {
  return `
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.6"/>
  <g font-family="Georgia, 'Times New Roman', serif" fill="${p.ink}">
    <text x="46" y="${H - 42}" font-size="21" letter-spacing="1">${xml(title)}</text>
  </g>
  <g font-family="'Courier New', monospace" fill="${p.dim}" font-size="10" letter-spacing="3">
    <text x="46" y="${H - 24}">SIAM — ${code}</text>
    <text x="${W - 46}" y="${H - 24}" text-anchor="end">ORIGINAL ARTWORK / 2026</text>
  </g>
  <rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${p.dim}" stroke-opacity="0.28"/>
  `;
}

function gridLines(p, step = 50, opacity = 0.1) {
  let out = `<g stroke="${p.ink}" stroke-opacity="${opacity}" stroke-width="1">`;
  for (let x = step; x < W; x += step) out += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
  for (let y = step; y < H; y += step) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
  return out + '</g>';
}

function arcs(p, r) {
  const cx = 520 + Math.round(r() * 90);
  const cy = 210 + Math.round(r() * 60);
  let out = `<g fill="none" stroke-linecap="round">`;
  for (let i = 0; i < 9; i += 1) {
    const rad = 40 + i * 34;
    out += `<circle cx="${cx}" cy="${cy}" r="${rad}" stroke="${i % 3 === 0 ? p.accent : p.ink}" stroke-opacity="${0.5 - i * 0.035}" stroke-width="${i === 0 ? 2 : 1}"/>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="7" fill="${p.accent}"/>`;
  out += `<path d="M ${cx} ${cy} L ${cx - 300} ${cy + 210}" stroke="${p.second}" stroke-opacity="0.5" stroke-width="1"/>`;
  return out + '</g>';
}

function contours(p, r) {
  let out = `<g fill="none" stroke-linecap="round">`;
  const base = 150 + Math.round(r() * 50);
  for (let i = 0; i < 14; i += 1) {
    const y = base + i * 22;
    const amp = 26 + i * 3;
    const phase = r() * Math.PI;
    let d = `M 40 ${y}`;
    for (let x = 40; x <= W - 40; x += 20) {
      const yy = y + Math.sin((x / 110) + phase + i * 0.22) * amp * 0.4;
      d += ` L ${x} ${yy.toFixed(1)}`;
    }
    out += `<path d="${d}" stroke="${i % 4 === 0 ? p.accent : p.ink}" stroke-opacity="${0.36 - i * 0.014}" stroke-width="${i % 4 === 0 ? 1.6 : 1}"/>`;
  }
  return out + '</g>';
}

function circuit(p, r) {
  let out = `<g fill="none" stroke-linecap="square">`;
  const nodes = [];
  for (let i = 0; i < 16; i += 1) {
    const x1 = 80 + Math.round(r() * 60) * 10;
    const y1 = 80 + Math.round(r() * 34) * 10;
    const side = r() > 0.5 ? 1 : -1;
    const len = 60 + Math.round(r() * 160);
    out += `<path d="M ${x1} ${y1} h ${len * side} v ${40 + Math.round(r() * 90)} h ${-len * 0.45}" stroke="${i % 5 === 0 ? p.accent : p.ink}" stroke-opacity="${0.34 + r() * 0.2}" stroke-width="1.3"/>`;
    nodes.push([x1, y1]);
  }
  for (const [x, y] of nodes) {
    out += `<circle cx="${x}" cy="${y}" r="3.2" fill="${p.accent}" fill-opacity="0.7"/>`;
  }
  return out + '</g>';
}

function dots(p, r) {
  let out = `<g>`;
  for (let y = 70; y < H - 70; y += 26) {
    for (let x = 60; x < W - 60; x += 26) {
      const d = Math.hypot(x - 560, y - 220);
      const rad = Math.max(0.4, 4.6 - d / 90);
      const op = Math.max(0.08, 0.5 - d / 900);
      out += `<circle cx="${x}" cy="${y}" r="${rad.toFixed(2)}" fill="${d < 240 ? p.accent : p.ink}" fill-opacity="${op.toFixed(2)}"/>`;
    }
  }
  return out + '</g>';
}

function typeArt(p, r, letters) {
  return `<g font-family="Georgia, 'Times New Roman', serif" fill="${p.ink}">
    <text x="52" y="330" font-size="250" letter-spacing="-12" opacity="0.9">${letters}</text>
    <text x="52" y="330" font-size="250" letter-spacing="-12" fill="none" stroke="${p.accent}" stroke-opacity="0.5">${letters}</text>
    <rect x="${52 + 20}" y="${350}" width="${230 + Math.round(r() * 90)}" height="2" fill="${p.accent}"/>
    <text x="52" y="${392}" font-family="'Courier New', monospace" font-size="11" letter-spacing="4" fill="${p.dim}">RESEARCH / ENGINEERING / DESIGN</text>
  </g>`;
}

function frames(p, r) {
  let out = `<g fill="none" stroke-linecap="round">`;
  for (let i = 0; i < 7; i += 1) {
    const inset = 60 + i * 26;
    out += `<rect x="${inset}" y="${inset * 0.72}" width="${W - inset * 2}" height="${H - inset * 1.44}" stroke="${i % 3 === 0 ? p.accent : p.ink}" stroke-opacity="${0.5 - i * 0.05}" stroke-width="${i % 3 === 0 ? 1.6 : 1}"/>`;
  }
  const cx = 400 + Math.round(r() * 60);
  out += `<line x1="${cx}" y1="40" x2="${cx - 120}" y2="${H - 40}" stroke="${p.second}" stroke-opacity="0.5"/>`;
  out += `<line x1="${cx}" y1="40" x2="${cx + 120}" y2="${H - 40}" stroke="${p.second}" stroke-opacity="0.5"/>`;
  return out + '</g>';
}

function waves(p, r) {
  let out = `<g fill="none" stroke-linecap="round">`;
  for (let i = 0; i < 18; i += 1) {
    const y = 90 + i * 18;
    const amp = 18 + Math.round(r() * 26);
    const d = `M 30 ${y} C ${200} ${y - amp}, ${340} ${y + amp}, ${480} ${y - amp * 0.5} S ${700} ${y + amp}, ${W - 30} ${y}`;
    out += `<path d="${d}" stroke="${i % 5 === 0 ? p.accent : p.ink}" stroke-opacity="${0.34 - i * 0.011}" stroke-width="${i % 5 === 0 ? 1.5 : 1}"/>`;
  }
  return out + '</g>';
}

function bars(p, r) {
  let out = `<g>`;
  const count = 22;
  for (let i = 0; i < count; i += 1) {
    const h = 60 + Math.round(r() * 300);
    const x = 70 + i * 30;
    out += `<rect x="${x}" y="${H - 70 - h}" width="${8 + (i % 3) * 4}" height="${h}" fill="${i % 6 === 0 ? p.accent : p.ink}" fill-opacity="${0.14 + (i % 5) * 0.07}"/>`;
  }
  out += `<line x1="60" y1="${H - 66}" x2="${W - 60}" y2="${H - 66}" stroke="${p.dim}" stroke-opacity="0.5"/>`;
  return out + '</g>';
}

function modularGrid(p, r) {
  let out = `<g>`;
  const cols = 7;
  const rows = 4;
  const cw = 92;
  const ch = 78;
  const ox = 96;
  const oy = 100;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const pick = r();
      if (pick < 0.16) {
        out += `<rect x="${ox + x * cw}" y="${oy + y * ch}" width="${cw - 8}" height="${ch - 8}" fill="${p.accent}" fill-opacity="0.16" stroke="${p.accent}" stroke-opacity="0.4"/>`;
      } else if (pick < 0.3) {
        out += `<circle cx="${ox + x * cw + (cw - 8) / 2}" cy="${oy + y * ch + (ch - 8) / 2}" r="16" fill="none" stroke="${p.second}" stroke-opacity="0.35"/>`;
      } else {
        out += `<rect x="${ox + x * cw}" y="${oy + y * ch}" width="${cw - 8}" height="${ch - 8}" fill="${p.ink}" fill-opacity="0.03" stroke="${p.ink}" stroke-opacity="0.12"/>`;
      }
    }
  }
  out += `<rect x="${ox}" y="${oy}" width="${cols * cw - 8}" height="${rows * ch - 8}" fill="none" stroke="${p.accent}" stroke-opacity="0.45"/>`;
  return out + '</g>';
}

function orbit(p, r) {
  let out = `<g fill="none">`;
  const cx = 470;
  const cy = 230;
  for (let i = 0; i < 5; i += 1) {
    out += `<ellipse cx="${cx}" cy="${cy}" rx="${250 - i * 38}" ry="${92 - i * 11}" transform="rotate(${-24 + i * 9} ${cx} ${cy})" stroke="${i === 2 ? p.accent : p.ink}" stroke-opacity="${0.42 - i * 0.055}" stroke-width="${i === 2 ? 1.7 : 1}"/>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="10" fill="${p.accent}"/>`;
  out += `<circle cx="${cx + 210}" cy="${cy - 96}" r="4" fill="${p.second}"/>`;
  out += `<circle cx="${cx - 186}" cy="${cy + 84}" r="3" fill="${p.ink}" fill-opacity="0.7"/>`;
  return out + '</g>';
}

const motifs = { arcs, contours, circuit, dots, frames, waves, bars, orbit, grid: modularGrid };

const projectCovers = [
  ['knockbee-course', 'Knockbee Course', 'KNOCKBEE-01', 'arcs'],
  ['brand-n-stitch', 'Brand N Stitch', 'BRAND-02', 'contours'],
  ['knockbee-commerce', 'Knockbee Commerce', 'KNOCKBEE-03', 'bars'],
  ['professional-crm', 'Professional CRM', 'CRM-04', 'circuit'],
  ['businesshub', 'BusinessHub SaaS', 'SAAS-05', 'frames'],
  ['laravel-pos', 'Laravel POS', 'POS-06', 'bars'],
  ['creative-brights', 'Creative Brights', 'CBT-07', 'orbit'],
  ['subpcms', 'SUBPCMS', 'SUB-08', 'circuit'],
  ['sub-library', 'SUB Library', 'SUB-09', 'grid'],
  ['sub-banking', 'SUB Banking', 'SUB-10', 'arcs'],
  ['ecommerce-product-management', 'Product Management', 'ECOM-11', 'frames'],
  ['school-management', 'School Management', 'EDU-12', 'dots'],
  ['hrm', 'HRM System', 'HRM-13', 'circuit'],
  ['invoice-management', 'Invoice System', 'INV-14', 'bars'],
  ['django-ecommerce', 'Django Commerce', 'ECOM-15', 'waves'],
  ['research-toolkit', 'Research Toolkit', 'RES-16', 'frames'],
  ['research-reviewer', 'Peer Review', 'RES-17', 'contours'],
  ['scopus-journals', 'Scopus Journals', 'RES-18', 'dots'],
];

const ventureCovers = [
  ['venture-software', 'Software Engineering', 'VENTURE-01', 'circuit'],
  ['venture-research', 'Research & Innovation', 'VENTURE-02', 'orbit'],
  ['venture-creativebrights', 'Creative Brights Technology', 'VENTURE-03', 'arcs'],
  ['venture-web', 'Web Applications', 'VENTURE-04', 'frames'],
  ['venture-design', 'Design Practice', 'VENTURE-05', 'type'],
  ['venture-photography', 'Photography', 'VENTURE-06', 'waves'],
];

const portfolioCovers = [
  ['visual-signal', 'Signal', 'STUDY-01', 'arcs'],
  ['visual-structure', 'Structure', 'STUDY-02', 'frames'],
  ['visual-motion', 'Motion', 'STUDY-03', 'waves'],
  ['visual-type', 'Type / SIAM', 'STUDY-04', 'type'],
  ['visual-field', 'Field', 'STUDY-05', 'dots'],
  ['visual-circuit', 'Circuit', 'STUDY-06', 'circuit'],
  ['visual-light', 'Light', 'STUDY-07', 'contours'],
  ['visual-archive', 'Archive', 'STUDY-08', 'bars'],
];

function makeSvg({ title, code, motif }, index) {
  const p = palettes[index % palettes.length];
  const r = rng(hash(code + title));
  const body = motif === 'type'
    ? typeArt(p, r, title.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'SIAM')
    : motifs[motif](p, r);
  const grid = motif === 'grid' ? '' : gridLines(p, 50, 0.055);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Abstract cover artwork: ${xml(title)}">
  ${frame(p, title, code)}
  ${grid}
  ${body}
  ${close(p, title, code)}
</svg>
`;
}

function writeSet(dir, items) {
  const outDir = join(root, dir);
  mkdirSync(outDir, { recursive: true });
  items.forEach((item, i) => {
    const [file, title, code, motif] = item;
    writeFileSync(join(outDir, `${file}.svg`), makeSvg({ title, code, motif }, i), 'utf8');
  });
  return items.length;
}

const count =
  writeSet('assets/img/projects', projectCovers) +
  writeSet('assets/img/portfolio', ventureCovers) +
  writeSet('assets/img/portfolio', portfolioCovers);

console.log(`Generated ${count} original SVG artwork files.`);
