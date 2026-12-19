// Colours and helpers shared by the banner, the stats and the footer.
export const themes = {
  dark: { page: '#0d1117', panel: '#11181f', line: '#2a3440', text: '#e6edf3', muted: '#8b98a5', green: '#34d399', greenFill: '#10b981', onGreen: '#04130c', amber: '#fbbf24', amberFill: '#fbbf24' },
  light: { page: '#ffffff', panel: '#f6f8f7', line: '#d3dbd7', text: '#17211c', muted: '#57645d', green: '#047857', greenFill: '#047857', onGreen: '#ffffff', amber: '#92600a', amberFill: '#f2a900' },
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const text = (x, y, s, cls = '') => `<text x="${x}" y="${y}"${cls ? ` class="${cls}"` : ''}>${esc(s)}</text>`;
export const panel = (x, y, width, height, label, body) => `<g transform="translate(${x} ${y})"><rect width="${width}" height="${height}" rx="12" class="panel"/>${text(16, 23, label, 'muted small')}<g transform="translate(16 36)">${body}</g></g>`;
export const base = (c) => `text{font:13px ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;fill:${c.text};white-space:pre}
.small{font-size:12px}.big{font-size:17px}.strong{font-weight:700}.mid{text-anchor:middle}.end{text-anchor:end}
.muted{fill:${c.muted}}.green{fill:${c.green}}.amber{fill:${c.amber}}.on{fill:${c.onGreen};font-weight:700}
.line{stroke:${c.line};stroke-width:1.5;fill:none}.panel{fill:${c.panel};stroke:${c.line}}`;
export const frame = (c, w, h, title, style, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title).replace(/"/g, '&quot;')}">
<style>
${base(c)}
${style}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="16" fill="${c.page}" stroke="${c.line}"/>
${body}
</svg>
`;
