import type { AspectRatio, MediaType } from '../types';

export interface ResolvedMedia {
  renderKind: 'iframe' | 'image' | 'demo-reel' | 'link';
  embedUrl: string;
  thumbnailUrl: string;
  suggestedRatio?: AspectRatio;
  platformBadge: string;
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('demo://')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id || null;
    }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = u.searchParams.get('v');
      if (v) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
        return parts[1];
      }
    }
  } catch {
    // ignore invalid URL
  }
  return null;
}

export function extractGoogleDriveId(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.toLowerCase().includes('drive.google.com')) return null;
    const matchPath = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (matchPath?.[1]) return matchPath[1];
    const idParam = u.searchParams.get('id');
    if (idParam) return idParam;
  } catch {
    // ignore
  }
  return null;
}

export function extractInstagramEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.toLowerCase().includes('instagram.com')) return null;
    const match = u.pathname.match(/\/(reel|p|tv)\/([a-zA-Z0-9_-]+)/);
    if (match) {
      return `https://www.instagram.com/${match[1]}/${match[2]}/embed`;
    }
  } catch {
    // ignore
  }
  return null;
}

export function extractTikTokEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.toLowerCase().includes('tiktok.com')) return null;
    const match = u.pathname.match(/\/video\/(\d+)/);
    if (match?.[1]) {
      return `https://www.tiktok.com/embed/v2/${match[1]}`;
    }
  } catch {
    // ignore
  }
  return null;
}

export function looksLikeImageUrl(url: string): boolean {
  if (url.startsWith('/demo-assets/')) return true;
  const clean = url.split('?')[0].toLowerCase();
  return /\.(png|jpe?g|webp|gif|svg|avif)$/.test(clean);
}

export function resolveMedia(
  mediaUrl: string,
  explicitType?: MediaType | string,
  customThumbnail?: string
): ResolvedMedia {
  const url = (mediaUrl || '').trim();
  const safeThumb = customThumbnail && isSafeUrl(customThumbnail) ? customThumbnail.trim() : '';

  if (!url || !isSafeUrl(url)) {
    return {
      renderKind: 'link',
      embedUrl: '#',
      thumbnailUrl: safeThumb || '/demo-assets/thumb-editor-youtube.svg',
      platformBadge: 'Preview',
    };
  }

  if (url.startsWith('demo://') || explicitType === 'demo-reel') {
    return {
      renderKind: 'demo-reel',
      embedUrl: url,
      thumbnailUrl: safeThumb || '/demo-assets/thumb-editor-youtube.svg',
      platformBadge: 'Showreel',
    };
  }

  const ytId = extractYouTubeId(url);
  if (ytId) {
    const isShort = url.includes('/shorts/');
    return {
      renderKind: 'iframe',
      embedUrl: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`,
      thumbnailUrl: safeThumb || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      suggestedRatio: isShort ? '9:16' : '16:9',
      platformBadge: isShort ? 'YT Shorts' : 'YouTube',
    };
  }

  const driveId = extractGoogleDriveId(url);
  if (driveId) {
    if (explicitType === 'image') {
      const imgUrl = `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`;
      return {
        renderKind: 'image',
        embedUrl: imgUrl,
        thumbnailUrl: safeThumb || `https://drive.google.com/thumbnail?id=${driveId}&sz=w900`,
        platformBadge: 'Image',
      };
    }
    return {
      renderKind: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      thumbnailUrl: safeThumb || `https://drive.google.com/thumbnail?id=${driveId}&sz=w900`,
      platformBadge: 'GDrive Video',
    };
  }

  const igEmbed = extractInstagramEmbed(url);
  if (igEmbed) {
    return {
      renderKind: 'iframe',
      embedUrl: igEmbed,
      thumbnailUrl: safeThumb || '/demo-assets/thumb-editor-reels.svg',
      suggestedRatio: '9:16',
      platformBadge: 'IG Reels',
    };
  }

  const ttEmbed = extractTikTokEmbed(url);
  if (ttEmbed) {
    return {
      renderKind: 'iframe',
      embedUrl: ttEmbed,
      thumbnailUrl: safeThumb || '/demo-assets/thumb-editor-reels.svg',
      suggestedRatio: '9:16',
      platformBadge: 'TikTok',
    };
  }

  if (explicitType === 'image' || looksLikeImageUrl(url)) {
    return {
      renderKind: 'image',
      embedUrl: url,
      thumbnailUrl: safeThumb || url,
      platformBadge: 'Artwork',
    };
  }

  if (explicitType === 'youtube' || explicitType === 'gdrive') {
    return {
      renderKind: 'iframe',
      embedUrl: url,
      thumbnailUrl: safeThumb || '/demo-assets/thumb-editor-youtube.svg',
      platformBadge: explicitType === 'youtube' ? 'YouTube' : 'GDrive',
    };
  }

  return {
    renderKind: 'link',
    embedUrl: url,
    thumbnailUrl: safeThumb || '/demo-assets/thumb-art-brand.svg',
    platformBadge: 'External Link',
  };
}
