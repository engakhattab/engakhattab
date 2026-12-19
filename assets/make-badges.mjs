// Writes the contact and tool badges, and the closing terminal. Run it after changing a label:
//   node assets/make-badges.mjs
// Logos come from Simple Icons (CC0), version 11, and are stored inside each file.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, frame, text, themes } from './theme.mjs';

const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(here, 'badges'), { recursive: true });
const logo = async (name) => {
  const response = await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@11/icons/${name}.svg`);
  if (!response.ok) throw new Error(`No logo for ${name}`);
  return (await response.text()).match(/ d="([^"]+)"/)[1];
};
const globe = 'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm7.900 7h-3.300a17 17 0 0 0-1.500-4A9.600 9.600 0 0 1 19.900 7ZM12 2.500c.9 1.200 1.600 2.700 2 4.500h-4c.4-1.800 1.100-3.300 2-4.500ZM2.700 14.500a9.700 9.700 0 0 1 0-5h3.900a22 22 0 0 0 0 5H2.700ZM4.100 17h3.300c.3 1.500.8 2.900 1.500 4a9.600 9.600 0 0 1-4.800-4Zm3.300-10H4.100a9.600 9.600 0 0 1 4.800-4 17 17 0 0 0-1.500 4ZM12 21.500c-.9-1.200-1.600-2.700-2-4.500h4c-.4 1.800-1.100 3.300-2 4.500Zm2.400-7H9.600a18 18 0 0 1 0-5h4.800a18 18 0 0 1 0 5Zm.7 6.500c.7-1.100 1.200-2.500 1.500-4h3.300a9.600 9.600 0 0 1-4.800 4Zm2-6.500a22 22 0 0 0 0-5h4.200a9.700 9.700 0 0 1 0 5h-4.200Z';

// Verdana Bold letter widths, in em.
const wide = { a: 0.668, b: 0.699, c: 0.588, d: 0.699, e: 0.664, f: 0.422, g: 0.699, h: 0.712, i: 0.342, j: 0.403, k: 0.671, l: 0.342, m: 1.058, n: 0.712, o: 0.687, p: 0.699, q: 0.699, r: 0.497, s: 0.593, t: 0.455, u: 0.712, v: 0.65, w: 0.979, x: 0.669, y: 0.651, z: 0.597, A: 0.776, B: 0.762, C: 0.724, D: 0.83, E: 0.683, F: 0.65, G: 0.811, H: 0.837, I: 0.546, J: 0.555, K: 0.771, L: 0.637, M: 0.948, N: 0.847, O: 0.85, P: 0.733, Q: 0.85, R: 0.782, S: 0.71, T: 0.682, U: 0.812, V: 0.764, W: 1.128, X: 0.764, Y: 0.737, Z: 0.692, ' ': 0.342, '.': 0.361, '#': 0.867, '/': 0.689, '@': 0.964 };
const measure = (s, size, spacing = 0) => Math.round([...s].reduce((sum, ch) => sum + (wide[ch] ?? 0.711) * size + spacing, 0));
// Black or white text, whichever reads better on the colour.
const inkFor = (hex) => {
  const [red, green, blue] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.3 ? '#111' : '#fff';
};

// Text width is fixed with textLength, so every system font gives the same badge.
function badge(file, { path, label, value, color }) {
  const ink = inkFor(color);
  const start = path ? 36 : 13;
  const size = value ? 10.5 : 12;
  const a = measure(label, size, value ? 0.4 : 0);
  const b = value ? measure(value, size, 0.4) : 0;
  const left = start + a + 13;
  const width = left + (value ? b + 26 : 0);
  const word = (x, length, s, fill) => `<text x="${x}" y="${value ? 20 : 20.500}" textLength="${length}" fill="${fill}">${esc(s)}</text>`;
  writeFileSync(join(here, 'badges', `${file}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="32" viewBox="0 0 ${width} 32" role="img" aria-label="${esc(value ? `${label}: ${value}` : label)}"><style>text{font:700 ${size}px Verdana,"DejaVu Sans",Geneva,sans-serif}</style><clipPath id="r"><rect width="${width}" height="32" rx="7"/></clipPath><g clip-path="url(#r)"><rect width="${width}" height="32" fill="${value ? '#30363d' : color}"/>${value ? `<rect x="${left}" width="${width - left}" height="32" fill="${color}"/>` : ''}</g>${path ? `<path transform="translate(11 8) scale(.667)" fill="${value ? '#fff' : ink}" d="${path}"/>` : ''}${word(start, a, label, value ? '#fff' : ink)}${value ? word(left + 13, b, value, ink) : ''}</svg>\n`);
}

badge('portfolio', { path: globe, label: 'PORTFOLIO', value: 'ABDELRAHMANKHATTAB.ONLINE', color: '#047857' });
badge('linkedin', { path: await logo('linkedin'), label: 'LINKEDIN', value: 'ABDELRAHMAN KHATTAB', color: '#0A66C2' });
badge('email', { path: await logo('gmail'), label: 'EMAIL', value: 'ENGABDELRAHMANKHATTAB@GMAIL.COM', color: '#C5221F' });

// The skills section of the README is written from this list: [label, colour, logo].
const groups = {
  Languages: [['C#', '#68217A', 'csharp'], ['TypeScript', '#3178C6', 'typescript'], ['JavaScript', '#F7DF1E', 'javascript'], ['Python', '#3776AB', 'python'], ['SQL', '#336791'], ['C', '#5C6BC0', 'c'], ['PHP', '#777BB4', 'php']],
  'Back end': [['.NET', '#512BD4', 'dotnet'], ['ASP.NET Core', '#512BD4', 'dotnet'], ['EF Core', '#6A1B9A'], ['Duende IdentityServer', '#1F6F8B'], ['OAuth 2.0 / OIDC', '#F78C40', 'openid'], ['JWT', '#30363d', 'jsonwebtokens'], ['OpenAPI', '#5B8C2A', 'openapiinitiative'], ['FastAPI', '#00796B', 'fastapi']],
  'Architecture and testing': [['Clean Architecture', '#047857'], ['DDD', '#047857'], ['CQRS', '#047857'], ['Optimistic concurrency', '#047857'], ['xUnit', '#5E35B1'], ['Testcontainers', '#176F8A'], ['Playwright', '#2B8A2E', 'playwright'], ['Vitest', '#5A7A12', 'vitest']],
  Databases: [['SQL Server', '#B71C1C', 'microsoftsqlserver'], ['PostgreSQL', '#3A63B8', 'postgresql'], ['Supabase', '#3ECF8E', 'supabase'], ['MySQL', '#33658A', 'mysql'], ['Qdrant', '#C2185B']],
  'Front end': [['Angular', '#C3002F', 'angular'], ['RxJS', '#B7178C', 'reactivex'], ['Next.js', '#30363d', 'nextdotjs'], ['React', '#61DAFB', 'react'], ['Tailwind CSS', '#0E7490', 'tailwindcss'], ['Bootstrap', '#7952B3', 'bootstrap'], ['HTML', '#C9401A', 'html5'], ['CSS', '#1572B6', 'css3']],
  AI: [['RAG', '#6D28D9'], ['LLM tool calling', '#6D28D9'], ['Hybrid search', '#6D28D9']],
  'Tools and workflow': [['Git', '#C93D1B', 'git'], ['GitHub', '#30363d', 'github'], ['GitHub Actions', '#1F6FEB', 'githubactions'], ['Postman', '#FF6C37', 'postman'], ['VS Code', '#0066A8', 'visualstudiocode'], ['Jira', '#0052CC', 'jira'], ['Docker', '#1D70B8', 'docker'], ['AWS', '#232F3E', 'amazonaws']],
};
const slug = (label) => label.toLowerCase().replace('c#', 'csharp').replace('.net', 'dotnet').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let section = '';
for (const [title, list] of Object.entries(groups)) {
  for (const [label, color, name] of list) badge(slug(label), { path: name && await logo(name), label, color });
  section += `<h4 align="center">${title}</h4>\n<p align="center">\n${list.map(([label]) => `  <img src="assets/badges/${slug(label)}.svg" height="28" alt="${label}">`).join('\n')}\n</p>\n\n`;
}
const readme = join(here, '..', 'README.md');
writeFileSync(readme, readFileSync(readme, 'utf8').replace(/(<!-- stack starts -->\n)[\s\S]*?(<!-- stack ends -->)/, (_, a, z) => `${a}${section}${z}`));

for (const [theme, c] of Object.entries(themes)) {
  const prompt = (y, command) => text(24, y, 'engakhattab', 'green') + text(112, y, '~ $', 'muted') + text(146, y, command);
  const style = `.cursor{fill:${c.green};animation:blink 1.1s steps(1) 8}@keyframes blink{50%{opacity:0}}`;
  writeFileSync(join(here, `footer-${theme}.svg`), frame(c, 430, 128, 'Thanks for reading the code.', style, [
    prompt(36, 'git log -1 --format=%s'), text(24, 62, 'thanks for reading the code', 'strong'), prompt(88, 'exit 0'),
    '<rect x="200" y="76" width="8" height="15" class="cursor"/>', text(24, 112, 'open to full-stack and back-end roles', 'muted small'),
  ].join('')));
}
