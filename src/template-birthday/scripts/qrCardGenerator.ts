import QRCode from 'qrcode';
import { hashSellerPin } from '../utils/pinHash';

export type QrCardThemeKey = 'warm-vintage' | 'soft-coquette' | 'dreamy-cream';

interface QrPalette {
  cardBg: string;
  cardBorder: string;
  heartFill: string;
  heartStroke: string;
  qrBg: string;
  qrInk: string;
  accent: string;
  ink: string;
  inkSoft: string;
  dotAccent: string;
}

const QR_PALETTES: Record<QrCardThemeKey, QrPalette> = {
  'warm-vintage': {
    cardBg: '#FAF4EB',
    cardBorder: '#DECBB5',
    heartFill: '#F2E3D3',
    heartStroke: '#C89E89',
    qrBg: '#FFFDF9',
    qrInk: '#4A2B26',
    accent: '#9E4B45',
    ink: '#3A2B24',
    inkSoft: '#755F53',
    dotAccent: '#C98A7E',
  },
  'soft-coquette': {
    cardBg: '#FFF9F8',
    cardBorder: '#E8C8CF',
    heartFill: '#FBE8EC',
    heartStroke: '#DB9BA8',
    qrBg: '#FFFFFF',
    qrInk: '#552935',
    accent: '#C46D7E',
    ink: '#432B32',
    inkSoft: '#83636D',
    dotAccent: '#E099A8',
  },
  'dreamy-cream': {
    cardBg: '#FBFAF4',
    cardBorder: '#D3D9CB',
    heartFill: '#ECF0E6',
    heartStroke: '#9EB09A',
    qrBg: '#FFFFFF',
    qrInk: '#2F3A2E',
    accent: '#687C65',
    ink: '#2F352E',
    inkSoft: '#636E61',
    dotAccent: '#96AB92',
  },
};

export interface QrCardOptions {
  url: string;
  recipient: string;
  subtitle: string;
  footer: string;
  theme: QrCardThemeKey;
  showWatermark?: boolean;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isFinderZone(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isInsideHeartContour(nx: number, ny: number): boolean {
  const x = nx;
  const y = -ny;
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

/**
 * Generates a print-ready SVG string (600x800) featuring a Heart-Shaped QR emblem.
 * In Showcase Mode (showWatermark: true), displays a translucent DEMO overlay
 * so visitors can admire the design without generating free unwatermarked QR cards.
 */
export function buildHeartQrCardSvg(opts: QrCardOptions): string {
  const p = QR_PALETTES[opts.theme] ?? QR_PALETTES['warm-vintage'];
  const safeUrl = (opts.url || '').trim() || 'https://example.com/birthday';
  const qr = QRCode.create(safeUrl, { errorCorrectionLevel: 'H' });
  const count = qr.modules.size;
  const data = qr.modules.data;

  const W = 600;
  const H = 800;

  const heartCenterX = 300;
  const heartCenterY = 398;
  const qrBoxSize = 216;
  const qrX = heartCenterX - qrBoxSize / 2;
  const qrY = heartCenterY - qrBoxSize / 2 - 18;
  const quietPad = 12;

  // Decorative heart dot mosaic OUTSIDE the QR quiet-zone
  const haloDots: string[] = [];
  const step = 11.5;
  for (let gx = 78; gx <= 522; gx += step) {
    for (let gy = 185; gy <= 610; gy += step) {
      const insideQrQuiet =
        gx >= qrX - quietPad - 5 &&
        gx <= qrX + qrBoxSize + quietPad + 5 &&
        gy >= qrY - quietPad - 5 &&
        gy <= qrY + qrBoxSize + quietPad + 5;
      if (insideQrQuiet) continue;

      const nx = (gx - heartCenterX) / 184;
      const ny = (gy - (heartCenterY - 8)) / 172;
      if (isInsideHeartContour(nx, ny)) {
        const hash = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1;
        if (hash > 0.24) {
          const r = 2.6 + hash * 2.1;
          const color = hash > 0.72 ? p.accent : p.dotAccent;
          const opacity = (0.38 + hash * 0.42).toFixed(2);
          haloDots.push(
            `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" opacity="${opacity}" />`,
          );
        }
      }
    }
  }

  const cell = qrBoxSize / count;
  const centerClearRadius = count * 0.145;
  const mid = (count - 1) / 2;
  const moduleElements: string[] = [];

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!data[r * count + c]) continue;
      if (isFinderZone(r, c, count)) continue;

      const dr = r - mid;
      const dc = c - mid;
      if (Math.hypot(dr, dc) < centerClearRadius) continue;

      const x = qrX + c * cell;
      const y = qrY + r * cell;
      const pad = cell * 0.08;
      const size = cell - pad * 2;
      const rx = size * 0.36;
      moduleElements.push(
        `<rect x="${(x + pad).toFixed(2)}" y="${(y + pad).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${p.qrInk}" />`,
      );
    }
  }

  const drawFinderEye = (startRow: number, startCol: number): string => {
    const x = qrX + startCol * cell;
    const y = qrY + startRow * cell;
    const outer = cell * 7;
    const innerCut = cell * 5;
    const core = cell * 3;
    return `
      <rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${outer.toFixed(2)}" height="${outer.toFixed(2)}" rx="${(cell * 1.8).toFixed(2)}" fill="${p.qrInk}" />
      <rect x="${(x + cell).toFixed(2)}" y="${(y + cell).toFixed(2)}" width="${innerCut.toFixed(2)}" height="${innerCut.toFixed(2)}" rx="${(cell * 1.15).toFixed(2)}" fill="${p.qrBg}" />
      <rect x="${(x + cell * 2).toFixed(2)}" y="${(y + cell * 2).toFixed(2)}" width="${core.toFixed(2)}" height="${core.toFixed(2)}" rx="${(cell * 0.85).toFixed(2)}" fill="${p.accent}" />
    `;
  };

  const finders = [
    drawFinderEye(0, 0),
    drawFinderEye(0, count - 7),
    drawFinderEye(count - 7, 0),
  ].join('');

  const centerX = qrX + qrBoxSize / 2;
  const centerY = qrY + qrBoxSize / 2;

  const recipientSafe = escapeXml((opts.recipient || 'Kamu').trim());
  const subtitleSafe = escapeXml((opts.subtitle || 'Scan ini ya, ada sesuatu kecil untukmu.').trim());
  const footerSafe = escapeXml((opts.footer || 'Dibuat khusus untuk hari lahirmu').trim());

  const watermarkMarkup = opts.showWatermark
    ? `
  <!-- Showcase Demo Watermark (Removed automatically in Seller Admin Mode) -->
  <g pointer-events="none">
    <g transform="rotate(-24 300 400)" opacity="0.22">
      <rect x="65" y="348" width="470" height="58" rx="12" fill="${p.cardBg}" stroke="${p.accent}" stroke-width="2" stroke-dasharray="6 4" />
      <text x="300" y="384" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="800" letter-spacing="4" fill="${p.accent}">
        CONTOH DEMO
      </text>
    </g>
    <g transform="rotate(-24 300 400)" opacity="0.14">
      <text x="300" y="210" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="3.5" fill="${p.ink}">
        BONUS PEMBELI PAKET COMPLETE
      </text>
      <text x="300" y="575" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="3.5" fill="${p.ink}">
        FILE HD TANPA WATERMARK
      </text>
    </g>
  </g>
    `
    : '';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <pattern id="qr-grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="${p.cardBorder}" stroke-width="0.6" opacity="0.45" />
    </pattern>
  </defs>

  <rect width="${W}" height="${H}" rx="28" fill="${p.cardBg}" />
  <rect width="${W}" height="${H}" rx="28" fill="url(#qr-grid)" />
  <rect x="20" y="20" width="${W - 40}" height="${H - 40}" rx="20" fill="none" stroke="${p.cardBorder}" stroke-width="1.5" stroke-dasharray="5 5" />

  <g opacity="0.55" fill="none" stroke="${p.accent}" stroke-width="1.4" stroke-linecap="round">
    <path d="M250 72 Q275 64 294 74" />
    <path d="M350 72 Q325 64 306 74" />
    <circle cx="300" cy="73" r="3" fill="${p.accent}" />
  </g>

  <text x="300" y="114" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="38" font-weight="600" fill="${p.ink}">
    Untuk ${recipientSafe}
  </text>
  <text x="300" y="148" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="${p.inkSoft}">
    ${subtitleSafe}
  </text>

  <path
    d="M300 606 C300 606, 94 494, 94 334 C94 252, 158 198, 224 198 C264 198, 288 220, 300 244 C312 220, 336 198, 376 198 C442 198, 506 252, 506 334 C506 494, 300 606, 300 606 Z"
    fill="${p.heartFill}"
    stroke="${p.heartStroke}"
    stroke-width="2"
    stroke-dasharray="6 4"
  />

  <g>${haloDots.join('')}</g>

  <rect
    x="${(qrX - quietPad).toFixed(1)}"
    y="${(qrY - quietPad).toFixed(1)}"
    width="${(qrBoxSize + quietPad * 2).toFixed(1)}"
    height="${(qrBoxSize + quietPad * 2).toFixed(1)}"
    rx="18"
    fill="${p.qrBg}"
    stroke="${p.cardBorder}"
    stroke-width="1.2"
  />

  <g>${moduleElements.join('')}${finders}</g>

  <circle cx="${centerX.toFixed(1)}" cy="${centerY.toFixed(1)}" r="16.5" fill="${p.qrBg}" />
  <path
    d="M${centerX.toFixed(1)} ${(centerY + 8.5).toFixed(1)} C${(centerX - 10).toFixed(1)} ${(centerY + 1.5).toFixed(1)}, ${(centerX - 11).toFixed(1)} ${(centerY - 7.5).toFixed(1)}, ${(centerX - 4.8).toFixed(1)} ${(centerY - 8.2).toFixed(1)} C${(centerX - 1.5).toFixed(1)} ${(centerY - 8.5).toFixed(1)}, ${centerX.toFixed(1)} ${(centerY - 5.2).toFixed(1)}, ${centerX.toFixed(1)} ${(centerY - 5.2).toFixed(1)} C${centerX.toFixed(1)} ${(centerY - 5.2).toFixed(1)}, ${(centerX + 1.5).toFixed(1)} ${(centerY - 8.5).toFixed(1)}, ${(centerX + 4.8).toFixed(1)} ${(centerY - 8.2).toFixed(1)} C${(centerX + 11).toFixed(1)} ${(centerY - 7.5).toFixed(1)}, ${(centerX + 10).toFixed(1)} ${(centerY + 1.5).toFixed(1)}, ${centerX.toFixed(1)} ${(centerY + 8.5).toFixed(1)} Z"
    fill="${p.accent}"
  />

  <text x="300" y="672" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" letter-spacing="2.4" fill="${p.accent}">
    ARAHKAN KAMERA HP KE SINI
  </text>
  <line x1="230" y1="696" x2="370" y2="696" stroke="${p.cardBorder}" stroke-width="1.2" />
  <text x="300" y="728" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="18" fill="${p.inkSoft}">
    ${footerSafe}
  </text>

  ${watermarkMarkup}
</svg>
  `.trim();
}

function initQrStudio() {
  const studioRoot = document.getElementById('qr-studio-root');
  const previewHost = document.getElementById('qr-preview-host');
  const urlInput = document.getElementById('qr-url') as HTMLInputElement | null;
  const recipientInput = document.getElementById('qr-recipient') as HTMLInputElement | null;
  const subtitleInput = document.getElementById('qr-subtitle') as HTMLInputElement | null;
  const footerInput = document.getElementById('qr-footer') as HTMLInputElement | null;
  const themeBtns = document.querySelectorAll<HTMLButtonElement>('[data-qr-theme]');
  const downloadPngBtn = document.getElementById('qr-download-png') as HTMLButtonElement | null;
  const downloadSvgBtn = document.getElementById('qr-download-svg') as HTMLButtonElement | null;

  const showcaseOnlyEls = document.querySelectorAll<HTMLElement>('[data-qr-showcase-only]');
  const adminOnlyEls = document.querySelectorAll<HTMLElement>('[data-qr-admin-only]');
  const openPinBoxBtn = document.getElementById('qr-open-admin-btn');
  const lockAdminBtn = document.getElementById('qr-lock-admin-btn');
  const pinForm = document.getElementById('qr-pin-form') as HTMLFormElement | null;
  const pinInput = document.getElementById('qr-pin-input') as HTMLInputElement | null;
  const pinErrorEl = document.getElementById('qr-pin-error');
  const cancelPinBtn = document.getElementById('qr-cancel-pin-btn');

  if (!studioRoot || !previewHost || !urlInput || !recipientInput || !subtitleInput || !footerInput) return;

  const expectedPinHash = studioRoot.dataset.pinHash || '';
  const demoDefaults = {
    url: `${window.location.origin}/birthday`,
    recipient: recipientInput.dataset.demoValue || recipientInput.value,
    subtitle: subtitleInput.dataset.demoValue || subtitleInput.value,
    footer: footerInput.dataset.demoValue || footerInput.value,
  };

  if (!urlInput.value) {
    urlInput.value = demoDefaults.url;
  }

  let isAdminUnlocked = false;
  try {
    isAdminUnlocked = sessionStorage.getItem('bd-qr-admin-unlocked') === expectedPinHash && Boolean(expectedPinHash);
  } catch {}

  const allowedThemes: QrCardThemeKey[] = ['warm-vintage', 'soft-coquette', 'dreamy-cream'];
  const hydratedTheme = document.documentElement.getAttribute('data-bday-theme') as QrCardThemeKey | null;
  let activeTheme: QrCardThemeKey =
    hydratedTheme && allowedThemes.includes(hydratedTheme) ? hydratedTheme : 'warm-vintage';
  let latestSvg = '';

  const syncQrThemeButtons = () => {
    themeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.qrTheme === activeTheme));
  };

  const render = () => {
    const opts: QrCardOptions = isAdminUnlocked
      ? {
          url: urlInput.value,
          recipient: recipientInput.value,
          subtitle: subtitleInput.value,
          footer: footerInput.value,
          theme: activeTheme,
          showWatermark: false,
        }
      : {
          url: demoDefaults.url,
          recipient: demoDefaults.recipient,
          subtitle: demoDefaults.subtitle,
          footer: demoDefaults.footer,
          theme: activeTheme,
          showWatermark: true,
        };

    latestSvg = buildHeartQrCardSvg(opts);
    previewHost.innerHTML = latestSvg;
    const svgEl = previewHost.querySelector('svg');
    if (svgEl) {
      svgEl.style.width = '100%';
      svgEl.style.height = 'auto';
      svgEl.style.display = 'block';
    }
  };

  const syncModeUI = () => {
    const editableInputs = [urlInput, recipientInput, subtitleInput, footerInput];
    editableInputs.forEach((input) => {
      input.disabled = !isAdminUnlocked;
    });

    if (!isAdminUnlocked) {
      urlInput.value = demoDefaults.url;
      recipientInput.value = demoDefaults.recipient;
      subtitleInput.value = demoDefaults.subtitle;
      footerInput.value = demoDefaults.footer;
    }

    showcaseOnlyEls.forEach((el) => el.classList.toggle('hidden', isAdminUnlocked));
    adminOnlyEls.forEach((el) => el.classList.toggle('hidden', !isAdminUnlocked));

    if (downloadPngBtn) downloadPngBtn.disabled = !isAdminUnlocked;
    if (downloadSvgBtn) downloadSvgBtn.disabled = !isAdminUnlocked;

    render();
  };

  [urlInput, recipientInput, subtitleInput, footerInput].forEach((el) => {
    el.addEventListener('input', () => {
      if (isAdminUnlocked) render();
    });
  });

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.qrTheme as QrCardThemeKey | undefined;
      if (!next) return;
      activeTheme = next;
      syncQrThemeButtons();
      document.documentElement.setAttribute('data-bday-theme', next);
      try {
        localStorage.setItem('bd-theme', next);
      } catch {}
      render();
    });
  });

  // Seller PIN Unlock Flow
  openPinBoxBtn?.addEventListener('click', () => {
    pinForm?.classList.remove('hidden');
    pinErrorEl?.classList.add('hidden');
    pinInput?.focus();
  });

  cancelPinBtn?.addEventListener('click', () => {
    pinForm?.classList.add('hidden');
    if (pinInput) pinInput.value = '';
    pinErrorEl?.classList.add('hidden');
  });

  pinForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = pinInput?.value || '';
    if (expectedPinHash && hashSellerPin(entered) === expectedPinHash) {
      isAdminUnlocked = true;
      try {
        sessionStorage.setItem('bd-qr-admin-unlocked', expectedPinHash);
      } catch {}
      pinForm.classList.add('hidden');
      if (pinInput) pinInput.value = '';
      pinErrorEl?.classList.add('hidden');
      syncModeUI();
    } else {
      pinErrorEl?.classList.remove('hidden');
    }
  });

  lockAdminBtn?.addEventListener('click', () => {
    isAdminUnlocked = false;
    try {
      sessionStorage.removeItem('bd-qr-admin-unlocked');
    } catch {}
    syncModeUI();
  });

  // Protected Downloads (Admin Mode Only)
  downloadSvgBtn?.addEventListener('click', () => {
    if (!isAdminUnlocked || !latestSvg) return;
    const blob = new Blob([latestSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kartu-qr-love-${(recipientInput.value || 'kado').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  });

  downloadPngBtn?.addEventListener('click', () => {
    if (!isAdminUnlocked || !latestSvg) return;
    const svgBlob = new Blob([latestSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1600;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1200, 1600);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `kartu-qr-love-${(recipientInput.value || 'kado').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
        a.click();
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  syncQrThemeButtons();
  syncModeUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQrStudio);
} else {
  initQrStudio();
}
