export type ToolFaq = { question: string; answer: string };
export type ToolContent = { purpose: string; steps: string[]; tips: string[]; faqs: ToolFaq[] };

export const toolContent: Record<string, ToolContent> = {
  'linkedin-text-formatter': {
    purpose: 'LinkedIn and X strip ordinary formatting from posts, so bold headings, lists, and long-form threads need to be prepared before you paste. This formatter converts text into Unicode styles, adds plain bullets or numbers, counts characters against the LinkedIn “see more” fold, the X 280-character limit, Threads, and the Instagram caption preview, and splits a long draft into numbered thread posts.',
    steps: [
      'Write or paste your draft into the post box.',
      'Choose Bold, Italic, Bold italic, Sans-serif, Monospace, or Strike to convert the text in the box into that Unicode style.',
      'Use Add bullets or Add numbers to turn separate lines into a scannable list.',
      'Watch the counter to see whether your opening fits before the LinkedIn fold at roughly 210 characters.',
      'Press Split thread to break a long draft into numbered posts that fit the X limit, then copy each part.',
    ],
    tips: [
      'Style a short heading or phrase on its own, then paste it into your plain-text post; screen readers may read decorated Unicode letter by letter.',
      'Put the most important idea in the first two lines so it is visible before the fold.',
      'Keep hashtags and links in plain text so they stay searchable and clickable.',
    ],
    faqs: [
      { question: 'Why does bold text work on LinkedIn without a formatting toolbar?', answer: 'The tool replaces ordinary letters with mathematical alphanumeric Unicode characters that look bold or italic. They are separate characters, so they survive copy and paste, but they are not semantic formatting and may not be searchable.' },
      { question: 'How does the thread splitter decide where to break?', answer: 'It adds whole words to each part until it reaches about 270 characters, leaving room for a “1/5” style number, so words are never cut in half. Review each part and move sentence breaks if a thought is split awkwardly.' },
    ],
  },
  'reels-safe-zone-checker': {
    purpose: 'Short-form video apps place captions, profile names, and action buttons over the bottom and right side of a vertical frame. This checker places illustrative interface overlays for Instagram Reels, YouTube Shorts, and TikTok on top of your own frame so you can see whether text, faces, or a logo will be hidden before you export the final video.',
    steps: [
      'Export a representative frame from your edit as an image, ideally 1080 × 1920.',
      'Choose the image and select the platform overlay you want to test.',
      'Toggle the safe-zone overlay on and off to compare the clean frame with the covered areas.',
      'Move important text or subjects out of shaded zones in your editor, then test the updated frame.',
      'Download the overlay as a PNG or PDF to share with an editor or client.',
    ],
    tips: [
      'Test a frame from each scene that contains on-screen text, not only the opening frame.',
      'Keep subtitles above the caption area and away from the right-hand action column.',
      'Platform interfaces change; re-check occasionally against the live app.',
    ],
    faqs: [
      { question: 'Are the overlay sizes official platform specifications?', answer: 'No. They are practical visual guides based on typical interface layouts. Platforms do not publish fixed safe-zone dimensions and their apps change, so confirm critical placements in the app itself.' },
      { question: 'Can I check a video file directly?', answer: 'This tool works with a still frame. Export or screenshot the frames you want to test; for converting a clip, use the Video to GIF Converter.' },
    ],
  },
  'youtube-thumbnail-preview': {
    purpose: 'A thumbnail is judged at small sizes next to competing videos, not at full screen in your design app. This previewer places your thumbnail, title, and channel name into desktop home grid, mobile feed, suggested sidebar, dark theme, and light theme layouts beside illustrative sample videos, so you can check readability and title truncation before uploading.',
    steps: [
      'Choose your thumbnail image, ideally exported at 1280 × 720.',
      'Type the exact video title and your channel name.',
      'Switch between the placement presets to view the thumbnail at different sizes and themes.',
      'Check that the main subject and any words remain readable at the smallest size.',
      'Export the preview as a PNG or PDF to compare alternatives or share for feedback.',
    ],
    tips: [
      'Use three words or fewer on the thumbnail; the title can carry the rest.',
      'Make sure the title and thumbnail answer different parts of the viewer’s question instead of repeating each other.',
      'Avoid placing key details in the lower-right corner where the duration badge appears.',
    ],
    faqs: [
      { question: 'Are the sample videos next to my thumbnail real?', answer: 'No. They are illustrative cards that simulate a busy feed so you can judge contrast and readability. They are not live YouTube listings.' },
      { question: 'Will the title truncate exactly as shown?', answer: 'The preview approximates common truncation points. YouTube truncation depends on device, font rendering, and layout, so verify important titles in YouTube Studio.' },
    ],
  },
  'social-post-preview': {
    purpose: 'Seeing a draft inside a realistic post frame makes it easier to catch weak openings, awkward line breaks, and image crops before publishing or sending work for approval. This previewer builds a local mockup for LinkedIn, X, Instagram feed, and Facebook using your display name, handle, text, optional link card, and image.',
    steps: [
      'Enter the display name and handle you want shown on the mockup, and optionally show a verified mark.',
      'Paste the post text and, if relevant, a link card title and URL.',
      'Attach an image to see how it is framed in the post.',
      'Switch the mockup platform to compare LinkedIn, X, Instagram, and Facebook layouts.',
      'Export the mockup as a PNG or PDF for client approval or a content calendar.',
    ],
    tips: [
      'Use mockups for internal review; label them clearly as drafts when sharing with clients.',
      'Check that the first line still works when the rest of the text is collapsed.',
      'Compare the same image across platforms, because feed crops differ.',
    ],
    faqs: [
      { question: 'Does this post anything to my social accounts?', answer: 'No. It never connects to a social account. The mockup is drawn locally in your browser and is only saved if you export it.' },
      { question: 'Is the mockup pixel-identical to each platform?', answer: 'No. It is a representative layout for reviewing copy and creative. Platform interfaces vary by device and change over time.' },
    ],
  },
  'social-image-resizer': {
    purpose: 'Each social placement expects a different canvas, and uploading the wrong shape lets the platform crop your image for you. This resizer fits a source image to presets including YouTube thumbnail and channel banner, LinkedIn banner, X header, Instagram portrait, and story or reel cover, with adjustable crop focus and PNG, JPG, or WebP export.',
    steps: [
      'Choose your source image; a larger original gives sharper exports.',
      'Select the canvas preset for the placement you are preparing.',
      'Adjust the horizontal and vertical crop focus sliders to keep the subject in frame.',
      'Turn on the banner safe-area guide for wide banners that crop differently on mobile and desktop.',
      'Pick an export format and download the resized image.',
    ],
    tips: [
      'Keep a lossless master and export a separate file for each placement.',
      'Use JPG or WebP for photographs and PNG for flat graphics with text.',
      'For channel banners, keep text and logos inside the central safe area.',
    ],
    faqs: [
      { question: 'Will my image be stretched?', answer: 'No. The tool crops to the target aspect ratio instead of distorting the image, and the focus sliders control which part of the source is kept.' },
      { question: 'Which preset should I use for an Instagram feed post?', answer: 'Instagram Portrait at 1080 × 1350 uses the most vertical feed space. Use the story or reel cover preset for full-screen vertical placements.' },
    ],
  },
  'carousel-splitter': {
    purpose: 'Seamless carousels and profile grids work by designing one wide or large image and slicing it into equal panels so the artwork continues as people swipe. This splitter divides a panorama into 2 to 10 square or portrait slides, or into a 3 × 3 profile grid, and downloads every slide at once as a ZIP file.',
    steps: [
      'Design your panorama at the correct total size, for example 5400 × 1080 for five square slides.',
      'Choose the image, the number of slides, and square, portrait, or 3 × 3 grid output.',
      'Press Create slides and review each panel in the preview.',
      'Download all slides as a ZIP, or download individual panels.',
      'Upload the slides in order, from left to right.',
    ],
    tips: [
      'Avoid placing faces or text across a slide boundary where they will be split.',
      'Give the first slide a clear reason to swipe.',
      'For profile grids, remember the newest post appears in the top-left position.',
    ],
    faqs: [
      { question: 'What size should my panorama be?', answer: 'Multiply the single-slide width by the number of slides. Five 1080 × 1080 slides need 5400 × 1080; five 1080 × 1350 portrait slides need 5400 × 1350. Mismatched source sizes are cropped to fit.' },
      { question: 'Does this work for LinkedIn carousels?', answer: 'Yes, as images. LinkedIn document carousels use PDF uploads, so you can also export a PDF and combine the slides in a design tool if needed.' },
    ],
  },
  'utm-link-builder': {
    purpose: 'UTM parameters tell analytics tools where a visit came from, but inconsistent naming quickly makes campaign reports unreliable. This builder adds utm_source, utm_medium, utm_campaign, and optional term and content values to a URL, saves recent links only in your browser, and creates a downloadable QR code in PNG or SVG format.',
    steps: [
      'Paste the destination page URL.',
      'Fill in utm_source, utm_medium, and utm_campaign; add utm_term or utm_content when you need extra detail.',
      'Press Build link and copy the tagged URL.',
      'Download the QR code as PNG for screens or SVG for print.',
      'Open the tagged link once to confirm the destination loads correctly.',
    ],
    tips: [
      'Use lowercase values and one separator style, such as underscores, everywhere.',
      'Use utm_content to tell apart two links in the same post or email.',
      'Never put personal or confidential information in URL parameters.',
    ],
    faqs: [
      { question: 'Where is my link history stored?', answer: 'Only in this browser’s local storage. It is not sent to PULSEGRID and is removed when you clear site data.' },
      { question: 'Should I use UTM tags on internal links on my own site?', answer: 'Generally no. Tagging internal links can overwrite the original traffic source in analytics. Use UTM tags on links placed on external channels such as social posts, newsletters, and ads.' },
    ],
  },
  'engagement-rate-calculator': {
    purpose: 'Engagement rate means different things depending on the denominator. This calculator shows follower-based and reach-based engagement side by side from the same interactions, and adds clearly labeled sponsorship CPM and YouTube RPM scenarios so you can explore estimates using your own assumptions rather than hidden benchmarks.',
    steps: [
      'Select the platform and enter followers or subscribers.',
      'Enter post reach if you have it, and total interactions (likes, comments, shares, and saves).',
      'Compare the follower-based and reach-based rates in the results.',
      'Optionally enter campaign impressions and a CPM, or monetized views and an RPM, to see scenario estimates.',
      'Adjust niche and region to note the context you are comparing against.',
    ],
    tips: [
      'Compare posts with the same formula; mixing follower and reach rates is misleading.',
      'Use averages across several posts rather than one outlier.',
      'Treat CPM and RPM figures as scenarios, not quotes or forecasts.',
    ],
    faqs: [
      { question: 'What is the engagement rate formula?', answer: 'Follower-based engagement is interactions divided by followers, multiplied by 100. Reach-based engagement is interactions divided by accounts reached, multiplied by 100. Reach-based rates are usually higher because fewer people see a post than follow the account.' },
      { question: 'Are the earnings estimates accurate?', answer: 'They are arithmetic on the CPM or RPM you enter. Real rates vary widely by niche, audience location, season, and deal terms, so use them only to explore scenarios.' },
    ],
  },
  'hashtag-cleaner': {
    purpose: 'Hashtag lists collected over time tend to contain duplicates in different capitalization, stray punctuation, and inconsistent spacing. This cleaner extracts hashtags from pasted text, converts them to lowercase, removes duplicates and hidden zero-width characters, optionally sorts them alphabetically, and can add an invisible line spacer so the tag block sits apart from your caption on Instagram or LinkedIn.',
    steps: [
      'Paste a hashtag list or a full caption containing hashtags.',
      'Choose whether to keep the original order or sort alphabetically.',
      'Pick a caption spacer if you want the tags separated from the caption body.',
      'Press Clean & deduplicate and review the result.',
      'Copy the cleaned caption and check it in the destination app before publishing.',
    ],
    tips: [
      'Output tags are lowercase; if you prefer CamelCase such as #CreatorTips for screen readers, edit the cleaned list before posting.',
      'A smaller set of relevant tags is easier to maintain than a long generic list.',
      'Keep a saved master list per content pillar and clean it before each use.',
    ],
    faqs: [
      { question: 'Does the cleaner treat #CreatorTips and #creatortips as duplicates?', answer: 'Yes. Every tag is converted to lowercase, so variants that differ only by capitalization become one tag, in the position where it first appeared.' },
      { question: 'What is an invisible caption spacer?', answer: 'It inserts lines containing zero-width spaces, which create visible gaps in apps that otherwise collapse empty lines. Review the result in the app, as rendering can differ.' },
    ],
  },
  'bio-link-preview': {
    purpose: 'Profile bios and headlines have strict character limits, and the most useful words can be cut off in previews. This tester counts your copy against Instagram, X, TikTok, LinkedIn headline, and YouTube description preview limits and shows a simple profile card with a link-in-bio button so you can judge how the text reads at a glance.',
    steps: [
      'Choose the profile limit you want to test.',
      'Write or paste your bio or headline.',
      'Watch the live count and remaining characters for the selected platform.',
      'Review the profile card preview to check line breaks and readability.',
      'Switch platforms to adapt one bio for several profiles.',
    ],
    tips: [
      'State who you help and what you offer in the first line.',
      'End with one clear next step that matches your link-in-bio destination.',
      'Emoji and some symbols can count as more than one character on certain platforms.',
    ],
    faqs: [
      { question: 'What are the bio character limits?', answer: 'This tool uses Instagram 150, X 160, TikTok 80, LinkedIn headline 220, and a 150-character YouTube description preview. Platforms can change limits, so confirm in the app before relying on an exact count.' },
      { question: 'Can it generate a bio for me?', answer: 'This tester checks copy you write. To draft options from your role and niche, use the Instagram Bio Generator, then paste a favorite here to test it.' },
    ],
  },
  'youtube-thumbnail-resizer': {
    purpose: 'YouTube recommends 1280 × 720 thumbnails and limits the file size, but source images rarely match that shape or size. This resizer crops and zooms your image to exactly 1280 × 720, marks the lower-right timestamp area, lets you choose JPG, PNG, or WebP quality, and reports the actual exported file size so you can stay under the 2 MB limit.',
    steps: [
      'Choose a source image or design export.',
      'Use the focal point sliders and zoom to frame the subject.',
      'Keep the timestamp safe-zone overlay on to avoid placing details under the duration badge.',
      'Choose a format and quality, then export at 1280 × 720.',
      'Check the reported file size and lower the quality or switch to JPG if it is over 2 MB.',
    ],
    tips: [
      'JPG at 80–90% quality is usually well under 2 MB with little visible loss.',
      'Preview the export with the YouTube Thumbnail Previewer before uploading.',
      'Keep a high-resolution master in case YouTube display sizes change.',
    ],
    faqs: [
      { question: 'Why is my PNG thumbnail too large?', answer: 'PNG is lossless, so detailed photographs can exceed 2 MB at 1280 × 720. Export as JPG or WebP and adjust quality; the tool shows the resulting size before you download.' },
      { question: 'Does zooming reduce quality?', answer: 'Zooming crops into the source, so a small source image enlarged to fill 1280 × 720 can look soft. Start with an image at least 1280 pixels wide when possible.' },
    ],
  },
  'youtube-title-generator': {
    purpose: 'A good YouTube title matches what the video delivers while giving viewers a reason to choose it. This generator drafts title variations from your topic, audience, and style such as how-to, listicle, comparison, tutorial, or review, then shows character count, estimated pixel width, and truncation risk on mobile and desktop.',
    steps: [
      'Enter the video topic or main keyword.',
      'Describe the audience the video is for.',
      'Choose a title style that fits the video format.',
      'Generate ideas and review the length and truncation signals for each.',
      'Edit your favorite so it is specific and accurate, then copy it.',
    ],
    tips: [
      'Put the main subject in the first 40–50 characters so it survives truncation.',
      'Use numbers only when the video actually contains that many items.',
      'Avoid curiosity gaps that hide what the video is about.',
    ],
    faqs: [
      { question: 'Will these titles increase my click-through rate?', answer: 'No tool can guarantee that. The drafts are starting points for exploring angles. Performance depends on the thumbnail, audience, topic demand, and whether the video satisfies viewers.' },
      { question: 'How long should a YouTube title be?', answer: 'YouTube allows up to 100 characters, but titles are often truncated around 60–70 characters depending on the surface, so place the important words first.' },
    ],
  },
  'youtube-description-generator': {
    purpose: 'Descriptions help viewers understand a video, navigate it with chapters, and find related resources. This generator assembles a hook summary, validated chapter timestamps, key links, social handles, up to three hashtags, and an optional affiliate disclosure into one ready-to-paste description with a live 5,000-character count.',
    steps: [
      'Write a short hook summary describing what viewers will learn.',
      'Add chapters one per line, starting with 00:00, for example “00:00 Intro”.',
      'Add key links and social handles, one per line.',
      'Add up to three relevant hashtags and tick the affiliate disclosure if any links earn commission.',
      'Build the description, review the chapter validation message, and copy the result.',
    ],
    tips: [
      'The first one or two lines appear before “more”; make them a clear summary.',
      'Chapters need at least three timestamps starting at 00:00 to appear on YouTube.',
      'Disclose sponsored or affiliate relationships clearly, not only at the bottom.',
    ],
    faqs: [
      { question: 'Why are my YouTube chapters not showing?', answer: 'YouTube requires the first timestamp to be 00:00, at least three timestamps in ascending order, and chapters of at least 10 seconds. The validator checks order and the 00:00 start for you.' },
      { question: 'How many hashtags should a description include?', answer: 'YouTube may show up to three hashtags above the title. Using a few relevant tags is clearer than a long list, and excessive tags can be ignored.' },
    ],
  },
  'youtube-tags-generator': {
    purpose: 'Tags are a small supporting signal on YouTube, mainly useful for common misspellings and alternate names. This generator proposes broad, long-tail, and question-style tag ideas from your primary topic, lets you toggle individual suggestions on or off, and keeps a running count against YouTube’s 500-character tag limit.',
    steps: [
      'Enter the primary topic or keyword of the video.',
      'Generate tag ideas grouped as broad, long-tail, and question tags.',
      'Deselect anything that does not accurately describe the video.',
      'Watch the character counter and stay within 500 characters.',
      'Copy the selected tags and paste them into YouTube Studio.',
    ],
    tips: [
      'Prioritize the title, thumbnail, and description; tags matter far less.',
      'Include common misspellings or alternate names of your topic.',
      'Do not add competitor names or trending terms that are unrelated.',
    ],
    faqs: [
      { question: 'Do YouTube tags help ranking?', answer: 'YouTube describes tags as playing a minimal role in discovery. They help most when your topic is commonly misspelled or has alternate names.' },
      { question: 'How is the 500-character limit counted?', answer: 'The counter includes the commas between tags. Multi-word tags may be counted with additional characters by YouTube, so leave some margin.' },
    ],
  },
  'hashtag-generator': {
    purpose: 'Useful hashtag sets mix broad discovery terms with smaller niche and community tags, and the right amount differs between platforms. This generator creates categorized hashtag ideas from a topic for Instagram, LinkedIn, YouTube Shorts, or X, shows a platform-specific recommendation for how many to use, and copies only the tags you select.',
    steps: [
      'Enter your topic or niche.',
      'Choose the platform you are posting to.',
      'Generate ideas and read the recommendation for that platform.',
      'Select the tags that genuinely describe the post across broad, niche, and community groups.',
      'Copy the selected hashtags into your caption.',
    ],
    tips: [
      'LinkedIn and X posts usually read better with just a few hashtags.',
      'Search a tag on the platform before using it to check that the content matches your post.',
      'Run the final set through the Hashtag Cleaner to remove duplicates.',
    ],
    faqs: [
      { question: 'Are these hashtags based on live trending data?', answer: 'No. Ideas are generated from your topic and common patterns in the browser, without platform data. Check relevance and current usage on the platform itself.' },
      { question: 'How many hashtags should I use on Instagram?', answer: 'Instagram allows up to 30, but a smaller relevant set is generally easier for readers and more descriptive of your content. The tool shows a suggested range for each platform.' },
    ],
  },
  'instagram-bio-generator': {
    purpose: 'An Instagram bio has 150 characters to explain who you are, what you offer, and what visitors should do next. This generator drafts bio options from your name or role, niche, value proposition, call to action, and preferred style, preserves line breaks, and shows each option in a mobile profile preview with live character limits.',
    steps: [
      'Enter your name or role and your niche.',
      'Describe the value you offer and the call to action for your link.',
      'Choose a vibe such as minimal, creator, founder, aesthetic, or store and brand.',
      'Generate options and click one to view it in the mobile profile preview.',
      'Edit the best option so it sounds like you, then copy it into Instagram.',
    ],
    tips: [
      'Your name field is searchable on Instagram; consider including your niche there too.',
      'Use one call to action that matches the link in your bio.',
      'Test the final bio in the Bio & Link-in-Bio Tester for other platforms.',
    ],
    faqs: [
      { question: 'Will line breaks stay when I paste into Instagram?', answer: 'The generated text uses ordinary line breaks, which Instagram generally keeps in bios. Check the profile after saving, as app versions can differ.' },
      { question: 'What happens if a bio is over 150 characters?', answer: 'Instagram will not save a bio over the limit. Each option shows its character count so you can shorten it before copying.' },
    ],
  },
  'instagram-font-generator': {
    purpose: 'Instagram does not support bold or italic text, so stylized bios and captions use Unicode characters that resemble different fonts. This generator converts short text into more than 20 Unicode styles with individual copy buttons, and explains when decorative text can hurt accessibility or search.',
    steps: [
      'Type a short line, such as a name, heading, or bio phrase.',
      'Scroll the generated styles and compare how each looks.',
      'Copy the variant you like with its copy button.',
      'Paste it into Instagram and check how it renders on both iPhone and Android if possible.',
    ],
    tips: [
      'Use styled text for short accents, not entire captions.',
      'Keep searchable information such as your name and niche in plain text.',
      'Some styles do not include numbers or punctuation and leave them unchanged.',
    ],
    faqs: [
      { question: 'Are these real fonts?', answer: 'No. They are Unicode characters from mathematical and other symbol ranges that look like styled letters. That is why they work in apps without font settings.' },
      { question: 'Can everyone see these characters?', answer: 'Most modern devices display them, but some older systems show empty boxes, and screen readers may read them oddly or skip them.' },
    ],
  },
  'caption-generator': {
    purpose: 'Captions perform best when the opening line earns attention and the ending gives a clear next step. This generator drafts structured caption ideas from a topic, platform, tone, and call to action, with live length checks for Instagram, LinkedIn, X, and YouTube Shorts.',
    steps: [
      'Enter the topic of the post.',
      'Choose the platform and a tone such as educational, storytelling, punchy, casual, or promotional.',
      'Add the call to action you want readers to take.',
      'Generate ideas and compare hooks and length indicators.',
      'Rewrite the strongest draft in your own voice and copy it.',
    ],
    tips: [
      'Make the first line specific; it is often the only line shown before “more”.',
      'Match the call to action to what the platform supports, such as saving or commenting.',
      'Add hashtags afterwards with the Social Hashtag Generator.',
    ],
    faqs: [
      { question: 'Is this an AI caption writer?', answer: 'No. Captions are assembled in your browser from templates using your inputs. Nothing is sent to a server or a third-party AI service.' },
      { question: 'Can I use the drafts without editing?', answer: 'You can, but they are designed as starting structures. Adding your own details, examples, and voice will make them more useful and original.' },
    ],
  },
  'video-to-gif': {
    purpose: 'GIFs are handy for previews, documentation, and reactions, but most online converters require uploading your video. This converter trims a local MP4, WebM, or supported MOV file, then encodes an animated GIF in your browser with a chosen start and end time, width of 320, 480, or 640 pixels, frame rate of 8, 12, or 15 FPS, and optional looping.',
    steps: [
      'Choose a local video file and use the preview to find the moment you want.',
      'Enter the start and end time in seconds; keep clips short.',
      'Select the output width and frame rate.',
      'Choose whether the GIF loops, then press Convert to GIF and wait for the progress bar.',
      'Review the reported file size and download the GIF.',
    ],
    tips: [
      'Two to five seconds at 480 px and 12 FPS is a practical balance of smoothness and size.',
      'Lower width or frame rate first if the GIF is too large.',
      'For long clips, a short MP4 is usually smaller and higher quality than a GIF.',
    ],
    faqs: [
      { question: 'Is my video uploaded?', answer: 'No. The video is decoded and encoded entirely in your browser using HTML video, canvas, and a JavaScript GIF encoder. Large clips use more memory, so keep segments short.' },
      { question: 'Why does my GIF look grainy?', answer: 'GIF supports at most 256 colors per frame, so gradients and complex footage can show banding. Short clips with simple colors convert best.' },
    ],
  },
};
