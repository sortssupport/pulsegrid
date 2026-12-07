import type { GifPalette } from 'gifenc';

type HistoryEntry = { label: string; value: string; savedAt: string };
type TagEntry = { value: string; group: string };

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const body = document.body;
const kind = body.dataset.toolKind ?? '';
const status = (message: string) => { const element = $('toolStatus'); if (element) element.textContent = message; };
const value = (id: string) => {
  const element = $(id);
  return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement ? element.value : '';
};
const characterCounter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const countCharacters = (text: string) => Array.from(characterCounter.segment(text)).length;
const historyKey = `pulsegrid-${kind}-history`;
let generatedTags: TagEntry[] = [];
let thumbnailImage: HTMLImageElement | null = null;
let thumbnailImageUrl = '';
let thumbnailMeasureTimer = 0;
let videoObjectUrl = '';
let gifObjectUrl = '';
let videoFileName = '';
let gifIsConverting = false;

async function copyToClipboard(text: string) {
  if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable. Use a secure browser context to copy text.');
  await navigator.clipboard.writeText(text);
}

function readHistory(): HistoryEntry[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    return Array.isArray(stored)
      ? stored.filter((entry): entry is HistoryEntry => Boolean(entry && typeof entry.label === 'string' && typeof entry.value === 'string' && typeof entry.savedAt === 'string')).slice(0, 8)
      : [];
  } catch (error) {
    status(error instanceof Error ? `Could not read local history: ${error.message}` : 'Could not read local history.');
    return [];
  }
}

function saveHistory(label: string, savedValue: string) {
  try {
    const previous = readHistory();
    const next = [{ label, value: savedValue, savedAt: new Date().toLocaleString() }, ...previous].slice(0, 8);
    localStorage.setItem(historyKey, JSON.stringify(next));
    renderHistory();
  } catch (error) {
    status(error instanceof Error ? `Could not save local history: ${error.message}` : 'Could not save local history.');
  }
}

function renderHistory() {
  const container = $('toolHistory');
  if (!container) return;
  container.replaceChildren();
  for (const entry of readHistory()) {
    const row = document.createElement('p');
    const button = document.createElement('button');
    button.className = 'button secondary';
    button.type = 'button';
    button.textContent = `${entry.label} · ${entry.savedAt}`;
    button.addEventListener('click', () => {
      void copyToClipboard(entry.value).then(() => status('Copied saved text from this device.')).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy saved text.'));
    });
    row.append(button);
    container.append(row);
  }
}

function createCopyButton(copyValue: string, label = 'Copy') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button secondary';
  button.textContent = label;
  button.addEventListener('click', () => {
    void copyToClipboard(copyValue).then(() => {
      saveHistory(label, copyValue);
      status('Copied to clipboard. Recent work is saved only in this browser.');
    }).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy text.'));
  });
  return button;
}

function normalizedWords(text: string): string[] {
  const matches = text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[\p{L}\p{N}]+/gu);
  return matches ? [...matches] : [];
}

function slugWords(text: string) {
  return normalizedWords(text).slice(0, 5);
}

function generateTitles() {
  const topic = value('titleTopic').trim();
  if (!topic) { status('Enter a video topic or keyword first.'); return; }
  const audience = value('titleAudience').trim();
  const audiencePhrase = audience ? ` — for ${audience}` : '';
  const templates: Record<string, string[]> = {
    'How-To': [
      `How to ${topic}: A Clear Step-by-Step Guide`,
      `How to ${topic} Without the Usual Mistakes`,
      `How to ${topic} in 5 Practical Steps`,
      `How to ${topic} When You’re Starting From Zero`,
      `How to ${topic}: What I’d Do Differently`,
    ],
    Listicle: [
      `7 Useful Ways to Improve ${topic}`,
      `5 ${topic} Tips I Wish I Knew Earlier`,
      `9 Common ${topic} Mistakes to Avoid`,
      `3 Simple ${topic} Ideas That Actually Help`,
      `The ${topic} Checklist: 8 Things to Review`,
    ],
    'Curiosity Gap': [
      `What Most Beginners Miss About ${topic}`,
      `I Tried a Different Approach to ${topic} — Here’s What Changed`,
      `The Small ${topic} Detail That Made a Big Difference`,
      `Before You Try ${topic}, Watch This`,
      `The Real Trade-Off Behind ${topic}`,
    ],
    Comparison: [
      `${topic}: Option A vs. Option B — Which Fits?`,
      `I Compared Two Ways to Approach ${topic}`,
      `${topic} Methods Compared: Cost, Time, and Results`,
      `Which ${topic} Approach Makes Sense for You?`,
      `A Fair Comparison of Popular ${topic} Options`,
    ],
    Tutorial: [
      `${topic}: A Complete Beginner Tutorial`,
      `Follow Along: Build Your ${topic} Workflow`,
      `${topic} Tutorial: From First Step to Finished Result`,
      `Learn ${topic} With This Practical Walkthrough`,
      `A Hands-On ${topic} Lesson`,
    ],
    Review: [
      `${topic} Review: What Works and What Doesn’t`,
      `I Tested ${topic}: An Honest, Practical Review`,
      `Is ${topic} Worth It? A Balanced Review`,
      `${topic} After Real Use: Pros, Cons, and Details`,
      `The ${topic} Review I Wanted Before Buying`,
    ],
  };
  const selectedStyle = value('titleStyle') || 'How-To';
  const orderedStyles = [selectedStyle, ...Object.keys(templates).filter((style) => style !== selectedStyle)];
  const variants = orderedStyles.flatMap((style) =>
    (templates[style] ?? templates['How-To']).map((title) => ({
      style,
      title: audiencePhrase ? `${title}${audiencePhrase}` : title,
    })),
  );
  const container = $('titleResults');
  if (!container) return;
  container.replaceChildren();
  variants.forEach(({ title, style }, index) => {
    const card = document.createElement('article');
    card.className = 'generator-result';
    const heading = document.createElement('h3');
    heading.textContent = `${index + 1}. ${style} angle`;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = title;
    input.setAttribute('aria-label', `Edit title idea ${index + 1}`);
    const metrics = document.createElement('p');
    const previews = document.createElement('div');
    previews.className = 'title-previews';
    const desktop = document.createElement('span');
    const mobile = document.createElement('span');
    desktop.className = 'title-preview';
    mobile.className = 'title-preview mobile';
    previews.append(desktop, mobile);
    const update = () => {
      const current = input.value;
      const count = countCharacters(current);
      const currentWords = normalizedWords(current);
      const powerWords = ['how', 'guide', 'step', 'simple', 'practical', 'mistakes', 'review', 'honest', 'tested', 'complete', 'beginner', 'checklist', 'compare', 'real'].filter((word) => currentWords.includes(word)).length;
      const measurement = document.createElement('canvas').getContext('2d');
      if (measurement) measurement.font = '500 16px Arial, sans-serif';
      const width = measurement?.measureText(current).width ?? 0;
      metrics.textContent = `${count} characters${count > 70 ? ' · Over 70 characters — consider shortening' : ''} · Power-word signals: ${Math.min(powerWords, 5)}/5 · Text width ${Math.round(width)} px`;
      desktop.textContent = `Desktop (480 px): ${truncateToWidth(current, measurement, 480)}`;
      mobile.textContent = `Mobile (280 px): ${truncateToWidth(current, measurement, 280)}`;
    };
    input.addEventListener('input', update);
    update();
    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'button secondary';
    copyButton.textContent = 'Copy title';
    copyButton.addEventListener('click', () => {
      void copyToClipboard(input.value).then(() => {
        saveHistory('Edited YouTube title', input.value);
        status('Title copied. Recent work is saved only in this browser.');
      }).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy title.'));
    });
    card.append(heading, input, metrics, previews, copyButton);
    container.append(card);
  });
  saveHistory(`Titles: ${topic}`, variants.slice(0, 5).map(({ title }) => title).join('\n'));
  status(`Generated ${variants.length} title drafts. Review accuracy and edit before publishing.`);
}

function truncateToWidth(text: string, context: CanvasRenderingContext2D | null, maxWidth: number) {
  if (!context || context.measureText(text).width <= maxWidth) return text;
  const graphemes = Array.from(characterCounter.segment(text), (segment) => segment.segment);
  while (graphemes.length > 1 && context.measureText(`${graphemes.join('')}…`).width > maxWidth) graphemes.pop();
  return `${graphemes.join('')}…`;
}

function chapterSeconds(timestamp: string): number | null {
  const parts = timestamp.split(':').map(Number);
  if (parts.some((part) => !Number.isInteger(part) || part < 0)) return null;
  if (parts.length === 2 && parts[1] < 60) return parts[0] * 60 + parts[1];
  if (parts.length === 3 && parts[1] < 60 && parts[2] < 60) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function readChapters() {
  return value('descriptionChapters').split(/\r?\n/).map((line) => {
    const match = line.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
    return match ? { timestamp: match[1], title: match[2].trim(), seconds: chapterSeconds(match[1]) } : null;
  }).filter((chapter): chapter is { timestamp: string; title: string; seconds: number | null } => Boolean(chapter));
}

function updateDescription() {
  const chaptersRaw = value('descriptionChapters').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const chapters = readChapters();
  const chapterMessage = $('chapterValidation');
  const firstStartsAtZero = chapters[0]?.timestamp === '00:00' && chapters[0].seconds === 0;
  const validTimes = chapters.length === chaptersRaw.length && chapters.every((chapter, index) => chapter.seconds !== null && (index === 0 || chapter.seconds > (chapters[index - 1]?.seconds ?? -1)));
  const chapterValid = firstStartsAtZero && validTimes && chapters.length >= 3;
  if (chapterMessage) {
    if (!chaptersRaw.length) chapterMessage.textContent = 'Add at least 3 chapters, starting at 00:00.';
    else if (!firstStartsAtZero) chapterMessage.textContent = 'The first chapter must start at 00:00.';
    else if (!validTimes) chapterMessage.textContent = 'Use valid timestamps in increasing order and one chapter per line.';
    else if (chapters.length < 3) chapterMessage.textContent = 'Add at least 3 chapters for this chapter structure.';
    else chapterMessage.textContent = `${chapters.length} valid chapters.`;
  }
  const links = value('descriptionLinks').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const socials = value('descriptionSocial').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const rawHashtags = value('descriptionHashtags').match(/#[\p{L}\p{N}_]+/gu) ?? [];
  const hashtags = rawHashtags.slice(0, 3);
  const sections = [
    value('descriptionHook').trim(),
    chaptersRaw.length ? chapters.map((chapter) => `${chapter.timestamp} ${chapter.title}`).join('\n') : '',
    links.length ? `Links:\n${links.join('\n')}` : '',
    socials.length ? `Follow:\n${socials.join('\n')}` : '',
    $<HTMLInputElement>('affiliateDisclosure')?.checked ? 'Disclosure: Some links may be affiliate links. If you use them, I may earn a commission at no additional cost to you.' : '',
    hashtags.join(' '),
  ].filter(Boolean);
  const output = $('descriptionResult') as HTMLTextAreaElement | null;
  if (output) output.value = sections.join('\n\n');
  const count = output ? countCharacters(output.value) : 0;
  const counter = $('descriptionCount');
  if (counter) counter.textContent = `${count.toLocaleString()} / 5,000 characters${count > 5000 ? ' · Over the platform reference limit' : ''}${rawHashtags.length > 3 ? ' · Showing the first 3 hashtags' : ''}${!chapterValid ? ' · Review chapters' : ''}`;
}

function generateVideoTags() {
  const topic = value('tagTopic').trim();
  const words = slugWords(topic);
  if (!topic || !words.length) { status('Enter a video topic using searchable words first.'); return; }
  const phrase = words.join(' ');
  const variations = [
    { group: 'Broad topic', values: [phrase, `${phrase} video`, `${phrase} guide`, `${phrase} tips`, `${phrase} explained`] },
    { group: 'Long-tail', values: [`how to ${phrase}`, `${phrase} for beginners`, `best ${phrase} methods`, `${phrase} step by step`, `${phrase} tutorial`] },
    { group: 'Questions', values: [`what is ${phrase}`, `how does ${phrase} work`, `when to use ${phrase}`, `why learn ${phrase}`, `is ${phrase} worth it`] },
    { group: 'Spelling / phrase variants', values: [phrase.replace(/\bto\b/g, '2'), phrase.replace(/\bfor\b/g, '4'), phrase.replace(/\bcolor\b/g, 'colour'), phrase.replace(/\bcolour\b/g, 'color'), phrase.replace(/\s+/g, ''), [...words.slice(0, -1), words[words.length - 1]?.slice(0, -1) ?? ''].join(' ')] },
  ];
  const all = variations.flatMap((group) => group.values.map((tag) => ({ group: group.group, value: tag })));
  generatedTags = all.filter((tag, index) => all.findIndex((other) => other.value.toLowerCase() === tag.value.toLowerCase()) === index);
  renderTagGroups('videoTagGroups', generatedTags, updateVideoTagCount);
  updateVideoTagCount();
  saveHistory(`Tags: ${phrase}`, selectedTagValues().join(', '));
  status(`Generated ${generatedTags.length} relevant tag ideas. Tags do not guarantee ranking.`);
}

function selectedTagValues() {
  return [...document.querySelectorAll<HTMLButtonElement>('[data-generated-tag][aria-pressed="true"]')].map((button) => button.dataset.generatedTag ?? '');
}

function renderTagGroups(containerId: string, tags: TagEntry[], onChange: () => void) {
  const container = $(containerId);
  if (!container) return;
  container.replaceChildren();
  const groups = [...new Set(tags.map((tag) => tag.group))];
  for (const group of groups) {
    const section = document.createElement('section');
    section.className = 'tag-group';
    const heading = document.createElement('h3');
    heading.textContent = group;
    const pills = document.createElement('div');
    pills.className = 'tag-pills';
    for (const tag of tags.filter((item) => item.group === group)) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'tag-pill';
      pill.dataset.generatedTag = tag.value;
      pill.setAttribute('aria-pressed', 'true');
      pill.textContent = tag.value;
      pill.addEventListener('click', () => {
        pill.setAttribute('aria-pressed', pill.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        onChange();
      });
      pills.append(pill);
    }
    section.append(heading, pills);
    container.append(section);
  }
}

function updateVideoTagCount() {
  const selected = selectedTagValues();
  const joined = selected.join(', ');
  const counter = $('videoTagCount');
  if (counter) counter.textContent = `${countCharacters(joined)} / 500 characters${countCharacters(joined) > 500 ? ' · Trim tags before using this set' : ''}`;
}

function platformTagLimit(platform: string) {
  if (platform === 'Instagram') return { range: '5–10', note: 'There is no single proven optimum; select only relevant tags.' };
  if (platform === 'LinkedIn') return { range: '3–5', note: 'A few topic-specific tags can keep a professional post focused.' };
  if (platform === 'YouTube Shorts') return { range: '3–5', note: 'Use a small, relevant set; the platform may limit visible hashtags.' };
  return { range: '1–3', note: 'Use sparingly and keep the post easy to read.' };
}

function generateHashtags() {
  const topic = value('hashtagTopic').trim();
  const words = slugWords(topic);
  if (!topic || !words.length) { status('Enter a topic or niche before generating hashtags.'); return; }
  const normalized = words.join('');
  const platform = value('hashtagPlatform') || 'Instagram';
  const groups: TagEntry[] = [
    ...[normalized, `${normalized}tips`, `${normalized}community`, `${normalized}creator`, `learn${normalized}`].map((tag) => ({ group: 'Broad Reach', value: `#${tag}` })),
    ...[`${normalized}ideas`, `${normalized}guide`, `${normalized}daily`, `${normalized}inspiration`, `${normalized}howto`].map((tag) => ({ group: 'Niche Targeted', value: `#${tag}` })),
    ...[`${normalized}beginners`, `${normalized}support`, `${normalized}together`, `${normalized}goals`, `${normalized}questions`].map((tag) => ({ group: 'Community / Intent', value: `#${tag}` })),
  ];
  generatedTags = groups.filter((tag, index) => groups.findIndex((other) => other.value.toLowerCase() === tag.value.toLowerCase()) === index);
  renderTagGroups('generatedHashtagGroups', generatedTags, updateHashtagRecommendation);
  updateHashtagRecommendation();
  saveHistory(`${platform}: ${topic}`, selectedTagValues().join(' '));
  status(`Generated ${generatedTags.length} hashtag ideas for ${platform}. Check relevance before posting.`);
}

function updateHashtagRecommendation() {
  const platform = value('hashtagPlatform') || 'Instagram';
  const recommendation = platformTagLimit(platform);
  const count = selectedTagValues().length;
  const output = $('hashtagRecommendation');
  if (output) output.textContent = `${platform}: a practical starting range is ${recommendation.range} relevant tags. ${recommendation.note} Selected: ${count}.`;
}

function generateBios() {
  const role = value('bioRole').trim();
  const niche = value('bioNiche').trim();
  const benefit = value('bioValue').trim();
  const cta = value('bioCta').trim();
  if (!role || !niche || !benefit || !cta) { status('Fill in the role, niche, value, and call to action to create useful bio drafts.'); return; }
  const intro = `${role} · ${niche}`;
  const templates: Record<string, string[]> = {
    Minimal: [`${role}\n${benefit}\n${cta}`, `${niche} | ${role}\n${benefit}\n${cta}`, `${role}\n${niche}\n${cta}`],
    Creator: [`✨ ${role}\n${benefit}\n${cta}`, `Creating around ${niche}\n${benefit}\n${cta}`, `${role} | ${niche}\nIdeas, not noise.\n${cta}`],
    Founder: [`${role}\nBuilding in ${niche}\n${benefit}\n${cta}`, `${intro}\n${benefit}\n${cta}`, `Founder • ${niche}\n${benefit}\n${cta}`],
    Aesthetic: [`${role}\n${niche} notes & ideas\n${benefit}\n${cta}`, `— ${niche} —\n${benefit}\n${cta}`, `${role} ✦ ${niche}\n${cta}`],
    'Store / Brand': [`${role}\nMade for ${niche}\n${benefit}\n${cta}`, `Shop ${niche} essentials\n${benefit}\n${cta}`, `${role} | ${niche}\nNew here? Start below ↓\n${cta}`],
  };
  const options = Object.values(templates).flat();
  const container = $('bioGeneratorResults');
  if (!container) return;
  container.replaceChildren();
  options.forEach((bio, index) => {
    const card = document.createElement('article');
    card.className = 'generator-result';
    const heading = document.createElement('h3');
    heading.textContent = `Bio option ${index + 1}`;
    const copy = document.createElement('p');
    copy.textContent = bio;
    copy.style.whiteSpace = 'pre-line';
    const meter = document.createElement('p');
    const update = () => { meter.textContent = `${countCharacters(bio)} / 150 characters${countCharacters(bio) > 150 ? ' · Over Instagram’s reference limit' : ''}`; };
    update();
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'button secondary';
    preview.textContent = 'Preview this bio';
    preview.addEventListener('click', () => {
      const output = $('bioGeneratedPreview');
      if (output) output.textContent = bio;
      status(`Previewing option ${index + 1}. ${countCharacters(bio)} / 150 characters.`);
    });
    card.append(heading, copy, meter, preview, createCopyButton(bio, 'Copy bio'));
    container.append(card);
  });
  const name = $('bioGeneratedName');
  if (name) name.textContent = role;
  const preview = $('bioGeneratedPreview');
  if (preview) preview.textContent = options[0] ?? '';
  saveHistory(`Bios: ${role}`, options.join('\n---\n'));
  status('Generated 15 Instagram bio drafts. Select one to preview, then edit for accuracy.');
}

const fontStyles: { name: string; transform: (text: string) => string }[] = [
  { name: 'Bold Sans', transform: (text) => mapRanges(text, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { name: 'Italic Sans', transform: (text) => mapRanges(text, 0x1d608, 0x1d622, 0, { h: 'ℎ' }) },
  { name: 'Bold Italic Sans', transform: (text) => mapRanges(text, 0x1d63c, 0x1d656) },
  { name: 'Bold Script', transform: (text) => mapRanges(text, 0x1d4d0, 0x1d4ea) },
  { name: 'Script / Cursive', transform: (text) => mapAlphabet(text, '𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵', '𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏') },
  { name: 'Gothic / Fraktur', transform: (text) => mapAlphabet(text, '𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ', '𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷') },
  { name: 'Bold Fraktur', transform: (text) => mapRanges(text, 0x1d56c, 0x1d586) },
  { name: 'Monospace', transform: (text) => mapRanges(text, 0x1d670, 0x1d68a, 0x1d7f6) },
  { name: 'Small Caps', transform: (text) => mapAlphabet(text, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ') },
  { name: 'Double-Struck', transform: (text) => mapAlphabet(text, '𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ', '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫', '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡') },
  { name: 'Circled', transform: (text) => mapRanges(text, 0x24b6, 0x24d0) },
  { name: 'Circled Lowercase', transform: (text) => mapRanges(text, 0x24b6, 0x24d0) },
  { name: 'Parenthesized', transform: (text) => [...text].map((char) => /[A-Za-z]/.test(char) ? `(${char})` : char).join('') },
  { name: 'Wide Aesthetic', transform: (text) => [...text].map((char) => char === ' ' ? '　' : /[!-~]/.test(char) ? String.fromCodePoint((char.codePointAt(0) ?? 0) + 0xfee0) : char).join('') },
  { name: 'Strikethrough', transform: (text) => [...text].map((char) => /\s/.test(char) ? char : `${char}\u0336`).join('') },
  { name: 'Underlined', transform: (text) => [...text].map((char) => /\s/.test(char) ? char : `${char}\u0332`).join('') },
  { name: 'Double Underline', transform: (text) => [...text].map((char) => /\s/.test(char) ? char : `${char}\u0333`).join('') },
  { name: 'Wavy Underline', transform: (text) => [...text].map((char) => /\s/.test(char) ? char : `${char}\u0330`).join('') },
  { name: 'Bold Serif', transform: (text) => mapRanges(text, 0x1d400, 0x1d41a, 0x1d7ce) },
  { name: 'Italic Serif', transform: (text) => mapRanges(text, 0x1d434, 0x1d44e, 0, { h: 'ℎ' }) },
  { name: 'Bold Italic Serif', transform: (text) => mapRanges(text, 0x1d468, 0x1d482) },
  { name: 'Superscript', transform: (text) => mapAlphabet(text, 'ᴬᴮꟲᴰᴱꟳᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾꟴᴿˢᵀᵁⱽᵂˣʸᶻ', 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ', '⁰¹²³⁴⁵⁶⁷⁸⁹') },
  { name: 'Subscript', transform: (text) => mapAlphabet(text, 'ₐBCDₑFGHᵢⱼKₗₘₙₒₚQᵣₛₜᵤᵥWₓYZ', 'ₐBCDₑFGHᵢⱼKₗₘₙₒₚQᵣₛₜᵤᵥWₓYZ', '₀₁₂₃₄₅₆₇₈₉') },
  { name: 'Bubble Numbers & Letters', transform: (text) => mapAlphabet(text, 'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ', 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ', '⓪①②③④⑤⑥⑦⑧⑨') },
];

function mapRanges(text: string, upperStart: number, lowerStart: number, numberStart = 0, exceptions: Record<string, string> = {}) {
  return [...text].map((character) => {
    if (exceptions[character]) return exceptions[character];
    const code = character.codePointAt(0) ?? 0;
    if (code >= 65 && code <= 90 && upperStart) return String.fromCodePoint(upperStart + code - 65);
    if (code >= 97 && code <= 122 && lowerStart) return String.fromCodePoint(lowerStart + code - 97);
    if (code >= 48 && code <= 57 && numberStart) return String.fromCodePoint(numberStart + code - 48);
    return character;
  }).join('');
}

function mapAlphabet(text: string, uppercase: string, lowercase: string, digits = '') {
  const upper = [...uppercase], lower = [...lowercase], nums = [...digits];
  return [...text].map((character) => {
    const code = character.codePointAt(0) ?? 0;
    if (code >= 65 && code <= 90) return upper[code - 65] ?? character;
    if (code >= 97 && code <= 122) return lower[code - 97] ?? character;
    if (code >= 48 && code <= 57) return nums[code - 48] ?? character;
    return character;
  }).join('');
}

function renderFonts() {
  const source = value('fontSource');
  const container = $('fontResults');
  if (!container) return;
  container.replaceChildren();
  if (!source) return;
  for (const style of fontStyles) {
    const result = style.transform(source);
    const row = document.createElement('div');
    row.className = 'font-result';
    const preview = document.createElement('span');
    preview.className = 'font-preview';
    preview.textContent = result;
    preview.setAttribute('aria-label', `${style.name} preview`);
    row.append(document.createElement('strong'));
    row.firstElementChild!.textContent = style.name;
    row.append(preview, createCopyButton(result, 'Copy'));
    container.append(row);
  }
}

function captionLimit(platform: string) {
  if (platform === 'X') return 280;
  if (platform === 'LinkedIn') return 3000;
  if (platform === 'YouTube Shorts') return 5000;
  return 2200;
}

function generateCaptions() {
  const topic = value('captionTopic').trim();
  if (!topic) { status('Enter a topic before generating caption ideas.'); return; }
  const platform = value('captionPlatform') || 'Instagram';
  const tone = value('captionTone') || 'Educational';
  const cta = value('captionCta').trim() || 'What would you add?';
  const hooks: Record<string, string[]> = {
    Educational: [`A clearer way to think about ${topic}:`, `One practical lesson about ${topic}:`, `Let’s make ${topic} easier to understand.`, `A simple framework for ${topic}:`],
    Storytelling: [`I used to overcomplicate ${topic}.`, `A small moment changed how I approach ${topic}.`, `Here’s what my first attempt at ${topic} taught me.`, `I learned something useful while working on ${topic}.`],
    'Punchy / Bold': [`Stop making ${topic} harder than it needs to be.`, `The useful part of ${topic}? Start here.`, `${topic}: less guesswork, more intention.`, `One focused change can improve ${topic}.`],
    Casual: [`A quick thought on ${topic} for your day.`, `Let’s talk about ${topic} for a minute.`, `Sharing a simple ${topic} note I keep coming back to.`, `A small idea about ${topic} you can try today.`],
    Promotional: [`Working on ${topic}? Here’s a resource to make the next step easier.`, `A practical way to explore ${topic} starts here.`, `Made this guide for anyone learning about ${topic}.`, `Want to make progress on ${topic}? Start with this resource.`],
  };
  const bodies: Record<string, string[]> = {
    Educational: [`Start with one clear goal, break the process into manageable steps, and review what changed. Keep the method simple enough to repeat.`, `Focus on the basics first: identify what matters, remove one source of friction, and test the result before adding more tools.`, `A useful routine is easier to maintain than a perfect plan. Choose one action, make it repeatable, and adjust from what you learn.`],
    Storytelling: [`My first version was messier than I expected. I learned to simplify the process, ask better questions, and keep the parts that genuinely helped.`, `I tried changing everything at once and could not tell what worked. Now I make one small change and give myself time to learn from it.`, `The biggest improvement came from listening to the people using the process, not adding another complicated step.`],
    'Punchy / Bold': [`Clarity beats complexity. Make the next step obvious, keep the promise honest, and give the audience something they can actually use.`, `Useful beats impressive. Show the real steps, explain the trade-offs, and make the result easy to understand.`, `One focused improvement is more valuable than a long checklist nobody follows.`],
    Casual: [`No elaborate setup needed. Try one small change, see how it feels, and keep what makes your workflow easier.`, `A reminder that learning takes a few passes. Save the idea, try it when it fits, and make it your own.`, `This is one of those topics where a simple example can make the whole thing click.`],
    Promotional: [`This resource walks through the basics and gives you a practical place to begin. Take a look, then adapt it to your own goals.`, `I put the key steps together so you can spend less time guessing and more time making progress.`, `Explore the guide, check whether it fits your needs, and choose the next step that works for you.`],
  };
  const captionBodies = bodies[tone] ?? bodies.Educational;
  const variants = (hooks[tone] ?? hooks.Educational).flatMap((hook, index) => [
    `${hook}\n\n${captionBodies[index % captionBodies.length]}\n\n${cta}`,
    `${hook}\n\n${captionBodies[(index + 1) % captionBodies.length]}\n\n${cta}`,
    `${hook}\n\n${captionBodies[(index + 2) % captionBodies.length]}\n\n${cta}`,
  ]);
  const limit = captionLimit(platform);
  const container = $('captionResults');
  if (!container) return;
  container.replaceChildren();
  variants.forEach((caption, index) => {
    const card = document.createElement('article');
    card.className = 'generator-result';
    const heading = document.createElement('h3');
    heading.textContent = `Caption ${index + 1} · ${tone}`;
    const content = document.createElement('p');
    content.textContent = caption;
    const meter = document.createElement('p');
    meter.textContent = `${countCharacters(caption)} / ${limit.toLocaleString()} characters for ${platform}${countCharacters(caption) > limit ? ' · Over the platform reference limit' : ''}`;
    card.append(heading, content, meter, createCopyButton(caption, 'Copy caption'));
    container.append(card);
  });
  saveHistory(`${platform}: ${topic}`, variants.slice(0, 3).join('\n\n---\n\n'));
  status(`Generated ${variants.length} structured caption drafts. Edit to match your experience and voice.`);
}

function thumbnailCanvas() {
  return $('previewCanvas') as HTMLCanvasElement | null;
}

function drawThumbnail() {
  const canvas = thumbnailCanvas();
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;
  canvas.width = 1280;
  canvas.height = 720;
  context.fillStyle = '#e8eee9';
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (thumbnailImage) {
    const zoom = Math.max(1, Number(value('thumbZoom') || 100) / 100);
    const scale = Math.max(canvas.width / thumbnailImage.naturalWidth, canvas.height / thumbnailImage.naturalHeight);
    const sourceWidth = canvas.width / scale / zoom;
    const sourceHeight = canvas.height / scale / zoom;
    const focusX = Math.min(1, Math.max(0, Number(value('thumbFocusX') || 50) / 100));
    const focusY = Math.min(1, Math.max(0, Number(value('thumbFocusY') || 50) / 100));
    const sourceX = (thumbnailImage.naturalWidth - sourceWidth) * focusX;
    const sourceY = (thumbnailImage.naturalHeight - sourceHeight) * focusY;
    context.drawImage(thumbnailImage, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
  }
  if ($<HTMLInputElement>('timestampOverlay')?.checked) {
    const badgeWidth = 128, badgeHeight = 48, x = canvas.width - badgeWidth - 24, y = canvas.height - badgeHeight - 24;
    context.fillStyle = 'rgba(0,0,0,.78)';
    context.beginPath();
    context.roundRect(x, y, badgeWidth, badgeHeight, 8);
    context.fill();
    context.fillStyle = '#fff';
    context.font = 'bold 28px Arial, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('12:45', x + badgeWidth / 2, y + badgeHeight / 2);
    context.textAlign = 'start';
    context.textBaseline = 'alphabetic';
  }
  scheduleThumbnailSize();
}

function scheduleThumbnailSize() {
  window.clearTimeout(thumbnailMeasureTimer);
  thumbnailMeasureTimer = window.setTimeout(() => {
    const canvas = thumbnailCanvas();
    const format = value('thumbFormat') || 'image/jpeg';
    const sizeLabel = $('thumbnailExportSize');
    canvas?.toBlob((blob) => {
      if (!blob || !sizeLabel) return;
      sizeLabel.textContent = `Current ${format.replace('image/', '').toUpperCase()} estimate: ${formatBytes(blob.size)} · ${blob.size <= 2 * 1024 * 1024 ? 'within 2 MB' : 'over 2 MB; export will optimize/fallback if needed'}.`;
    }, format, Number(value('thumbQuality') || 85) / 100);
  }, 180);
}

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error(`Could not export ${type} in this browser.`)), type, quality);
  });
}

async function exportThumbnail() {
  const canvas = thumbnailCanvas();
  if (!canvas || !thumbnailImage) { status('Choose an image before exporting a thumbnail.'); return; }
  const maxBytes = 2 * 1024 * 1024;
  const selectedFormat = value('thumbFormat') || 'image/jpeg';
  const selectedQuality = Number(value('thumbQuality') || 85) / 100;
  let outputType = selectedFormat;
  let output = await canvasBlob(canvas, selectedFormat, selectedFormat === 'image/png' ? undefined : selectedQuality);
  if (output.size > maxBytes) {
    outputType = selectedFormat === 'image/webp' ? 'image/webp' : 'image/jpeg';
    for (const quality of [.78, .65, .52, .4, .3]) {
      output = await canvasBlob(canvas, outputType, quality);
      if (output.size <= maxBytes) break;
    }
  }
  const url = URL.createObjectURL(output);
  const anchor = document.createElement('a');
  const extension = outputType === 'image/jpeg' ? 'jpg' : outputType === 'image/webp' ? 'webp' : 'png';
  anchor.href = url;
  anchor.download = `pulsegrid-youtube-thumbnail-1280x720.${extension}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const sizeStatus = output.size <= maxBytes ? `Exported 1280 × 720 ${extension.toUpperCase()} · ${formatBytes(output.size)} · under 2 MB.` : `Exported 1280 × 720 ${extension.toUpperCase()} · ${formatBytes(output.size)}. The file remains over YouTube’s 2 MB limit; try WebP or a more compact source image.`;
  const outputSize = $('thumbnailExportSize');
  if (outputSize) outputSize.textContent = sizeStatus;
  saveHistory(`Thumbnail ${extension.toUpperCase()} · ${formatBytes(output.size)}`, `1280 × 720 · ${extension.toUpperCase()} · ${formatBytes(output.size)}`);
  status(sizeStatus);
}

function parseTags(text: string) {
  return text.split(/[\s,]+/).map((tag) => tag.trim()).filter(Boolean).map((tag) => tag.startsWith('#') ? tag : `#${tag}`).filter((tag, index, all) => all.findIndex((other) => other.toLowerCase() === tag.toLowerCase()) === index);
}

document.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
  if (kind === 'ig-fonts' && target.id === 'fontSource') renderFonts();
  if (kind === 'yt-description') updateDescription();
  if (kind === 'yt-resizer' && ['thumbFocusX', 'thumbFocusY', 'thumbZoom', 'thumbQuality'].includes(target.id)) {
    const zoom = $('thumbZoomValue');
    const quality = $('thumbQualityValue');
    if (zoom) zoom.textContent = `${value('thumbZoom') || 100}%`;
    if (quality) quality.textContent = `${value('thumbQuality') || 85}%`;
    drawThumbnail();
  }
});

document.addEventListener('change', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
  if (target.id === 'imageFile' && kind === 'yt-resizer' && target instanceof HTMLInputElement && target.files?.[0]) {
    if (thumbnailImageUrl) URL.revokeObjectURL(thumbnailImageUrl);
    thumbnailImageUrl = URL.createObjectURL(target.files[0]);
    thumbnailImage = new Image();
    thumbnailImage.onload = () => { drawThumbnail(); status(`Image loaded locally. Export preview is 1280 × 720.`); };
    thumbnailImage.onerror = () => status('This image could not be decoded by the browser.');
    thumbnailImage.src = thumbnailImageUrl;
  }
  if (target.id === 'videoFile' && kind === 'video-gif' && target instanceof HTMLInputElement && target.files?.[0]) {
    const file = target.files[0];
    videoFileName = file.name;
    if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
    const video = $('videoPreview') as HTMLVideoElement | null;
    if (!video) return;
    videoObjectUrl = URL.createObjectURL(file);
    video.src = videoObjectUrl;
    const duration = $('videoDuration');
    video.onloadedmetadata = () => {
      const end = $('gifEnd') as HTMLInputElement | null;
      if (end) { end.max = video.duration.toFixed(2); end.value = Math.min(3, video.duration).toFixed(2); }
      const start = $('gifStart') as HTMLInputElement | null;
      if (start) start.max = video.duration.toFixed(2);
      if (duration) duration.textContent = `Local video ready · ${video.videoWidth} × ${video.videoHeight} · ${video.duration.toFixed(2)} seconds.`;
      paintVideoFrame(video);
      status('Video loaded in your browser. The original file is not uploaded.');
    };
    video.onerror = () => {
      if (duration) duration.textContent = 'This browser could not decode the selected video. Try exporting a supported MP4 or WebM file.';
      status('The selected video format or codec is not supported by this browser.');
    };
  }
  if (kind === 'yt-description') updateDescription();
  if (kind === 'yt-resizer' && ['thumbFormat', 'timestampOverlay', 'thumbQuality'].includes(target.id)) drawThumbnail();
  if (kind === 'hashtag-generator' && target.id === 'hashtagPlatform') updateHashtagRecommendation();
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest('button');
  if (!button) return;
  if (button.id === 'generateTitles') generateTitles();
  if (button.id === 'buildDescription') {
    updateDescription();
    const chapters = readChapters();
    const chapterOkay = chapters[0]?.timestamp === '00:00' && chapters.length >= 3 && chapters.every((chapter, index) => chapter.seconds !== null && (index === 0 || chapter.seconds > (chapters[index - 1]?.seconds ?? -1)));
    if (!chapterOkay) { status('Add at least 3 valid chapters starting at 00:00 before copying the description.'); return; }
    if (parseTags(value('descriptionHashtags')).length > 3) status('Description built. Only the first 3 hashtags are included.');
    else status('Description built locally.');
    saveHistory('YouTube description', value('descriptionResult'));
  }
  if (button.id === 'copyDescription') {
    void copyToClipboard(value('descriptionResult')).then(() => status('Description copied.')).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy description.'));
  }
  if (button.id === 'generateVideoTags') generateVideoTags();
  if (button.id === 'copyVideoTags') {
    const selected = selectedTagValues().join(', ');
    if (countCharacters(selected) > 500) { status('Selected tags exceed 500 characters. Remove tags before copying.'); return; }
    void copyToClipboard(selected).then(() => { saveHistory('Selected YouTube tags', selected); status('Selected comma-separated tags copied.'); }).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy tags.'));
  }
  if (button.id === 'generateHashtags') generateHashtags();
  if (button.id === 'copyGeneratedHashtags') {
    const selected = selectedTagValues().join(' ');
    void copyToClipboard(selected).then(() => { saveHistory(`${value('hashtagPlatform')} hashtags`, selected); status('Selected hashtags copied.'); }).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy hashtags.'));
  }
  if (button.id === 'generateBios') generateBios();
  if (button.id === 'generateCaptions') generateCaptions();
  if (button.id === 'exportThumbnail') void exportThumbnail().catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not export thumbnail.'));
  if (button.id === 'copyThumbnailInfo') {
    const info = value('thumbnailExportSize');
    void copyToClipboard(`YouTube thumbnail: 1280 × 720 px. ${info}`).then(() => status('Export details copied.')).catch((error: unknown) => status(error instanceof Error ? error.message : 'Could not copy export details.'));
  }
  if (button.id === 'convertGif') void convertVideoToGif();
});

function paintVideoFrame(video: HTMLVideoElement) {
  const canvas = $('previewCanvas') as HTMLCanvasElement | null;
  const context = canvas?.getContext('2d');
  if (!canvas || !context || !video.videoWidth || !video.videoHeight) return;
  const width = Number(value('gifWidth') || 480);
  const height = Math.max(1, Math.round(width * video.videoHeight / video.videoWidth));
  canvas.width = width;
  canvas.height = height;
  context.drawImage(video, 0, 0, width, height);
}

function seekVideo(video: HTMLVideoElement, time: number) {
  if (Math.abs(video.currentTime - time) < 0.015) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      video.removeEventListener('seeked', onSeeked);
      reject(new Error('The browser timed out seeking to a video frame.'));
    }, 10000);
    const onSeeked = () => {
      window.clearTimeout(timeout);
      video.removeEventListener('seeked', onSeeked);
      resolve();
    };
    video.addEventListener('seeked', onSeeked, { once: true });
    video.currentTime = time;
  });
}

async function convertVideoToGif() {
  if (gifIsConverting) return;
  const video = $('videoPreview') as HTMLVideoElement | null;
  const output = $('gifOutputInfo');
  const progress = $('gifProgress') as HTMLProgressElement | null;
  const download = $('downloadGif') as HTMLAnchorElement | null;
  if (!video || !video.videoWidth || !Number.isFinite(video.duration)) { status('Choose a supported local video first.'); return; }
  const start = Number(value('gifStart'));
  const end = Number(value('gifEnd'));
  const fps = Number(value('gifFps') || 12);
  const width = Number(value('gifWidth') || 480);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start || end > video.duration) {
    status(`Choose a valid trim range between 0 and ${video.duration.toFixed(2)} seconds.`);
    return;
  }
  const frameCount = Math.ceil((end - start) * fps);
  if (frameCount > 600) { status(`This trim needs ${frameCount} frames. Reduce it to 600 frames or fewer for a responsive browser conversion.`); return; }
  gifIsConverting = true;
  const button = $('convertGif') as HTMLButtonElement | null;
  if (button) button.disabled = true;
  if (progress) progress.value = 0;
  if (output) output.textContent = `Preparing ${frameCount} frames locally…`;
  status('Converting frames in this browser. Keep this tab open.');
  try {
    const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
    const frameHeight = Math.max(1, Math.round(width * video.videoHeight / video.videoWidth));
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = width;
    frameCanvas.height = frameHeight;
    const frameContext = frameCanvas.getContext('2d', { willReadFrequently: true });
    if (!frameContext) throw new Error('This browser could not create a frame canvas.');
    const gif = GIFEncoder();
    let sharedPalette: GifPalette | null = null;
    video.pause();
    const interval = 1 / fps;
    for (let frame = 0; frame < frameCount; frame++) {
      const time = Math.min(end, start + frame * interval);
      await seekVideo(video, time);
      frameContext.drawImage(video, 0, 0, width, frameHeight);
      const rgba = frameContext.getImageData(0, 0, width, frameHeight).data;
      if (!sharedPalette) sharedPalette = quantize(rgba, 256);
      const indexed = applyPalette(rgba, sharedPalette);
      gif.writeFrame(indexed, width, frameHeight, {
        palette: sharedPalette,
        delay: Math.max(1, Math.round(1000 / fps)),
        repeat: $<HTMLInputElement>('gifLoop')?.checked ? 0 : -1,
      });
      if (progress) progress.value = Math.round(((frame + 1) / frameCount) * 90);
      if (output) output.textContent = `Encoding frame ${frame + 1} of ${frameCount}…`;
      if (frame % 3 === 0) await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    }
    gif.finish();
    const bytes = gif.bytes();
    const binary = bytes.slice().buffer;
    const blob = new Blob([binary], { type: 'image/gif' });
    if (gifObjectUrl) URL.revokeObjectURL(gifObjectUrl);
    gifObjectUrl = URL.createObjectURL(blob);
    if (download) { download.href = gifObjectUrl; download.hidden = false; }
    if (progress) progress.value = 100;
    if (output) output.textContent = `GIF ready · ${width} × ${frameHeight} · ${frameCount} frames · ${formatBytes(blob.size)}.`;
    saveHistory(`GIF: ${videoFileName || 'local clip'}`, `${width} × ${frameHeight} · ${frameCount} frames · ${formatBytes(blob.size)}`);
    status('GIF encoded locally. Use Download GIF to save it to your device.');
  } catch (error) {
    if (output) output.textContent = error instanceof Error ? error.message : 'GIF conversion failed.';
    status(error instanceof Error ? error.message : 'GIF conversion failed in this browser.');
  } finally {
    gifIsConverting = false;
    if (button) button.disabled = false;
  }
}

document.querySelectorAll('#videoPreview').forEach((element) => {
  const video = element as HTMLVideoElement;
  video.addEventListener('seeked', () => paintVideoFrame(video));
  video.addEventListener('timeupdate', () => paintVideoFrame(video));
});

if (kind === 'yt-resizer') {
  const canvas = thumbnailCanvas();
  if (canvas) { canvas.width = 1280; canvas.height = 720; }
  renderHistory();
  drawThumbnail();
}
if (kind === 'yt-description') { renderHistory(); updateDescription(); }
if (['yt-titles', 'yt-tags', 'hashtag-generator', 'ig-bio-generator', 'ig-fonts', 'caption-generator', 'video-gif'].includes(kind)) renderHistory();
if (kind === 'ig-fonts') renderFonts();
if (kind === 'hashtag-generator') updateHashtagRecommendation();
