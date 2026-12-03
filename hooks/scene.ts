function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function scene(): string {
  const r = rng(4242)
  const n = (v: number) => String(Math.round(v * 10) / 10)
  const loop = (name: string, sec: number, offset: number, ease = 'linear') =>
    `style="animation:${name} ${sec}s ${ease} ${n(-(offset % sec))}s infinite"`

  const starPath = (count: number, size: number) => {
    let d = ''
    for (let i = 0; i < count; i++) d += `M${n(r() * 1600)} ${n(r() * 860)}h0`
    return `<path d="${d}" stroke-width="${size}" stroke-linecap="round" fill="none"/>`
  }
  const stars =
    `<g stroke="#c3cff5" opacity=".55">${starPath(120, 1.3)}</g>` +
    [0, 1, 2, 3].map(i => `<g stroke="${['#ffffff', '#ffe7c8', '#b5d0ff', '#ffffff'][i]}" ${loop('tw', 4 + i, i * 1.7, 'ease-in-out')}>${starPath(20, 1.9 + i * 0.4)}</g>`).join('') + '\n'

  let glints = ''
  for (const [x, y, s] of [[160, 130, 9], [520, 90, 7], [1060, 170, 8], [1480, 420, 9], [90, 560, 7], [700, 300, 6]] as const)
    glints += `<path transform="translate(${x} ${y}) scale(${s})" d="M0-1Q.08-.08 1 0Q.08.08 0 1Q-.08.08-1 0Q-.08-.08 0-1Z" fill="#fff" opacity=".9"/>`

  // [x, y, angle, period, offset]
  let shooting = ''
  for (const [x, y, a, sec, off] of [[1250, 40, 152, 6, 4], [620, 20, 148, 9, 3], [1560, 230, 158, 11, 8], [300, 60, 30, 13, 10]] as const)
    shooting += `<g transform="translate(${x} ${y}) rotate(${a})"><g opacity="0" ${loop('shoot', sec, off, 'ease-in')}><path d="M0 0L-150-1.2V1.2Z" fill="url(#trail)"/><circle r="2.2" fill="#fff"/></g></g>`

  const moon = `<g transform="translate(1475 225) scale(2.1)"><g ${loop('float', 31, 9, 'ease-in-out')}><circle r="95" fill="url(#halo)"/><circle r="34" fill="url(#moon)"/><g fill="#8b90a8" opacity=".55"><circle cx="-11" cy="-9" r="7"/><circle cx="10" cy="6" r="9"/><circle cx="-8" cy="15" r="4"/><circle cx="13" cy="-15" r="4"/></g></g></g>`

  // The Earth: centre 860,1990, radius 1230, so its limb tops out at y 760.
  let cities = ''
  for (let i = 0; i < 110; i++) {
    const cx = [430, 800, 1230][i % 3]!
    cities += `M${n(cx + (r() - 0.5) * 190)} ${n(845 + r() * 50)}h0`
  }
  const earth =
    `<circle cx="952" cy="1990" r="1300" fill="url(#air)"/><circle cx="952" cy="1990" r="1230" fill="url(#sea)"/>` +
    `<g clip-path="url(#globe)"><g transform="translate(92 0)"><g fill="#3f8f5c"><path d="M250 905Q290 850 360 842Q400 822 452 836Q520 826 548 858Q590 872 560 905Z"/><path d="M680 815Q730 786 790 796Q840 778 890 800Q950 806 930 836Q968 852 930 874Q880 872 862 905H720Q735 868 700 858Q662 838 680 815Z"/><path d="M1070 862Q1120 826 1190 838Q1250 832 1290 866Q1360 872 1372 905H1090Q1056 888 1070 862Z"/></g>` +
    `<g fill="#b7a468" opacity=".6"><path d="M400 862Q450 848 490 868Q470 892 420 886Z"/><path d="M770 822Q830 808 870 828Q840 850 790 844Z"/><path d="M1330 868Q1230 856 1270 878Q1230 898 1190 890Z"/></g>` +
    `<path d="${cities}" stroke="#ffd98a" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    `<g fill="#fff" opacity=".42" ${loop('clouds', 160, 0)}><path d="M120 880q60-26 150-14q70-18 130 8q-80 8-140 18q-90 10-140-12ZM560 830q70-22 150-8q60-10 100 10q-70 4-120 14q-80 4-130-16ZM980 830q60-18 120-4q80-6 120 18q-100 0-150 10q-60-4-90-24ZM1330 890q60-20 160-8v18h-160ZM720 880q60-16 150-2q50 0 80 14h-220Z"/></g></g></g>` +
    `<circle cx="952" cy="1990" r="1230" fill="none" stroke="#9fdcff" stroke-width="3" opacity=".8"/>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07060f"/><stop offset=".55" stop-color="#0b0d20"/><stop offset="1" stop-color="#14264f"/></linearGradient>
<radialGradient id="nb1"><stop offset="0" stop-color="#8a3fb5" stop-opacity=".15"/><stop offset="1" stop-color="#8a3fb5" stop-opacity="0"/></radialGradient>
<radialGradient id="nb2"><stop offset="0" stop-color="#2a7fb8" stop-opacity=".12"/><stop offset="1" stop-color="#2a7fb8" stop-opacity="0"/></radialGradient>
<radialGradient id="nb3"><stop offset="0" stop-color="#d0567f" stop-opacity=".08"/><stop offset="1" stop-color="#d0567f" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop offset=".3" stop-color="#dfe9ff" stop-opacity=".55"/><stop offset=".55" stop-color="#8fb4ff" stop-opacity=".16"/><stop offset="1" stop-color="#8fb4ff" stop-opacity="0"/></radialGradient><radialGradient id="moon" cx=".32" cy=".3" r=".8"><stop offset="0" stop-color="#f3f4fb"/><stop offset="1" stop-color="#6b7090"/></radialGradient>
<radialGradient id="air" gradientUnits="userSpaceOnUse" cx="952" cy="1990" r="1300"><stop offset=".94" stop-color="#58b8ff" stop-opacity=".65"/><stop offset="1" stop-color="#58b8ff" stop-opacity="0"/></radialGradient>
<linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="760" x2="0" y2="900"><stop offset="0" stop-color="#3a8fd0"/><stop offset="1" stop-color="#123f7c"/></linearGradient>
<linearGradient id="trail"><stop offset="0" stop-color="#9fc4ff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<clipPath id="globe"><circle cx="952" cy="1990" r="1230"/></clipPath></defs>
<style>
@keyframes tw{0%,100%{opacity:.9}50%{opacity:.25}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes shoot{0%,78%{transform:translateX(0);opacity:0}82%{opacity:1}95%{opacity:.9}100%{transform:translateX(760px);opacity:0}}
@keyframes clouds{0%,100%{transform:translateX(-70px)}50%{transform:translateX(70px)}}
</style>
<rect width="1600" height="900" fill="url(#sky)"/>
<ellipse cx="260" cy="260" rx="520" ry="330" fill="url(#nb1)"/><ellipse cx="1330" cy="380" rx="520" ry="360" fill="url(#nb2)"/><ellipse cx="820" cy="120" rx="460" ry="230" fill="url(#nb3)"/>
${stars}${glints}${moon}${shooting}${earth}</svg>`
}
