// Writes the four banners (dark and light, wide and phone). No packages needed:
//   node assets/make-banner.mjs
// The animation replays a real test from Talabat_API: two agents claim one delivery,
// and SQL Server's row version lets exactly one of them through.
// Every element's resting state is the finished run, so it also reads without motion.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { base, panel, text, themes } from './theme.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const LOOP = 13; // seconds

/* ---------- Who ---------- */
function profile() {
  const rows = [
    ['head', 'engakhattab'],
    ['name', 'AbdElrahman Khattab'],
    ['role', 'Full-stack, .NET and Angular'],
    ['study', 'Software Engineering, Al-Azhar'],
    ['rule', 'back end'],
    ['lang', 'C#, ASP.NET Core, EF Core'],
    ['design', 'DDD, CQRS, Clean Architecture'],
    ['data', 'SQL Server, PostgreSQL'],
    ['auth', 'OAuth 2.0 / OIDC, PKCE'],
    ['rule', 'front end'],
    ['web', 'Angular, TypeScript, RxJS'],
    ['rule', 'proof'],
    ['tests', '969 API + 667 Angular, passing'],
  ];
  let y = 0;
  return rows.map(([key, value]) => {
    if (key === 'head') { y += 18; const out = text(0, y, value, 'strong big'); y += 9; return out; }
    if (key === 'rule') { y += 31; return `${text(0, y, value, 'muted small')}<path class="line" d="M${value.length * 7.4 + 12} ${y - 4}H370"/>`; }
    y += 23;
    return text(0, y, key, 'green') + text(76, y, value);
  }).join('\n');
}

/* ---------- The race ---------- */
const X = { api: 132, domain: 230, sql: 332 };
const LANE = { a: 92, b: 152 };
const frames = []; // keyframes gathered while drawing
let id = 0;
const pct = (n) => `${n}%`;
// Appears at a point in the loop and stays until the loop restarts.
function at(percent, body) {
  const name = `s${id += 1}`;
  frames.push(`@keyframes ${name}{0%,${pct(percent)}{opacity:0}${pct(percent + 1.5)},96%{opacity:1}100%{opacity:0}}.${name}{animation:${name} ${LOOP}s linear infinite}`);
  return `<g class="${name}">${body}</g>`;
}
// Shows only until a point in the loop. At rest, and with motion off, it stays hidden.
function until(percent, body) {
  const name = `u${id += 1}`;
  frames.push(`@keyframes ${name}{0%,${pct(percent)}{opacity:1}${pct(percent + 1.5)},96%{opacity:0}100%{opacity:1}}.${name}{opacity:0;animation:${name} ${LOOP}s linear infinite}`);
  return `<g class="${name}">${body}</g>`;
}
// A request moving along its lane: [percent, x] stops.
function packet(y, stops, stopped) {
  const name = `p${id += 1}`;
  const end = stops.at(-1)[0];
  const moves = stops.map(([p, x]) => `${pct(p)}{transform:translateX(${x}px);opacity:1}`).join('');
  const bounce = stopped ? `${pct(end + 1)}{transform:translateX(${X.sql - 22}px);opacity:1}${pct(end + 2)}{transform:translateX(${X.sql - 16}px);opacity:1}` : '';
  const off = end + (stopped ? 4 : 2);
  frames.push(`@keyframes ${name}{0%,${pct(stops[0][0] - 1)}{transform:translateX(${stops[0][1]}px);opacity:0}${moves}${bounce}${pct(off)},100%{transform:translateX(${X.sql - (stopped ? 16 : 0)}px);opacity:0}}.${name}{opacity:0;animation:${name} ${LOOP}s cubic-bezier(.45,0,.25,1) infinite}`);
  return `<g class="${name}"><rect x="-14" y="${y - 11}" width="28" height="22" rx="6" class="fill"/>${text(0, y + 4.500, 'v1', 'on small mid')}</g>`;
}
const gate = (x, y, percent, ok = true) => `<rect x="${x - 15}" y="${y - 11}" width="30" height="22" rx="6" class="slot"/>`
  + at(percent, `<rect x="${x - 15}" y="${y - 11}" width="30" height="22" rx="6" class="${ok ? 'fill' : 'stop'}"/>${ok ? `<path class="tick" d="M${x - 5} ${y}l3.500 4 7-8"/>` : `<path class="cross" d="M${x - 4} ${y - 4}l8 8m0-8l-8 8"/>`}`);

function race() {
  const { a, b } = LANE;
  return [
    text(0, 18, 'POST', 'green') + text(40, 18, '/api/agent/deliveries/318/assign'),
    text(X.api, 58, 'API', 'muted small mid') + text(X.domain, 58, 'Domain', 'muted small mid') + text(X.sql, 58, 'SQL Server', 'muted small mid'),
    `<path class="line" d="M70 ${a}H${X.sql}M70 ${b}H${X.sql}"/>`,
    text(0, a + 4.500, 'Agent A') + text(0, b + 4.500, 'Agent B'),
    gate(X.api, a, 8) + gate(X.domain, a, 17) + gate(X.sql, a, 29),
    gate(X.api, b, 11) + gate(X.domain, b, 21) + gate(X.sql, b, 42, false),
    packet(a, [[4, 78], [8, X.api], [11, X.api], [17, X.domain], [20, X.domain], [28, X.sql]]),
    packet(b, [[6, 78], [11, X.api], [14, X.api], [21, X.domain], [31, X.domain], [40, X.sql - 16]], true),
    // the row they both want
    `<rect x="0" y="186" width="370" height="38" rx="9" class="box"/>`,
    text(14, 210, 'Delivery 318', 'strong'),
    until(30, text(140, 210, 'unassigned', 'muted')) + at(30, text(140, 210, 'taken by A', 'green')),
    text(268, 210, 'version', 'muted') + until(30, text(336, 210, '1', 'strong')) + at(30, text(336, 210, '2', 'strong')),
    // what each one gets back
    at(47, `<rect x="0" y="242" width="178" height="32" rx="8" class="okbox"/>${text(13, 263, 'A', 'muted')}${text(34, 263, '200 OK', 'green strong')}`),
    at(50, `<rect x="192" y="242" width="178" height="32" rx="8" class="nobox"/>${text(205, 263, 'B', 'muted')}${text(226, 263, '409 Conflict', 'amber strong')}`),
    at(57, text(0, 307, '✓', 'green strong') + text(18, 307, 'Concurrent_assign_from_two_agents_', 'small') + text(18, 324, 'yields_one_200_and_one_409', 'small')),
  ].join('\n');
}

/* ---------- The window ---------- */
function banner(theme, phone) {
  const c = themes[theme];
  frames.length = 0;
  id = 0;
  const [w, h] = phone ? [430, 808] : [880, 434];
  const right = race();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
<title id="t">AbdElrahman Khattab, full-stack .NET and Angular developer</title>
<desc id="d">Two agents send the same claim at once. The database accepts the first with 200 OK and refuses the second with 409 Conflict.</desc>
<style>
text{font:13px ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;fill:${c.text};white-space:pre}
.small{font-size:12px}.big{font-size:17px}.strong{font-weight:700}.mid{text-anchor:middle}
.muted{fill:${c.muted}}.green{fill:${c.green}}.amber{fill:${c.amber}}.on{fill:${c.onGreen};font-weight:700}
.line{stroke:${c.line};stroke-width:1.500;fill:none}
.panel{fill:${c.panel};stroke:${c.line}}.box,.slot{fill:${c.page};stroke:${c.line};stroke-width:1.500}
.fill{fill:${c.greenFill}}.stop{fill:${c.amberFill}}
.tick{stroke:${c.onGreen};stroke-width:2.500;fill:none;stroke-linecap:round;stroke-linejoin:round}.cross{stroke:#1a1200;stroke-width:2.500;stroke-linecap:round}
.okbox{fill:${c.green}1f;stroke:${c.green}}.nobox{fill:${c.amberFill}26;stroke:${c.amber}}
${frames.join('\n')}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="${c.page}" stroke="${c.line}"/>
${phone ? panel(14, 14, 402, 382, 'whoami', profile()) + panel(14, 410, 402, 384, 'one delivery, two claims', right)
    : panel(24, 25, 402, 384, 'whoami', profile()) + panel(454, 25, 402, 384, 'one delivery, two claims', right)}
</svg>
`.replace(/(\d\.\d)00\b/g, '$1');
}

for (const theme of Object.keys(themes)) for (const phone of [false, true]) {
  writeFileSync(join(here, `banner-${theme}${phone ? '-phone' : ''}.svg`), banner(theme, phone));
}
