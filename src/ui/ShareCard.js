import { EPILOGUE_DATA } from '../data/canonicalData.js';

const CANONICAL_SHARE_URL = 'https://siddharthsabron.github.io/darkgraph/';

function buildShareUrl(store) {
  const state = store.getState();
  const base =
    typeof window !== 'undefined' && window.location.hostname.includes('github.io')
      ? `${window.location.origin}${window.location.pathname}`
      : typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? `${window.location.origin}${window.location.pathname}`
      : CANONICAL_SHARE_URL;

  const url = new URL(base);
  url.searchParams.set('mode', state.experienceMode === 'LORE' ? 'lore' : 'newcomer');
  if (state.activeChapterIndex !== null) {
    url.searchParams.set('chapter', String(state.activeChapterIndex));
  }
  if (state.selectedNodeId) {
    url.searchParams.set('node', state.selectedNodeId);
  }
  return url.toString();
}

export async function shareExperience(store) {
  const state = store.getState();
  const shareUrl = buildShareUrl(store);
  const isNewcomer = state.experienceMode === 'NEWCOMER';
  const title = isNewcomer
    ? 'DER KNOTEN — 3D Time-Loop Architecture (No Spoilers)'
    : 'DER KNOTEN // 08.11.1971 — DARK 3D Timeline & Collapse';
  const text = isNewcomer
    ? 'What if two entire universes existed because of one rainy night? Explore this 161k-particle 3D time-loop visualization.'
    : 'Explore how every paradox in DARK traces back to one rainy bridge on 08.11.1971 — and watch the knot dissolve.';

  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url: shareUrl });
      store.showToast('SHARED DER KNOTEN');
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      store.showToast('LINK COPIED — SHARE THE KNOT');
      return;
    }
  } catch {
    // Fallback below
  }

  // Legacy clipboard fallback
  const input = document.createElement('input');
  input.value = shareUrl;
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    store.showToast('LINK COPIED — SHARE THE KNOT');
  } catch {
    store.showToast(shareUrl);
  } finally {
    document.body.removeChild(input);
  }
}

export async function downloadPoster(sceneEngine, store) {
  if (!sceneEngine || typeof sceneEngine.captureDataURL !== 'function') {
    store.showToast('CANVAS CAPTURE UNAVAILABLE');
    return;
  }

  const dataUrl = sceneEngine.captureDataURL();
  if (!dataUrl) {
    store.showToast('CANVAS CAPTURE UNAVAILABLE');
    return;
  }

  const state = store.getState();
  const isNewcomer = state.experienceMode === 'NEWCOMER';

  const img = new Image();
  img.onload = () => {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, W, H);

    // Cover-crop WebGL render into 4:5 portrait frame
    const scale = Math.max(W / img.width, H / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2 - 40, drawW, drawH);

    // Top & bottom cinematic obsidian vignettes
    const topGrad = ctx.createLinearGradient(0, 0, 0, 340);
    topGrad.addColorStop(0, 'rgba(5, 6, 8, 0.92)');
    topGrad.addColorStop(1, 'rgba(5, 6, 8, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 340);

    const botGrad = ctx.createLinearGradient(0, H - 500, 0, H);
    botGrad.addColorStop(0, 'rgba(5, 6, 8, 0)');
    botGrad.addColorStop(0.55, 'rgba(5, 6, 8, 0.85)');
    botGrad.addColorStop(1, 'rgba(5, 6, 8, 0.98)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H - 500, W, 500);

    // Hairline museum frame
    ctx.strokeStyle = 'rgba(245, 247, 250, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // Header
    ctx.fillStyle = '#F5F7FA';
    ctx.font = '500 54px Didot, "Bodoni MT", Baskerville, Georgia, serif';
    ctx.fillText('DER KNOTEN', 82, 128);

    ctx.fillStyle = '#E5A93C';
    ctx.font = '600 21px "SF Mono", ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(
      isNewcomer
        ? '3 WORLDS · 1 TIME PARADOX · NO SPOILERS'
        : '// 08.11.1971 · 2 WORLDS ERASED · 1 TIMELINE RESTORED',
      82,
      166
    );

    // Bottom quote
    const quote = isNewcomer
      ? EPILOGUE_DATA.newcomer.quote
      : '“I had the strangest dream last night… like a déjà vu. Dark, endless—and I thought I saw a boy in a yellow jacket.”';
    ctx.fillStyle = '#E5A93C';
    ctx.font = 'italic 30px Didot, "Bodoni MT", Baskerville, Georgia, serif';

    const maxWidth = W - 164;
    const words = quote.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    let y = H - 230 - (lines.length - 1) * 42;
    for (const line of lines) {
      ctx.fillText(line, 82, y);
      y += 42;
    }

    ctx.fillStyle = 'rgba(245, 247, 250, 0.72)';
    ctx.font = '500 18px "SF Mono", ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(
      state.dissolveState === 'COLLAPSED'
        ? '2 WORLDS ERASED · 1 LINEAR TIMELINE RESTORED'
        : '161,000-PARTICLE INTERACTIVE 3D CAUSAL SCULPTURE',
      82,
      H - 122
    );

    ctx.fillStyle = 'rgba(124, 198, 254, 0.85)';
    ctx.font = '500 17px "SF Mono", ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText('siddharthsabron.github.io/darkgraph', 82, H - 84);

    const outUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = outUrl;
    a.download = isNewcomer ? 'der-knoten-poster.png' : 'der-knoten-08-11-1971.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    store.showToast('POSTER SAVED (1080×1350 PNG)');
  };
  img.src = dataUrl;
}
