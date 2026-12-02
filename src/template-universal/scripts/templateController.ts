import { PACKAGE_TIER_PRESETS, resolvePackageTier, siteConfig } from '../config/site.config';
import { DEMO_PRESETS, resolveNicheKey } from '../data/demoPresets';
import type {
  ModuleToggles,
  NicheKey,
  NicheProfileData,
  PackageTierKey,
  SiteConfig,
  WorkItem,
} from '../types';
import { ICONS, getSocialIconSvg } from '../utils/icons';
import { resolveMedia } from '../utils/media';
import { fetchSheetsPortfolio } from '../utils/sheets';

function byId<T extends HTMLElement = HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgIcon(svgHtml: string, className = 'w-4 h-4'): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = className;
  span.innerHTML = svgHtml;
  return span;
}

function formatRupiah(amount: number): string {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID');
}

function deepCloneProfile(p: NicheProfileData): NicheProfileData {
  return JSON.parse(JSON.stringify(p)) as NicheProfileData;
}

export function initUniversalPortfolio(runtimeConfig: SiteConfig = siteConfig): void {
  const root = document.documentElement;
  const params = new URLSearchParams(window.location.search);

  let activeNiche: NicheKey = runtimeConfig.isDemoMode
    ? resolveNicheKey(params.get('niche') || runtimeConfig.defaultNiche)
    : runtimeConfig.defaultNiche;

  let activeTier: PackageTierKey = runtimeConfig.isDemoMode
    ? resolvePackageTier(params.get('pkg'))
    : runtimeConfig.defaultPackageTier;

  let activeModules: ModuleToggles = runtimeConfig.isDemoMode
    ? { ...PACKAGE_TIER_PRESETS[activeTier].modules }
    : { ...runtimeConfig.modules };

  let lang: 'id' | 'en' = (() => {
    try {
      const saved = localStorage.getItem('ut-lang');
      if (saved === 'en' || saved === 'id') return saved;
    } catch {
      // ignore
    }
    return runtimeConfig.defaultLang;
  })();

  let theme: 'dark' | 'light' = (() => {
    try {
      const saved = localStorage.getItem('ut-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return runtimeConfig.defaultTheme;
  })();

  let profile: NicheProfileData = buildBaseProfile(activeNiche);
  let activeCategory = 'Semua';
  let filteredWorks: WorkItem[] = [...profile.works];

  // Calculator state
  let selectedServiceIdx = 0;
  let qty = 1;
  const selectedAddonIndices = new Set<number>();

  // Modal state
  let modalWorksIndex = 0;
  let isImageZoomed = false;
  let reelTimer: number | null = null;
  let reelProgress = 0;
  let reelPlaying = false;

  function buildBaseProfile(niche: NicheKey): NicheProfileData {
    const base = deepCloneProfile(DEMO_PRESETS[niche] || DEMO_PRESETS.editor);
    if (!runtimeConfig.isDemoMode && runtimeConfig.clientOverride) {
      return { ...base, ...runtimeConfig.clientOverride };
    }
    return base;
  }

  function effectiveLang(): 'id' | 'en' {
    return activeModules.bilingual ? lang : 'id';
  }

  function t(obj: { id: string; en: string }): string {
    return effectiveLang() === 'en' ? obj.en || obj.id : obj.id;
  }

  // =========================================================
  // 1. THEME, LANGUAGE & REVEAL ANIMATION
  // =========================================================
  function applyTheme(next: 'dark' | 'light'): void {
    theme = next;
    root.setAttribute('data-template-theme', next);
    try {
      localStorage.setItem('ut-theme', next);
    } catch {
      // ignore
    }
    const sun = byId('ut-theme-icon-sun');
    const moon = byId('ut-theme-icon-moon');
    if (next === 'light') {
      sun?.classList.add('hidden');
      moon?.classList.remove('hidden');
    } else {
      sun?.classList.remove('hidden');
      moon?.classList.add('hidden');
    }
  }

  function applyStaticI18n(): void {
    const curLang = effectiveLang();
    const idLabel = byId('ut-lang-id');
    const enLabel = byId('ut-lang-en');
    if (curLang === 'en') {
      enLabel?.classList.add('ut-accent-text');
      enLabel?.classList.remove('ut-text-muted');
      idLabel?.classList.remove('ut-accent-text');
      idLabel?.classList.add('ut-text-muted');
    } else {
      idLabel?.classList.add('ut-accent-text');
      idLabel?.classList.remove('ut-text-muted');
      enLabel?.classList.remove('ut-accent-text');
      enLabel?.classList.add('ut-text-muted');
    }

    document.querySelectorAll<HTMLElement>('[data-ut-i18n-id][data-ut-i18n-en]').forEach((node) => {
      const val = node.getAttribute(curLang === 'en' ? 'data-ut-i18n-en' : 'data-ut-i18n-id');
      if (val !== null) node.textContent = val;
    });
  }

  // =========================================================
  // 2. MODULE VISIBILITY & DEMO CONTROL PANEL
  // =========================================================
  function applyModuleVisibility(): void {
    const m = activeModules;
    const isCreator = profile.archetype === 'creator_hub';

    // When switching down from Paket Lengkap -> reset theme to dark if dualTheme disabled?
    // Keep current theme if user already chose it, or ensure controls hide cleanly.
    document.querySelectorAll<HTMLElement>('[data-ut-module]').forEach((node) => {
      const key = node.getAttribute('data-ut-module') as keyof ModuleToggles | null;
      if (!key) return;
      let visible = Boolean(m[key]);

      if (key === 'creatorHubInfo') {
        visible = Boolean(m.creatorHubInfo && isCreator && profile.creatorHub);
      }
      if (key === 'rateEstimator') {
        visible = Boolean(m.rateEstimator && !isCreator && profile.rateServices.length > 0);
      }
      if (key === 'testimonials') {
        visible = Boolean(m.testimonials && profile.testimonials.length > 0);
      }

      node.classList.toggle('hidden', !visible);
    });

    // Basic Tier Boundary Notice inside WorkGallery (Demo Only)
    const basicNotice = byId('ut-basic-tier-notice');
    if (basicNotice) {
      const showNotice = runtimeConfig.isDemoMode && activeTier === 'dasar';
      basicNotice.classList.toggle('hidden', !showNotice);
      basicNotice.classList.toggle('flex', showNotice);
    }

    if (runtimeConfig.isDemoMode) {
      document.querySelectorAll<HTMLButtonElement>('.demo-niche-btn').forEach((btn) => {
        const isCurrent = btn.dataset.demoNiche === activeNiche;
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        btn.classList.toggle('ut-accent-badge', isCurrent);
        btn.classList.toggle('shadow-sm', isCurrent);
        btn.style.borderColor = isCurrent ? '' : 'var(--ut-border)';
        btn.style.backgroundColor = isCurrent ? '' : 'var(--ut-bg-elevated)';
      });

      document.querySelectorAll<HTMLButtonElement>('.demo-tier-btn').forEach((btn) => {
        const isCurrent = btn.dataset.demoTier === activeTier;
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        btn.classList.toggle('ut-accent-badge', isCurrent);
        btn.classList.toggle('shadow-sm', isCurrent);
        btn.style.borderColor = isCurrent ? '' : 'var(--ut-border)';
        btn.style.backgroundColor = isCurrent ? '' : 'var(--ut-bg-elevated)';
      });

      const tierInfo = PACKAGE_TIER_PRESETS[activeTier];
      const summaryText = byId('ut-demo-summary-text');
      if (summaryText) {
        summaryText.textContent = isCreator
          ? tierInfo.summaryCreatorId
          : tierInfo.summaryServiceId;
      }

      const sellerLabel = byId('ut-seller-wa-label');
      if (sellerLabel) {
        sellerLabel.textContent = `Pesan ${tierInfo.labelId}`;
      }

      const sellerWa = byId<HTMLAnchorElement>('ut-seller-wa-link');
      if (sellerWa) {
        const msg = `Halo Choirul, saya tertarik pesan website ${tierInfo.labelId} (${tierInfo.priceLabel}) untuk kategori ${profile.nicheLabel.id}.`;
        sellerWa.href = `https://wa.me/${runtimeConfig.sellerInfo.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      }
    }
  }

  // =========================================================
  // 3. RENDER ALL SECTIONS
  // =========================================================
  function renderProfile(): void {
    root.setAttribute('data-niche', profile.accentPreset || activeNiche);

    const navAvatar = byId<HTMLImageElement>('ut-nav-avatar');
    const heroAvatar = byId<HTMLImageElement>('ut-hero-avatar');
    if (navAvatar) {
      navAvatar.src = profile.avatarUrl;
      navAvatar.alt = profile.brandName;
    }
    if (heroAvatar) {
      heroAvatar.src = profile.avatarUrl;
      heroAvatar.alt = profile.brandName;
    }

    const nicheIconWrap = byId('ut-hero-niche-icon');
    if (nicheIconWrap) {
      nicheIconWrap.innerHTML = ICONS[profile.iconName] || ICONS.sparkles;
    }

    const setText = (id: string, value: string) => {
      const node = byId(id);
      if (node) node.textContent = value;
    };

    setText('ut-nav-brand', profile.brandName);
    setText('ut-nav-handle', profile.handle);
    setText('ut-hero-name', profile.brandName);
    setText('ut-hero-role', t(profile.roleTitle));
    setText('ut-hero-location', profile.location);
    setText('ut-hero-headline-top', t(profile.headlineTop));
    setText('ut-hero-headline-highlight', t(profile.headlineHighlight));
    setText('ut-hero-bio', t(profile.bio));
    setText('ut-hero-status-text', t(profile.statusNote));
    setText('ut-hero-primary-label', t(profile.primaryCtaLabel));
    setText('ut-hero-secondary-label', t(profile.secondaryCtaLabel));
    setText('ut-footer-brand', profile.brandName);

    const isOpen = profile.status === 'OPEN';
    const navDot = byId('ut-nav-status-dot');
    if (navDot) {
      navDot.className = `w-2 h-2 rounded-full shrink-0 ${
        isOpen ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-rose-400'
      }`;
    }
    const statusPill = byId('ut-hero-status-pill');
    if (statusPill) {
      statusPill.className = `inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border backdrop-blur-xl text-xs font-semibold mb-7 shadow-lg ${
        isOpen
          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
          : 'bg-rose-500/10 border-rose-500/35 text-rose-400'
      }`;
      statusPill.querySelectorAll('span.rounded-full').forEach((p) => {
        p.classList.toggle('bg-emerald-400', isOpen);
        p.classList.toggle('bg-rose-400', !isOpen);
      });
    }

    // Stats
    const statsWrap = byId('ut-hero-stats');
    if (statsWrap) {
      statsWrap.replaceChildren(
        ...profile.stats.map((st) => {
          const card = el('div', 'ut-surface rounded-2xl p-3.5 sm:p-4 text-center');
          card.append(
            el('div', 'text-lg sm:text-2xl font-black ut-accent-text', st.value),
            el('div', 'text-[11px] sm:text-xs ut-text-muted mt-0.5', t(st.label))
          );
          return card;
        })
      );
    }

    // Tools
    const toolsWrap = byId('ut-hero-tools');
    if (toolsWrap) {
      toolsWrap.replaceChildren(
        ...profile.tools.map((tool) => {
          const pill = el('span', 'px-3 py-1 rounded-lg text-[11px] font-mono ut-text-soft border', tool);
          pill.style.borderColor = 'var(--ut-border)';
          pill.style.backgroundColor = 'var(--ut-bg-elevated)';
          return pill;
        })
      );
    }

    renderWorksSection();
    renderCreatorSection();
    renderRateCard();
    renderTestimonials();
    renderFaqAndProExtras();
    renderContactSection();
    applyModuleVisibility();
    applyStaticI18n();
  }

  function renderWorksSection(): void {
    const badgeEl = byId('ut-works-badge');
    const titleEl = byId('ut-works-title');
    const subEl = byId('ut-works-subtitle');
    if (badgeEl) badgeEl.textContent = t(profile.worksBadge);
    if (titleEl) titleEl.textContent = t(profile.worksTitle);
    if (subEl) subEl.textContent = t(profile.worksSubtitle);

    const categories = ['Semua', ...Array.from(new Set(profile.works.map((w) => w.category)))];
    if (!categories.includes(activeCategory)) activeCategory = 'Semua';

    const filtersWrap = byId('ut-work-filters');
    if (filtersWrap) {
      filtersWrap.replaceChildren(
        ...categories.map((cat) => {
          const isCurrent = cat === activeCategory;
          const label = cat === 'Semua' && effectiveLang() === 'en' ? 'All' : cat;
          const btn = el(
            'button',
            `work-filter-btn px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              isCurrent ? 'ut-accent-badge shadow-sm' : 'ut-text-muted hover:opacity-100'
            }`,
            label
          );
          btn.type = 'button';
          btn.dataset.workFilter = cat;
          btn.addEventListener('click', () => {
            activeCategory = cat;
            renderWorksSection();
          });
          return btn;
        })
      );
    }

    filteredWorks =
      activeCategory === 'Semua'
        ? [...profile.works]
        : profile.works.filter((w) => w.category === activeCategory);

    const grid = byId('ut-works-grid');
    if (!grid) return;

    const curLang = effectiveLang();

    grid.replaceChildren(
      ...filteredWorks.map((work, idx) => {
        const resolved = resolveMedia(work.mediaUrl, work.mediaType, work.thumbnailUrl);
        const isVideo = resolved.renderKind === 'iframe' || resolved.renderKind === 'demo-reel';
        const isPortraitOrSquare = work.ratio !== '16:9';
        const title = curLang === 'en' && work.titleEn ? work.titleEn : work.title;
        const desc = curLang === 'en' && work.descriptionEn ? work.descriptionEn : work.description;

        const card = el(
          'article',
          'ut-work-card ut-tilt-card group relative rounded-3xl ut-surface ut-card-hover flex flex-col overflow-hidden'
        );
        card.setAttribute('data-clickable', 'true');
        card.addEventListener('click', () => openMediaModal(idx));

        const spot = el(
          'div',
          'ut-card-spotlight pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300 opacity-0 group-hover:opacity-100'
        );

        // Uniform h-56 Studio Stage
        const stage = el('div', 'relative h-56 w-full overflow-hidden bg-zinc-950 flex items-center justify-center');
        if (isPortraitOrSquare) {
          const blurBg = el('img', 'absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-40');
          blurBg.src = resolved.thumbnailUrl;
          blurBg.alt = '';
          blurBg.loading = 'lazy';

          const fgImg = el(
            'img',
            'relative z-10 h-[88%] w-auto object-contain rounded-xl shadow-2xl transition-transform duration-500 group-hover:scale-105'
          );
          fgImg.src = resolved.thumbnailUrl;
          fgImg.alt = title;
          fgImg.loading = 'lazy';
          stage.append(blurBg, fgImg);
        } else {
          const wideImg = el(
            'img',
            'w-full h-full object-cover transition-transform duration-700 group-hover:scale-110'
          );
          wideImg.src = resolved.thumbnailUrl;
          wideImg.alt = title;
          wideImg.loading = 'lazy';
          stage.append(wideImg);
        }

        const grad = el('div', 'absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-zinc-950/30 pointer-events-none');

        const topBar = el('div', 'absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-20');
        const catPill = el(
          'span',
          'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-zinc-950/75 text-zinc-100 backdrop-blur-md border border-white/15'
        );
        catPill.append(
          el('span', 'w-1.5 h-1.5 rounded-full bg-current ut-accent-text'),
          el('span', '', work.category)
        );
        topBar.append(
          catPill,
          el('span', 'px-2 py-0.5 rounded-md text-[10px] font-mono bg-zinc-950/75 text-zinc-300 border border-white/10', work.ratio)
        );

        const playOverlay = el('div', 'absolute inset-0 flex items-center justify-center z-20 pointer-events-none');
        const circle = el(
          'div',
          'w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xl opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300'
        );
        circle.style.background = 'linear-gradient(135deg, var(--ut-accent), var(--ut-accent-2))';
        circle.append(svgIcon(isVideo ? ICONS.play : ICONS.zoomIn, 'w-5 h-5'));
        playOverlay.append(circle);

        stage.append(grad, topBar, playOverlay);

        const body = el('div', 'p-6 flex flex-col flex-grow relative z-10');
        body.append(
          el('h3', 'text-base sm:text-lg font-bold ut-text-main mb-2 leading-snug line-clamp-2', title),
          el('p', 'text-xs sm:text-sm ut-text-muted line-clamp-2 leading-relaxed mb-5 flex-grow', desc)
        );

        if (work.tools && work.tools.length > 0) {
          const toolsRow = el('div', 'flex flex-wrap gap-1.5 mb-5');
          work.tools.forEach((tl) => {
            const chip = el('span', 'px-2.5 py-1 rounded-lg text-[11px] font-mono border ut-text-soft', tl);
            chip.style.borderColor = 'var(--ut-border)';
            chip.style.backgroundColor = 'var(--ut-bg-elevated)';
            toolsRow.append(chip);
          });
          body.append(toolsRow);
        }

        const actionFoot = el('div', 'flex items-center justify-between pt-4 border-t text-xs font-semibold mt-auto');
        actionFoot.style.borderColor = 'var(--ut-border)';
        const ctaSpan = el('span', 'inline-flex items-center gap-1.5 ut-accent-text font-bold group-hover:translate-x-0.5 transition-transform');
        const actionLabel = isVideo
          ? curLang === 'en' ? 'Play Preview' : 'Putar Preview'
          : curLang === 'en' ? 'Zoom Detail' : 'Perbesar Detail';
        ctaSpan.append(el('span', '', actionLabel), svgIcon(ICONS.arrowRight, 'w-3.5 h-3.5'));
        actionFoot.append(el('span', 'ut-text-muted font-mono text-[11px]', resolved.platformBadge), ctaSpan);

        body.append(actionFoot);
        card.append(spot, stage, body);
        return card;
      })
    );
  }

  function renderCreatorSection(): void {
    const hub = profile.creatorHub;
    if (!hub) return;

    const factsWrap = byId('ut-creator-facts');
    if (factsWrap) {
      factsWrap.replaceChildren(
        ...hub.personaFacts.map((fact) => {
          const box = el('div', 'p-3.5 rounded-2xl border');
          box.style.borderColor = 'var(--ut-border)';
          box.style.backgroundColor = 'var(--ut-bg-elevated)';
          box.append(
            el('span', 'block text-[10px] font-mono uppercase tracking-wider ut-text-muted', t(fact.label)),
            el('strong', 'text-xs sm:text-sm font-bold ut-text-main mt-0.5 block', fact.value)
          );
          return box;
        })
      );
    }

    const tagsWrap = byId('ut-creator-tags');
    if (tagsWrap) {
      tagsWrap.replaceChildren(
        ...hub.communityTags.map((tag) =>
          el('span', 'px-3 py-1 rounded-full text-xs font-mono ut-accent-badge', tag)
        )
      );
    }

    const schGrid = byId('ut-creator-schedule-grid');
    if (schGrid) {
      schGrid.replaceChildren(
        ...hub.schedule.map((item) => {
          const card = el(
            'div',
            'ut-tilt-card group relative p-4 rounded-2xl border flex flex-col justify-between gap-3 overflow-hidden'
          );
          card.style.borderColor = 'var(--ut-border)';
          card.style.backgroundColor = 'var(--ut-bg-elevated)';

          const spot = el('div', 'ut-card-spotlight pointer-events-none absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity');
          const top = el('div', 'flex items-center justify-between gap-2');
          const timeSpan = el('span', 'inline-flex items-center gap-1.5 text-xs font-extrabold ut-accent-text');
          timeSpan.append(svgIcon(ICONS.clock, 'w-3.5 h-3.5'), el('span', '', `${t(item.day)} • ${item.time}`));

          const platSpan = el(
            'span',
            `px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              item.isHighlight
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35'
                : 'ut-accent-badge'
            }`,
            item.platform
          );
          top.append(timeSpan, platSpan);

          card.append(spot, top, el('p', 'text-xs sm:text-sm font-bold ut-text-main leading-snug', t(item.title)));
          return card;
        })
      );
    }
  }

  function renderRateCard(): void {
    if (profile.archetype !== 'service' || profile.rateServices.length === 0) return;
    if (selectedServiceIdx >= profile.rateServices.length) selectedServiceIdx = 0;

    const listWrap = byId('ut-rate-cards-list');
    if (listWrap) {
      listWrap.replaceChildren(
        ...profile.rateServices.map((srv, idx) => {
          const isSelected = idx === selectedServiceIdx;
          const card = el(
            'div',
            `ut-rate-service-card p-6 rounded-3xl ut-surface transition-all relative ${
              isSelected ? 'ring-2 ring-cyan-400/50' : 'hover:opacity-95'
            }`
          );
          card.setAttribute('data-clickable', 'true');
          if (isSelected) card.style.borderColor = 'var(--ut-accent)';

          const head = el('div', 'flex flex-wrap items-start justify-between gap-3 mb-4');
          const left = el('div');
          const titleRow = el('div', 'flex items-center gap-2');
          titleRow.append(el('h3', 'text-base sm:text-lg font-extrabold ut-text-main', t(srv.name)));
          if (srv.popular) {
            titleRow.append(
              el('span', 'px-2.5 py-0.5 rounded-full text-[10px] font-bold ut-accent-badge', effectiveLang() === 'en' ? 'Popular' : 'Populer')
            );
          }

          const meta = el('p', 'text-xs ut-text-muted mt-1 inline-flex items-center gap-1.5');
          const etaWrap = el('span', 'inline-flex items-center gap-1');
          etaWrap.append(svgIcon(ICONS.clock, 'w-3.5 h-3.5 ut-accent-text'), el('span', '', t(srv.eta)));
          meta.append(el('span', '', t(srv.category)), el('span', '', '•'), etaWrap);
          left.append(titleRow, meta);

          const right = el('div', 'text-right');
          right.append(
            el('div', 'text-lg sm:text-xl font-black ut-accent-text', formatRupiah(srv.basePrice)),
            el('div', 'text-[11px] ut-text-muted', t(srv.unit))
          );

          head.append(left, right);

          const ul = el('ul', 'grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs ut-text-soft');
          const feats = effectiveLang() === 'en' ? srv.features.en : srv.features.id;
          feats.forEach((f) => {
            const li = el('li', 'flex items-center gap-2');
            li.append(svgIcon(ICONS.check, 'w-3.5 h-3.5 ut-accent-text shrink-0'), el('span', '', f));
            ul.append(li);
          });

          card.append(head, ul);
          card.addEventListener('click', () => {
            selectedServiceIdx = idx;
            renderRateCard();
          });
          return card;
        })
      );
    }

    const addonsWrap = byId('ut-calc-addons');
    if (addonsWrap) {
      addonsWrap.replaceChildren(
        ...profile.rateAddons.map((addon, idx) => {
          const label = el('label', 'flex items-center justify-between gap-2 p-3 rounded-xl border text-xs');
          label.style.borderColor = 'var(--ut-border)';
          label.style.backgroundColor = 'var(--ut-bg-elevated)';

          const left = el('span', 'flex items-center gap-2.5');
          const checkbox = el('input', 'ut-addon-checkbox accent-cyan-400');
          checkbox.type = 'checkbox';
          checkbox.checked = selectedAddonIndices.has(idx);
          checkbox.addEventListener('change', () => {
            if (checkbox.checked) selectedAddonIndices.add(idx);
            else selectedAddonIndices.delete(idx);
            updateCalcTotals();
          });
          left.append(checkbox, el('span', 'font-medium ut-text-main', t(addon.name)));

          const priceText = addon.isMultiplier ? `+${addon.price}%` : `+${formatRupiah(addon.price)}`;
          label.append(left, el('span', 'font-bold ut-accent-text shrink-0', priceText));
          return label;
        })
      );
    }

    updateCalcTotals();
  }

  function updateCalcTotals(): void {
    const srv = profile.rateServices[selectedServiceIdx];
    if (!srv) return;

    const selectedName = byId('ut-calc-selected-name');
    if (selectedName) selectedName.textContent = t(srv.name);

    const qtyNode = byId('ut-calc-qty-val');
    if (qtyNode) qtyNode.textContent = String(qty);

    let subtotal = srv.basePrice * qty;
    let multiplierPct = 0;
    const pickedAddonNames: string[] = [];

    profile.rateAddons.forEach((addon, idx) => {
      if (!selectedAddonIndices.has(idx)) return;
      pickedAddonNames.push(t(addon.name));
      if (addon.isMultiplier) {
        multiplierPct += addon.price;
      } else {
        subtotal += addon.price * qty;
      }
    });

    if (multiplierPct > 0) {
      subtotal = subtotal * (1 + multiplierPct / 100);
    }

    const hasDiscount = qty >= 4;
    if (hasDiscount) {
      subtotal = subtotal * 0.9;
    }

    const totalNode = byId('ut-calc-total');
    if (totalNode) totalNode.textContent = formatRupiah(subtotal);

    const discBadge = byId('ut-calc-discount-badge');
    if (discBadge) discBadge.classList.toggle('hidden', !hasDiscount);

    const noteVal = byId<HTMLInputElement>('ut-calc-note')?.value.trim() || '';
    const waBtn = byId<HTMLAnchorElement>('ut-calc-wa-btn');
    if (waBtn) {
      const lines = [
        `Halo ${profile.brandName}, saya mau order:`,
        `- Layanan: ${t(srv.name)}`,
        `- Jumlah: ${qty}${hasDiscount ? ' (Bundling -10%)' : ''}`,
      ];
      if (pickedAddonNames.length > 0) {
        lines.push(`- Tambahan: ${pickedAddonNames.join(', ')}`);
      }
      lines.push(`- Estimasi Total: ${formatRupiah(subtotal)}`);
      if (noteVal) lines.push(`- Catatan: ${noteVal}`);

      waBtn.href = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    }
  }

  function renderTestimonials(): void {
    const badge = byId('ut-testimonials-badge');
    const title = byId('ut-testimonials-title');
    if (badge) badge.textContent = t(profile.testimonialsBadge);
    if (title) title.textContent = t(profile.testimonialsTitle);

    const grid = byId('ut-testimonials-grid');
    if (!grid) return;

    grid.replaceChildren(
      ...profile.testimonials.map((item) => {
        const card = el(
          'article',
          'ut-tilt-card group relative ut-surface ut-card-hover rounded-3xl p-6 flex flex-col justify-between gap-5 overflow-hidden'
        );
        const spot = el('div', 'ut-card-spotlight pointer-events-none absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity');

        const top = el('div', 'space-y-3.5');
        const stars = el('div', 'flex items-center gap-1 text-amber-400');
        for (let i = 0; i < item.rating; i++) {
          stars.append(svgIcon(ICONS.starFilled, 'w-4 h-4'));
        }
        top.append(stars, el('p', 'text-xs sm:text-sm leading-relaxed ut-text-soft', `“${t(item.quote)}”`));

        const foot = el('div', 'pt-4 border-t flex items-center justify-between gap-2');
        foot.style.borderColor = 'var(--ut-border)';
        const who = el('div');
        who.append(
          el('div', 'text-xs sm:text-sm font-extrabold ut-text-main', item.clientName),
          el('div', 'text-[11px] ut-text-muted', item.roleOrChannel)
        );
        const ver = el('span', 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25');
        ver.append(svgIcon(ICONS.check, 'w-3 h-3'), el('span', '', 'Verified'));

        foot.append(who, ver);
        card.append(spot, top, foot);
        return card;
      })
    );
  }

  function renderFaqAndProExtras(): void {
    const faqWrap = byId('ut-faq-list');
    if (faqWrap) {
      faqWrap.replaceChildren(
        ...profile.faqs.map((faq, idx) => {
          const item = el('div', 'ut-faq-item ut-surface rounded-2xl overflow-hidden transition-colors');

          const btn = el(
            'button',
            'ut-faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-bold ut-text-main'
          );
          btn.type = 'button';
          btn.setAttribute('aria-expanded', idx === 0 ? 'true' : 'false');

          const icon = svgIcon(
            ICONS.chevronDown,
            `ut-faq-icon w-5 h-5 ut-accent-text shrink-0 transition-transform duration-200 ${idx === 0 ? 'rotate-180' : ''}`
          );
          btn.append(el('span', '', t(faq.question)), icon);

          const body = el(
            'div',
            `ut-faq-body px-5 pb-4 text-xs sm:text-sm ut-text-muted leading-relaxed ${idx === 0 ? '' : 'hidden'}`,
            t(faq.answer)
          );

          btn.addEventListener('click', () => {
            const isOpen = !body.classList.contains('hidden');
            body.classList.toggle('hidden', isOpen);
            btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
            icon.classList.toggle('rotate-180', !isOpen);
          });

          item.append(btn, body);
          return item;
        })
      );
    }

    const proTitle = byId('ut-pro-title');
    const proBadge = byId('ut-pro-badge');
    const proContent = byId('ut-pro-content');
    const isCreator = profile.archetype === 'creator_hub';

    if (proTitle) proTitle.textContent = t(profile.tosTitle);
    if (proBadge) {
      proBadge.textContent = isCreator
        ? effectiveLang() === 'en' ? 'Channel Media Kit' : 'Media Kit & Statistik Kanal'
        : effectiveLang() === 'en' ? 'Service Terms' : 'Ketentuan Layanan';
    }

    if (proContent) {
      if (isCreator && profile.creatorHub) {
        const grid = el('div', 'grid grid-cols-1 md:grid-cols-3 gap-4');
        profile.creatorHub.mediaKitStats.forEach((st) => {
          const box = el('div', 'p-5 rounded-2xl border space-y-1.5');
          box.style.borderColor = 'var(--ut-border)';
          box.style.backgroundColor = 'var(--ut-bg-elevated)';
          box.append(
            el('div', 'text-2xl font-black ut-accent-text', st.metric),
            el('div', 'text-sm font-bold ut-text-main', t(st.label)),
            el('p', 'text-xs ut-text-muted leading-relaxed', t(st.detail))
          );
          grid.append(box);
        });
        proContent.replaceChildren(grid);
      } else {
        const ul = el('ul', 'grid grid-cols-1 md:grid-cols-3 gap-4');
        profile.tosPoints.forEach((pt, idx) => {
          const li = el('li', 'p-5 rounded-2xl border space-y-2');
          li.style.borderColor = 'var(--ut-border)';
          li.style.backgroundColor = 'var(--ut-bg-elevated)';
          li.append(
            el('span', 'w-7 h-7 rounded-xl ut-accent-badge text-xs font-extrabold flex items-center justify-center', `0${idx + 1}`),
            el('p', 'text-xs sm:text-sm ut-text-soft leading-relaxed', t(pt))
          );
          ul.append(li);
        });
        proContent.replaceChildren(ul);
      }
    }
  }

  function renderContactSection(): void {
    const isCreator = profile.archetype === 'creator_hub';
    const curLang = effectiveLang();

    const heading = byId('ut-contact-heading');
    if (heading) {
      heading.textContent = isCreator
        ? curLang === 'en' ? 'Official Channels & Community Hub' : 'Ikuti Kanal Resmi & Dukungan Komunitas'
        : curLang === 'en' ? 'Start Your Project via Chat' : 'Mulai Diskusi Proyek Lewat Chat';
    }

    const sub = byId('ut-contact-sub');
    if (sub) {
      sub.textContent = isCreator
        ? curLang === 'en'
          ? 'Find all active social channels, community servers, and creator support links in one hub.'
          : 'Temukan seluruh kanal sosial media aktif, server komunitas, serta halaman apresiasi karya di satu tempat.'
        : curLang === 'en'
          ? 'No video meetings required—send your brief or reference links directly via WhatsApp or socials.'
          : 'Tanpa perlu meeting tatap muka—cukup kirimkan brief atau referensi karyamu lewat WhatsApp atau sosial media.';
    }

    const socialsGrid = byId('ut-contact-socials');
    if (socialsGrid) {
      socialsGrid.replaceChildren(
        ...profile.socials.map((soc) => {
          const a = el(
            'a',
            'group p-4 rounded-2xl border flex items-center justify-between gap-3 transition-transform hover:-translate-y-0.5'
          );
          a.href = soc.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.style.borderColor = 'var(--ut-border)';
          a.style.backgroundColor = 'var(--ut-bg-elevated)';

          const left = el('div', 'flex items-center gap-3 min-w-0');
          const iconBox = el('span', 'w-9 h-9 rounded-xl ut-accent-badge flex items-center justify-center shrink-0');
          iconBox.append(svgIcon(getSocialIconSvg(soc.kind), 'w-4 h-4'));
          const textWrap = el('div', 'min-w-0');
          textWrap.append(
            el('div', 'text-xs font-extrabold ut-text-main truncate', soc.label),
            el('div', 'text-[11px] font-mono ut-text-muted truncate', soc.handle)
          );
          left.append(iconBox, textWrap);

          a.append(
            left,
            svgIcon(ICONS.arrowUpRight, 'w-3.5 h-3.5 ut-text-muted group-hover:translate-x-0.5 transition-transform shrink-0')
          );
          return a;
        })
      );
    }

    const donWrap = byId('ut-contact-donations-wrap');
    const donList = byId('ut-contact-donations');
    if (donWrap && donList) {
      const hasDon = profile.donations.length > 0;
      donWrap.classList.toggle('hidden', !hasDon);
      donList.replaceChildren(
        ...profile.donations.map((don) => {
          const a = el(
            'a',
            'px-5 py-3 rounded-2xl text-xs font-bold ut-accent-badge hover:opacity-90 transition-opacity inline-flex items-center gap-2'
          );
          a.href = don.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.append(svgIcon(ICONS.heartSupport, 'w-4 h-4'), el('span', '', `${don.label} — ${don.handle}`));
          return a;
        })
      );
    }

    const footerWaBtn = byId<HTMLAnchorElement>('ut-footer-wa-btn');
    const footerWaLabel = byId('ut-footer-wa-label');
    if (footerWaBtn) {
      const msg = isCreator
        ? `Halo ${profile.brandName}, saya ingin berdiskusi terkait kolaborasi / komunitas.`
        : `Halo ${profile.brandName}, saya tertarik mendiskusikan proyek.`;
      footerWaBtn.href = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }
    if (footerWaLabel) {
      footerWaLabel.textContent = isCreator
        ? curLang === 'en' ? 'Business & Collab Contact' : 'Kontak Bisnis & Kolaborasi'
        : curLang === 'en' ? 'Chat Directly on WhatsApp' : 'Hubungi Langsung via WhatsApp';
    }
  }

  // =========================================================
  // 4. UNIFIED MEDIA MODAL
  // =========================================================
  function stopReelSimulation(): void {
    if (reelTimer !== null) {
      window.clearInterval(reelTimer);
      reelTimer = null;
    }
    reelPlaying = false;
  }

  function updateReelPlayButton(): void {
    const icon = byId('ut-reel-play-icon');
    const text = byId('ut-reel-play-text');
    if (icon) icon.innerHTML = reelPlaying ? ICONS.pause : ICONS.play;
    if (text) text.textContent = reelPlaying ? 'Jeda Preview' : 'Putar Preview';
  }

  function startReelSimulation(): void {
    stopReelSimulation();
    reelPlaying = true;
    updateReelPlayButton();
    const prog = byId('ut-reel-progress');
    const timecode = byId('ut-reel-timecode');

    reelTimer = window.setInterval(() => {
      if (!reelPlaying) return;
      reelProgress = (reelProgress + 2) % 102;
      if (prog) prog.style.width = `${Math.min(100, reelProgress)}%`;
      const sec = Math.floor((reelProgress / 100) * 15);
      if (timecode) timecode.textContent = `00:${String(sec).padStart(2, '0')} / 00:15`;
    }, 180);
  }

  function openMediaModal(idx: number): void {
    if (filteredWorks.length === 0) return;
    modalWorksIndex = ((idx % filteredWorks.length) + filteredWorks.length) % filteredWorks.length;
    const work = filteredWorks[modalWorksIndex];
    const resolved = resolveMedia(work.mediaUrl, work.mediaType, work.thumbnailUrl);

    if (resolved.renderKind === 'link' && resolved.embedUrl !== '#') {
      window.open(resolved.embedUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    const modal = byId('ut-media-modal');
    const titleEl = byId('ut-modal-title');
    const badgeEl = byId('ut-modal-badge');
    const descEl = byId('ut-modal-desc');
    const toolsEl = byId('ut-modal-tools');
    const iframeWrap = byId('ut-modal-iframe-wrap');
    const iframe = byId<HTMLIFrameElement>('ut-modal-iframe');
    const imageWrap = byId('ut-modal-image-wrap');
    const imgEl = byId<HTMLImageElement>('ut-modal-image');
    const zoomBtn = byId('ut-modal-zoom-btn');
    const reelWrap = byId('ut-modal-reel-wrap');
    const reelStage = byId('ut-reel-stage');
    const reelBg = byId<HTMLImageElement>('ut-reel-bg');

    const curLang = effectiveLang();
    const title = curLang === 'en' && work.titleEn ? work.titleEn : work.title;
    const desc = curLang === 'en' && work.descriptionEn ? work.descriptionEn : work.description;

    if (titleEl) titleEl.textContent = title;
    if (badgeEl) badgeEl.textContent = `${resolved.platformBadge} • ${work.ratio}`;
    if (descEl) descEl.textContent = desc;

    if (toolsEl) {
      toolsEl.replaceChildren(
        ...(work.tools || []).map((tl) => {
          const span = el('span', 'px-2.5 py-0.5 rounded-md text-[10px] font-mono border ut-text-soft', tl);
          span.style.borderColor = 'var(--ut-border)';
          return span;
        })
      );
    }

    stopReelSimulation();
    if (iframe) iframe.src = '';
    iframeWrap?.classList.add('hidden');
    imageWrap?.classList.add('hidden');
    imageWrap?.classList.remove('flex');
    reelWrap?.classList.add('hidden');
    reelWrap?.classList.remove('flex');
    zoomBtn?.classList.add('hidden');
    isImageZoomed = false;
    if (imgEl) imgEl.style.transform = 'scale(1)';

    if (resolved.renderKind === 'iframe' && iframe && iframeWrap) {
      const isVertical = work.ratio === '9:16' || resolved.suggestedRatio === '9:16';
      iframeWrap.className = isVertical
        ? 'w-full max-w-sm aspect-[9/16] rounded-2xl overflow-hidden bg-black border border-zinc-800'
        : 'w-full max-w-3xl aspect-video rounded-2xl overflow-hidden bg-black border border-zinc-800';
      iframe.src = resolved.embedUrl;
    } else if (resolved.renderKind === 'image' && imgEl && imageWrap) {
      imgEl.src = resolved.embedUrl;
      imgEl.alt = title;
      imageWrap.classList.remove('hidden');
      imageWrap.classList.add('flex');
      zoomBtn?.classList.remove('hidden');
    } else if (resolved.renderKind === 'demo-reel' && reelWrap && reelBg && reelStage) {
      reelBg.src = resolved.thumbnailUrl;
      reelBg.alt = title;
      reelStage.className =
        work.ratio === '9:16'
          ? 'relative w-auto h-[54vh] max-h-[520px] aspect-[9/16] rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 flex flex-col justify-end p-4 mx-auto'
          : 'relative w-full max-w-2xl max-h-[56vh] aspect-video rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 flex flex-col justify-end p-4 sm:p-5 mx-auto';
      reelWrap.classList.remove('hidden');
      reelWrap.classList.add('flex');
      reelProgress = 0;
      startReelSimulation();
    }

    modal?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeMediaModal(): void {
    stopReelSimulation();
    const modal = byId('ut-media-modal');
    const iframe = byId<HTMLIFrameElement>('ut-modal-iframe');
    if (iframe) iframe.src = '';
    modal?.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // =========================================================
  // 5. DEMO PRESET & TIER SWITCHING + GOOGLE SHEETS SYNC
  // =========================================================
  function switchDemoPreset(nextNiche: NicheKey): void {
    activeNiche = nextNiche;
    activeCategory = 'Semua';
    selectedServiceIdx = 0;
    qty = 1;
    selectedAddonIndices.clear();
    profile = buildBaseProfile(nextNiche);

    const url = new URL(window.location.href);
    url.searchParams.set('niche', nextNiche);
    window.history.replaceState({}, '', url.toString());

    renderProfile();
  }

  function switchPackageTier(nextTier: PackageTierKey): void {
    activeTier = nextTier;
    activeModules = { ...PACKAGE_TIER_PRESETS[nextTier].modules };

    const url = new URL(window.location.href);
    url.searchParams.set('pkg', nextTier);
    window.history.replaceState({}, '', url.toString());

    renderProfile();
    document.querySelectorAll('.ut-reveal').forEach((sec) => sec.classList.add('ut-revealed'));
  }

  async function trySyncGoogleSheets(): Promise<void> {
    if (!activeModules.sheetsSync) return;
    const urlSheet = runtimeConfig.isDemoMode ? params.get('sheet') : null;
    const sheetId = (urlSheet || runtimeConfig.googleSheets.sheetId || '').trim();
    if (!sheetId) return;

    const synced = await fetchSheetsPortfolio(sheetId, runtimeConfig);
    if (!synced) return;

    profile = {
      ...profile,
      ...synced.profilePatch,
      works: synced.works || profile.works,
      rateServices: synced.rateServices || profile.rateServices,
      testimonials: synced.testimonials || profile.testimonials,
    };
    if (synced.schedule && profile.creatorHub) {
      profile.creatorHub = { ...profile.creatorHub, schedule: synced.schedule };
    }

    const badge = byId('ut-sheets-badge');
    if (badge) {
      badge.innerHTML = '';
      badge.append(
        svgIcon(ICONS.sheetSync, 'w-3.5 h-3.5 ut-accent-text'),
        el('span', '', `Sheets Aktif (${synced.syncedTabs.length} tab)`)
      );
    }
    renderProfile();
  }

  // =========================================================
  // 6. SCROLL REVEAL & FLOATING SWITCHER
  // =========================================================
  function initScrollReveal(): void {
    const sections = document.querySelectorAll<HTMLElement>(
      '#top > div, #ut-works-section > div:first-child, #ut-creator-section, #ut-ratecard-section, #ut-testimonials-section, #ut-faq-section, #ut-pro-section, #ut-contact-section'
    );
    sections.forEach((sec) => sec.classList.add('ut-reveal'));

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('ut-revealed');
          }
        });
      },
      { threshold: 0.08 }
    );
    sections.forEach((sec) => obs.observe(sec));
  }

  // =========================================================
  // 7. WIRE EVENTS
  // =========================================================
  applyTheme(theme);
  renderProfile();
  root.classList.remove('demo-hydrating');
  initScrollReveal();
  void trySyncGoogleSheets();

  byId('ut-theme-toggle')?.addEventListener('click', () => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  });

  byId('ut-lang-toggle')?.addEventListener('click', () => {
    lang = lang === 'id' ? 'en' : 'id';
    try {
      localStorage.setItem('ut-lang', lang);
    } catch {
      // ignore
    }
    renderProfile();
  });

  byId('ut-calc-qty-minus')?.addEventListener('click', () => {
    if (qty > 1) {
      qty -= 1;
      updateCalcTotals();
    }
  });
  byId('ut-calc-qty-plus')?.addEventListener('click', () => {
    qty = Math.min(50, qty + 1);
    updateCalcTotals();
  });
  byId('ut-calc-note')?.addEventListener('input', () => updateCalcTotals());

  // Media modal controls
  byId('ut-modal-close')?.addEventListener('click', closeMediaModal);
  byId('ut-modal-prev')?.addEventListener('click', () => openMediaModal(modalWorksIndex - 1));
  byId('ut-modal-next')?.addEventListener('click', () => openMediaModal(modalWorksIndex + 1));
  byId('ut-media-modal')?.addEventListener('click', (e) => {
    if (e.target === byId('ut-media-modal')) closeMediaModal();
  });

  const toggleImageZoom = () => {
    const imgEl = byId<HTMLImageElement>('ut-modal-image');
    if (!imgEl) return;
    isImageZoomed = !isImageZoomed;
    imgEl.style.transform = isImageZoomed ? 'scale(1.45)' : 'scale(1)';
  };
  byId('ut-modal-zoom-btn')?.addEventListener('click', toggleImageZoom);
  byId('ut-modal-image')?.addEventListener('click', toggleImageZoom);

  byId('ut-reel-play-btn')?.addEventListener('click', () => {
    reelPlaying = !reelPlaying;
    updateReelPlayButton();
  });

  window.addEventListener('keydown', (e) => {
    const modal = byId('ut-media-modal');
    if (modal && !modal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeMediaModal();
      if (e.key === 'ArrowLeft') openMediaModal(modalWorksIndex - 1);
      if (e.key === 'ArrowRight') openMediaModal(modalWorksIndex + 1);
    }
  });

  if (runtimeConfig.isDemoMode) {
    document.querySelectorAll<HTMLButtonElement>('.demo-niche-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchDemoPreset(resolveNicheKey(btn.dataset.demoNiche));
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.demo-tier-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchPackageTier(resolvePackageTier(btn.dataset.demoTier));
      });
    });

    byId('ut-upgrade-preview-btn')?.addEventListener('click', () => {
      switchPackageTier('menengah');
      byId('ut-creator-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      byId('ut-ratecard-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Show floating "Ganti Paket / Profesi" button when user scrolls past the Demo Studio panel
    // and hide it near page bottom so it never overlaps footer links
    const floatingBtn = byId('ut-floating-switch-btn');
    const demoStudio = byId('ut-demo-studio');
    if (floatingBtn && demoStudio) {
      window.addEventListener('scroll', () => {
        const rect = demoStudio.getBoundingClientRect();
        const nearBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 110;
        const show = rect.bottom < 0 && !nearBottom;
        floatingBtn.classList.toggle('hidden', !show);
        floatingBtn.classList.toggle('inline-flex', show);
      });
    }
  }
}
