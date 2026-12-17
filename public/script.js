document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Tema claro / oscuro ---------- */
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute(
    'aria-label',
    theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro',
  );
}

applyTheme(document.documentElement.dataset.theme || 'light');

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem('softvana-theme', next);
  } catch {
    /* almacenamiento no disponible */
  }
});

/* ---------- Selector de idioma (solo estado visual por ahora) ---------- */
document.querySelectorAll('.lang-switch button').forEach((button, _, all) => {
  button.addEventListener('click', () => {
    all.forEach((b) => {
      const active = b === button;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  });
});

/* ---------- Menú móvil ---------- */
const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');

function setMenu(open) {
  primaryNav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

/* ---------- Menú compacto al bajar ---------- */
const header = document.getElementById('site-header');
const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 120);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Aparición al hacer scroll ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
);

document.querySelectorAll('.reveal').forEach((element) => {
  // Escalonado suave entre tarjetas hermanas
  const siblings = [...element.parentElement.children].filter((el) =>
    el.classList.contains('reveal'),
  );
  const index = siblings.indexOf(element);
  if (index > 0) element.style.transitionDelay = `${Math.min(index, 6) * 70}ms`;
  revealObserver.observe(element);
});

/* ---------- Cifras que alternan ---------- */
const stats = [...document.querySelectorAll('.stat')].map((stat) => {
  const value = stat.querySelector('.stat-value');
  const label = stat.querySelector('.stat-label');
  return {
    stat,
    value,
    label,
    pairs: [
      [value.textContent, label.textContent],
      [stat.dataset.altValue, stat.dataset.altLabel],
    ],
    current: 0,
  };
});

// Para lectores de pantalla se publican todas las cifras de una vez
const statsList = document.getElementById('stats-grid');
const srList = document.createElement('ul');
srList.className = 'sr-only';
stats.forEach(({ pairs }) => {
  pairs.forEach(([v, l]) => {
    const li = document.createElement('li');
    li.textContent = `${v === '∞' ? 'Infinitas' : v} ${l}`;
    srList.append(li);
  });
});
if (statsList) {
  statsList.setAttribute('aria-hidden', 'true');
  statsList.after(srList);
}

if (stats.length && !reduceMotion) {
  setInterval(() => {
    stats.forEach((item, i) => {
      setTimeout(() => {
        item.stat.classList.add('is-swapping');
        setTimeout(() => {
          item.current = 1 - item.current;
          const [v, l] = item.pairs[item.current];
          item.value.textContent = v;
          item.label.textContent = l;
          item.stat.classList.remove('is-swapping');
        }, 450);
      }, i * 350);
    });
  }, 5000);
}

/* ---------- Radar de capacidades ---------- */
const RADAR_METRICS = [
  ['automation', 'Automatización'],
  ['scale', 'Escalabilidad'],
  ['integrations', 'Integraciones'],
  ['ux', 'UX'],
  ['analytics', 'Analítica'],
];

const RADAR_SERIES = [
  {
    label: 'Sistemas web',
    color: '#1d3bff',
    values: { automation: 85, scale: 90, integrations: 80, ux: 75, analytics: 70 },
  },
  {
    label: 'Apps móviles',
    color: '#f0a73a',
    values: { automation: 70, scale: 75, integrations: 65, ux: 95, analytics: 60 },
  },
  {
    label: 'Datos e IA',
    color: '#22b07d',
    values: { automation: 95, scale: 80, integrations: 85, ux: 55, analytics: 98 },
  },
];

function renderRadar(container) {
  const size = 320;
  const c = size / 2;
  const r = 112;
  const n = RADAR_METRICS.length;
  const point = (i, ratio) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [c + Math.cos(angle) * r * ratio, c + Math.sin(angle) * r * ratio];
  };
  const polygon = (ratios) => ratios.map((ratio, i) => point(i, ratio).join(',')).join(' ');

  let svg = `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true">`;
  [0.25, 0.5, 0.75, 1].forEach((ratio) => {
    svg += `<polygon class="grid-ring" points="${polygon(Array(n).fill(ratio))}" />`;
  });
  RADAR_METRICS.forEach(([, label], i) => {
    const [x, y] = point(i, 1);
    const [lx, ly] = point(i, 1.2);
    const anchor = Math.abs(lx - c) < 4 ? 'middle' : lx > c ? 'start' : 'end';
    svg += `<line class="axis" x1="${c}" y1="${c}" x2="${x}" y2="${y}" />`;
    svg += `<text class="axis-label" x="${lx}" y="${ly + 4}" text-anchor="${anchor}">${label}</text>`;
  });
  RADAR_SERIES.forEach(({ color, values }, s) => {
    const ratios = RADAR_METRICS.map(([key]) => values[key] / 100);
    svg += `<polygon class="series" style="animation-delay:${s * 150}ms" points="${polygon(ratios)}" fill="${color}" stroke="${color}" />`;
  });
  svg += '</svg>';

  const legend = RADAR_SERIES.map(
    ({ label, color }) => `<span><i style="background:${color}"></i>${label}</span>`,
  ).join('');

  // Texto equivalente para lectores de pantalla
  const sr = RADAR_SERIES.map(
    ({ label, values }) =>
      `<li>${label}: ${RADAR_METRICS.map(([k, l]) => `${l} ${values[k]}%`).join(', ')}</li>`,
  ).join('');

  container.innerHTML = `${svg}<div class="radar-legend" aria-hidden="true">${legend}</div><ul class="sr-only">${sr}</ul>`;
}

const radar = document.getElementById('radar');
if (radar) {
  const radarObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      renderRadar(radar);
      radarObserver.disconnect();
    },
    { threshold: 0.3 },
  );
  radarObserver.observe(radar);
}

/* ---------- Marquesina de clientes ---------- */
// Nombres reales de clientes de Softvana, en tipografía (aún no hay archivos de logo)
const CLIENT_LOGOS = [
  `<span class="logo logo-milenium">
     <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" /><path d="M24 14v20M14 24h20" /></svg>
     <span class="logo-stack"><small>Farmacia</small><b>MILENIUM</b></span>
   </span>`,
  `<span class="logo logo-pimienta">
     <svg viewBox="0 0 48 48"><circle cx="18" cy="28" r="7" /><circle cx="31" cy="30" r="6" /><circle cx="24" cy="17" r="6" /><path d="M24 11c0-4 3-6 7-6" /></svg>
     <span class="logo-stack"><small>Sociedad</small><b>PIMIENTA JOTIQUETZ</b></span>
   </span>`,
  `<span class="logo logo-comunales">
     <svg viewBox="0 0 48 48"><path d="M4 38 18 16l8 12 5-7 13 17Z" /><circle cx="35" cy="11" r="4" /></svg>
     <span class="logo-stack"><b>Bienes Comunales</b><small>Copainalá</small></span>
   </span>`,
  `<span class="logo logo-grano">
     <svg viewBox="0 0 48 48"><ellipse cx="24" cy="24" rx="12" ry="17" transform="rotate(30 24 24)" /><path d="M17 12c8 6 6 18 14 24" /></svg>
     <b>grano y grano</b>
   </span>`,
  `<span class="logo logo-salud">
     <svg viewBox="0 0 48 48"><path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22Z" /><path d="M14 24h6l3-5 4 10 3-5h4" /></svg>
     <b>Juntos por <strong>Salud</strong></b>
   </span>`,
];

document.querySelectorAll('.marquee-row').forEach((row) => {
  const order = row.dataset.order.split(',').map(Number);
  const set = order.map((i) => CLIENT_LOGOS[i]).join('');
  // Dos mitades idénticas (cada una con el set repetido) para que el bucle no tenga saltos
  row.innerHTML = set.repeat(4);
});

/* ---------- Página "en desarrollo": nombra la sección que se intentó abrir ---------- */
const wipSection = document.getElementById('wip-section');
if (wipSection) {
  const names = { becarios: 'Becarios', contacto: 'Contacto' };
  const key = new URLSearchParams(location.search).get('seccion');
  if (key && names[key]) {
    wipSection.textContent = `La sección de ${names[key]}`;
    document.title = `${names[key]} · En desarrollo — Softvana`;
  }
}
