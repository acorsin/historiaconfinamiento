/* Historia ilustrada del confinamiento · libro-web
   Sitio estático sin dependencias. Todo el contenido vive en content.json. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const main = $('#main');
  let C = null;                  // contenido
  const BY = {};                 // índices
  const PAGE_W = 1000, PAGE_H = 1351;

  // ---------------------------------------------------------------- utilidades
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function md(t) {
    let h = esc(t);
    h = h.replace(/(https?:\/\/[^\s<]+?)([.,;)]?)(?=\s|$)/g, (m, u, p) => `<a class="url" href="${u}" target="_blank" rel="noopener">${u}</a>${p}`);
    h = h.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    h = h.replace(/\[\^(\d+)\]/g, (m, n) => `<button class="nref" data-n="${n}" aria-label="Nota ${n}">${n}</button>`);
    return h;
  }
  const paras = (list) => list.map(p => `<p>${md(p.t || p)}</p>`).join('');
  const pageImg = (n, alt, extra = '') => `<img src="p/${String(n).padStart(3, '0')}.webp" width="${PAGE_W}" height="${PAGE_H}" loading="lazy" decoding="async" alt="${esc(alt)}" ${extra}>`;
  const bookPage = n => (BY.page[n] ? BY.page[n].label : String(n - 1));
  const rentaTag = r => `<span class="renta ${r}">Renta ${r}</span>`;
  const plainNorm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  }
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };

  // ---------------------------------------------------------------- tema claro/oscuro
  const themeBtn = $('#themeBtn');
  function applyTheme(t) {
    if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
  }
  applyTheme(store.get('tema'));
  themeBtn.addEventListener('click', () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark' ||
      (!document.documentElement.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
    const next = dark ? 'light' : 'dark'; applyTheme(next); store.set('tema', next);
  });

  // ---------------------------------------------------------------- notas emergentes
  let pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  document.addEventListener('click', e => {
    const b = e.target.closest('.nref');
    if (!b) { if (pop && !e.target.closest('.notepop')) closePop(); return; }
    e.preventDefault(); closePop();
    const n = +b.dataset.n, note = BY.note[n];
    pop = document.createElement('div'); pop.className = 'notepop'; pop.setAttribute('role', 'note');
    pop.innerHTML = `<span class="n">${n}</span>${md(note.t)}<a class="all" href="#nota-${n}">Ver en la lista de notas</a>`;
    document.body.appendChild(pop);
    const r = b.getBoundingClientRect(), w = pop.offsetWidth;
    const left = Math.min(Math.max(16, r.left + window.scrollX - w / 2), document.documentElement.clientWidth - w - 16 + window.scrollX);
    pop.style.left = left + 'px'; pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });

  // ---------------------------------------------------------------- vistas
  const V = {};

  V.inicio = () => {
    const m = C.maps[0];
    return `
    <section class="hero"><div class="wrap">
      <div>
        <p class="eyebrow">Madrid · marzo a junio de 2020 · seis barrios</p>
        <h1><span class="hand">Historia ilustrada</span>del confinamiento</h1>
        <p class="by">${esc(C.meta.author)} · ilustraciones de ${esc(C.meta.illustrator)}</p>
        <p class="question">¿Se apagaron las ciudades al tiempo que nos recogíamos en nuestras casas?</p>
        <p class="intro">Esta web es la edición digital interactiva del libro <em>Historia ilustrada del confinamiento</em>, resultado de una investigación en antropología social y epidemiología urbana sobre las respuestas comunitarias a la pandemia en seis barrios de Madrid. La web se apoya en las ilustraciones, mapas y voces recogidas en el libro para contar cómo vecinas, asociaciones, parroquias y Servicios Sociales se organizaron a lo largo y ancho de la ciudad para cuidarse durante los meses del confinamiento. Desde aquí puedes leer el libro página a página o recorrerlo a través de sus barrios, viñetas, temas y mapas.</p>
        <div class="cta"><a class="btn" href="#leer-10">Empezar a leer</a><a class="btn ghost" href="#mapas">Explorar el mapa</a></div>
      </div>
      <figure><img src="arte/cubierta.webp" width="1100" height="1488" alt="Cubierta del libro: balcones de un edificio de Madrid con vecinas y vecinos asomados durante el confinamiento."></figure>
    </div></section>
    <section><div class="wrap">
      <div class="section-title"><h2>Cinco maneras de recorrer el libro</h2><p class="muted">El mismo material, ordenado de otra forma en cada recorrido.</p></div>
      <div class="modes-grid">
        ${modeCard('#leer-10', 'p/010.webp', 'Página a página', 'El libro tal como se imprimió, con doble página, índice y texto accesible.')}
        ${modeCard('#barrios', 'arte/cap1.webp', 'Seis barrios', 'San Cristóbal, Bellas Vistas, Prosperidad, Pavones, Guindalera y El Pilar.')}
        ${modeCard('#vinetas', 'p/021.webp', 'Las viñetas', `Las ${C.vignettes.length} historias dibujadas: colchones, bolsas con logo, archivos de papel…`)}
        ${modeCard('#temas', 'arte/voces.webp', 'Temas y voces', `${C.themes.length} interludios y ${C.themes.reduce((a, t) => a + t.quotes.length, 0)} testimonios de vecinas, trabajadoras sociales y párrocos.`)}
        ${modeCard('#mapas', 'mapas/p007.webp', 'Mapas', 'Vulnerabilidad, contagios y redes vecinales, con enlaces a los datos originales.')}
      </div>
    </div></section>
    <section class="band"><div class="wrap split">
      <div class="mapbox no-labels">${spotsHtml(m, true)}</div>
      <div style="display:grid;gap:1rem">
        <p class="eyebrow">Los seis barrios</p>
        <h2 style="font-size:clamp(1.6rem,3vw,2.2rem)">Dos de renta alta, dos de renta media y dos de renta baja</h2>
        <p>Los mapas de contagios y los de vulnerabilidad no coincidieron: la ciudad improvisó otros mapas. Elige un barrio para leer su capítulo, sus viñetas y las voces que lo acompañan.</p>
        ${barrioList()}
      </div>
    </div></section>
    <section><div class="wrap split">
      <div class="prose no-drop">${paras(C.meta.blurb)}</div>
      <div class="buy">
        <p class="eyebrow" style="color:inherit;opacity:.7">El libro impreso</p>
        <h2>Publicado por ${esc(C.meta.publisher)} en ${C.meta.year}</h2>
        <p style="margin:0">La versión electrónica está en acceso abierto con licencia ${esc(C.meta.license)}. El libro en papel se puede comprar en la web de la editorial.</p>
        <a class="btn" href="${C.meta.publisher_url}" target="_blank" rel="noopener">Comprar o descargar en ${esc(C.meta.publisher)}</a>
        <a href="#sobre" style="font-family:var(--f-ui)">Créditos, ISBN y cómo citar</a>
      </div>
    </div></section>`;
  };
  function modeCard(href, img, t, p) {
    return `<a class="mode-card" href="${href}"><div class="pic"><img src="${img}" loading="lazy" alt=""></div><div class="txt"><h3>${t}</h3><p>${p}</p></div></a>`;
  }
  function barrioList() {
    return `<ul class="barrio-list">${C.chapters.map(c => `<li><a href="#barrio-${c.id}"><span class="num">${c.num}</span><span><b>${esc(c.barrio)}</b><small>${esc(c.distrito)} · cap. ${c.num}, ${esc(c.title)}</small></span>${rentaTag(c.renta)}</a></li>`).join('')}</ul>`;
  }
  function spotsHtml(m, labels, only) {
    const sp = Object.entries(m.spots).filter(([id]) => !only || id === only).map(([id, [x, y]]) => {
      const c = BY.chapter[id];
      return `<button class="spot" style="left:${x}%;top:${y}%" data-barrio="${id}" aria-label="${esc(c.barrio)}: abrir el barrio"><b aria-hidden="true">${c.num}</b><span>${esc(c.barrio)}</span></button>`;
    }).join('');
    return `<img src="${m.img}" width="1700" height="2300" alt="${esc(m.title)}. ${esc(m.text)}">${sp}`;
  }

  V.barrios = () => `
    <section><div class="wrap">
      <p class="eyebrow">Recorrido por barrios</p>
      <div class="section-title"><h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800">Seis barrios, seis maneras de responder</h1></div>
      <p style="max-width:var(--measure)">Cada capítulo cede el protagonismo a un barrio. Aquí puedes leerlos seguidos, con sus viñetas y los testimonios del interludio que los acompaña.</p>
      <div class="modes-grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr))">
        ${C.chapters.map(c => `<a class="mode-card" href="#barrio-${c.id}"><div class="pic" style="aspect-ratio:16/7"><img src="${c.hero}" loading="lazy" alt="" style="object-position:center"></div><div class="txt"><p class="eyebrow">Capítulo ${c.num} · ${esc(c.distrito)}</p><h3 style="font-size:1.5rem">${esc(c.barrio)}</h3><p>${esc(c.lead)}</p><p>${rentaTag(c.renta)}</p></div></a>`).join('')}
      </div>
    </div></section>`;

  V.barrio = (id) => {
    const c = BY.chapter[id]; if (!c) return V.notfound();
    const i = C.chapters.indexOf(c), prev = C.chapters[i - 1], next = C.chapters[i + 1];
    const notes = [...new Set(c.paras.flatMap(p => [...p.t.matchAll(/\[\^(\d+)\]/g)].map(m => +m[1])))];
    const vs = c.vignettes.map(v => BY.vignette[v]);
    const themes = c.themes.map(t => BY.theme[t]);
    return `
    <div class="chap-hero"><img src="${c.hero}" alt="Ilustración panorámica de ${esc(c.nombre_largo)} (${esc(c.distrito)}), apertura del capítulo ${c.num}."></div>
    <div class="wrap">
      <header class="chap-head">
        <div class="kicker"><span class="num">${c.num}</span><span class="eyebrow">Capítulo ${c.num} · ${esc(c.title)}</span>${rentaTag(c.renta)}</div>
        <h1>${esc(c.nombre_largo)}</h1>
        <p class="muted" style="font-family:var(--f-ui);margin:0">Distrito de ${esc(c.distrito)}</p>
        <p class="lead">${esc(c.lead)}</p>
        <div class="facts">${c.datos.map(([b, s]) => `<div class="fact"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>
      </header>
      <div class="reading" style="padding-block:2rem">
        <article class="prose">${paras(c.paras)}</article>
        <aside>
          <div class="mapbox no-labels">${spotsHtml(C.maps[0], false, c.id)}</div>
          <div class="card mini-links">
            <a href="#leer-${c.opener}">Leer el capítulo en el libro (págs. ${bookPage(c.opener)}–${bookPage(c.pages[c.pages.length - 1])})</a>
            <a href="#mapas">Ver ${esc(c.distrito)} en los mapas</a>
            ${themes.map(t => `<a href="#tema-${t.id}">Interludio: ${esc(t.title)}</a>`).join('')}
          </div>
          ${notes.length ? `<div class="card"><h3>Datos y fuentes de este capítulo</h3><ul>${notes.map(n => `<li><a href="#nota-${n}">Nota ${n}</a>: ${md(BY.note[n].t.length > 260 ? BY.note[n].t.slice(0, 250).replace(/\s\S*$/, '') + '…' : BY.note[n].t)}</li>`).join('')}</ul></div>` : ''}
        </aside>
      </div>
      <section style="padding-top:1rem">
        <div class="section-title"><h2>Viñetas de ${esc(c.barrio)}</h2></div>
        <div class="vstrip" style="margin-top:1.5rem">${vs.map(v => vigneBlock(v, true)).join('')}</div>
      </section>
      <section>
        <div class="section-title"><h2>Voces del interludio</h2></div>
        <div class="tgrid" style="margin-top:1.2rem">${themes.map(themeCard).join('')}</div>
        <nav class="pager" aria-label="Otros barrios">
          ${prev ? `<a href="#barrio-${prev.id}"><small>← Capítulo ${prev.num}</small><b>${esc(prev.barrio)}</b></a>` : `<a href="#introduccion"><small>← Antes</small><b>Introducción</b></a>`}
          ${next ? `<a href="#barrio-${next.id}"><small>Capítulo ${next.num} →</small><b>${esc(next.barrio)}</b></a>` : `<a href="#conclusiones"><small>Después →</small><b>Conclusiones</b></a>`}
        </nav>
      </section>
    </div>`;
  };

  function vigneBlock(v, link) {
    const two = v.pages.length > 1;
    return `<figure class="vigne" style="margin:0;${two ? 'grid-column:1/-1' : ''}">
      <h3>${link ? `<a href="#vineta-${v.id}" style="text-decoration:none">${esc(v.title)}</a>` : esc(v.title)}</h3>
      <div class="vpages ${two ? 'two' : 'one'}">${v.pages.map(n => pageImg(n, `Viñeta «${v.title}», página ${bookPage(n)}`)).join('')}</div>
      <details class="trans"><summary>Leer el texto de la viñeta</summary><ol>${v.text.map(t => `<li>${esc(t)}</li>`).join('')}</ol><p class="muted" style="margin:.5rem 0 0;font-size:.9rem">Transcripción de los rótulos y bocadillos. Algunos títulos dibujados a mano solo aparecen en la imagen.</p></details>
    </figure>`;
  }

  V.vinetas = () => `
    <section><div class="wrap">
      <p class="eyebrow">Recorrido por viñetas</p>
      <h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800">Las viñetas</h1>
      <p style="max-width:var(--measure)">Colchones, hojas de cálculo, cestas, bolsas con logos que enfurecen, archivos y guías en papel: las cosas que dieron forma a la escala comunitaria del confinamiento.</p>
      <div class="vgrid" style="margin-top:2rem">
        ${C.vignettes.map(v => { const c = BY.chapter[v.chapter]; return `<a class="vcard" href="#vineta-${v.id}"><div class="pic">${pageImg(v.pages[0], '')}</div><span class="t">${esc(v.title)}</span><small>${esc(c.barrio)} · cap. ${c.num}${v.pages.length > 1 ? ' · doble página' : ''}</small></a>`; }).join('')}
      </div>
    </div></section>`;

  V.vineta = (id) => {
    const v = BY.vignette[id]; if (!v) return V.notfound();
    const i = C.vignettes.indexOf(v), prev = C.vignettes[i - 1], next = C.vignettes[i + 1];
    const c = BY.chapter[v.chapter];
    return `<section class="vview"><div class="wrap" style="display:grid;gap:1.2rem">
      <div class="kicker" style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;font-family:var(--f-ui)"><a class="tag" href="#vinetas">← Todas las viñetas</a><a class="tag" href="#barrio-${c.id}">${esc(c.barrio)} · cap. ${c.num}</a><a class="tag" href="#leer-${v.pages[0]}">Página ${bookPage(v.pages[0])} del libro</a></div>
      ${vigneBlock(v, false)}
      <nav class="pager" aria-label="Otras viñetas">
        ${prev ? `<a href="#vineta-${prev.id}"><small>← Anterior</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a href="#vineta-${next.id}"><small>Siguiente →</small><b>${esc(next.title)}</b></a>` : ''}
      </nav>
    </div></section>`;
  };

  function themeCard(t) {
    return `<a class="tcard" href="#tema-${t.id}"><p class="eyebrow">Interludio · ${esc(BY.chapter[t.chapter].barrio)}</p><h3>${esc(t.title)}</h3><p>${esc(t.sub)}</p><div class="faces">${t.quotes.map(q => q.avatar ? `<img src="${q.avatar}" alt="" loading="lazy">` : '').join('')}</div><small style="font-family:var(--f-ui)">${t.quotes.length} testimonios</small></a>`;
  }
  const placeLink = (place) => {
    const c = C.chapters.find(c => plainNorm(place).includes(plainNorm(c.barrio)) || plainNorm(place).includes(plainNorm(c.distrito)));
    return c ? `<a class="tag" href="#barrio-${c.id}">${esc(place)}</a>` : `<span class="tag">${esc(place)}</span>`;
  };
  function quoteHtml(q, theme, hl) {
    let body = q.paras.map(p => `<p>${md(p)}</p>`).join('');
    if (hl) body = body.replace(new RegExp(`(${hl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>');
    return `<figure class="quote" style="margin:0"><blockquote class="bubble" style="margin:0">${body}</blockquote>${q.avatar ? `<img src="${q.avatar}" alt="" loading="lazy">` : '<span></span>'}
      <figcaption class="who"><b>${esc(q.role)}</b>${q.place ? placeLink(q.place) : ''}${theme ? `<a class="tag" href="#tema-${theme.id}">${esc(theme.title)}</a>` : ''}<a class="tag" href="#leer-${q.p}">pág. ${bookPage(q.p)}</a></figcaption></figure>`;
  }

  V.temas = () => `
    <section><div class="wrap">
      <p class="eyebrow">Recorrido por temas</p>
      <h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800">Temas y voces</h1>
      <p style="max-width:var(--measure)">Entre capítulo y capítulo, el libro abre un interludio con testimonios, observaciones y análisis en las voces de sus protagonistas.</p>
      <p><a class="btn" href="#voces">Escuchar todas las voces</a></p>
      <div class="tgrid" style="margin-top:2rem">${C.themes.map(themeCard).join('')}</div>
    </div></section>`;

  V.tema = (id) => {
    const t = BY.theme[id]; if (!t) return V.notfound();
    const i = C.themes.indexOf(t), prev = C.themes[i - 1], next = C.themes[i + 1];
    return `<div class="theme-page"><section><div class="wrap">
      <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:1rem"><a class="tag" href="#temas">← Todos los temas</a><a class="tag" href="#barrio-${t.chapter}">Tras el capítulo de ${esc(BY.chapter[t.chapter].barrio)}</a><a class="tag" href="#leer-${t.pages[0]}">Págs. ${bookPage(t.pages[0])}–${bookPage(t.pages[t.pages.length - 1])}</a></div>
      <h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800;margin-bottom:1rem">${esc(t.title)}</h1>
      <div class="prose no-drop" style="max-width:var(--measure);font-size:1.2rem">${paras(t.paras)}</div>
      <div class="quotes" style="margin-top:2.5rem">${t.quotes.map(q => quoteHtml(q, null)).join('')}</div>
      <nav class="pager" aria-label="Otros temas">
        ${prev ? `<a href="#tema-${prev.id}"><small>← Anterior</small><b>${esc(prev.title)}</b></a>` : '<span></span>'}
        ${next ? `<a href="#tema-${next.id}"><small>Siguiente →</small><b>${esc(next.title)}</b></a>` : ''}
      </nav>
    </div></section></div>`;
  };

  const ROLES = [['todas', 'Todas'], ['vecinal', 'Vecinas y vecinos'], ['social', 'Trabajadoras sociales'], ['parroco', 'Párrocos']];
  const roleOf = q => /Párroco/.test(q.role) ? 'parroco' : /Trabajadora social/.test(q.role) ? 'social' : 'vecinal';
  let vocesState = { role: 'todas', q: '' };
  V.voces = () => `<div class="theme-page"><section><div class="wrap">
      <p class="eyebrow">Recorrido por voces</p>
      <h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800">Todas las voces</h1>
      <div class="filters" role="group" aria-label="Filtrar testimonios">
        ${ROLES.map(([k, l]) => `<button class="chip" data-role="${k}" aria-pressed="${vocesState.role === k}">${l}</button>`).join('')}
        <label class="visually-hidden" for="vq">Buscar en los testimonios</label>
        <input id="vq" class="search" type="search" placeholder="Buscar: despensa, teléfono, datos…" value="${esc(vocesState.q)}">
      </div>
      <p id="vcount" class="muted" style="font-family:var(--f-ui)"></p>
      <div id="vlist" class="quotes"></div>
    </div></section></div>`;
  function renderVoces() {
    const list = $('#vlist'); if (!list) return;
    const q = plainNorm(vocesState.q.trim());
    const all = C.themes.flatMap(t => t.quotes.map(x => [x, t]));
    const res = all.filter(([x]) => (vocesState.role === 'todas' || roleOf(x) === vocesState.role) &&
      (!q || plainNorm(x.paras.join(' ') + ' ' + x.role + ' ' + x.place).includes(q)));
    $('#vcount').textContent = `${res.length} de ${all.length} testimonios`;
    list.innerHTML = res.map(([x, t]) => quoteHtml(x, t, /^[a-záéíóúñü ]{3,}$/i.test(vocesState.q.trim()) ? vocesState.q.trim() : '')).join('') || '<p>No hay testimonios con ese filtro.</p>';
  }

  // ---------------------------------------------------------------- mapas
  let mapState = { id: 'mapa-barrios', compare: false };
  V.mapas = (id) => {
    if (id && BY.map[id]) mapState.id = id;
    const m = BY.map[mapState.id];
    const cmp = mapState.compare;
    const other = BY.map[m.id === 'anexo-1' ? 'anexo-2' : 'anexo-1'];
    return `<section><div class="wrap">
      <p class="eyebrow">Recorrido por mapas</p>
      <h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800;margin-bottom:1.2rem">Mapas</h1>
      <div class="maptabs" role="tablist" aria-label="Mapas del libro">
        ${C.maps.map(x => `<button class="chip" role="tab" data-map="${x.id}" aria-selected="${x.id === m.id}" aria-pressed="${x.id === m.id}">${esc(x.title.replace(/\..*$/, ''))}</button>`).join('')}
        <button class="chip" id="cmpBtn" aria-pressed="${cmp}">Comparar vulnerabilidad y contagios</button>
      </div>
      ${cmp ? `<div class="map-layout compare">
          <figure style="margin:0;display:grid;gap:.5rem"><div class="mapbox big annex" data-map="anexo-1">${spotsHtml(BY.map['anexo-1'], true)}</div><figcaption style="font-family:var(--f-ui)"><b>Anexo I.</b> Índice de vulnerabilidad (2018)</figcaption></figure>
          <figure style="margin:0;display:grid;gap:.5rem"><div class="mapbox big annex" data-map="anexo-2">${spotsHtml(BY.map['anexo-2'], true)}</div><figcaption style="font-family:var(--f-ui)"><b>Anexo II.</b> Casos de COVID-19 (febrero-junio de 2020)</figcaption></figure>
        </div>
        <p style="max-width:var(--measure);margin-top:1.5rem">Los modelos epidemiológicos predecían que los barrios más vulnerables serían los más afectados. Compara: Villaverde, en lo más alto de la vulnerabilidad, quedó entre los distritos con menos casos; Tetuán y Moratalaz, con vulnerabilidad media, encabezaron los contagios. <a href="#introduccion">Lo explica la introducción</a>.</p>`
      : `<div class="map-layout">
        <div class="mapbox big ${m.id === 'mapa-barrios' ? 'no-labels' : 'annex'}" data-map="${m.id}">${spotsHtml(m, true)}</div>
        <div class="map-info">
          <p class="eyebrow">${esc(m.sub)}</p>
          <h2>${esc(m.title)}</h2>
          <p style="margin:0">${esc(m.text)}</p>
          ${m.sources.length ? `<div><h3 style="font-size:1rem;margin-bottom:.4rem">Fuentes y datos originales</h3><ul class="src">${m.sources.map(s => s.url ? `<li><a href="${s.url}" target="_blank" rel="noopener">${esc(s.label)}</a></li>` : `<li class="nolink">${esc(s.label)}</li>`).join('')}</ul></div>` : ''}
          <p class="muted" style="font-family:var(--f-ui);font-size:.95rem;margin:0">${m.id === 'mapa-barrios' ? 'Pulsa un barrio para abrirlo.' : 'Los números marcan los distritos de los seis barrios estudiados; púlsalos para abrir cada barrio.'} <a href="#leer-${m.page}">Ver esta lámina en el libro</a>.</p>
        </div>
      </div>`}
      <section id="datos" style="padding-bottom:0">
        <h2 style="font-size:1.6rem;margin-bottom:.4rem">Datos y fuentes citados en el libro</h2>
        <p class="muted" style="max-width:var(--measure)">Bases de datos, informes y cuadros de mando de los que salen las cifras de los capítulos y de los anexos.</p>
        <ul class="src" style="max-width:48rem;margin-top:1rem">${C.datasets.map(d => `<li><a href="${d.url}" target="_blank" rel="noopener">${esc(d.label)}</a>${d.notes.length ? ` <span class="muted">(${d.notes.map(n => `<a href="#nota-${n}">n. ${n}</a>`).join(', ')})</span>` : ''}</li>`).join('')}</ul>
      </section>
    </div></section>`;
  };
  function spotPop(btn) {
    $('.pop')?.remove(); document.querySelectorAll('.spot.on').forEach(s => s.classList.remove('on'));
    const c = BY.chapter[btn.dataset.barrio], box = btn.closest('.mapbox');
    const vs = c.vignettes.map(v => BY.vignette[v]);
    btn.classList.add('on');
    const p = document.createElement('div'); p.className = 'pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', c.barrio);
    p.innerHTML = `<button class="x" aria-label="Cerrar">×</button><span class="eyebrow">Capítulo ${c.num} · ${esc(c.distrito)}</span><b>${esc(c.barrio)}</b><span>${esc(c.lead)}</span>
      <a href="#barrio-${c.id}">Abrir el barrio →</a><span class="muted" style="font-size:.9rem">Viñetas: ${vs.map(v => `<a href="#vineta-${v.id}">${esc(v.title)}</a>`).join(', ')}</span>`;
    box.appendChild(p);
    const x = parseFloat(btn.style.left), y = parseFloat(btn.style.top);
    p.style.left = `clamp(8px, calc(${x}% - ${p.offsetWidth / 2}px), calc(100% - ${p.offsetWidth + 8}px))`;
    p.style.top = y > 60 ? `calc(${y}% - ${p.offsetHeight + 34}px)` : `calc(${y}% + 40px)`;
    p.querySelector('.x').addEventListener('click', () => { p.remove(); btn.classList.remove('on'); btn.focus(); });
    p.querySelector('a').focus({ preventScroll: true });
  }
  main.addEventListener('click', e => {
    const s = e.target.closest('.spot'); if (s) { e.preventDefault(); spotPop(s); return; }
    const tab = e.target.closest('[data-map].chip');
    if (tab) { mapState = { id: tab.dataset.map, compare: false }; if (location.hash.slice(1) === tab.dataset.map) rerender(); else location.hash = tab.dataset.map; return; }
    if (e.target.closest('#cmpBtn')) { mapState.compare = !mapState.compare; rerender(); return; }
    const chip = e.target.closest('.chip[data-role]'); if (chip) { vocesState.role = chip.dataset.role; document.querySelectorAll('.chip[data-role]').forEach(b => b.setAttribute('aria-pressed', b === chip)); renderVoces(); }
  });
  main.addEventListener('input', e => { if (e.target.id === 'vq') { vocesState.q = e.target.value; renderVoces(); } });

  // ---------------------------------------------------------------- lector
  let R = { n: 10, spread: null, text: false, thumbs: false };
  const readable = () => C.pages.map(p => p.n);
  function spreadOf(n) {
    // las páginas pares del libro (impares del PDF) van a la izquierda
    if (n === 1 || n === C.pages[C.pages.length - 1].n) return [n];
    const l = n % 2 === 1 ? n : n - 1, r = l + 1;
    return [l, r].filter(x => BY.page[x]);
  }
  const wide = () => matchMedia('(min-width: 900px)').matches;
  V.leer = (n) => {
    const ns = readable();
    n = +n || R.n; if (!BY.page[n]) n = ns.find(x => x >= n) || ns[0];
    R.n = n; store.set('pagina', n);
    if (R.spread === null) R.spread = wide();
    const shown = R.spread ? spreadOf(n) : [n];
    const first = shown[0], last = shown[shown.length - 1];
    const idx = ns.indexOf(first), idxL = ns.indexOf(last);
    const prevN = idx > 0 ? ns[idx - 1] : null, nextN = idxL < ns.length - 1 ? ns[idxL + 1] : null;
    const pg = BY.page[n];
    const sec = pg.sec ? secInfo(pg.sec) : null;
    const tocOpts = C.toc.map(([id, l, p]) => `<option value="${p}" ${sectionStart(n) === p ? 'selected' : ''}>${esc(l)} · ${bookPage(p)}</option>`).join('');
    const label = shown.map(x => BY.page[x].label).join('–');
    return `<div class="reader"><div class="wrap" style="width:100%">
      <div class="rbar" role="toolbar" aria-label="Lector">
        <button class="ibtn" data-go="${prevN || ''}" ${prevN ? '' : 'disabled'} aria-label="Página anterior">←</button>
        <span class="plabel" aria-live="polite">${/^\d/.test(label) ? 'Pág. ' : ''}${label}</span>
        <button class="ibtn" data-go="${nextN || ''}" ${nextN ? '' : 'disabled'} aria-label="Página siguiente">→</button>
        <label class="visually-hidden" for="toc">Ir a la sección</label>
        <select id="toc"><option value="1">Cubierta</option>${tocOpts}</select>
        <span class="sp"></span>
        <button class="ibtn" id="rSpread" aria-pressed="${R.spread}">Doble página</button>
        <button class="ibtn" id="rText" aria-pressed="${R.text}">Texto</button>
        <button class="ibtn" id="rThumbs" aria-pressed="${R.thumbs}">Miniaturas</button>
      </div>
      ${sec ? `<div class="rctx"><span class="muted">Estás en</span><a class="tag" href="#${sec.href}">${esc(sec.label)}</a>${sec.extra || ''}</div>` : ''}
      ${R.thumbs ? thumbsHtml(shown) : `
      <div class="stage ${shown.length > 1 ? 'spread' : ''}" id="stage">
        ${shown.map(x => pageImg(x, `Página ${BY.page[x].label} del libro`, `data-side="${x === first && shown.length > 1 ? 'l' : 'r'}" loading="eager"`)).join('')}
      </div>
      ${R.text ? `<div class="ptext">${shown.map(x => `<p class="eyebrow">Página ${BY.page[x].label}</p><p>${md(BY.page[x].text || 'Página sin texto: ilustración.')}</p>`).join('')}</div>` : ''}`}
    </div></div>`;
  };
  function sectionStart(n) { let s = 1; for (const [, , p] of C.toc) if (p <= n) s = p; return s; }
  function secInfo(sec) {
    if (sec.startsWith('barrio-')) { const c = BY.chapter[sec.slice(7)]; return { href: sec, label: `Capítulo ${c.num} · ${c.barrio}` }; }
    if (sec.startsWith('tema-')) { const t = BY.theme[sec.slice(5)]; return { href: sec, label: `Interludio · ${t.title}` }; }
    const map = { introduccion: 'Introducción', conclusiones: 'Conclusiones', 'entre-bambalinas': 'Entre bambalinas', mapas: 'Anexos: mapas', autores: 'Biografías', notas: 'Notas' };
    return { href: sec, label: map[sec] || sec };
  }
  function thumbsHtml(shown) {
    const rows = Math.ceil(C.pages.length / 10);
    return `<div class="thumbs">${C.pages.map((p, i) => { const col = i % 10, row = Math.floor(i / 10);
      return `<button data-go="${p.n}" class="${shown.includes(p.n) ? 'cur' : ''}" aria-label="Ir a ${esc(p.label)}"><span class="th" style="background-size:1000% ${rows * 100}%;background-position:${col / 9 * 100}% ${rows > 1 ? row / (rows - 1) * 100 : 0}%"></span>${esc(p.label)}</button>`; }).join('')}</div>`;
  }
  main.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g && g.dataset.go) { R.thumbs = false; location.hash = 'leer-' + g.dataset.go; return; }
    if (e.target.id === 'rSpread') { R.spread = !R.spread; store.set('doble', R.spread ? '1' : '0'); rerender(); }
    if (e.target.id === 'rText') { R.text = !R.text; rerender(); }
    if (e.target.id === 'rThumbs') { R.thumbs = !R.thumbs; rerender(); }
    const img = e.target.closest('#stage img');
    if (img) {
      const b = img.getBoundingClientRect(), single = img.parentElement.children.length === 1;
      const back = single ? (e.clientX - b.left) < b.width / 2 : img.dataset.side === 'l';
      navReader(back ? -1 : 1);
    }
  });
  main.addEventListener('change', e => { if (e.target.id === 'toc') location.hash = 'leer-' + e.target.value; });
  function navReader(d) {
    const btns = document.querySelectorAll('.rbar [data-go]'); const b = btns[d < 0 ? 0 : 1];
    if (b && b.dataset.go) location.hash = 'leer-' + b.dataset.go;
  }
  document.addEventListener('keydown', e => {
    if (!document.querySelector('.reader') || e.target.closest('input,select,textarea')) return;
    if (e.key === 'ArrowLeft') navReader(-1); if (e.key === 'ArrowRight') navReader(1);
  });
  let touchX = null;
  main.addEventListener('pointerdown', e => { if (e.target.closest('#stage')) touchX = e.clientX; });
  main.addEventListener('pointerup', e => { if (touchX !== null && Math.abs(e.clientX - touchX) > 60) { navReader(e.clientX < touchX ? 1 : -1); touchX = null; e.preventDefault(); } else touchX = null; });

  // ---------------------------------------------------------------- textos, notas, autores, sobre
  V.texto = (id) => {
    const s = BY.section[id];
    return `<div class="wrap">
      <header class="text-hero"><div><p class="eyebrow">Págs. ${bookPage(s.pages[0])}–${bookPage(s.pages[s.pages.length - 1])} · <a href="#leer-${s.pages[0]}">ver en el libro</a></p><h1>${esc(s.title)}</h1></div><img src="${s.hero}" alt=""></header>
      <div class="reading" style="padding-bottom:3rem"><article class="prose">${paras(s.paras)}</article>
      <aside><div class="card mini-links">${id === 'introduccion' ? `<a href="#barrios">Empezar por los barrios</a><a href="#mapas">Ver los mapas de la introducción</a>` : ''}${id === 'conclusiones' ? `<a href="#barrio-san-cristobal">Volver a San Cristóbal</a><a href="#mapa-anexo-3b">Anexo III: el territorio transformado</a>` : ''}${id === 'entre-bambalinas' ? `<a href="#autores">Autores</a><a href="#mapas">Mapas y datos</a>` : ''}<a href="#notas">Todas las notas</a></div></aside></div>
    </div>`;
  };
  V.notas = () => `<div class="wrap" style="padding-block:2.5rem 3rem">
      <p class="eyebrow">Anexos</p><h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800;margin-bottom:.4rem">Notas</h1>
      <p class="muted" style="font-family:var(--f-ui);margin-bottom:2rem">${C.notes.length} notas. <a href="#bibliografia">Ver la bibliografía ordenada</a>.</p>
      <ol class="notes-list">${C.notes.map(n => { const w = BY.noteWhere[n.n]; return `<li id="nota-${n.n}"><span class="n">${n.n}</span><div>${md(n.t)}${w ? `<div class="back"><a href="#${w.href}">← ${esc(w.label)}</a></div>` : ''}</div></li>`; }).join('')}</ol>
    </div>`;
  V.bibliografia = () => `<div class="wrap" style="padding-block:2.5rem 3rem">
      <p class="eyebrow">Anexos</p><h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800;margin-bottom:.4rem">Bibliografía</h1>
      <p class="muted" style="font-family:var(--f-ui);margin-bottom:2rem">Obras citadas en las notas, en orden alfabético. Las fuentes estadísticas están en <a href="#mapas">Mapas y datos</a>.</p>
      <ul class="biblio">${C.bibliography.map(b => `<li>${md(b)}</li>`).join('')}</ul>
    </div>`;
  V.autores = () => `<div class="wrap" style="padding-block:2.5rem 3rem;display:grid;gap:2.5rem">
      <div><p class="eyebrow">Biografías</p><h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800">Autores</h1></div>
      <div class="authors">${C.authors.map(a => `<article class="author"><img src="${a.img}" alt="Retrato dibujado de ${esc(a.name)}"><div><p class="eyebrow">${esc(a.role)}</p><h2>${esc(a.name)}</h2><p>${md(a.bio)}</p></div></article>`).join('')}</div>
      <div class="card" style="max-width:48rem"><h3>Equipo de investigación</h3><p style="margin:0">${C.team.map(esc).join(', ')}. Mapas de solidaridad vecinal elaborados por la Unidad de Sistemas de Información Geográfica y Humanidades Digitales del CCHS-CSIC (Lourdes Martín-Forero Morente).</p></div>
    </div>`;
  V.sobre = () => {
    const m = C.meta;
    return `<div class="wrap" style="padding-block:2.5rem 3rem;display:grid;gap:2rem">
      <div><p class="eyebrow">Sobre el libro</p><h1 style="font-size:clamp(2.2rem,5vw,3.6rem);font-weight:800">${esc(m.title)}</h1></div>
      <div class="split">
        <div style="display:grid;gap:1.5rem">
          <div class="prose no-drop">${paras(m.blurb)}</div>
          <div><h2 style="font-size:1.2rem;margin-bottom:.5rem">Cómo citar</h2><div class="cite"><p id="citeTxt">${md(m.cite)}</p><button class="ibtn" id="copyCite">Copiar</button></div></div>
          <p style="margin:0">${esc(m.funding)}</p>
        </div>
        <div style="display:grid;gap:1.5rem">
          <div class="buy"><h2>Comprar o descargar</h2><p style="margin:0">El libro en papel y la versión electrónica en acceso abierto están en la web de ${esc(m.publisher)}.</p><a class="btn" href="${m.publisher_url}" target="_blank" rel="noopener">Ir a ${esc(m.publisher)}</a></div>
          <dl class="meta">
            <dt>Textos</dt><dd>${esc(m.author)}</dd><dt>Ilustraciones</dt><dd>${esc(m.illustrator)}</dd>
            <dt>Editorial</dt><dd>${esc(m.publisher)}, ${esc(m.place)}, ${m.year}</dd>
            <dt>ISBN</dt><dd>${m.isbn}</dd><dt>e-ISBN</dt><dd>${m.eisbn}</dd><dt>NIPO</dt><dd>${m.nipo}</dd><dt>e-NIPO</dt><dd>${m.enipo}</dd><dt>Depósito legal</dt><dd>${m.dl}</dd>
            <dt>Licencia</dt><dd><a href="${m.license_url}" target="_blank" rel="noopener">${esc(m.license)}</a></dd>
            ${m.credits.map(c => { const [k, v] = c.split(': '); return `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`; }).join('')}
          </dl>
          <p class="muted" style="font-family:var(--f-ui);font-size:.95rem;margin:0">© CSIC, 2025 · © Alberto Corsín Jiménez · © Marcus Carús, por las ilustraciones. La licencia afecta solo al material original del libro.</p>
        </div>
      </div>
      <figure style="margin:0;justify-self:center;max-width:22rem"><img src="arte/voces.webp" alt="Retratos dibujados de las personas que dan voz al libro."><figcaption class="hand" style="text-align:center;font-size:1.6rem;margin-top:.6rem">Gracias a todos los que tejéis comunidad</figcaption></figure>
    </div>`;
  };
  main.addEventListener('click', e => {
    if (e.target.id !== 'copyCite') return;
    const txt = $('#citeTxt').textContent;
    navigator.clipboard?.writeText(txt).then(() => toast('Cita copiada'), () => { const r = document.createRange(); r.selectNodeContents($('#citeTxt')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('Selecciona y copia el texto'); });
  });
  V.notfound = () => `<div class="wrap" style="padding-block:4rem"><h1>No encontramos esa página</h1><p><a href="#inicio">Volver al inicio</a></p></div>`;

  // ---------------------------------------------------------------- router
  const NAV = { inicio: '', leer: 'leer', barrios: 'barrios', barrio: 'barrios', vinetas: 'vinetas', vineta: 'vinetas', temas: 'temas', tema: 'temas', voces: 'temas', mapas: 'mapas', mapa: 'mapas' };
  const TITLES = { leer: 'Leer', barrios: 'Barrios', vinetas: 'Viñetas', temas: 'Temas y voces', voces: 'Voces', mapas: 'Mapas', notas: 'Notas', bibliografia: 'Bibliografía', autores: 'Autores', sobre: 'Sobre el libro' };
  let lastKey = '';
  function route() {
    closePop();
    const h = decodeURIComponent(location.hash.slice(1)) || 'inicio';
    let html, nav = '', title = '';
    let m;
    if ((m = h.match(/^leer(?:-(\d+))?$/))) { html = V.leer(m[1]); nav = 'leer'; title = 'Leer'; }
    else if ((m = h.match(/^barrio-(.+)$/))) { html = V.barrio(m[1]); nav = 'barrios'; title = BY.chapter[m[1]]?.barrio; }
    else if ((m = h.match(/^vineta-(.+)$/))) { html = V.vineta(m[1]); nav = 'vinetas'; title = BY.vignette[m[1]]?.title; }
    else if ((m = h.match(/^tema-(.+)$/))) { html = V.tema(m[1]); nav = 'temas'; title = BY.theme[m[1]]?.title; }
    else if ((m = h.match(/^(?:mapa-)?(anexo-[\w-]+|mapa-barrios)$/))) { html = V.mapas(m[1]); nav = 'mapas'; title = 'Mapas'; }
    else if ((m = h.match(/^nota-(\d+)$/))) { html = V.notas(); nav = ''; title = 'Notas'; }
    else if (BY.section[h]) { html = V.texto(h); title = BY.section[h].title; }
    else if (V[h] && !['barrio', 'vineta', 'tema', 'texto', 'notfound'].includes(h)) { html = V[h](); nav = NAV[h] || ''; title = TITLES[h] || ''; }
    else if (h === 'datos') { html = V.mapas(); nav = 'mapas'; title = 'Datos'; }
    else html = V.notfound();
    main.innerHTML = html;
    document.querySelectorAll('.modes a').forEach(a => a.setAttribute('aria-current', a.dataset.nav === nav ? 'page' : 'false'));
    document.title = (title ? title + ' · ' : '') + 'Historia ilustrada del confinamiento';
    if (h === 'voces') renderVoces();
    const key = h.replace(/^leer-\d+$/, 'leer');
    if (m && /^nota-/.test(h)) { const el = document.getElementById(h); if (el) el.scrollIntoView({ block: 'center' }); }
    else if (h === 'datos') document.getElementById('datos')?.scrollIntoView();
    else if (key !== lastKey || !/^leer/.test(h)) window.scrollTo(0, 0);
    lastKey = key;
    if (!/^leer/.test(h)) main.focus({ preventScroll: true });
  }
  function rerender() { const y = window.scrollY; route(); window.scrollTo(0, y); }

  function index() {
    BY.chapter = {}; C.chapters.forEach(c => BY.chapter[c.id] = c);
    BY.vignette = {}; C.vignettes.forEach(v => BY.vignette[v.id] = v);
    BY.theme = {}; C.themes.forEach(t => BY.theme[t.id] = t);
    BY.map = {}; C.maps.forEach(m => BY.map[m.id] = m);
    BY.section = {}; C.sections.forEach(s => BY.section[s.id] = s);
    BY.page = {}; C.pages.forEach(p => BY.page[p.n] = p);
    BY.note = {}; C.notes.forEach(n => BY.note[n.n] = n);
    BY.noteWhere = {};
    const reg = (list, href, label) => list.forEach(p => [...(p.t || p).matchAll(/\[\^(\d+)\]/g)].forEach(m => BY.noteWhere[m[1]] = { href, label }));
    C.sections.forEach(s => reg(s.paras, s.id, s.title));
    C.chapters.forEach(c => reg(c.paras, 'barrio-' + c.id, `Capítulo ${c.num} · ${c.barrio}`));
    C.themes.forEach(t => reg(t.paras, 'tema-' + t.id, `Interludio · ${t.title}`));
    const d = store.get('doble'); if (d !== null) R.spread = d === '1';
  }

  fetch('content.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => {
    C = data; index(); route(); window.addEventListener('hashchange', route);
  }).catch(() => {
    main.innerHTML = '<div class="wrap" style="padding-block:4rem"><h1>No se pudo cargar el libro</h1><p>Si has abierto el archivo directamente desde tu ordenador, sírvelo con un servidor web local (ver la guía de publicación) o súbelo a GitHub Pages.</p></div>';
  });
})();
