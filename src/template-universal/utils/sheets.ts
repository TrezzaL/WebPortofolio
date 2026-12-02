import type {
  AspectRatio,
  MediaType,
  NicheProfileData,
  RateServiceItem,
  SiteConfig,
  SocialLink,
  TestimonialItem,
  VtuberScheduleItem,
  WorkItem,
} from '../types';

interface GvizCell {
  v: unknown;
  f?: string;
}

interface GvizTable {
  cols: { id: string; label: string; type: string }[];
  rows: { c: (GvizCell | null)[] }[];
}

export interface SheetsSyncResult {
  profilePatch: Partial<NicheProfileData>;
  works?: WorkItem[];
  rateServices?: RateServiceItem[];
  testimonials?: TestimonialItem[];
  schedule?: VtuberScheduleItem[];
  syncedTabs: string[];
}

function normalizeHeader(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function parseGvizJson(rawText: string): GvizTable | null {
  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(rawText.slice(start, end + 1));
    if (parsed?.status === 'error' || !parsed?.table) return null;
    return parsed.table as GvizTable;
  } catch {
    return null;
  }
}

function tableToRecords(table: GvizTable): { headers: string[]; rows: Record<string, string>[] } {
  let headers = table.cols.map((col) => normalizeHeader(col.label || ''));
  let dataRows = table.rows || [];

  // Fallback if Google Visualization did not populate col.label
  const hasAnyLabel = headers.some((h) => h.length > 0);
  if (!hasAnyLabel && dataRows.length > 0) {
    headers = (dataRows[0].c || []).map((cell) => normalizeHeader(String(cell?.v ?? '')));
    dataRows = dataRows.slice(1);
  }

  const rows: Record<string, string>[] = [];
  for (const row of dataRows) {
    if (!row?.c) continue;
    const obj: Record<string, string> = {};
    let hasValue = false;
    headers.forEach((key, idx) => {
      if (!key) return;
      const cell = row.c[idx];
      const rawVal = cell?.v ?? '';
      const strVal = rawVal === null || rawVal === undefined ? '' : String(rawVal).trim();
      if (strVal !== '') hasValue = true;
      obj[key] = strVal;
    });
    if (hasValue) rows.push(obj);
  }

  return { headers, rows };
}

async function fetchTab(sheetId: string, tabName: string): Promise<{ headers: string[]; rows: Record<string, string>[] } | null> {
  if (!sheetId || !tabName) return null;
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json&headers=1&sheet=${encodeURIComponent(tabName)}`;
  const res = await fetch(url, { method: 'GET', mode: 'cors' });
  if (!res.ok) return null;
  const text = await res.text();
  const table = parseGvizJson(text);
  if (!table) return null;
  return tableToRecords(table);
}

function pickField(row: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    if (row[k] !== undefined && row[k] !== '') return row[k];
  }
  return '';
}

function isTruthyVisible(raw: string): boolean {
  if (!raw) return true;
  const v = raw.trim().toLowerCase();
  return !['false', 'tidak', 'no', '0', 'hide', 'off'].includes(v);
}

function normalizeRatio(raw: string): AspectRatio {
  const cleaned = raw.trim();
  if (cleaned === '9:16' || cleaned === '1:1' || cleaned === '4:5' || cleaned === '16:9') {
    return cleaned;
  }
  return '16:9';
}

function normalizeMediaType(raw: string, url: string): MediaType {
  const v = raw.trim().toLowerCase();
  if (v === 'youtube' || v === 'gdrive' || v === 'image' || v === 'link') return v;
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
  if (url.includes('drive.google.com')) return 'gdrive';
  if (/\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(url)) return 'image';
  return 'youtube';
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

/**
 * Mengambil data portofolio langsung dari Google Sheets publik (Share -> Viewer)
 * Mendukung 2 format sekaligus:
 * 1. Format ringkas dari panduan-update-konten.pdf (Tab Pengaturan & Portofolio)
 * 2. Format universal multi-media (Tab Pengaturan, Karya, RateCard, Testimoni, Jadwal)
 */
export async function fetchSheetsPortfolio(
  sheetId: string,
  config: SiteConfig
): Promise<SheetsSyncResult | null> {
  const cleanId = sheetId.trim();
  if (!cleanId) return null;

  const cacheKey = `ut-sheets-v1:${cleanId}`;
  try {
    const cachedRaw = sessionStorage.getItem(cacheKey);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { ts: number; data: SheetsSyncResult };
      if (Date.now() - parsed.ts < config.googleSheets.cacheTtlMs) {
        return parsed.data;
      }
    }
  } catch {
    // ignore storage errors
  }

  const tabs = config.googleSheets.tabs;
  const result: SheetsSyncResult = { profilePatch: {}, syncedTabs: [] };

  // 1. Tab Pengaturan (key-value)
  try {
    const settingsTab = await fetchTab(cleanId, tabs.settings);
    if (settingsTab && settingsTab.rows.length > 0) {
      const isKeyValue = settingsTab.headers.some((h) =>
        ['kunci', 'key', 'kolom_a', 'pengaturan', 'field'].includes(h)
      ) || settingsTab.headers.length <= 3;

      if (isKeyValue) {
        const kv: Record<string, string> = {};
        for (const row of settingsTab.rows) {
          const vals = Object.values(row);
          const rawKey = pickField(row, ['kunci', 'key', 'kolom_a', 'field']) || vals[0] || '';
          const rawVal = pickField(row, ['isi', 'value', 'isi_value', 'kolom_b']) || vals[1] || '';
          if (rawKey) kv[normalizeHeader(rawKey)] = rawVal;
        }

        if (Object.keys(kv).length > 0) {
          result.syncedTabs.push(tabs.settings);
          const patch: Partial<NicheProfileData> = {};
          if (kv.nama || kv.brand || kv.nama_brand) {
            patch.brandName = kv.nama || kv.brand || kv.nama_brand;
          }
          if (kv.tagline) {
            patch.tagline = { id: kv.tagline, en: kv.tagline_en || kv.tagline };
          }
          if (kv.bio || kv.deskripsi) {
            const b = kv.bio || kv.deskripsi;
            patch.bio = { id: b, en: kv.bio_en || b };
          }
          if (kv.avatar_url || kv.avatar || kv.foto) {
            patch.avatarUrl = kv.avatar_url || kv.avatar || kv.foto;
          }
          if (kv.status || kv.status_commission) {
            const st = (kv.status || kv.status_commission).toUpperCase();
            patch.status = st.includes('CLOSE') || st.includes('TUTUP') ? 'CLOSE' : 'OPEN';
            patch.statusNote = {
              id: patch.status === 'OPEN' ? 'Open Commission • Tersedia' : 'Close Commission • Penuh Sementara',
              en: patch.status === 'OPEN' ? 'Open Commission • Available' : 'Close Commission • Currently Full',
            };
          }
          if (kv.lokasi || kv.location) patch.location = kv.lokasi || kv.location;
          if (kv.whatsapp || kv.wa) patch.whatsappNumber = normalizePhone(kv.whatsapp || kv.wa);

          const socialList: SocialLink[] = [];
          const donationList: SocialLink[] = [];
          if (kv.discord) socialList.push({ label: 'Discord', handle: kv.discord, url: kv.discord.startsWith('http') ? kv.discord : 'https://discord.com', kind: 'discord' });
          if (kv.ig || kv.instagram) {
            const h = kv.ig || kv.instagram;
            socialList.push({ label: 'Instagram', handle: h, url: h.startsWith('http') ? h : `https://instagram.com/${h.replace(/^@/, '')}`, kind: 'instagram' });
          }
          if (kv.youtube || kv.yt) {
            const h = kv.youtube || kv.yt;
            socialList.push({ label: 'YouTube', handle: h, url: h.startsWith('http') ? h : `https://youtube.com/@${h.replace(/^@/, '')}`, kind: 'youtube' });
          }
          if (kv.tiktok) {
            socialList.push({ label: 'TikTok', handle: kv.tiktok, url: kv.tiktok.startsWith('http') ? kv.tiktok : `https://tiktok.com/@${kv.tiktok.replace(/^@/, '')}`, kind: 'tiktok' });
          }
          if (kv.x || kv.twitter) {
            const h = kv.x || kv.twitter;
            socialList.push({ label: 'X / Twitter', handle: h, url: h.startsWith('http') ? h : `https://x.com/${h.replace(/^@/, '')}`, kind: 'x' });
          }
          if (kv.saweria) donationList.push({ label: 'Saweria', handle: 'Dukung Karya', url: kv.saweria, kind: 'saweria' });
          if (kv.trakteer) donationList.push({ label: 'Trakteer', handle: 'Traktir Kopi', url: kv.trakteer, kind: 'trakteer' });
          if (kv.sociabuzz) donationList.push({ label: 'Sociabuzz', handle: 'Support', url: kv.sociabuzz, kind: 'sociabuzz' });

          if (socialList.length > 0) patch.socials = socialList;
          if (donationList.length > 0) patch.donations = donationList;
          result.profilePatch = patch;
        }
      }
    }
  } catch {
    // ignore settings tab error
  }

  // 2. Tab Karya / Portofolio
  if (config.modules.showcase) {
    for (const tabName of [tabs.works, tabs.worksFallback]) {
      try {
        const worksTab = await fetchTab(cleanId, tabName);
        if (!worksTab) continue;
        const looksLikeWorks = worksTab.headers.some((h) =>
          ['judul', 'title', 'link_video', 'media_url', 'link'].includes(h)
        );
        if (!looksLikeWorks) continue;

        const items: WorkItem[] = worksTab.rows
          .filter((row) => isTruthyVisible(pickField(row, ['tampilkan', 'visible', 'aktif'])))
          .map((row, index) => {
            const mediaUrl = pickField(row, ['media_url', 'link_video', 'link', 'url']);
            const title = pickField(row, ['judul', 'title', 'nama_karya']) || `Karya #${index + 1}`;
            const category = pickField(row, ['kategori', 'category']) || 'Umum';
            const rawType = pickField(row, ['tipe_media', 'tipe', 'type']);
            const rawRatio = pickField(row, ['rasio', 'ratio', 'aspect']);
            const thumb = pickField(row, ['thumbnail_url', 'thumbnail', 'cover']);
            const desc = pickField(row, ['deskripsi_singkat', 'deskripsi', 'description']);
            const toolsStr = pickField(row, ['tools', 'aplikasi', 'software']);
            return {
              id: `gs-work-${index}`,
              title,
              category,
              mediaType: normalizeMediaType(rawType, mediaUrl),
              ratio: normalizeRatio(rawRatio),
              mediaUrl,
              thumbnailUrl: thumb,
              description: desc,
              tools: toolsStr ? toolsStr.split(',').map((s) => s.trim()).filter(Boolean) : [],
              visible: true,
            };
          })
          .filter((w) => Boolean(w.mediaUrl));

        if (items.length > 0) {
          result.works = items;
          result.syncedTabs.push(tabName);
          break;
        }
      } catch {
        // try next fallback tab
      }
    }
  }

  // 3. Tab RateCard (opsional)
  if (config.modules.rateCardStatic || config.modules.rateCardInteractive) {
    try {
      const rateTab = await fetchTab(cleanId, tabs.rateCard);
      const looksLikeRates = rateTab?.headers.some((h) => ['nama_paket', 'harga_mulai', 'harga'].includes(h));
      if (rateTab && looksLikeRates) {
        const services: RateServiceItem[] = rateTab.rows.map((row, idx) => {
          const name = pickField(row, ['nama_paket', 'paket', 'nama']) || `Paket ${idx + 1}`;
          const cat = pickField(row, ['kategori', 'subjudul']) || 'Layanan';
          const priceRaw = pickField(row, ['harga_mulai', 'harga', 'price']).replace(/\D/g, '');
          const eta = pickField(row, ['estimasi_pengerjaan', 'estimasi', 'durasi']) || '2–3 Hari';
          const unit = pickField(row, ['satuan', 'unit']) || '/ proyek';
          const detail = pickField(row, ['detail_fitur', 'fitur', 'deskripsi']);
          const features = detail
            ? detail.split(/[;|,\n]/).map((s) => s.trim()).filter(Boolean)
            : ['Konsultasi via chat', 'Revisi minor 2x'];

          return {
            id: `gs-rate-${idx}`,
            name: { id: name, en: name },
            category: { id: cat, en: cat },
            basePrice: Number(priceRaw) || 100000,
            unit: { id: unit, en: unit },
            eta: { id: eta, en: eta },
            features: { id: features, en: features },
            popular: idx === 0,
          };
        });
        if (services.length > 0) {
          result.rateServices = services;
          result.syncedTabs.push(tabs.rateCard);
        }
      }
    } catch {
      // ignore
    }
  }

  // 4. Tab Testimoni (opsional)
  if (config.modules.testimonials) {
    try {
      const revTab = await fetchTab(cleanId, tabs.testimonials);
      const looksLikeReviews = revTab?.headers.some((h) => ['nama_klien', 'isi_ulasan', 'ulasan', 'testimoni'].includes(h));
      if (revTab && looksLikeReviews) {
        const reviews: TestimonialItem[] = revTab.rows.map((row, idx) => {
          const clientName = pickField(row, ['nama_klien', 'nama', 'klien']) || 'Klien';
          const role = pickField(row, ['peran_atau_channel', 'peran', 'channel', 'usaha']) || 'Creator';
          const quote = pickField(row, ['isi_ulasan', 'ulasan', 'testimoni', 'komentar']);
          const rating = Math.min(5, Math.max(1, Number(pickField(row, ['rating', 'bintang'])) || 5));
          return {
            id: `gs-rev-${idx}`,
            clientName,
            roleOrChannel: role,
            quote: { id: quote, en: quote },
            rating,
          };
        }).filter((r) => Boolean(r.quote.id));

        if (reviews.length > 0) {
          result.testimonials = reviews;
          result.syncedTabs.push(tabs.testimonials);
        }
      }
    } catch {
      // ignore
    }
  }

  // 5. Tab Jadwal (VTuber Lite opsional)
  if (config.modules.vtuberSchedule) {
    try {
      const schTab = await fetchTab(cleanId, tabs.schedule);
      const looksLikeSch = schTab?.headers.some((h) => ['hari', 'day', 'jam', 'waktu'].includes(h));
      if (schTab && looksLikeSch) {
        const items: VtuberScheduleItem[] = schTab.rows.map((row) => {
          const day = pickField(row, ['hari', 'day']) || 'Senin';
          const time = pickField(row, ['jam', 'waktu', 'time']) || '20:00 WIB';
          const title = pickField(row, ['acara', 'judul', 'kegiatan', 'title']) || 'Live Stream';
          const platform = pickField(row, ['platform', 'tempat']) || 'YouTube';
          return {
            day: { id: day, en: day },
            time,
            title: { id: title, en: title },
            platform,
          };
        });
        if (items.length > 0) {
          result.schedule = items;
          result.syncedTabs.push(tabs.schedule);
        }
      }
    } catch {
      // ignore
    }
  }

  if (result.syncedTabs.length > 0) {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: result }));
    } catch {
      // ignore
    }
    return result;
  }

  return null;
}
