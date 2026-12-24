import { SITE_CONTENT } from '../data/content.js';
import { WORKS } from '../data/works.js';

const STORAGE_KEY = 'miriam-archive-lang';

const state = {
  lang: detectInitialLang(),
  group: 'all',
  theme: 'all',
  sort: 'featured',
  view: 'cards',
  search: '',
  activeWorkId: null,
  citationFormat: 'abnt',
};

function detectInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'pt' || queryLang === 'en') return queryLang;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    // Ignore storage restriction
  }

  const browserLang = (navigator.language || 'pt').toLowerCase();
  return browserLang.startsWith('pt') ? 'pt' : 'en';
}

function setLang(lang) {
  if (lang !== 'pt' && lang !== 'en') return;
  state.lang = lang;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage restriction
  }

  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState({}, '', url);

  renderAll();
}

function t() {
  return SITE_CONTENT[state.lang];
}

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getFilteredWorks() {
  const query = state.search.trim().toLowerCase();

  let list = WORKS.filter((work) => {
    if (state.group !== 'all' && work.group !== state.group) return false;
    if (state.theme !== 'all' && work.theme !== state.theme) return false;

    if (query) {
      const haystack = [
        work.titlePt,
        work.titleEn,
        work.publisher,
        work.city,
        work.year,
        work.collaborators || '',
        work.isbn || '',
        work.summaryPt,
        work.summaryEn,
        ...(work.tagsPt || []),
        ...(work.tagsEn || []),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  if (state.sort === 'yearAsc') {
    list = [...list].sort((a, b) => a.year - b.year || Number(a.catalogNumber) - Number(b.catalogNumber));
  } else if (state.sort === 'yearDesc') {
    list = [...list].sort((a, b) => b.year - a.year || Number(a.catalogNumber) - Number(b.catalogNumber));
  } else {
    list = [...list].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return Number(a.catalogNumber) - Number(b.catalogNumber);
    });
  }

  return list;
}

function renderStaticChrome() {
  const copy = t();
  document.title = copy.metaTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', copy.metaDescription);

  // Language buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.lang));
  });

  // Simple text bindings
  const bindings = {
    'skip-link': copy.skipToContent,
    'brand-eyebrow': copy.brandEyebrow,
    'brand-name': copy.brandName,
    'nav-biography': copy.nav.biography,
    'nav-theater': copy.nav.theater,
    'nav-themes': copy.nav.themes,
    'nav-works': copy.nav.works,
    'nav-archives': copy.nav.archives,
    'hero-eyebrow': copy.hero.eyebrow,
    'hero-name': copy.hero.name,
    'hero-dates': copy.hero.dates,
    'hero-lead': copy.hero.lead,
    'hero-cta-works': copy.hero.ctaWorks,
    'hero-cta-bio': copy.hero.ctaBio,
    'hero-portrait-caption': copy.hero.portraitCaption,
    'hero-quote': copy.hero.quote,
    'bio-index': copy.biography.index,
    'bio-title': copy.biography.title,
    'bio-intro': copy.biography.intro,
    'bio-affiliations-title': copy.biography.affiliationsTitle,
    'dossier-title': copy.biography.photoDossier.title,
    'dossier-credit': copy.biography.photoDossier.credit,
    'theater-index': copy.theater.index,
    'theater-title': copy.theater.title,
    'theater-intro': copy.theater.intro,
    'theater-stage-fig': copy.theater.stageFig,
    'theater-stage-caption': copy.theater.stageCaption,
    'theater-dedication-quote': copy.theater.dedicationQuote,
    'theater-dedication-cite': copy.theater.dedicationCite,
    'playbill-kicker': copy.theater.playbillKicker,
    'playbill-heading': copy.theater.playbillHeading,
    'theater-dossier-title': copy.theater.scrapbookDossier.title,
    'theater-dossier-credit': copy.theater.scrapbookDossier.credit,
    'themes-index': copy.themesSection.index,
    'themes-title': copy.themesSection.title,
    'themes-intro': copy.themesSection.intro,
    'craft-dossier-title': copy.themesSection.craftDossier.title,
    'craft-dossier-credit': copy.themesSection.craftDossier.credit,
    'catalog-index': copy.catalog.index,
    'catalog-title': copy.catalog.title,
    'catalog-intro': copy.catalog.intro,
    'archives-index': copy.archives.index,
    'archives-title': copy.archives.title,
    'archives-intro': copy.archives.intro,
    'colophon-title': copy.colophon.title,
    'colophon-note': copy.colophon.note,
    'colophon-meta-1': copy.colophon.metaLine1,
    'colophon-meta-2': copy.colophon.metaLine2,
  };

  Object.entries(bindings).forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  });

  const heroPortrait = document.querySelector('.frontispiece-portrait');
  if (heroPortrait && copy.hero.portraitAlt) {
    heroPortrait.alt = copy.hero.portraitAlt;
  }

  const stageImg = document.getElementById('theater-stage-img');
  if (stageImg && copy.theater.stageAlt) {
    stageImg.alt = copy.theater.stageAlt;
  }

  // Hero metadata grid
  const heroMetaEl = document.getElementById('hero-meta');
  if (heroMetaEl) {
    heroMetaEl.innerHTML = copy.hero.meta
      .map(
        (m) => `
        <div class="meta-item">
          <dt>${escapeHtml(m.label)}</dt>
          <dd>${escapeHtml(m.value)}</dd>
        </div>`
      )
      .join('');
  }

  // Hero stats strip
  const statsEl = document.getElementById('hero-stats');
  if (statsEl) {
    statsEl.innerHTML = copy.hero.stats
      .map(
        (s) => `
        <div class="stat-cell">
          <div class="stat-value">${escapeHtml(s.value)}</div>
          <div class="stat-label">${escapeHtml(s.label)}</div>
        </div>`
      )
      .join('');
  }

  // Biography prose
  const bioProseEl = document.getElementById('bio-prose');
  if (bioProseEl) {
    bioProseEl.innerHTML = copy.biography.paragraphs
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');
  }

  // Affiliations
  const affEl = document.getElementById('bio-affiliations-list');
  if (affEl) {
    affEl.innerHTML = copy.biography.affiliations
      .map((item) => `<li class="affiliation-pill">${escapeHtml(item)}</li>`)
      .join('');
  }

  // Timeline
  const timelineEl = document.getElementById('bio-timeline');
  if (timelineEl) {
    timelineEl.innerHTML = copy.biography.timeline
      .map(
        (item) => `
        <li class="timeline-item">
          <span class="timeline-year">${escapeHtml(item.year)}</span>
          <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
          <p class="timeline-desc">${escapeHtml(item.desc)}</p>
        </li>`
      )
      .join('');
  }

  function renderPlates(mountId, plates) {
    const el = document.getElementById(mountId);
    if (!el || !plates) return;
    el.innerHTML = plates
      .map(
        (plate) => `
        <figure
          class="photo-plate"
          tabindex="0"
          data-lightbox-src="${escapeHtml(plate.src)}"
          data-lightbox-fig="${escapeHtml(plate.fig)}"
          data-lightbox-caption="${escapeHtml(plate.caption)}"
          data-lightbox-alt="${escapeHtml(plate.alt)}"
        >
          <div class="photo-plate-frame">
            <img src="${escapeHtml(plate.src)}" alt="${escapeHtml(plate.alt)}" loading="lazy" />
          </div>
          <figcaption>
            <span class="photo-fig-num">${escapeHtml(plate.fig)}</span>
            <span class="photo-fig-caption">${escapeHtml(plate.caption)}</span>
          </figcaption>
        </figure>`
      )
      .join('');
  }

  // Archival Photo Dossier Plates
  renderPlates('photo-plates-grid', copy.biography.photoDossier?.plates);
  renderPlates('theater-plates-grid', copy.theater.scrapbookDossier?.plates);
  renderPlates('craft-plates-grid', copy.themesSection.craftDossier?.plates);

  // Also enable click-to-enlarge on the main Theater stage plate
  const stagePlateEl = document.querySelector('.stage-plate');
  if (stagePlateEl) {
    stagePlateEl.dataset.lightboxSrc = 'assets/images/miriam-teatro-baile-dos-ladroes.jpg';
    stagePlateEl.dataset.lightboxFig = copy.theater.stageFig;
    stagePlateEl.dataset.lightboxCaption = copy.theater.stageCaption;
    stagePlateEl.dataset.lightboxAlt = copy.theater.stageAlt;
    stagePlateEl.setAttribute('tabindex', '0');
  }

  // Theater section prose, playbill, and links
  const theaterProseEl = document.getElementById('theater-prose');
  if (theaterProseEl) {
    theaterProseEl.innerHTML = copy.theater.paragraphs
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');
  }

  const playbillListEl = document.getElementById('playbill-list');
  if (playbillListEl) {
    playbillListEl.innerHTML = copy.theater.productions
      .map(
        (prod) => `
        <li class="playbill-item">
          <div class="playbill-meta">
            <span class="playbill-year">${escapeHtml(prod.year)}</span>
            <span class="playbill-venue">${escapeHtml(prod.venue)}</span>
          </div>
          <h4 class="playbill-title">${escapeHtml(prod.title)}</h4>
          <p class="playbill-role">${escapeHtml(prod.role)}</p>
          <p class="playbill-desc">${escapeHtml(prod.desc)}</p>
        </li>`
      )
      .join('');
  }

  const playbillLinksEl = document.getElementById('playbill-links');
  if (playbillLinksEl) {
    playbillLinksEl.innerHTML = copy.theater.links
      .map(
        (l) =>
          `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
      )
      .join('');
  }

  // Research themes
  const themesEl = document.getElementById('themes-grid');
  if (themesEl) {
    themesEl.innerHTML = copy.themesSection.items
      .map(
        (item) => `
        <article class="theme-card">
          <div>
            ${
              item.image
                ? `
              <div
                class="theme-vignette"
                tabindex="0"
                data-lightbox-src="${escapeHtml(item.image)}"
                data-lightbox-fig="${escapeHtml(item.num)}"
                data-lightbox-caption="${escapeHtml(item.title)} — ${escapeHtml(item.imageAlt)}"
                data-lightbox-alt="${escapeHtml(item.imageAlt)}"
              >
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageAlt)}" loading="lazy" />
              </div>`
                : ''
            }
            <span class="theme-num">${escapeHtml(item.num)}</span>
            <h3 class="theme-title">${escapeHtml(item.title)}</h3>
            <p class="theme-desc">${escapeHtml(item.desc)}</p>
          </div>
          <button type="button" class="theme-action" data-jump-theme="${escapeHtml(item.id)}">
            ${escapeHtml(copy.themesSection.filterCta)} <span aria-hidden="true">→</span>
          </button>
        </article>`
      )
      .join('');
  }

  // Archives cards
  const archivesEl = document.getElementById('archives-grid');
  if (archivesEl) {
    archivesEl.innerHTML = copy.archives.cards
      .map(
        (card) => `
        <article class="legacy-card">
          ${
            card.poster
              ? `
            <a class="film-poster-link" href="${escapeHtml(card.watchUrl)}" target="_blank" rel="noopener noreferrer">
              <img src="${escapeHtml(card.poster)}" alt="${escapeHtml(card.posterAlt || card.title)}" loading="lazy" />
              <span class="film-play-badge">${escapeHtml(card.watchLabelOverride || copy.archives.watchLabel)}</span>
            </a>`
              : ''
          }
          <span class="theme-num">${escapeHtml(card.eyebrow)}</span>
          <h3>${escapeHtml(card.title)}</h3>
          <p>${escapeHtml(card.body)}</p>
          <ul class="resource-links">
            ${card.links
              .map(
                (l) => `
              <li>
                <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">
                  <span>${escapeHtml(l.label)}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>`
              )
              .join('')}
          </ul>
        </article>`
      )
      .join('');
  }
}

function renderCatalogControls() {
  const copy = t().catalog;

  // Group counts
  const counts = {
    all: WORKS.length,
    book: WORKS.filter((w) => w.group === 'book').length,
    article: WORKS.filter((w) => w.group === 'article').length,
    interview: WORKS.filter((w) => w.group === 'interview').length,
  };

  const tabsEl = document.getElementById('type-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = ['all', 'book', 'article', 'interview']
      .map(
        (key) => `
        <button
          type="button"
          class="tab-btn"
          data-group="${key}"
          aria-pressed="${state.group === key}"
        >
          <span>${escapeHtml(copy.tabs[key])}</span>
          <span class="count-badge">${counts[key]}</span>
        </button>`
      )
      .join('');
  }

  const sortEl = document.getElementById('sort-select');
  if (sortEl) {
    sortEl.setAttribute('aria-label', copy.sortLabel);
    sortEl.innerHTML = ['featured', 'yearAsc', 'yearDesc']
      .map(
        (key) => `
        <option value="${key}" ${state.sort === key ? 'selected' : ''}>
          ${escapeHtml(copy.sortOptions[key])}
        </option>`
      )
      .join('');
  }

  const viewCardsBtn = document.getElementById('view-cards');
  const viewTableBtn = document.getElementById('view-table');
  if (viewCardsBtn && viewTableBtn) {
    viewCardsBtn.textContent = copy.viewCards;
    viewTableBtn.textContent = copy.viewTable;
    viewCardsBtn.setAttribute('aria-pressed', String(state.view === 'cards'));
    viewTableBtn.setAttribute('aria-pressed', String(state.view === 'table'));
  }

  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchInput.placeholder = copy.searchPlaceholder;
    if (searchInput.value !== state.search) searchInput.value = state.search;
  }

  const clearBtn = document.getElementById('search-clear');
  if (clearBtn) {
    clearBtn.setAttribute('aria-label', copy.clearSearch);
    clearBtn.hidden = state.search.length === 0;
  }

  const themeFiltersEl = document.getElementById('theme-filters');
  if (themeFiltersEl) {
    const keys = ['all', 'photography', 'feminism', 'travel', 'history', 'theater', 'fiction'];
    themeFiltersEl.innerHTML = keys
      .map(
        (key) => `
        <button
          type="button"
          class="theme-chip"
          data-theme="${key}"
          aria-pressed="${state.theme === key}"
        >
          ${escapeHtml(copy.themeLabels[key])}
        </button>`
      )
      .join('');
  }
}

function renderWorkPlate(work) {
  if (work.coverImage) {
    const cls =
      work.coverFormat === 'landscape'
        ? 'book-plate book-plate--landscape'
        : 'book-plate book-plate--cover';
    return `
      <div class="${cls}" data-theme="${escapeHtml(work.theme)}">
        <img class="book-plate-img" src="${escapeHtml(work.coverImage)}" alt="${escapeHtml(work.titlePt)}" loading="lazy" />
      </div>`;
  }
  return `
    <div class="book-plate" data-theme="${escapeHtml(work.theme)}" aria-hidden="true">
      <span class="book-plate-year">${escapeHtml(work.year)}</span>
      <span class="book-plate-title">${escapeHtml(work.titlePt)}</span>
      <span class="book-plate-pub">${escapeHtml(work.publisher.split('/')[0].trim())}</span>
    </div>`;
}

function renderCatalogWorks() {
  const copy = t().catalog;
  const filtered = getFilteredWorks();

  const resultsBar = document.getElementById('results-bar');
  const hasFilters = state.group !== 'all' || state.theme !== 'all' || state.search.trim() !== '';

  if (resultsBar) {
    resultsBar.innerHTML = `
      <span>${escapeHtml(copy.showingCount(filtered.length, WORKS.length))}</span>
      ${
        hasFilters
          ? `<button type="button" class="reset-link" id="reset-filters-btn">${escapeHtml(copy.resetFilters)}</button>`
          : ''
      }
    `;
  }

  const mount = document.getElementById('works-mount');
  if (!mount) return;

  if (filtered.length === 0) {
    mount.innerHTML = `
      <div class="empty-state">
        <p><strong>${escapeHtml(copy.emptyTitle)}</strong></p>
        <p>${escapeHtml(copy.emptyBody)}</p>
        <button type="button" class="btn btn-secondary" id="empty-reset-btn">${escapeHtml(copy.resetFilters)}</button>
      </div>`;
    return;
  }

  if (state.view === 'table') {
    mount.innerHTML = `
      <div class="works-table-wrap">
        <table class="works-table">
          <thead>
            <tr>
              <th>${escapeHtml(copy.tableHeaders.year)}</th>
              <th>${escapeHtml(copy.tableHeaders.title)}</th>
              <th>${escapeHtml(copy.tableHeaders.type)}</th>
              <th>${escapeHtml(copy.tableHeaders.imprint)}</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((work) => {
                const primaryTitle = state.lang === 'pt' ? work.titlePt : work.titlePt;
                const secondaryTitle = state.lang === 'en' ? work.titleEn : '';
                return `
                <tr data-open-work="${escapeHtml(work.id)}" tabindex="0">
                  <td class="table-year">${escapeHtml(work.year)}</td>
                  <td>
                    <span class="table-title">${escapeHtml(primaryTitle)}</span>
                    ${secondaryTitle ? `<span class="table-sub">${escapeHtml(secondaryTitle)}</span>` : ''}
                  </td>
                  <td><span class="work-type-pill">${escapeHtml(copy.typeLabels[work.type])}</span></td>
                  <td>${escapeHtml(work.publisher)}${work.city ? `, ${escapeHtml(work.city)}` : ''}</td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;
    return;
  }

  mount.innerHTML = `
    <div class="works-grid">
      ${filtered
        .map((work) => {
          const hasPlate = work.group === 'book' || Boolean(work.coverImage);
          const summary = state.lang === 'pt' ? work.summaryPt : work.summaryEn;
          const tags = state.lang === 'pt' ? work.tagsPt : work.tagsEn;
          const award = state.lang === 'pt' ? work.awardPt : work.awardEn;
          return `
          <article class="work-card ${hasPlate ? '' : 'work-card--no-plate'}">
            ${hasPlate ? renderWorkPlate(work) : ''}
            <div>
              <div class="work-meta-top">
                <span class="work-cat-num">№ ${escapeHtml(work.catalogNumber)}</span>
                <span class="work-type-pill">${escapeHtml(copy.typeLabels[work.type])}</span>
                ${award ? `<span class="work-award-badge">${escapeHtml(award)}</span>` : ''}
              </div>
              <h3 class="work-title">${escapeHtml(work.titlePt)}</h3>
              ${
                state.lang === 'en'
                  ? `<p class="work-subtitle-en">${escapeHtml(work.titleEn)}</p>`
                  : ''
              }
              <p class="work-imprint">
                ${escapeHtml(work.publisher)} · ${escapeHtml(work.city)}, ${escapeHtml(work.year)}
                ${work.collaborators ? `<br/>${escapeHtml(work.collaborators)}` : ''}
              </p>
              <p class="work-summary">${escapeHtml(summary)}</p>
              <div class="work-footer">
                <div class="work-tags">
                  ${tags
                    .slice(0, 3)
                    .map((tag) => `<span class="work-tag">${escapeHtml(tag)}</span>`)
                    .join('')}
                </div>
                <button type="button" class="work-detail-btn" data-open-work="${escapeHtml(work.id)}">
                  ${escapeHtml(copy.openRecord)}
                </button>
              </div>
            </div>
          </article>`;
        })
        .join('')}
    </div>`;
}

function openWorkModal(workId, updateHash = true) {
  const work = WORKS.find((w) => w.id === workId);
  if (!work) return;

  state.activeWorkId = workId;
  renderModalContent(work);

  const backdrop = document.getElementById('work-modal');
  if (backdrop) {
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeBtn = backdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  if (updateHash) {
    window.history.replaceState({}, '', `#obra/${workId}`);
  }
}

function closeWorkModal() {
  state.activeWorkId = null;
  const backdrop = document.getElementById('work-modal');
  if (backdrop) {
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  if (window.location.hash.startsWith('#obra/')) {
    window.history.replaceState({}, '', '#obras');
  }
}

function openLightbox({ src, fig, caption, alt }) {
  const box = document.getElementById('photo-lightbox');
  const img = document.getElementById('lightbox-img');
  const figEl = document.getElementById('lightbox-fig');
  const capEl = document.getElementById('lightbox-caption');
  if (!box || !img) return;
  img.src = src;
  img.alt = alt || caption || '';
  if (figEl) figEl.textContent = fig || '';
  if (capEl) capEl.textContent = caption || '';
  box.classList.add('is-open');
  box.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const closeBtn = box.querySelector('.lightbox-close');
  if (closeBtn) closeBtn.focus();
}

function closeLightbox() {
  const box = document.getElementById('photo-lightbox');
  if (!box) return;
  box.classList.remove('is-open');
  box.setAttribute('aria-hidden', 'true');
  if (!state.activeWorkId) document.body.style.overflow = '';
}

function renderModalContent(work) {
  const copy = t();
  const modalCopy = copy.modal;
  const catCopy = copy.catalog;
  const body = document.getElementById('modal-body');
  if (!body) return;

  const summary = state.lang === 'pt' ? work.summaryPt : work.summaryEn;
  const notes = state.lang === 'pt' ? work.notesPt : work.notesEn;
  const editions = state.lang === 'pt' ? work.editionsPt : work.editionsEn;
  const award = state.lang === 'pt' ? work.awardPt : work.awardEn;
  const citation = state.citationFormat === 'abnt' ? work.citationAbnt : work.citationApa;

  const facts = [
    { label: modalCopy.facts.year, value: String(work.year) },
    { label: modalCopy.facts.category, value: catCopy.typeLabels[work.type] },
    { label: modalCopy.facts.publisher, value: work.publisher },
    work.city ? { label: modalCopy.facts.location, value: work.city } : null,
    work.isbn ? { label: modalCopy.facts.isbn, value: work.isbn } : null,
    work.collaborators ? { label: modalCopy.facts.collaborators, value: work.collaborators } : null,
    editions ? { label: modalCopy.facts.editions, value: editions } : null,
    award ? { label: modalCopy.facts.award, value: award } : null,
  ].filter(Boolean);

  body.innerHTML = `
    <div class="modal-header ${work.coverImage ? 'modal-header-with-visual' : ''}">
      ${
        work.coverImage
          ? `<img class="modal-visual-thumb" src="${escapeHtml(work.coverImage)}" alt="${escapeHtml(work.titlePt)}" />`
          : ''
      }
      <div>
        <div class="work-meta-top">
          <span class="work-cat-num">CAT. № ${escapeHtml(work.catalogNumber)}</span>
          <span class="work-type-pill">${escapeHtml(catCopy.typeLabels[work.type])}</span>
          ${award ? `<span class="work-award-badge">${escapeHtml(award)}</span>` : ''}
        </div>
        <h2 class="modal-title" id="modal-title">${escapeHtml(work.titlePt)}</h2>
        <p class="modal-alt-title">${escapeHtml(work.titleEn)}</p>
      </div>
    </div>

    <dl class="modal-facts">
      ${facts
        .map(
          (f) => `
        <div>
          <dt>${escapeHtml(f.label)}</dt>
          <dd>${escapeHtml(f.value)}</dd>
        </div>`
        )
        .join('')}
    </dl>

    <p class="modal-notes">${escapeHtml(summary)}</p>
    ${notes ? `<p class="modal-notes">${escapeHtml(notes)}</p>` : ''}

    <div class="citation-box">
      <div class="citation-header">
        <span class="citation-label">${escapeHtml(modalCopy.citationTitle)}</span>
        <div class="citation-format-switch">
          <button type="button" class="fmt-btn" data-cit-fmt="abnt" aria-pressed="${state.citationFormat === 'abnt'}">ABNT</button>
          <button type="button" class="fmt-btn" data-cit-fmt="apa" aria-pressed="${state.citationFormat === 'apa'}">APA</button>
        </div>
      </div>
      <p class="citation-text" id="citation-text">${escapeHtml(citation)}</p>
      <button type="button" class="copy-btn" id="copy-citation-btn">${escapeHtml(modalCopy.copyCitation)}</button>
    </div>

    ${
      work.links && work.links.length
        ? `
      <div>
        <p class="citation-label" style="margin: 0 0 0.65rem;">${escapeHtml(modalCopy.linksTitle)}</p>
        <div class="modal-links">
          ${work.links
            .map(
              (l) => `
            <a class="btn btn-secondary" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(state.lang === 'pt' ? l.labelPt : l.labelEn)} ↗
            </a>`
            )
            .join('')}
        </div>
      </div>`
        : ''
    }
  `;
}

function renderAll() {
  document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : 'en';
  renderStaticChrome();
  renderCatalogControls();
  renderCatalogWorks();
  if (state.activeWorkId) {
    const work = WORKS.find((w) => w.id === state.activeWorkId);
    if (work) renderModalContent(work);
  }
}

function bindEvents() {
  // Language switch
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });

  // Delegated clicks across the document
  document.addEventListener('click', (event) => {
    const tabBtn = event.target.closest('[data-group]');
    if (tabBtn) {
      state.group = tabBtn.dataset.group;
      renderCatalogControls();
      renderCatalogWorks();
      return;
    }

    const themeBtn = event.target.closest('[data-theme].theme-chip');
    if (themeBtn) {
      state.theme = themeBtn.dataset.theme;
      renderCatalogControls();
      renderCatalogWorks();
      return;
    }

    const jumpThemeBtn = event.target.closest('[data-jump-theme]');
    if (jumpThemeBtn) {
      state.group = 'all';
      state.theme = jumpThemeBtn.dataset.jumpTheme;
      renderCatalogControls();
      renderCatalogWorks();
      const target = document.getElementById('obras');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (event.target.id === 'reset-filters-btn' || event.target.id === 'empty-reset-btn') {
      state.group = 'all';
      state.theme = 'all';
      state.search = '';
      renderCatalogControls();
      renderCatalogWorks();
      return;
    }

    const openTrigger = event.target.closest('[data-open-work]');
    if (openTrigger) {
      openWorkModal(openTrigger.dataset.openWork);
      return;
    }

    const lightboxTrigger = event.target.closest('[data-lightbox-src]');
    if (lightboxTrigger) {
      openLightbox({
        src: lightboxTrigger.dataset.lightboxSrc,
        fig: lightboxTrigger.dataset.lightboxFig,
        caption: lightboxTrigger.dataset.lightboxCaption,
        alt: lightboxTrigger.dataset.lightboxAlt,
      });
      return;
    }

    const fmtBtn = event.target.closest('[data-cit-fmt]');
    if (fmtBtn && state.activeWorkId) {
      state.citationFormat = fmtBtn.dataset.citFmt;
      const work = WORKS.find((w) => w.id === state.activeWorkId);
      if (work) renderModalContent(work);
      return;
    }

    if (event.target.id === 'copy-citation-btn') {
      const citEl = document.getElementById('citation-text');
      if (citEl && navigator.clipboard) {
        navigator.clipboard.writeText(citEl.textContent || '').then(() => {
          event.target.textContent = t().modal.copied;
          setTimeout(() => {
            if (event.target) event.target.textContent = t().modal.copyCitation;
          }, 1800);
        });
      }
      return;
    }
  });

  // Keyboard activation for table rows & lightbox plates
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const box = document.getElementById('photo-lightbox');
      if (box && box.classList.contains('is-open')) {
        closeLightbox();
        return;
      }
      if (state.activeWorkId) {
        closeWorkModal();
        return;
      }
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('tr[data-open-work]')) {
      event.preventDefault();
      openWorkModal(event.target.dataset.openWork);
    }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-lightbox-src]')) {
      event.preventDefault();
      openLightbox({
        src: event.target.dataset.lightboxSrc,
        fig: event.target.dataset.lightboxFig,
        caption: event.target.dataset.lightboxCaption,
        alt: event.target.dataset.lightboxAlt,
      });
    }
  });

  // Sort select
  const sortEl = document.getElementById('sort-select');
  if (sortEl) {
    sortEl.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCatalogWorks();
    });
  }

  // View toggle
  const viewCards = document.getElementById('view-cards');
  const viewTable = document.getElementById('view-table');
  if (viewCards && viewTable) {
    viewCards.addEventListener('click', () => {
      state.view = 'cards';
      renderCatalogControls();
      renderCatalogWorks();
    });
    viewTable.addEventListener('click', () => {
      state.view = 'table';
      renderCatalogControls();
      renderCatalogWorks();
    });
  }

  // Search input
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      const clearBtn = document.getElementById('search-clear');
      if (clearBtn) clearBtn.hidden = state.search.length === 0;
      renderCatalogWorks();
    });
  }

  const clearBtn = document.getElementById('search-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.search = '';
      renderCatalogControls();
      renderCatalogWorks();
      if (searchInput) searchInput.focus();
    });
  }

  // Modal & lightbox close handlers
  const backdrop = document.getElementById('work-modal');
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeWorkModal();
    });
    const closeBtn = backdrop.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeWorkModal);
  }

  const lightbox = document.getElementById('photo-lightbox');
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  }
}

function checkInitialHash() {
  if (window.location.hash.startsWith('#obra/')) {
    const id = window.location.hash.slice('#obra/'.length);
    if (WORKS.some((w) => w.id === id)) {
      openWorkModal(id, false);
    }
  }
}

// Initialize application
renderAll();
bindEvents();
checkInitialHash();
