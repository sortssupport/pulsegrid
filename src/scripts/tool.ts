import QRCode from 'qrcode';
import { zipSync } from 'fflate';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const canvas = $('previewCanvas') as HTMLCanvasElement | null;
const context = canvas?.getContext('2d') ?? null;
let loadedImage: HTMLImageElement | null = null;
let imageUrl = '';
let slideZipEntries: Record<string, Uint8Array> = {};
const status = (message: string) => { const el = $('toolStatus'); if (el) el.textContent = message; };
const text = (id: string) => {
  const element = $(id);
  return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement ? element.value : '';
};
const safeNumber = (id: string) => Math.max(0, Number(text(id)) || 0);
const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const characterCount = (value: string) => Array.from(graphemeSegmenter.segment(value)).length;

function drawImageCover(target: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number, focusX = .5, focusY = .5) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sw = width / scale, sh = height / scale;
  target.drawImage(image, (image.naturalWidth - sw) * focusX, (image.naturalHeight - sh) * focusY, sw, sh, x, y, width, height);
}

function repaint() {
  if (!canvas || !context) return;
  const kind = document.body.dataset.toolKind ?? '';
  const w = canvas.width, h = canvas.height;
  context.clearRect(0, 0, w, h);
  context.fillStyle = '#f2f5f3';
  context.fillRect(0, 0, w, h);
  if (kind === 'safezone') {
    if (loadedImage) drawImageCover(context, loadedImage, 0, 0, w, h);
    if ($<HTMLInputElement>('showOverlay')?.checked) {
      const zones: Record<string, { top: number; bottom: number; right: number }> = {
        instagram: { top: .1, bottom: .24, right: .2 },
        youtube: { top: .09, bottom: .22, right: .17 },
        tiktok: { top: .12, bottom: .25, right: .19 },
      };
      const zone = zones[text('platform')] ?? zones.instagram;
      context.fillStyle = 'rgba(230,70,65,.2)';
      context.fillRect(0, 0, w, h * zone.top);
      context.fillRect(0, h * (1 - zone.bottom), w, h * zone.bottom);
      context.fillRect(w * (1 - zone.right), h * .18, w * zone.right, h * .54);
      context.strokeStyle = '#fff';
      context.setLineDash([12, 8]);
      context.strokeRect(w * zone.right, h * zone.top + 10, w * (1 - zone.right - .04), h * (1 - zone.top - zone.bottom) - 20);
      context.setLineDash([]);
      context.fillStyle = '#fff';
      context.font = `bold ${Math.max(14, w * .027)}px system-ui`;
      context.fillText(`${text('platform')} · illustrative UI zones`, w * .08, h * .12);
    }
    return;
  }
  if (kind === 'resizer') {
    if (loadedImage) drawImageCover(context, loadedImage, 0, 0, w, h, Number(text('focusX')) / 100, Number(text('focusY')) / 100);
    if ($<HTMLInputElement>('showOverlay')?.checked && text('preset') === '2560,1440') {
      context.strokeStyle = '#087a54';
      context.lineWidth = Math.max(2, w * .005);
      context.setLineDash([14, 8]);
      context.strokeRect(w * .197, h * .353, w * .606, h * .294);
      context.setLineDash([]);
    }
    return;
  }
  if (kind === 'thumbnail') {
    const dark = text('previewMode').includes('Dark');
    context.fillStyle = dark ? '#151515' : '#fff';
    context.fillRect(0, 0, w, h);
    const imageHeight = Math.round(h * .58);
    if (loadedImage) drawImageCover(context, loadedImage, 0, 0, w, imageHeight);
    else {
      context.fillStyle = '#4d7665';
      context.fillRect(0, 0, w, imageHeight);
      context.fillStyle = 'white'; context.font = 'bold 38px system-ui'; context.fillText('Thumbnail preview', 30, imageHeight / 2);
    }
    context.fillStyle = dark ? '#fff' : '#181818';
    context.font = 'bold 32px system-ui';
    const title = text('videoTitle') || 'Your video title';
    let visibleTitle = title;
    while (visibleTitle.length > 1 && context.measureText(`${visibleTitle}…`).width > w - 44) visibleTitle = visibleTitle.slice(0, -1);
    context.fillText(visibleTitle === title ? title : `${visibleTitle}…`, 22, imageHeight + 54);
    context.font = '22px system-ui'; context.fillStyle = dark ? '#bbb' : '#666';
    context.fillText(text('channelName') || 'Channel name', 22, imageHeight + 96);
    context.fillText(text('previewMode') || 'Home grid', 22, h - 24);
    updateThumbnailExamples();
    return;
  }
  if (kind === 'post') {
    context.fillStyle = '#fff'; context.fillRect(18, 30, w - 36, h - 60);
    context.strokeStyle = '#dce4df'; context.strokeRect(18, 30, w - 36, h - 60);
    context.fillStyle = '#19241f'; context.font = 'bold 30px system-ui';
    const display = text('displayName') || 'Creator Name';
    context.fillText(display.slice(0, 30) + ($<HTMLInputElement>('verified')?.checked ? ' ✓' : ''), 42, 84);
    context.font = '22px system-ui'; context.fillStyle = '#65716b';
    context.fillText(`${text('handle') || '@creator'} · ${text('platform') || 'Social post'}`, 42, 120);
    context.fillStyle = '#202923'; context.font = '24px system-ui';
    const lines = (text('postText') || 'Your post text preview').split(/\s+/);
    let line = '', y = 172;
    for (const word of lines) {
      const next = `${line} ${word}`.trim();
      if (context.measureText(next).width > w - 84) { context.fillText(line, 42, y); y += 34; line = word; }
      else line = next;
    }
    if (line && y < h - 70) context.fillText(line, 42, y);
    if (loadedImage) drawImageCover(context, loadedImage, 42, Math.min(h * .52, y + 34), w - 84, h * .27);
    if (text('linkTitle') || text('linkUrl')) {
      const cardY = h * .84;
      context.fillStyle = '#f1f5f2';
      context.fillRect(42, cardY, w - 84, h * .13);
      context.strokeStyle = '#dce4df';
      context.strokeRect(42, cardY, w - 84, h * .13);
      context.fillStyle = '#19241f';
      context.font = 'bold 22px system-ui';
      context.fillText((text('linkTitle') || 'Link preview').slice(0, 42), 58, cardY + 36);
      context.font = '18px system-ui';
      context.fillStyle = '#65716b';
      context.fillText((text('linkUrl') || '').slice(0, 64), 58, cardY + 68);
    }
    return;
  }
  if (loadedImage) drawImageCover(context, loadedImage, 0, 0, w, h);
  else {
    context.fillStyle = '#506b5e'; context.font = 'bold 36px system-ui'; context.fillText('Choose an image to preview', 36, h / 2);
  }
}

function downloadCanvas(mime = 'image/png', filename = 'pulsegrid-export') {
  if (!canvas) return;
  canvas.toBlob((blob) => {
    if (!blob) { status('Could not export this image. Try PNG or a smaller source.'); return; }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${filename}.${mime === 'image/jpeg' ? 'jpg' : mime === 'image/webp' ? 'webp' : 'png'}`; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, mime, .92);
}

document.body.addEventListener('change', (event) => {
  const target = event.target as HTMLInputElement | HTMLSelectElement;
  if (target.id === 'imageFile' && target instanceof HTMLInputElement && target.files?.[0]) {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = URL.createObjectURL(target.files[0]);
    loadedImage = new Image();
    loadedImage.onload = () => { status(`Image loaded locally (${loadedImage?.naturalWidth} × ${loadedImage?.naturalHeight}).`); repaint(); };
    loadedImage.onerror = () => status('This image could not be opened by your browser.');
    loadedImage.src = imageUrl;
  }
  if (target.id === 'preset' && canvas) {
    const [w, h] = text('preset').split(',').map(Number);
    canvas.width = Math.min(w, 1280); canvas.height = Math.min(h, 1920);
  }
  if (target.id === 'slideRatio' && canvas) {
    const ratio = text('slideRatio');
    if (ratio !== 'grid') { const [w, h] = ratio.split(',').map(Number); canvas.width = Math.min(w, 1080); canvas.height = Math.min(h, 1350); }
  }
  if (['imageFile', 'showOverlay', 'platform', 'preset', 'previewMode', 'videoTitle', 'channelName', 'displayName', 'handle', 'verified', 'postText', 'focusX', 'focusY', 'linkTitle', 'linkUrl'].includes(target.id)) repaint();
});

document.body.addEventListener('input', (event) => {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (target.id === 'sourceText') {
    const counter = $('counterSummary');
    const count = characterCount(target.value);
    if (counter) {
      const limits = [['LinkedIn fold', 210], ['X', 280], ['Threads', 500], ['Instagram preview fold', 125]] as const;
      const exceeded = limits.filter(([, limit]) => count > limit).map(([name]) => name);
      counter.textContent = `${count} characters · LinkedIn fold 210 · X 280 · Threads 500 · Instagram preview 125${exceeded.length ? ` · Over: ${exceeded.join(', ')}` : ''}`;
    }
    const bio = $('bioCount');
    if (bio) {
      const [name, limitRaw] = text('platform').split('|');
      const limit = Number(limitRaw) || 150;
      bio.textContent = `${count} / ${limit} characters for ${name}${count > limit ? ' — over this reference limit' : ''}`;
      const preview = $('bioPreview'); if (preview) preview.textContent = target.value || 'Your bio preview appears here.';
    }
  }
  if (['videoTitle', 'channelName', 'displayName', 'handle', 'postText', 'linkTitle', 'linkUrl'].includes(target.id)) repaint();
});

document.body.addEventListener('click', async (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest('button');
  if (!button) return;
  try {
    if (button.classList.contains('format')) {
      const source = $('sourceText') as HTMLTextAreaElement | null;
      if (!source) return;
      source.value = mapUnicode(source.value, button.dataset.style ?? '');
      source.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (button.id === 'bulletList' || button.id === 'numberList') {
      const source = $('sourceText') as HTMLTextAreaElement | null;
      if (source) source.value = source.value.split('\n').map((line, i) => button.id === 'bulletList' ? `• ${line}` : `${i + 1}. ${line}`).join('\n');
    } else if (button.id === 'splitThread') {
      const words = text('sourceText').trim().split(/\s+/);
      const posts: string[] = []; let current = '';
      for (const word of words) {
        const next = `${current} ${word}`.trim();
        if (characterCount(next) > 270 && current) { posts.push(current); current = word; } else current = next;
      }
      if (current) posts.push(current);
      const result = $('threadResults');
      if (result) result.innerHTML = posts.map((post, i) => {
        const numbered = `${i + 1}/${posts.length} ${post}`;
        return `<p><strong>${i + 1}/${posts.length}</strong> ${escapeHtml(post)} <button class="button secondary copy-thread" data-copy="${encodeURIComponent(numbered)}">Copy</button></p>`;
      }).join('');
    } else if (button.classList.contains('copy-thread')) {
      await navigator.clipboard.writeText(decodeURIComponent(button.dataset.copy ?? '')); status('Post copied.');
    } else if (button.id === 'copyText') {
      await navigator.clipboard.writeText($('tagResult') ? text('tagResult') : text('sourceText')); status('Copied to clipboard.');
    } else if (button.id === 'downloadCanvas') {
      const format = text('format') || 'image/png';
      if (canvas && document.body.dataset.toolKind === 'resizer') {
        const [w, h] = text('preset').split(',').map(Number); canvas.width = w; canvas.height = h; repaint();
      }
      downloadCanvas(format, 'pulsegrid-preview');
    } else if (button.id === 'downloadPdf') {
      downloadPdf();
    } else if (button.id === 'splitSlides') {
      splitSlides();
    } else if (button.id === 'downloadSlidesZip') {
      if (!Object.keys(slideZipEntries).length) { status('Create slides first.'); return; }
      const archive = zipSync(slideZipEntries);
      const url = URL.createObjectURL(new Blob([archive], { type: 'application/zip' }));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'pulsegrid-carousel-slides.zip'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (button.id === 'buildUrl') {
      buildUrl();
    } else if (button.id === 'copyUrl') {
      await navigator.clipboard.writeText(text('urlResult')); status('Campaign URL copied.');
    } else if (button.id === 'downloadQr' || button.id === 'downloadQrSvg') {
      const value = text('urlResult');
      if (!value) { status('Build a campaign URL first.'); return; }
      if (button.id === 'downloadQr') {
        const data = await QRCode.toDataURL(value, { margin: 2, width: 512 });
        const anchor = document.createElement('a'); anchor.href = data; anchor.download = 'pulsegrid-campaign-qr.png'; anchor.click();
      } else {
        const svg = await QRCode.toString(value, { type: 'svg', margin: 2 });
        downloadText(svg, 'pulsegrid-campaign-qr.svg', 'image/svg+xml');
      }
    } else if (button.id === 'cleanTags') cleanTags();
  } catch (error) {
    status(error instanceof Error ? error.message : 'Action could not be completed.');
  }
});

function mapUnicode(value: string, style: string) {
  const ranges: Record<string, [number, number, number]> = {
    bold: [0x1d5d4, 0x1d5ee, 0x1d5f3], italic: [0x1d608, 0x1d622, 0x1d627],
    bolditalic: [0x1d468, 0x1d482, 0x1d48b], sans: [0x1d5a0, 0x1d5ba, 0x1d5bf], mono: [0x1d670, 0x1d68a, 0x1d68f],
  };
  if (style === 'strike') return [...value].map((c) => /\s/.test(c) ? c : `${c}\u0336`).join('');
  const range = ranges[style];
  if (!range) return value;
  return [...value].map((c) => {
    const code = c.codePointAt(0) ?? 0;
    if (code >= 65 && code <= 90) return String.fromCodePoint(range[0] + code - 65);
    if (code >= 97 && code <= 122) return String.fromCodePoint(range[1] + code - 97);
    if (code >= 48 && code <= 57 && style === 'bold') return String.fromCodePoint(0x1d7ce + code - 48);
    return c;
  }).join('');
}

function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char)); }
function downloadText(value: string, filename: string, mime: string) {
  const url = URL.createObjectURL(new Blob([value], { type: mime }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadPdf() {
  if (!canvas) return;
  const base64 = canvas.toDataURL('image/jpeg', .92).split(',')[1] ?? '';
  const jpeg = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const encoder = new TextEncoder();
  const pageWidth = 612, pageHeight = 792;
  const scale = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
  const imageWidth = canvas.width * scale, imageHeight = canvas.height * scale;
  const x = (pageWidth - imageWidth) / 2, y = (pageHeight - imageHeight) / 2;
  const chunks: Uint8Array[] = [encoder.encode('%PDF-1.4\n')];
  const offsets = [0];
  let length = chunks[0].length;
  const append = (bytes: Uint8Array) => { chunks.push(bytes); length += bytes.length; };
  const addObject = (id: number, body: string) => {
    offsets[id] = length;
    append(encoder.encode(`${id} 0 obj\n${body}\nendobj\n`));
  };
  addObject(1, '<< /Type /Catalog /Pages 2 0 R >>');
  addObject(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  addObject(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4] = length;
  append(encoder.encode(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`));
  append(jpeg);
  append(encoder.encode('\nendstream\nendobj\n'));
  const content = `q ${imageWidth.toFixed(2)} 0 0 ${imageHeight.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
  addObject(5, `<< /Length ${encoder.encode(content).length} >>\nstream\n${content}\nendstream`);
  const xrefOffset = length;
  const xref = ['xref\n0 6\n0000000000 65535 f \n', ...offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)].join('');
  append(encoder.encode(`${xref}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));
  const pdfBytes = new Uint8Array(length);
  let cursor = 0;
  for (const chunk of chunks) { pdfBytes.set(chunk, cursor); cursor += chunk.length; }
  const url = URL.createObjectURL(new Blob([pdfBytes.buffer], { type: 'application/pdf' }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'pulsegrid-preview.pdf'; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status('PDF preview downloaded locally.');
}

function splitSlides() {
  const count = Number(text('slideCount')) || 3;
  const ratio = text('slideRatio');
  if (!loadedImage || !canvas) { status('Choose an image first.'); return; }
  const dimensions = ratio === 'grid' ? [3, 3] : [count, 1];
  const columns = dimensions[0], rows = dimensions[1];
  const slideW = ratio === 'grid' ? Math.floor(loadedImage.naturalWidth / 3) : Math.floor(loadedImage.naturalWidth / count);
  const slideH = ratio === 'grid' ? Math.floor(loadedImage.naturalHeight / 3) : loadedImage.naturalHeight;
  if (ratio !== 'grid' && loadedImage.naturalWidth < count) { status('The source image is too narrow to split.'); return; }
  const container = $('slideDownloads');
  if (!container) return;
  container.innerHTML = '';
  slideZipEntries = {};
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const out = document.createElement('canvas'); out.width = ratio === 'grid' ? 1080 : (text('slideRatio').startsWith('1080') ? 1080 : 1080);
    out.height = ratio === 'grid' ? 1080 : Number(text('slideRatio').split(',')[1]) || 1080;
    const ctx = out.getContext('2d');
    if (ctx) ctx.drawImage(loadedImage, col * slideW, row * slideH, slideW, slideH, 0, 0, out.width, out.height);
    const a = document.createElement('a'); a.className = 'button secondary'; a.textContent = `Slide ${row * columns + col + 1}`; a.download = `carousel-slide-${String(row * columns + col + 1).padStart(2, '0')}.png`;
    a.href = out.toDataURL('image/png');
    const filename = `carousel-slide-${String(row * columns + col + 1).padStart(2, '0')}.png`;
    const bytes = atob(a.href.split(',')[1] ?? '');
    slideZipEntries[filename] = Uint8Array.from(bytes, (char) => char.charCodeAt(0));
    a.download = filename; container.append(a);
  }
  status(`Created ${columns * rows} image slides locally.`);
}

async function buildUrl() {
  const input = text('website').trim();
  try {
    const url = new URL(input);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an http or https website URL.');
    if (!text('utm_source').trim() || !text('utm_medium').trim() || !text('utm_campaign').trim()) throw new Error('Add a source, medium, and campaign name to build a tracked link.');
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
      const value = text(key).trim();
      if (value) url.searchParams.set(key, value);
    }
    const result = $('urlResult') as HTMLTextAreaElement | null;
    if (result) result.value = url.href;
    const qr = $('qrCode');
    if (qr) qr.innerHTML = await QRCode.toString(url.href, { type: 'svg', margin: 2, width: 180 });
    const history = JSON.parse(localStorage.getItem('pulsegrid-utm-history') || '[]') as string[];
    const next = [url.href, ...history.filter((item) => item !== url.href)].slice(0, 6);
    localStorage.setItem('pulsegrid-utm-history', JSON.stringify(next));
    renderHistory();
    status('Valid campaign URL generated. It is saved only in local browser storage.');
  } catch (error) {
    status(error instanceof Error ? error.message : 'Enter a valid website URL.');
  }
}

function renderHistory() {
  const container = $('recentLinks');
  if (!container) return;
  try {
    const history = JSON.parse(localStorage.getItem('pulsegrid-utm-history') || '[]') as string[];
    container.innerHTML = history.map((url) => `<p><a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(url)}</a></p>`).join('');
  } catch (error) { status(error instanceof Error ? error.message : 'Could not read local link history.'); }
}

function cleanTags() {
  const raw = text('sourceText');
  const matches: string[] = raw.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  let tags: string[] = matches.map((tag: string) => `#${tag.slice(1).replace(/[\u200B-\u200D\uFEFF]/g, '').toLowerCase()}`);
  tags = tags.filter((tag, index) => tags.indexOf(tag) === index);
  if (text('sortMode') === 'alpha') tags.sort((a, b) => a.localeCompare(b));
  const result = $('tagResult') as HTMLTextAreaElement | null;
  const caption = raw.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  const spacer = text('captionSpacer') === 'instagram' ? '\n\n\u200B\n\n\u200B\n\n' : text('captionSpacer') === 'linkedin' ? '\n\n\u200B\n\n\u200B\n\n\u200B\n\n' : '\n\n';
  const tagBlock = tags.join(' ');
  if (result) result.value = caption && tagBlock ? `${caption}${spacer}${tagBlock}` : caption || tagBlock;
  status(`${tags.length} unique hashtags cleaned.`);
}

function updateCalculator() {
  const followers = safeNumber('followers'), reach = safeNumber('reach'), interactions = safeNumber('interactions');
  const followerRate = followers ? interactions / followers * 100 : 0;
  const reachRate = reach ? interactions / reach * 100 : 0;
  const sponsorshipEstimate = safeNumber('views') * safeNumber('cpm') / 1000;
  const youtubeEstimate = safeNumber('ytViews') * safeNumber('ytRpm') / 1000;
  const result = $('calcResult');
  if (result) result.textContent = `By followers: ${followerRate.toFixed(2)}% · By reach: ${reach ? `${reachRate.toFixed(2)}%` : 'enter reach to calculate'} · ${text('niche')} · ${text('region')} · sponsorship scenario: ${sponsorshipEstimate.toFixed(2)} · YouTube scenario: ${youtubeEstimate.toFixed(2)} (not earnings guarantees).`;
}

document.querySelectorAll('#followers, #reach, #interactions, #views, #cpm, #ytViews, #ytRpm, #niche, #region').forEach((el) => {
  el.addEventListener('input', updateCalculator);
  el.addEventListener('change', updateCalculator);
});
if ($('recentLinks')) renderHistory();
if ($('calcResult')) updateCalculator();
if ($('bioCount')) {
  const source = $('sourceText') as HTMLTextAreaElement | null;
  source?.dispatchEvent(new Event('input', { bubbles: true }));
}
repaint();

function updateThumbnailExamples() {
  const grid = $('thumbnailLayouts');
  if (!grid) return;
  const layouts = [
    { name: 'Desktop home grid', width: '100%', dark: false },
    { name: 'Mobile feed', width: '82%', dark: true },
    { name: 'Suggested sidebar', width: '66%', dark: false },
    { name: 'Dark theme', width: '82%', dark: true },
  ];
  grid.replaceChildren();
  for (const layout of layouts) {
    const card = document.createElement('div');
    card.className = 'competitor-card';
    card.style.background = layout.dark ? '#202124' : '#fff';
    card.style.color = layout.dark ? '#fff' : '#17211f';
    card.style.width = layout.width;
    const image = document.createElement('img');
    image.alt = loadedImage ? 'Uploaded thumbnail preview' : 'Thumbnail placeholder';
    if (loadedImage) image.src = imageUrl;
    image.style.width = '100%';
    image.style.aspectRatio = '16 / 9';
    image.style.objectFit = 'cover';
    image.style.background = '#dfe9e3';
    const title = document.createElement('strong');
    title.textContent = text('videoTitle') || 'Your video title';
    title.className = 'thumbnail-title';
    const caption = document.createElement('span');
    caption.textContent = `${layout.name} · ${text('channelName') || 'Channel name'}`;
    caption.style.display = 'block';
    caption.style.color = layout.dark ? '#c1c6c2' : '#65716b';
    caption.style.marginTop = '.35rem';
    card.append(image, title, caption);
    grid.append(card);
  }
}
