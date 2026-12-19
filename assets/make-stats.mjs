// Draws the activity cards from GitHub's own data. The workflow in .github/workflows/stats.yml
// runs this once a day. To run it by hand, set GITHUB_TOKEN first:
//   node assets/make-stats.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, frame, panel, text, themes } from './theme.mjs';

const LOGIN = 'engakhattab';
// Old course repos carry whole frameworks, which would drown out code written by hand.
const PROJECTS = ['Talabat_API', 'talabat-frontend', 'DEPI_Angular_project', 'IpBlocker', 'busmora-ai'];
const here = dirname(fileURLToPath(import.meta.url));

async function ask(query, variables = {}) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: LOGIN, ...variables } }),
  });
  const { data, errors } = await response.json();
  if (errors || !data) throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(errors)}`);
  return data.user;
}

const calendar = 'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}';
const me = await ask(`query($login:String!){user(login:$login){createdAt
  contributionsCollection{totalCommitContributions totalPullRequestContributions ${calendar}}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{name languages(first:10){edges{size node{name color}}}}}}}`);

// Every day since the account was made, one year per request.
const days = new Map();
const today = new Date().toISOString().slice(0, 10);
for (let year = new Date(me.createdAt).getUTCFullYear(); year <= Number(today.slice(0, 4)); year += 1) {
  const { contributionsCollection } = await ask(`query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){${calendar}}}}`,
    { from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` });
  for (const week of contributionsCollection.contributionCalendar.weeks) {
    for (const day of week.contributionDays) if (day.date <= today) days.set(day.date, day.contributionCount);
  }
}

// A streak is a run of days with at least one contribution. Today may still be empty.
const list = [...days].sort(([a], [b]) => a.localeCompare(b));
let run = { count: 0, from: '', to: '' };
let longest = run;
for (const [date, count] of list) {
  if (count) run = { count: run.count + 1, from: run.count ? run.from : date, to: date };
  else if (date !== today) run = { count: 0, from: '', to: '' };
  if (run.count > longest.count) longest = run;
}
const total = list.reduce((sum, [, count]) => sum + count, 0);

const lastYear = me.contributionsCollection;
const activeDays = lastYear.contributionCalendar.weeks.flatMap((w) => w.contributionDays).filter((d) => d.contributionCount).length;

const sizes = new Map();
for (const { languages } of me.repositories.nodes.filter(({ name }) => PROJECTS.includes(name))) {
  for (const { size, node } of languages.edges) {
    const known = sizes.get(node.name) ?? { size: 0, color: node.color ?? '#8b98a5' };
    sizes.set(node.name, { ...known, size: known.size + size });
  }
}
const all = [...sizes.values()].reduce((sum, { size }) => sum + size, 0);
const top = [...sizes].sort((a, b) => b[1].size - a[1].size).slice(0, 6).map(([name, { size, color }]) => ({ name, color, share: size / all }));

const n = (value) => value.toLocaleString('en-US');
const short = (date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function year() {
  return [['contributions', lastYear.contributionCalendar.totalContributions], ['commits', lastYear.totalCommitContributions], ['pull requests', lastYear.totalPullRequestContributions], ['active days', activeDays]]
    .map(([name, value], i) => `${text(0, 30 + i * 31, name, 'green')}<path class="line dots" d="M${name.length * 7.8 + 10} ${26 + i * 31}H300"/>${text(370, 31 + i * 31, n(value), 'strong big end')}`).join('');
}
function streaks() {
  const ring = 2 * Math.PI * 38;
  const part = longest.count ? Math.max(run.count / longest.count, 0.02) : 0;
  return `${text(55, 66, n(total), 'huge mid')}${text(55, 92, 'all time', 'small mid')}${text(55, 111, `since ${new Date(me.createdAt).getUTCFullYear()}`, 'muted small mid')}
<circle cx="185" cy="56" r="38" class="ring"/><circle cx="185" cy="56" r="38" class="now" stroke-dasharray="${(ring * part).toFixed(1)} ${ring.toFixed(1)}" transform="rotate(-90 185 56)"/>
${text(185, 64, run.count, 'huge mid')}${text(185, 118, 'current streak', 'green strong small mid')}${text(185, 136, run.count ? `${short(run.from)} to ${short(run.to)}` : 'days', 'muted small mid')}
${text(315, 66, longest.count, 'huge mid')}${text(315, 92, 'longest streak', 'small mid')}${text(315, 111, longest.count ? `${short(longest.from)} to ${short(longest.to)}` : '', 'muted small mid')}`;
}
function languages(width, columns) {
  let x = 0;
  const bar = top.map(({ color, share }) => { const w = share * width; const out = `<rect x="${x.toFixed(1)}" width="${(w + 0.5).toFixed(1)}" height="10" fill="${color}"/>`; x += w; return out; }).join('');
  const step = width / columns;
  return `<clipPath id="b"><rect width="${width}" height="10" rx="5"/></clipPath><rect width="${width}" height="10" rx="5" class="rest"/><g clip-path="url(#b)">${bar}</g>${top.map(({ name, color, share }, i) => {
    const left = (i % columns) * step;
    const y = 36 + Math.floor(i / columns) * 24;
    return `<circle cx="${left + 5}" cy="${y - 4}" r="5" fill="${esc(color)}"/>${text(left + 17, y, `${name} ${(share * 100).toFixed(share < 0.1 ? 1 : 0)}%`, 'small')}`;
  }).join('')}`;
}

for (const [theme, c] of Object.entries(themes)) for (const phone of [false, true]) {
  const style = `.huge{font-size:26px;font-weight:700}.ring{fill:none;stroke:${c.line};stroke-width:6}.now{fill:none;stroke:${c.greenFill};stroke-width:6;stroke-linecap:round}.rest{fill:${c.line}}.dots{stroke-dasharray:2 5}`;
  const title = `${n(lastYear.contributionCalendar.totalContributions)} contributions in the last year. Longest streak: ${longest.count} days. Top languages: ${top.map((l) => l.name).join(', ')}.`;
  const body = phone
    ? panel(14, 14, 402, 192, 'last 12 months', year()) + panel(14, 220, 402, 192, 'streaks', streaks()) + panel(14, 426, 402, 136, 'languages in my main projects', languages(370, 2))
    : panel(24, 24, 402, 192, 'last 12 months', year()) + panel(454, 24, 402, 192, 'streaks', streaks()) + panel(24, 240, 832, 90, 'languages in my main projects', languages(800, 6));
  const [w, h] = phone ? [430, 576] : [880, 354];
  writeFileSync(join(here, `stats-${theme}${phone ? '-phone' : ''}.svg`), frame(c, w, h, title, style, body));
}
console.log({ year: lastYear.contributionCalendar.totalContributions, total, current: run, longest, top: top.map((l) => `${l.name} ${(l.share * 100).toFixed(1)}%`) });
