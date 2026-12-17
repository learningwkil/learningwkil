/**
 * Generador del blog (sin dependencias). Uso, desde la carpeta del sitio:
 *
 *   node _herramientas/blog/generar.mjs
 *
 * Lee cada artículo de _herramientas/blog/articulos/*.html y escribe:
 *   - blog/<slug>/index.html   (página completa con menú, pie, datos para Google y artículos relacionados)
 *   - blog/index.html          (solo la parte entre <!-- POSTS:INICIO --> y <!-- POSTS:FIN -->)
 *   - sitemap.xml              (solo la parte entre <!-- BLOG:INICIO --> y <!-- BLOG:FIN -->)
 *
 * Cada artículo empieza con un comentario de datos:
 *   <!--meta
 *   {"slug":"...","title":"...","description":"...","category":"...","date":"AAAA-MM-DD",
 *    "lead":"...","cta":"...","featured":1}
 *   -->
 *   ...contenido HTML (usa las clases de plantillas/articulo.html: phrases, post-fix, post-tip, post-quiz)...
 *
 * "featured" (opcional, 1, 2, 3…) pone el artículo en "Empieza por aquí", en ese orden.
 */
import fs from "node:fs";
import path from "node:path";

const SITE = "https://learningwkil.com";
const ROOT = process.cwd();
const SRC = path.join(ROOT, "_herramientas", "blog", "articulos");

/** Orden y descripción de las categorías en la portada del blog. */
const CATEGORIES = [
  { name: "Errores comunes", id: "errores", text: "Lo que más nos cuesta a los hispanohablantes, explicado sin enredos." },
  { name: "Pronunciación", id: "pronunciacion", text: "Para que te entiendan a la primera." },
  { name: "Inglés para la vida real", id: "vida-real", text: "Viajes, restaurantes, conversaciones y entrevistas." },
  { name: "Tech English", id: "tech", text: "El inglés que se usa en equipos de tecnología." },
  { name: "Cultura pop y motivación", id: "cultura", text: "Series, redes y ganas de seguir." },
  { name: "Para papás", id: "papas", text: "Cómo acompañar el inglés de tus hijos." },
  { name: "Método y estudio", id: "metodo", text: "Cómo estudiar para avanzar de verdad." },
];

const WA = "https://wa.me/573194884943?text=Hola%20Kil%2C%20vi%20tu%20blog%20y%20quiero%20agendar%20mi%20primera%20clase%20gratis.";
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const longDate = (d) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} de ${MONTHS[m - 1]} de ${y}`;
};

function readArticles() {
  return fs
    .readdirSync(SRC)
    .filter((f) => f.endsWith(".html"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(SRC, f), "utf8");
      const m = raw.match(/^\s*<!--meta\s*([\s\S]*?)-->/);
      if (!m) throw new Error(`${f}: falta el bloque <!--meta ... -->`);
      const meta = JSON.parse(m[1]);
      for (const k of ["slug", "title", "description", "category", "date", "lead", "cta"]) if (!meta[k]) throw new Error(`${f}: falta "${k}"`);
      if (!CATEGORIES.some((c) => c.name === meta.category)) throw new Error(`${f}: categoría desconocida "${meta.category}"`);
      if (!/^[a-z0-9-]+$/.test(meta.slug)) throw new Error(`${f}: slug inválido`);
      if (meta.description.length > 160) console.warn(`  aviso: ${f} tiene una descripción larga (${meta.description.length} letras)`);
      const body = raw.slice(m[0].length).trim();
      const words = body.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
      return { ...meta, body, minutes: Math.max(3, Math.round(words / 160)) };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "es"));
}

const header = `  <a href="${WA}" target="_blank" rel="noopener" class="wa-float" aria-label="Escríbeme por WhatsApp"><i data-lucide="message-circle"></i></a>

  <header class="nav" id="top">
    <div class="wrap nav-row">
      <a href="/" class="brand" aria-label="Learning w' Kil, ir al inicio"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#0c180a"/><rect x="13" y="12" width="6.5" height="24" rx="1" fill="#86b25b"/><path d="M21.5 23.2 31.6 12h7.6L29.1 23.2Z" fill="#86b25b"/><path d="M21.5 24.8h7.6L39.2 36h-7.6Z" fill="#86b25b"/></svg><span>Learning w' Kil</span></a>
      <nav class="nav-links" aria-label="Menú principal">
        <a href="/#sobre-mi">Sobre mí</a>
        <a href="/#como-funciona">Cómo funciona</a>
        <a href="/#programas">Programas</a>
        <a href="/blog/">Blog</a>
        <a href="https://hub.learningwkil.com/login" class="nav-hub"><i data-lucide="log-in"></i> Alumnos</a>
        <a href="https://wa.me/573194884943?text=Hola%20Kil%2C%20quiero%20agendar%20mi%20primera%20clase%20gratis." target="_blank" rel="noopener" class="btn btn-forest btn-sm">Clase gratis</a>
      </nav>
      <button id="menu-toggle" type="button" class="menu-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobile-menu"><i data-lucide="menu"></i></button>
    </div>
    <div id="mobile-menu" class="wrap mobile-menu" hidden>
      <a href="/">Inicio</a>
      <a href="/#sobre-mi">Sobre mí</a>
      <a href="/#como-funciona">Cómo funciona</a>
      <a href="/#programas">Programas</a>
      <a href="/blog/">Blog</a>
      <a href="https://hub.learningwkil.com/login">Acceso alumnos (Study Hub)</a>
    </div>
  </header>`;

const footer = `  <footer class="footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a href="/" class="brand"><svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#0c180a"/><rect x="13" y="12" width="6.5" height="24" rx="1" fill="#86b25b"/><path d="M21.5 23.2 31.6 12h7.6L29.1 23.2Z" fill="#86b25b"/><path d="M21.5 24.8h7.6L39.2 36h-7.6Z" fill="#86b25b"/></svg><span>Learning w' Kil</span></a>
          <p class="footer-about">Clases de inglés online 1 a 1 con Kilvin Romero, desde Colombia. Don't forget to smile.</p>
        </div>
        <div>
          <h3>Programas</h3>
          <ul>
            <li><a href="/ingles-para-ninos/">Inglés para niños</a></li>
            <li><a href="/#programas">General English</a></li>
            <li><a href="/#programas">Plan Personalizado</a></li>
            <li><a href="/aviation-english/">Aviation English</a></li>
            <li><a href="/blog/">Blog</a></li>
          </ul>
        </div>
        <div>
          <h3>Contacto</h3>
          <ul>
            <li><a href="https://wa.me/573194884943" target="_blank" rel="noopener"><i data-lucide="phone"></i> +57 319 488 4943</a></li>
            <li><a href="mailto:learningwkil@gmail.com"><i data-lucide="mail"></i> learningwkil@gmail.com</a></li>
            <li><a href="https://instagram.com/learningw_kil" target="_blank" rel="noopener"><i data-lucide="instagram"></i> @learningw_kil</a></li>
            <li><a href="https://hub.learningwkil.com/login"><i data-lucide="log-in"></i> Study Hub (alumnos)</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>2026</span> Learning w' Kil · Hecho en Colombia</span>
        <a href="https://hub.learningwkil.com/privacidad">Privacidad</a>
      </div>
    </div>
  </footer>

  <script>
    document.addEventListener('DOMContentLoaded', function () {
      lucide.createIcons();
      var t = document.getElementById('menu-toggle'), m = document.getElementById('mobile-menu');
      function set(open) { m.hidden = !open; t.setAttribute('aria-expanded', String(open)); t.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
      t.addEventListener('click', function () { set(m.hidden); });
      m.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
      var nav = document.querySelector('.nav');
      window.addEventListener('scroll', function () { nav.classList.toggle('is-scrolled', window.scrollY > 10); }, { passive: true });
      document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
      // Botón "escuchar" de las frases en inglés (voz del navegador, solo voces en inglés)
      if ('speechSynthesis' in window) {
        var voice = null;
        function pick() { var v = speechSynthesis.getVoices().filter(function (x) { return /^en(-|_)/i.test(x.lang); }); voice = v.find(function (x) { return /en(-|_)US/i.test(x.lang); }) || v[0] || null; }
        pick(); speechSynthesis.onvoiceschanged = pick;
        document.querySelectorAll('.phrases .en').forEach(function (p) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'say'; b.setAttribute('aria-label', 'Escuchar en inglés'); b.innerHTML = '<i data-lucide="volume-2"></i>';
          b.addEventListener('click', function () { if (!voice) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(p.textContent); u.voice = voice; u.lang = voice.lang; u.rate = 0.9; speechSynthesis.speak(u); });
          p.appendChild(b);
        });
        lucide.createIcons();
      }
      var items = document.querySelectorAll('.rise');
      if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { threshold: 0.12 });
      items.forEach(function (el) { io.observe(el); });
    });
  </script>`;

function card(a, headingTag = "h3") {
  return `          <a class="post-card rise" href="/blog/${a.slug}/">
            <p class="post-meta"><span class="post-tag">${esc(a.category)}</span> · ${a.minutes} min de lectura</p>
            <${headingTag}>${esc(a.title)}</${headingTag}>
            <p>${esc(a.description)}</p>
            <span class="post-more">Leer <i data-lucide="arrow-right"></i></span>
          </a>`;
}

function articlePage(a, all) {
  const url = `${SITE}/blog/${a.slug}/`;
  const base = a.seoTitle ?? a.title;
  const title = base.length <= 42 ? `${base} | Learning w' Kil` : base;
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.description,
    inLanguage: "es",
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    mainEntityOfPage: url,
    image: `${SITE}/Img/logo.jpg`,
    articleSection: a.category,
    author: { "@type": "Person", "@id": `${SITE}/#kil`, name: "Kilvin Romero" },
    publisher: { "@type": "EducationalOrganization", "@id": `${SITE}/#org`, name: "Learning w' Kil", url: `${SITE}/` },
    isPartOf: { "@id": `${SITE}/blog/#blog` },
  };
  const same = all.filter((x) => x.slug !== a.slug && x.category === a.category);
  const others = all.filter((x) => x.slug !== a.slug && x.category !== a.category);
  const related = [...same, ...others].slice(0, 3);
  return `<!DOCTYPE html>
<!-- Generado por _herramientas/blog/generar.mjs desde _herramientas/blog/articulos/${a.slug}.html. No lo edites aquí: edita el artículo y vuelve a generar. -->
<html lang="es">

<head>
  <meta charset="UTF-8">
  <!-- Google Analytics (solo en la página informativa, no en el Study Hub) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-J22J21S9X7"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-J22J21S9X7');</script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(a.description)}">
  <meta name="author" content="Kilvin Romero">
  <meta name="theme-color" content="#0c180a">
  <link rel="canonical" href="${url}">

  <meta property="og:type" content="article">
  <meta property="og:locale" content="es_CO">
  <meta property="og:site_name" content="Learning w' Kil">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(a.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/Img/logo.jpg">
  <meta name="twitter:card" content="summary">

  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="alternate icon" type="image/jpeg" href="/Img/logo.jpg">
  <link rel="apple-touch-icon" href="/Img/logo.jpg">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap"></noscript>
  <link rel="stylesheet" href="/styles.css">
  <script src="/icons.js" defer></script>
  <script>document.documentElement.classList.add('js');</script>
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>

<body>

${header}

  <main>
    <article>
      <section class="bg-ink hero hero-simple">
        <div class="wrap">
          <a href="/blog/" class="back fade"><i data-lucide="arrow-left"></i> Todos los artículos</a>
          <p class="eyebrow fade" style="margin-top:1.75rem">${esc(a.category)} · ${a.minutes} min de lectura</p>
          <h1 class="display post-title"><span class="line"><span>${esc(a.title)}</span></span></h1>
          <p class="lead fade">${esc(a.lead)}</p>
          <p class="post-byline fade">Por Kilvin Romero · <time datetime="${a.date}">${longDate(a.date)}</time></p>
        </div>
      </section>

      <section class="section bg-cream">
        <div class="wrap wrap-narrow prose">
${a.body
  .split("\n")
  .map((l) => (l.trim() ? "          " + l : ""))
  .join("\n")}
        </div>
      </section>
    </article>

    <section class="section bg-cream related">
      <div class="wrap">
        <p class="eyebrow">Sigue leyendo</p>
        <div class="posts" style="margin-top:1.25rem">
${related.map((r) => card(r)).join("\n")}
        </div>
      </div>
    </section>

    <section class="section bg-forest cta">
      <div class="wrap wrap-narrow">
        <p class="eyebrow">Primera clase gratis</p>
        <h2 class="display" style="margin-top:1rem">¿Lo practicamos <em>juntos?</em></h2>
        <p class="lead">${esc(a.cta)}</p>
        <div class="btns"><a href="${WA}" target="_blank" rel="noopener" class="btn btn-lime">Escribir por WhatsApp <span class="btn-ico"><i data-lucide="arrow-right"></i></span></a></div>
        <p class="note"><a href="/#programas">Ver los programas</a> · <a href="https://hub.learningwkil.com/ubicacion">Haz el test de nivel gratis</a></p>
      </div>
    </section>
  </main>

${footer}
</body>

</html>
`;
}

function postsBlock(all) {
  const featured = all.filter((a) => a.featured).sort((a, b) => a.featured - b.featured);
  const chips = CATEGORIES.filter((c) => all.some((a) => a.category === c.name))
    .map((c) => `<a href="#${c.id}">${esc(c.name)}</a>`)
    .join("\n          ");
  const sections = CATEGORIES.filter((c) => all.some((a) => a.category === c.name))
    .map(
      (c) => `        <section class="post-group" id="${c.id}" aria-labelledby="h-${c.id}">
          <div class="post-group-head">
            <h2 id="h-${c.id}">${esc(c.name)}</h2>
            <p>${esc(c.text)}</p>
          </div>
          <div class="posts">
${all
  .filter((a) => a.category === c.name)
  .map((a) => card(a))
  .join("\n")}
          </div>
        </section>`,
    )
    .join("\n\n");
  return `<!-- POSTS:INICIO (generado por _herramientas/blog/generar.mjs: no lo edites a mano) -->
        <nav class="post-chips" aria-label="Categorías del blog">
          ${chips}
        </nav>
${
  featured.length
    ? `
        <section class="post-group" aria-labelledby="h-destacados">
          <div class="post-group-head">
            <h2 id="h-destacados">Empieza por aquí</h2>
            <p>Los artículos que más les recomiendo a mis alumnos.</p>
          </div>
          <div class="posts">
${featured.map((a) => card(a)).join("\n")}
          </div>
        </section>
`
    : ""
}
${sections}
        <!-- POSTS:FIN -->`;
}

function replaceBetween(file, start, end, content) {
  const text = fs.readFileSync(file, "utf8");
  const i = text.indexOf(start);
  const j = text.indexOf(end);
  if (i < 0 || j < 0) throw new Error(`${path.basename(file)}: faltan las marcas ${start} / ${end}`);
  const lineStart = text.lastIndexOf("\n", i) + 1;
  fs.writeFileSync(file, text.slice(0, lineStart) + content + text.slice(j + end.length));
}

const all = readArticles();
const slugs = new Set();
for (const a of all) {
  if (slugs.has(a.slug)) throw new Error(`slug repetido: ${a.slug}`);
  slugs.add(a.slug);
  const dir = path.join(ROOT, "blog", a.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), articlePage(a, all));
}
replaceBetween(path.join(ROOT, "blog", "index.html"), "<!-- POSTS:INICIO", "<!-- POSTS:FIN -->", "        " + postsBlock(all).trimStart());
replaceBetween(
  path.join(ROOT, "sitemap.xml"),
  "<!-- BLOG:INICIO",
  "<!-- BLOG:FIN -->",
  `  <!-- BLOG:INICIO (generado) -->\n${all.map((a) => `  <url><loc>${SITE}/blog/${a.slug}/</loc><lastmod>${a.updated ?? a.date}</lastmod></url>`).join("\n")}\n  <!-- BLOG:FIN -->`,
);
console.log(`✔ ${all.length} artículos generados en blog/ (portada y sitemap actualizados).`);
