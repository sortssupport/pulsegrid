export type GuideFaq = { question: string; answer: string };

export const blogIndexFaqs: GuideFaq[] = [
  { question: 'Who are these creator guides for?', answer: 'They are practical references for creators, small teams, and people preparing social content. Each guide explains a workflow and its limitations so readers can adapt it to their own tools and audience.' },
  { question: 'Do the guides guarantee more reach or engagement?', answer: 'No. Platform distribution depends on many factors and changes over time. The guides focus on clarity, accuracy, accessibility, and repeatable workflows rather than promising a ranking or performance result.' },
  { question: 'How should I use platform dimensions and character limits?', answer: 'Treat them as working references, then confirm the current requirements in the platform you plan to use. Account types, device layouts, and interface experiments can affect what people see.' },
  { question: 'Can I use the companion tools with the guides?', answer: 'Yes. The tools can help you preview, calculate, format, and prepare assets in your browser. Review every generated result and verify it in the destination app before publishing.' },
];

export const guideFaqs: Record<string, GuideFaq[]> = {
  'social-media-image-sizes-cheat-sheet': [
    { question: 'Should I use one image size for every social platform?', answer: 'Usually not. Start with the placement and make a separate artboard when aspect ratio, crop, or safe areas differ. Keep one high-quality master so each export can be adjusted without stretching a finished file.' },
    { question: 'Which format is best for social graphics?', answer: 'PNG is useful for crisp text, flat artwork, and transparency; JPEG is often smaller for photographs. WebP can be efficient where the destination accepts it. Always check the platform’s current upload rules and inspect the compressed result.' },
    { question: 'How much safe margin should I leave?', answer: 'There is no universal pixel margin because placements and interface overlays change. Keep essential text and faces well inside the center, preview at phone size, and confirm the final crop in the destination app.' },
    { question: 'Can I enlarge a small image to meet a recommended size?', answer: 'Upscaling changes pixel dimensions but does not restore missing detail. Use the best original available, avoid excessive enlargement, and consider a different crop or simpler composition if the source is too small.' },
  ],
  'instagram-reels-youtube-shorts-safe-zones': [
    { question: 'Are safe-zone overlays official platform measurements?', answer: 'No. They are planning guides, not guarantees. App layouts vary by device, account, localization, and product changes, so verify your final video in the current platform preview.' },
    { question: 'Where should subtitles go on a vertical video?', answer: 'Use a readable lower-middle area with generous clearance from the bottom controls and right-side buttons. Check several representative frames so captions remain clear as subjects and overlays move.' },
    { question: 'Is 1080 × 1920 required for every short video?', answer: 'It is a common 9:16 working canvas, not a universal rule for every upload or placement. Confirm the destination’s current specifications and do not upscale a low-resolution source expecting additional detail.' },
    { question: 'How can I check a video that contains motion?', answer: 'Review the opening, middle, and closing frames, plus any scene with a moving subject or subtitles. A single poster frame cannot reveal collisions that occur later in the clip.' },
  ],
  'how-to-format-linkedin-posts-for-readability': [
    { question: 'Do Unicode bold characters improve post reach?', answer: 'There is no dependable evidence that decorative Unicode guarantees reach. They can be harder for screen readers, search, translation, and copying, so use ordinary text and clear structure for essential information.' },
    { question: 'How long should the opening of a LinkedIn post be?', answer: 'Write a concise opening that makes the topic and value clear before a reader expands the post. Preview behavior can vary, so do not treat one character count as a guaranteed fold.' },
    { question: 'Should every sentence be on its own line?', answer: 'No. Use paragraphs to separate ideas and lists when items are genuinely parallel. Excessive line breaks can make a post feel fragmented rather than easier to scan.' },
    { question: 'What should I check after copying formatted text?', answer: 'Review names, links, numbers, list order, line breaks, and any stylized characters in the destination draft. Paste behavior can differ between editors and apps.' },
  ],
  'youtube-thumbnail-design-checklist': [
    { question: 'What size should a YouTube thumbnail use?', answer: '1280 × 720 pixels at 16:9 is a common working canvas. Check YouTube’s current upload requirements before publishing and inspect the actual compressed export.' },
    { question: 'How much text belongs on a thumbnail?', answer: 'Keep on-image text short enough to read at feed size. The title provides additional context, so avoid repeating a full sentence in both places.' },
    { question: 'How do I test title and thumbnail together?', answer: 'Preview the pairing on a phone-sized feed and in other relevant placements. Ask someone unfamiliar with the video what they expect to see, then check that the video delivers that promise.' },
    { question: 'Does a higher click-through rate prove a thumbnail is better?', answer: 'Not by itself. Compare suitable time periods and audiences, and review watch time and viewer satisfaction alongside clicks. A misleading impression can earn a click while harming trust.' },
  ],
  'how-to-use-utm-parameters-for-social-media': [
    { question: 'Which UTM parameters are essential?', answer: 'Many teams start with source, medium, and campaign. Add content or term only when they answer a specific reporting question, and document the values consistently.' },
    { question: 'Can UTM parameters contain customer details?', answer: 'No. URLs can appear in browser history, referrer data, logs, screenshots, and analytics systems. Never put names, emails, account IDs, or other sensitive values into a UTM field.' },
    { question: 'Should UTM values use uppercase or lowercase?', answer: 'Choose one convention—commonly lowercase—and keep it consistent. Analytics tools may treat differently cased values as separate entries.' },
    { question: 'Do tagged visits prove that a campaign caused a sale?', answer: 'No. UTM tags identify a labeled visit, not causation or every impression. Consent choices, blockers, redirects, app browsers, and cross-device behavior can affect measurement.' },
  ],
  'how-to-make-seamless-instagram-linkedin-carousels': [
    { question: 'How wide should a carousel panorama be?', answer: 'Multiply the intended slide width by the number of slides. For example, five square panels at 1080 pixels each need a 5400-pixel-wide source; verify platform limits before export.' },
    { question: 'Should text continue across a slice boundary?', answer: 'Avoid splitting essential words or instructions across a seam. A visual motif may continue between panels, but every slide should remain understandable when seen on its own.' },
    { question: 'How do I avoid uploading carousel slides in the wrong order?', answer: 'Export zero-padded names such as slide-01, slide-02, and verify their order in a fresh folder before uploading. Include slide count and intended ratio in the handoff.' },
    { question: 'Can a carousel replace a written explanation?', answer: 'It can summarize a sequence, but do not rely on tiny image text for a long article. Put essential context in the caption and provide meaningful alternative text where supported.' },
  ],
  'how-to-calculate-social-media-engagement-rate': [
    { question: 'What is the follower-based engagement formula?', answer: 'A common version is interactions divided by followers, multiplied by 100. State which interactions and which follower snapshot you used because definitions differ.' },
    { question: 'When is a reach-based rate useful?', answer: 'It estimates interactions relative to accounts reached for a particular post. Use it only when the reach and interaction window are comparable and the platform definitions are clear.' },
    { question: 'Is there one engagement-rate benchmark for every account?', answer: 'No. Audience size, platform, format, niche, paid distribution, and measurement definitions vary. Compare similar content over a stated period rather than treating a generic benchmark as a target.' },
    { question: 'Does the calculator estimate guaranteed sponsorship earnings?', answer: 'No. Any CPM or RPM result is a planning scenario based on your inputs. Actual compensation depends on contracts, audience, region, rights, season, and many other factors.' },
  ],
  'social-media-bio-character-limits-guide': [
    { question: 'Are the character limits in this guide permanent?', answer: 'No. Platform limits and preview behavior can change or vary by account and app. Treat the values as drafting references and verify the live editor before updating a profile.' },
    { question: 'Why can two bios with the same character count look different?', answer: 'Characters have different visual widths, and emoji or composed symbols may contain multiple code points. Preview the final text in the destination rather than relying only on a counter.' },
    { question: 'What should a short profile bio communicate first?', answer: 'Lead with who you help or what you do, then a useful value point and a clear next step if space allows. Put the most important information early in case the preview truncates.' },
    { question: 'Are decorative Unicode fonts a good way to save space?', answer: 'They do not reliably save space and can reduce accessibility, searchability, and copy behavior. Use plain text for names, contact details, and essential instructions.' },
  ],
  'youtube-seo-title-description-tags-guide': [
    { question: 'Do YouTube tags guarantee better rankings?', answer: 'No. Tags can clarify a topic or spelling variant, but they cannot substitute for useful content, an accurate title, a clear description, or a relevant thumbnail.' },
    { question: 'What belongs in the first lines of a video description?', answer: 'Summarize what the video actually covers, identify useful context, and disclose relevant relationships. Make the opening understandable without requiring viewers to expand the description.' },
    { question: 'How should I use chapters?', answer: 'Use timestamps that match the final video, begin at 00:00, and write concise labels describing real sections. Recheck them after the edit changes.' },
    { question: 'Should I add trending tags that are only loosely related?', answer: 'No. Keep tags relevant to the video and avoid terms that imply a topic, person, or endorsement the content does not support.' },
  ],
  'how-to-convert-video-to-gif-without-losing-quality': [
    { question: 'Should I use 12–15 fps or 24–30 fps for a GIF?', answer: 'For many short demonstrations, start at 12–15 fps: it often looks reasonably smooth while producing fewer frames. Fast motion may benefit from 24–30 fps, but this converter currently offers 8, 12, and 15 fps. If you need higher motion fidelity, use a video format rather than expecting GIF to match the source.' },
    { question: 'What does dithering do to a GIF palette?', answer: 'Dithering distributes palette-color error across nearby pixels to make gradients appear smoother, but it can add a grainy texture and sometimes increase file size. The current converter does not expose a dithering control; test the output and simplify noisy footage or gradients when artifacts are distracting.' },
    { question: 'How should I choose output resolution?', answer: 'Use the smallest width that remains clear at the intended display size. The converter offers 320, 480, and 640 pixels; 640 pixels contains four times as many pixels as 320 pixels and can increase memory use and file size.' },
    { question: 'How can I reduce a GIF that is too large?', answer: 'Shorten the trim, lower the frame rate, choose a smaller width, and avoid busy footage with rapid scene changes. Change one setting at a time and compare the file size and visual result; if quality becomes unacceptable, share a compressed video instead.' },
  ],
};
