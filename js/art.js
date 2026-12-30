/* Inline icons and the nine-petal lotus chart */
const ICON = {
  physical: '<path d="M3 9.5v5M5.6 7.5v9M18.4 7.5v9M21 9.5v5M5.6 12h12.8"/>',
  emotional: '<path d="M12 12.4C8.6 10 7.4 8.3 7.4 6.6c0-2.700 3.300-3.500 4.600-1.200 1.300-2.300 4.600-1.500 4.600 1.200 0 1.700-1.200 3.400-4.600 5.800z"/><path d="M3 13.500l3.500 1.200 3 3.200v3.100M21 13.500l-3.500 1.200-3 3.200v3.100M3 13.500v4l3.500 3.500M21 13.500v4L17.500 21"/>',
  mental: '<path d="M12 4.800c-1-1.600-3.700-1.600-4.500.300-2 .1-3 2-2.300 3.700-1.700 1-1.700 3.500-.200 4.500-.600 2 .7 3.700 2.500 3.700.7 2.200 3.600 2.300 4.500.500M12 4.800c1-1.600 3.700-1.600 4.500.300 2 .1 3 2 2.300 3.700 1.700 1 1.700 3.500.200 4.500.600 2-.7 3.700-2.500 3.700-.7 2.200-3.600 2.300-4.500.500M12 4.800v12.700M8.300 9.300c1.300-.2 2.200.5 2.200 1.700M15.700 9.300c-1.300-.2-2.200.5-2.200 1.700M8.500 14.200c.8-.8 1.700-.8 2.200-.2M15.500 14.200c-.8-.8-1.700-.8-2.200-.2"/>',
  intellectual: '<path d="M9 17.500c0-2-3-3.500-3-7.300a6 6 0 0 1 12 0c0 3.800-3 5.300-3 7.300zM9.500 20.500h5M12 17.500v-5M9.800 10.700l2.200 1.800 2.200-1.800"/>',
  spiritual: '<circle cx="12" cy="5.500" r="2.300"/><path d="M12 9.300c-2.300 0-3.300 1.300-3.700 3.200L7 16l-3 1.300M12 9.300c2.300 0 3.300 1.300 3.700 3.200L17 16l3 1.300M9.300 13.500v3.200L5.500 19c-.8.800-.3 1.800.7 1.800H12l3.500-2.300M14.700 13.500v3.200l3.800 2.300c.8.800.3 1.800-.7 1.800H15"/>',
  social: '<circle cx="8.500" cy="8" r="2.700"/><circle cx="16.500" cy="9" r="2.200"/><path d="M3 19c0-3.700 2.200-5.800 5.500-5.800S14 15.300 14 19zM15.300 13.700c3.400-.6 5.700 1.300 5.700 5.300h-4"/>',
  occupational: '<path d="M4 8.500h16V19H4zM9 8.500V6.300C9 5.500 9.500 5 10.300 5h3.400c.8 0 1.300.5 1.300 1.300v2.200M4 12.800c5 2.300 11 2.300 16 0M12 13.500v2"/>',
  financial: '<circle cx="12" cy="12" r="8.500"/><path d="M8.800 8h6.400M8.800 10.800h6.400M9 8c5 0 5 5.300 0 5.300l4.700 4"/>',
  environmental: '<path d="M12 21v-9M12 15c-5 .5-7.500-2.300-7.500-7.500C9.500 7 12 9.800 12 15zM12 12c0-4.500 2.500-7.500 7.500-7.800.3 5.300-2.500 8.300-7.500 7.800z"/>',
  women: '<circle cx="12" cy="9" r="5.500"/><path d="M12 14.500V21M9 18h6M12 11.500c-1.700-1.200-1.700-3 0-4.500 1.700 1.500 1.700 3.300 0 4.500z"/>',
  senior: '<circle cx="10" cy="5" r="2.300"/><path d="M10 8.500c-2 1-2.500 3-2.300 6L9 15.500 7.500 21M10 8.500c1 2.500 2.500 3.700 5 4M9.500 15l3 2.500.5 3.500M17 21v-8.300c0-1.500 2.300-1.500 2.300 0"/>',
};
const icon = id => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`;
const mark = '<svg class="mark" viewBox="0 0 48 34" aria-hidden="true"><path d="M24 31C16 22 17 10 24 3c7 7 8 19 0 28zM24 31C13 30 8 22 9 11c9 2 14 10 15 20zM24 31c11-1 16-9 15-20-9 2-14 10-15 20zM24 31C14 33 5 29 1 20c8-1 17 3 23 11zM24 31c10 2 19-2 23-11-8-1-17 3-23 11z"/></svg>';

const petal = (L, w) => `M0 0C${-w} ${-L * .3} ${-w * .95} ${-L * .72} 0 ${-L}C${w * .95} ${-L * .72} ${w} ${-L * .3} 0 0Z`;
const PETAL = { R: 192, r0: 66, w: 47 };
const petalLen = v => PETAL.r0 + (PETAL.R - PETAL.r0) * v / 100;

/* scores: {dimensionId: 0-100}; missing dimensions are drawn as empty outlines */
function lotus(scores, { center = '', sub = '', prev, tips = true, label = '', pick } = {}) {
  const parts = DIMENSIONS.map((d, i) => {
    const a = i * 40, v = scores[d.id], has = v != null, rad = (a - 90) * Math.PI / 180, r = PETAL.R + 32;
    const x = Math.cos(rad) * r, y = Math.sin(rad) * r;
    return `<g class="pt" data-d="${d.id}"><g transform="rotate(${a})">
      <path class="ghost" d="${petal(PETAL.R, PETAL.w)}"/>
      ${has ? `<path class="fill" style="--i:${i}" fill="${d.color}" d="${petal(petalLen(v), PETAL.w * (.72 + .28 * v / 100))}"/><path class="vein" d="M0 -40V${-petalLen(v) + 16}"/>` : ''}
      ${prev && prev[d.id] != null ? `<path class="prev" d="${petal(petalLen(prev[d.id]), PETAL.w * (.72 + .28 * prev[d.id] / 100))}"/>` : ''}</g>
      ${tips ? `<g class="tip" transform="translate(${x} ${y})"><circle r="21"/><svg x="-13" y="-13" width="26" height="26" viewBox="0 0 24 24" class="ic">${ICON[d.id]}</svg></g>` : ''}</g>`;
  }).join('');
  return `<svg class="lotus" viewBox="-250 -250 500 500" role="img" aria-label="${label}">
    <circle class="ring" r="${PETAL.R}"/><circle class="ring in" r="${petalLen(50)}"/>${parts}
    ${center !== '' ? `<circle class="hub" r="52"/><text class="num" y="${sub ? 8 : 13}">${center}</text>${sub ? `<text class="sub" y="29">${sub}</text>` : ''}` : ''}</svg>`;
}
