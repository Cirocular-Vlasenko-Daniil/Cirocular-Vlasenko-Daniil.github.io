// Coordinates use one square whose height is halfway between lowercase and cap height.
export const markerHeight = (lower, caps) => (lower + caps) / 2;
const alias = {'sq':'▪','-':'▪','*':'▪','+':'▪','•':'▪'};
export function markerPath(symbol, size) {
  const n = value => +(value * size).toFixed(5);
  const polygon = vertices => 'M' + vertices.map(([x,y]) => n(x) + ' ' + n(y)).join('L') + 'Z';
  switch (alias[symbol] || symbol) {
    case '▪': return polygon([[.28,.28],[.72,.28],[.72,.72],[.28,.72]]);
    case '–': return polygon([[.08,.45],[.92,.45],[.92,.55],[.08,.55]]);
    case '□': return polygon([[.03,.03],[.97,.03],[.97,.97],[.03,.97]]) +
      polygon([[.13,.13],[.13,.87],[.87,.87],[.87,.13]]);
    case '●': {
      const r = n(.245);
      return `M${n(.255)} ${n(.5)}a${r} ${r} 0 1 0 ${n(.49)} 0a${r} ${r} 0 1 0 ${n(-.49)} 0Z`;
    }
    case '★':
    case '✦': {
      const tips = symbol === '★' ? 5 : 4;
      const points = Array.from({length:2*tips}, (_,i) => {
        const angle = Math.PI * i / tips - Math.PI / 2;
        const radius = i % 2 ? (tips === 5 ? .4 : .32) : 1;
        return [radius * Math.cos(angle), radius * Math.sin(angle)];
      });
      const bottom = Math.max(...points.map(p => p[1]));
      return polygon(points.map(([x,y]) => [.5 + x * .48, .5 + (y - (bottom - 1)/2) * .48]));
    }
    default: return '';
  }
}
