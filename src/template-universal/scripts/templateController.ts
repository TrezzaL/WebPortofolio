import { PACKAGE_TIER_PRESETS, siteConfig } from '../config/site.config';
import { DEMO_PRESETS, resolveNicheKey } from '../data/demoPresets';
import type {
  ModuleToggles,
  NicheKey,
  NicheProfileData,
  PackageTierKey,
  SiteConfig,
  WorkItem,
} from '../types';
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

function formatRupiah(amount: number): string {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID');
}

function ratioClass(ratio: string): string {
  if (ratio === '9:16') return 'ut-ratio-9-16';
  if (ratio === '1:1') return 'ut-ratio-1-1';
  if (ratio === '4:5') return 'ut-ratio-4-5';
  return 'ut-ratio-16-9';
}

function deepCloneProfile(p: NicheProfileData): NicheProfileData {
  return JSON.parse(JSON.stringify(p)) as NicheProfileData;
}

export function initUniversalPortfolio(runtimeConfig: SiteConfig = siteConfig): void {
  const root = document.documentElement;
  const params = new URLSearchParams(window.location.search);

  // Set sticky navbar offset cleanly when Demo Switcher Bar is visible
  const demoBar = byId('ut-demo-bar');
  const syncNavOffset = () => {
    const offset = demoBar ? `${demoBar.offsetHeight}px` : '0px';
    root.style.setProperty('--ut-nav-offset', offset);
  };
  syncNavOffset();
  window.addEventListener('resize', syncNavOffset);
  if (demoBar && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncNavOffset).observe(demoBar);
  }

  // State
  let activeNiche: NicheKey = runtimeConfig.isDemoMode
    ? resolveNicheKey(params.get('niche') || runtimeConfig.defaultNiche)
    : runtimeConfig.defaultNiche;

  const rawPkg = (params.get('pkg') || '').toLowerCase() as PackageTierKey;
  let activeTier: PackageTierKey =
    runtimeConfig.isDemoMode && rawPkg in PACKAGE_TIER_PRESETS
      ? rawPkg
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

  function t(obj: { id: string; en: string }): string {
    return lang === 'en' ? obj.en || obj.id : obj.id;
  }

  // =========================================================
  // 1. THEME & LANGUAGE SYNC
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
    const idLabel = byId('ut-lang-id');
    const enLabel = byId('ut-lang-en');
    if (lang === 'en') {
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
      const val = node.getAttribute(lang === 'en' ? 'data-ut-i18n-en' : 'data-ut-i18n-id');
      if (val !== null) node.textContent = val;
    });
  }

  // =========================================================
  // 2. MODULE VISIBILITY & DEMO BAR STATE
  // =========================================================
  function applyModuleVisibility(): void {
    const m = activeModules;

    document.querySelectorAll<HTMLElement>('[data-ut-module]').forEach((node) => {
      const key = node.getAttribute('data-ut-module') as keyof ModuleToggles | null;
      if (!key) return;
      let visible = Boolean(m[key]);

      if (key === 'rateCardStatic') {
        visible = m.rateCardStatic || m.rateCardInteractive;
      }
      if (key === 'vtuberSchedule') {
        visible = Boolean(m.vtuberSchedule && profile.vtuberLore);
      }
      if (key === 'donationLinks') {
        visible = Boolean(m.donationLinks && profile.donations.length > 0);
      }
      if (key === 'testimonials') {
        visible = Boolean(m.testimonials && profile.testimonials.length > 0);
      }

      node.classList.toggle('hidden', !visible);
    });

    // Update Hero primary CTA target based on showcase visibility
    const primaryCta = byId<HTMLAnchorElement>('ut-hero-primary-cta');
    if (primaryCta) {
      primaryCta.href = m.showcase ? '#ut-works-section' : '#ut-contact-section';
      const span = primaryCta.querySelector('span[data-ut-i18n-id]');
      if (span) {
        span.setAttribute('data-ut-i18n-id', m.showcase ? 'Lihat Galeri Karya' : 'Hubungi Sekarang');
        span.setAttribute('data-ut-i18n-en', m.showcase ? 'Explore Works' : 'Contact Now');
      }
    }

    // Update Demo Bar badges
    if (runtimeConfig.isDemoMode) {
      document.querySelectorAll<HTMLButtonElement>('.demo-niche-btn').forEach((btn) => {
        const isCurrent = btn.dataset.demoNiche === activeNiche;
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        btn.classList.toggle('ut-accent-badge', isCurrent);
        btn.classList.toggle('shadow-sm', isCurrent);
        btn.classList.toggle('ut-text-muted', !isCurrent);
        btn.style.borderColor = isCurrent ? '' : 'var(--ut-border)';
      });

      const tierLabel = byId('ut-tier-current-label');
      if (tierLabel) tierLabel.textContent = PACKAGE_TIER_PRESETS[activeTier].priceLabel;

      document.querySelectorAll<HTMLButtonElement>('.demo-tier-btn').forEach((btn) => {
        const isCurrent = btn.dataset.demoTier === activeTier;
        btn.classList.toggle('ut-accent-badge', isCurrent);
        btn.style.borderColor = isCurrent ? '' : 'var(--ut-border)';
      });

      const sellerWa = byId<HTMLAnchorElement>('ut-seller-wa-link');
      if (sellerWa) {
        const msg = `Halo Choirul, aku tertarik pesan website portofolio seperti demo! Niche: ${profile.nicheLabel.id} (${PACKAGE_TIER_PRESETS[activeTier].label})`;
        sellerWa.href = `https://wa.me/${runtimeConfig.sellerInfo.whatsappNumber}?text=${encodeURIComponent(msg)}`;
      }
    }
  }

  // =========================================================
  // 3. RENDER PROFILE, GALLERY, VTUBER, RATE CARD, REVIEWS, FAQ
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

    const setText = (id: string, value: string) => {
      const node = byId(id);
      if (node) node.textContent = value;
    };

    setText('ut-nav-brand', profile.brandName);
    setText('ut-nav-handle', profile.handle);
    setText('ut-hero-name', profile.brandName);
    setText('ut-hero-role', t(profile.roleTitle));
    setText('ut-hero-tagline', t(profile.tagline));
    setText('ut-hero-bio', t(profile.bio));
    setText('ut-hero-niche-emoji', profile.badgeEmoji);
    setText('ut-hero-niche-label', t(profile.nicheLabel));
    setText('ut-hero-status-text', t(profile.statusNote));
    setText('ut-footer-brand', profile.brandName);

    const locWrap = byId('ut-hero-location');
    if (locWrap && locWrap.children[1]) {
      locWrap.children[1].textContent = profile.location;
    }

    // Status pill colors
    const isOpen = profile.status === 'OPEN';
    const navDot = byId('ut-nav-status-dot');
    if (navDot) {
      navDot.className = `w-2 h-2 rounded-full shrink-0 ${isOpen ? 'bg-emerald-400' : 'bg-rose-400'}`;
    }
    const statusPill = byId('ut-hero-status-pill');
    if (statusPill) {
      statusPill.className = `inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold border ${
        isOpen
          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
          : 'bg-rose-500/10 border-rose-500/35 text-rose-400'
      }`;
      const pings = statusPill.querySelectorAll('span.rounded-full');
      pings.forEach((p) => {
        p.classList.toggle('bg-emerald-400', isOpen);
        p.classList.toggle('bg-rose-400', !isOpen);
      });
    }

    // Tools
    const toolsWrap = byId('ut-hero-tools');
    if (toolsWrap) {
      toolsWrap.replaceChildren(
        ...profile.tools.map((tool) => {
          const pill = el(
            'span',
            'px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium border ut-text-soft',
            tool
          );
          pill.style.borderColor = 'var(--ut-border)';
          pill.style.backgroundColor = 'var(--ut-bg-elevated)';
          return pill;
        })
      );
    }

    // Stats
    const statsWrap = byId('ut-hero-stats');
    if (statsWrap) {
      statsWrap.replaceChildren(
        ...profile.stats.map((st) => {
          const card = el('div', 'p-3 rounded-2xl border text-center');
          card.style.borderColor = 'var(--ut-border)';
          card.style.backgroundColor = 'var(--ut-bg-elevated)';
          card.append(
            el('div', 'text-base sm:text-lg font-black ut-accent-text', st.value),
            el('div', 'text-[10px] sm:text-[11px] ut-text-muted leading-tight mt-0.5', t(st.label))
          );
          return card;
        })
      );
    }

    // Social links
    const socialsWrap = byId('ut-hero-socials');
    if (socialsWrap) {
      socialsWrap.replaceChildren(
        ...profile.socials.map((soc) => {
          const a = el(
            'a',
            'flex items-center justify-between px-3 py-2 rounded-xl border text-xs ut-text-main transition-transform hover:translate-x-0.5'
          );
          a.href = soc.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.style.borderColor = 'var(--ut-border)';
          a.style.backgroundColor = 'var(--ut-card)';
          a.append(
            el('span', 'font-bold ut-text-main', soc.label),
            el('span', 'ut-text-muted font-mono text-[11px] truncate ml-2', soc.handle)
          );
          return a;
        })
      );
    }

    // Donations
    const donWrap = byId('ut-hero-donations');
    if (donWrap) {
      donWrap.replaceChildren(
        ...profile.donations.map((don) => {
          const a = el(
            'a',
            'flex-1 min-w-[110px] px-3 py-2 rounded-xl text-xs font-bold text-center ut-accent-badge hover:opacity-90 transition-opacity',
            `☕ ${don.label}`
          );
          a.href = don.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          return a;
        })
      );
    }

    // WhatsApp & Footer CTA
    const heroWa = byId<HTMLAnchorElement>('ut-hero-wa-cta');
    const footerWa = byId<HTMLAnchorElement>('ut-footer-wa-btn');
    const waHref = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(
      `Halo ${profile.brandName}, saya tertarik diskusi proyek.`
    )}`;
    if (heroWa) heroWa.href = waHref;
    if (footerWa) footerWa.href = waHref;

    const footerSoc = byId<HTMLAnchorElement>('ut-footer-social-btn');
    if (footerSoc && profile.socials[0]) {
      footerSoc.href = profile.socials[0].url;
      footerSoc.textContent = `${profile.socials[0].label} (${profile.socials[0].handle})`;
    }

    renderVtuberSection();
    renderWorksSection();
    renderRateCard();
    renderTestimonials();
    renderTosFaq();
    applyModuleVisibility();
    applyStaticI18n();
  }

  function renderVtuberSection(): void {
    const lore = profile.vtuberLore;
    if (!lore) return;

    const setText = (id: string, val: string) => {
      const n = byId(id);
      if (n) n.textContent = val;
    };

    setText('ut-vt-oshi', lore.oshiMark);
    setText('ut-vt-fanname', lore.fanName);
    setText('ut-vt-debut', lore.debutDate);
    setText('ut-vt-height', lore.height);
    const creditsNode = byId('ut-vt-credits');
    if (creditsNode) {
      creditsNode.textContent = lore.credits;
      creditsNode.title = lore.credits;
    }

    const tagsWrap = byId('ut-vt-tags');
    if (tagsWrap) {
      tagsWrap.replaceChildren(
        ...lore.hashtags.map((tag) =>
          el('span', 'px-2.5 py-1 rounded-full text-[11px] font-mono ut-accent-badge', tag)
        )
      );
    }

    const schGrid = byId('ut-vt-schedule-grid');
    if (schGrid) {
      schGrid.replaceChildren(
        ...lore.schedule.map((item) => {
          const card = el('div', 'p-3.5 rounded-2xl border flex flex-col justify-between gap-2');
          card.style.borderColor = 'var(--ut-border)';
          card.style.backgroundColor = 'var(--ut-bg-elevated)';

          const top = el('div', 'flex items-center justify-between gap-2');
          top.append(
            el('span', 'text-xs font-extrabold ut-accent-text', `${t(item.day)} • ${item.time}`),
            el(
              'span',
              `px-2 py-0.5 rounded-full text-[10px] font-bold ${
                item.status === 'live'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : 'ut-accent-badge'
              }`,
              item.platform
            )
          );

          card.append(top, el('p', 'text-xs sm:text-sm font-semibold leading-snug', t(item.title)));
          return card;
        })
      );
    }
  }

  function renderWorksSection(): void {
    const titleEl = byId('ut-works-title');
    const subEl = byId('ut-works-subtitle');
    if (titleEl) titleEl.textContent = t(profile.worksTitle);
    if (subEl) subEl.textContent = t(profile.worksSubtitle);

    const categories = ['Semua', ...Array.from(new Set(profile.works.map((w) => w.category)))];
    if (!categories.includes(activeCategory)) activeCategory = 'Semua';

    const filtersWrap = byId('ut-work-filters');
    if (filtersWrap) {
      filtersWrap.replaceChildren(
        ...categories.map((cat) => {
          const isCurrent = cat === activeCategory;
          const label = cat === 'Semua' && lang === 'en' ? 'All' : cat;
          const btn = el(
            'button',
            `work-filter-btn shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              isCurrent ? 'ut-accent-badge' : 'ut-text-muted hover:opacity-90'
            }`,
            label
          );
          btn.type = 'button';
          btn.dataset.workFilter = cat;
          if (!isCurrent) {
            btn.style.borderColor = 'var(--ut-border)';
            btn.style.backgroundColor = 'var(--ut-bg-elevated)';
          }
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

    grid.replaceChildren(
      ...filteredWorks.map((work, idx) => {
        const resolved = resolveMedia(work.mediaUrl, work.mediaType, work.thumbnailUrl);
        const isVideo = resolved.renderKind === 'iframe' || resolved.renderKind === 'demo-reel';
        const title = lang === 'en' && work.titleEn ? work.titleEn : work.title;
        const desc = lang === 'en' && work.descriptionEn ? work.descriptionEn : work.description;

        const card = el(
          'article',
          'ut-work-card break-inside-avoid mb-5 ut-surface rounded-3xl overflow-hidden group cursor-pointer transition-transform duration-300 hover:-translate-y-1 shadow-lg'
        );
        card.addEventListener('click', () => openMediaModal(idx));

        const mediaBox = el(
          'div',
          `relative w-full overflow-hidden bg-zinc-900 ${ratioClass(work.ratio)}`
        );
        const img = el(
          'img',
          'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
        );
        img.src = resolved.thumbnailUrl;
        img.alt = title;
        img.loading = 'lazy';

        const overlay = el('div', 'absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent');

        const topBar = el('div', 'absolute top-3 left-3 right-3 flex items-center justify-between gap-2');
        topBar.append(
          el('span', 'px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/65 text-white backdrop-blur-md border border-white/15', work.category),
          el('span', 'px-2 py-0.5 rounded-md text-[10px] font-mono bg-black/65 text-zinc-200 border border-white/10', work.ratio)
        );

        const iconCenter = el('div', 'absolute inset-0 flex items-center justify-center');
        const circle = el(
          'div',
          'w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xl transition-transform duration-300 group-hover:scale-110'
        );
        circle.style.background = 'linear-gradient(135deg, var(--ut-accent), var(--ut-accent-2))';
        circle.innerHTML = isVideo
          ? '<svg class="w-5 h-5 fill-current translate-x-0.5" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
          : '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm-3-7h6m-3-3v6"/></svg>';
        iconCenter.append(circle);

        const bottomText = el('div', 'absolute bottom-3 left-3 right-3 text-white');
        bottomText.append(el('h3', 'text-sm sm:text-base font-extrabold leading-snug line-clamp-2', title));

        mediaBox.append(img, overlay, topBar, iconCenter, bottomText);

        const body = el('div', 'p-4 space-y-2.5');
        body.append(el('p', 'text-xs ut-text-muted leading-relaxed line-clamp-2', desc));
        if (work.tools && work.tools.length > 0) {
          const toolsRow = el('div', 'flex flex-wrap gap-1.5');
          work.tools.forEach((tool) => {
            const chip = el('span', 'px-2 py-0.5 rounded-md text-[10px] font-mono border ut-text-soft', tool);
            chip.style.borderColor = 'var(--ut-border)';
            chip.style.backgroundColor = 'var(--ut-bg-elevated)';
            toolsRow.append(chip);
          });
          body.append(toolsRow);
        }

        card.append(mediaBox, body);
        return card;
      })
    );
  }

  // =========================================================
  // 4. RATE CARD & INTERACTIVE CALCULATOR
  // =========================================================
  function renderRateCard(): void {
    if (selectedServiceIdx >= profile.rateServices.length) selectedServiceIdx = 0;

    const listWrap = byId('ut-rate-cards-list');
    if (listWrap) {
      listWrap.replaceChildren(
        ...profile.rateServices.map((srv, idx) => {
          const isSelected = idx === selectedServiceIdx;
          const card = el(
            'div',
            `ut-rate-service-card p-5 rounded-3xl ut-surface cursor-pointer transition-all relative ${
              isSelected && activeModules.rateCardInteractive ? 'ring-2 ring-cyan-400/60' : 'hover:opacity-95'
            }`
          );
          if (isSelected && activeModules.rateCardInteractive) {
            card.style.borderColor = 'var(--ut-accent)';
          }

          const head = el('div', 'flex flex-wrap items-start justify-between gap-3 mb-3');
          const left = el('div');
          const titleRow = el('div', 'flex items-center gap-2');
          titleRow.append(el('h3', 'text-base sm:text-lg font-extrabold', t(srv.name)));
          if (srv.popular) {
            titleRow.append(el('span', 'px-2 py-0.5 rounded-full text-[10px] font-bold ut-accent-badge', lang === 'en' ? 'Popular' : 'Populer'));
          }
          left.append(
            titleRow,
            el('p', 'text-xs ut-text-muted mt-0.5', `${t(srv.category)} • ⏱ ${t(srv.eta)}`)
          );

          const right = el('div', 'text-right');
          right.append(
            el('div', 'text-lg sm:text-xl font-black ut-accent-text', formatRupiah(srv.basePrice)),
            el('div', 'text-[11px] ut-text-muted', t(srv.unit))
          );

          head.append(left, right);

          const ul = el('ul', 'grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs ut-text-soft');
          const feats = lang === 'en' ? srv.features.en : srv.features.id;
          feats.forEach((f) => {
            const li = el('li', 'flex items-center gap-1.5');
            li.append(el('span', 'ut-accent-text font-bold', '✓'), el('span', '', f));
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
          const label = el(
            'label',
            'flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs cursor-pointer'
          );
          label.style.borderColor = 'var(--ut-border)';
          label.style.backgroundColor = 'var(--ut-bg-elevated)';

          const left = el('span', 'flex items-center gap-2');
          const checkbox = el('input', 'ut-addon-checkbox accent-cyan-400');
          checkbox.type = 'checkbox';
          checkbox.checked = selectedAddonIndices.has(idx);
          checkbox.addEventListener('change', () => {
            if (checkbox.checked) selectedAddonIndices.add(idx);
            else selectedAddonIndices.delete(idx);
            updateCalcTotals();
          });
          left.append(checkbox, el('span', 'font-medium', t(addon.name)));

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
        lines.push(`- Add-on: ${pickedAddonNames.join(', ')}`);
      }
      lines.push(`- Estimasi Total: ${formatRupiah(subtotal)}`);
      if (noteVal) lines.push(`- Catatan: ${noteVal}`);

      waBtn.href = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    }
  }

  function renderTestimonials(): void {
    const grid = byId('ut-testimonials-grid');
    if (!grid) return;

    grid.replaceChildren(
      ...profile.testimonials.map((item) => {
        const card = el('article', 'ut-surface rounded-3xl p-5 flex flex-col justify-between gap-4');
        const top = el('div', 'space-y-3');
        top.append(
          el('div', 'flex items-center gap-1 text-amber-400 text-xs', '★'.repeat(item.rating)),
          el('p', 'text-xs sm:text-sm leading-relaxed ut-text-soft', `“${t(item.quote)}”`)
        );

        const foot = el('div', 'pt-3 border-t flex items-center justify-between gap-2');
        foot.style.borderColor = 'var(--ut-border)';
        const who = el('div');
        who.append(
          el('div', 'text-xs font-extrabold', item.clientName),
          el('div', 'text-[11px] ut-text-muted', item.roleOrChannel)
        );
        foot.append(
          who,
          el('span', 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25', 'Verified')
        );

        card.append(top, foot);
        return card;
      })
    );
  }

  function renderTosFaq(): void {
    const tosWrap = byId('ut-tos-list');
    if (tosWrap) {
      tosWrap.replaceChildren(
        ...profile.tosPoints.map((pt, idx) => {
          const li = el('li', 'flex items-start gap-2.5');
          li.append(
            el('span', 'w-5 h-5 rounded-full ut-accent-badge text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5', String(idx + 1)),
            el('span', 'leading-relaxed', t(pt))
          );
          return li;
        })
      );
    }

    const faqWrap = byId('ut-faq-list');
    if (faqWrap) {
      faqWrap.replaceChildren(
        ...profile.faqs.map((faq, idx) => {
          const item = el('div', 'ut-faq-item rounded-2xl border overflow-hidden');
          item.style.borderColor = 'var(--ut-border)';
          item.style.backgroundColor = 'var(--ut-bg-elevated)';

          const btn = el(
            'button',
            'ut-faq-trigger w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold cursor-pointer'
          );
          btn.type = 'button';
          btn.setAttribute('aria-expanded', idx === 0 ? 'true' : 'false');

          const icon = el('span', 'ut-faq-icon ut-accent-text text-base font-bold shrink-0', idx === 0 ? '−' : '+');
          btn.append(el('span', '', t(faq.question)), icon);

          const body = el(
            'div',
            `ut-faq-body px-4 pb-3.5 text-xs ut-text-muted leading-relaxed ${idx === 0 ? '' : 'hidden'}`,
            t(faq.answer)
          );

          btn.addEventListener('click', () => {
            const isOpen = !body.classList.contains('hidden');
            body.classList.toggle('hidden', isOpen);
            btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
            icon.textContent = isOpen ? '+' : '−';
          });

          item.append(btn, body);
          return item;
        })
      );
    }
  }

  // =========================================================
  // 5. UNIFIED MEDIA MODAL (IFRAME / DEMO REEL / LIGHTBOX)
  // =========================================================
  function stopReelSimulation(): void {
    if (reelTimer !== null) {
      window.clearInterval(reelTimer);
      reelTimer = null;
    }
    reelPlaying = false;
  }

  function startReelSimulation(): void {
    stopReelSimulation();
    reelPlaying = true;
    const playBtn = byId('ut-reel-play-btn');
    const prog = byId('ut-reel-progress');
    const timecode = byId('ut-reel-timecode');
    if (playBtn) playBtn.textContent = '⏸ Pause Preview';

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

    const title = lang === 'en' && work.titleEn ? work.titleEn : work.title;
    const desc = lang === 'en' && work.descriptionEn ? work.descriptionEn : work.description;

    if (titleEl) titleEl.textContent = title;
    if (badgeEl) badgeEl.textContent = `${resolved.platformBadge} • ${work.ratio}`;
    if (descEl) descEl.textContent = desc;

    if (toolsEl) {
      toolsEl.replaceChildren(
        ...(work.tools || []).map((tl) => {
          const span = el('span', 'px-2 py-0.5 rounded-md text-[10px] font-mono border ut-text-soft', tl);
          span.style.borderColor = 'var(--ut-border)';
          return span;
        })
      );
    }

    // Reset all stage views
    stopReelSimulation();
    if (iframe) iframe.src = '';
    iframeWrap?.classList.add('hidden');
    imageWrap?.classList.add('hidden');
    imageWrap?.classList.remove('flex');
    reelWrap?.classList.add('hidden');
    reelWrap?.classList.remove('flex');
    zoomBtn?.classList.add('hidden');
    isImageZoomed = false;
    if (imgEl) {
      imgEl.style.transform = 'scale(1)';
      imgEl.style.cursor = 'zoom-in';
    }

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
  // 6. SWITCH NICHE / TIER & GOOGLE SHEETS SYNC
  // =========================================================
  function switchDemoPreset(nextNiche: NicheKey): void {
    activeNiche = nextNiche;
    activeCategory = 'Semua';
    selectedServiceIdx = 0;
    qty = 1;
    selectedAddonIndices.clear();
    profile = buildBaseProfile(nextNiche);

    // If switching to VTuber while still in 'basic', showcase VTuber Lite neatly
    if (nextNiche === 'vtuber' && activeTier === 'basic') {
      activeTier = 'vtuber';
      activeModules = { ...PACKAGE_TIER_PRESETS.vtuber.modules };
    }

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

    applyModuleVisibility();
    renderRateCard();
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
    if (synced.schedule && profile.vtuberLore) {
      profile.vtuberLore = { ...profile.vtuberLore, schedule: synced.schedule };
    }

    const badge = byId('ut-sheets-badge');
    if (badge) {
      badge.textContent = `⚡ Live Sheets (${synced.syncedTabs.length} tab)`;
    }
    renderProfile();
  }

  // =========================================================
  // 7. EVENT LISTENERS
  // =========================================================
  applyTheme(theme);
  renderProfile();
  root.classList.remove('demo-hydrating');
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

  // Rate card controls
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
    imgEl.style.transform = isImageZoomed ? 'scale(1.5)' : 'scale(1)';
    imgEl.style.cursor = isImageZoomed ? 'zoom-out' : 'zoom-in';
  };
  byId('ut-modal-zoom-btn')?.addEventListener('click', toggleImageZoom);
  byId('ut-modal-image')?.addEventListener('click', toggleImageZoom);

  byId('ut-reel-play-btn')?.addEventListener('click', () => {
    reelPlaying = !reelPlaying;
    const btn = byId('ut-reel-play-btn');
    if (btn) btn.textContent = reelPlaying ? '⏸ Pause Preview' : '▶ Play Preview';
  });

  window.addEventListener('keydown', (e) => {
    const modal = byId('ut-media-modal');
    if (modal && !modal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeMediaModal();
      if (e.key === 'ArrowLeft') openMediaModal(modalWorksIndex - 1);
      if (e.key === 'ArrowRight') openMediaModal(modalWorksIndex + 1);
    }
    const sellerModal = byId('ut-seller-modal');
    if (sellerModal && !sellerModal.classList.contains('hidden') && e.key === 'Escape') {
      sellerModal.classList.add('hidden');
    }
  });

  // Demo Switcher Bar events
  if (runtimeConfig.isDemoMode) {
    document.querySelectorAll<HTMLButtonElement>('.demo-niche-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = resolveNicheKey(btn.dataset.demoNiche);
        switchDemoPreset(key);
      });
    });

    const tierBtn = byId('ut-tier-toggle-btn');
    const tierPop = byId('ut-tier-popover');
    tierBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      tierPop?.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (tierPop && !tierPop.contains(e.target as Node) && e.target !== tierBtn) {
        tierPop.classList.add('hidden');
      }
    });

    document.querySelectorAll<HTMLButtonElement>('.demo-tier-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tier = btn.dataset.demoTier as PackageTierKey;
        if (tier && tier in PACKAGE_TIER_PRESETS) {
          switchPackageTier(tier);
          tierPop?.classList.add('hidden');
        }
      });
    });

    const sellerModal = byId('ut-seller-modal');
    byId('ut-open-order-sheet')?.addEventListener('click', () => {
      sellerModal?.classList.remove('hidden');
    });
    byId('ut-close-seller-modal')?.addEventListener('click', () => {
      sellerModal?.classList.add('hidden');
    });
    sellerModal?.addEventListener('click', (e) => {
      if (e.target === sellerModal) sellerModal.classList.add('hidden');
    });
  }
}
