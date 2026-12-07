# PULSEGRID

PULSEGRID is a statically generated Astro creator-tool suite. Its image, text, URL, and calculation utilities run in the visitor's browser; there is no application backend or file-upload endpoint.

## Local development

```sh
npm install
npm run dev
```

Node.js 22.23.4 or newer is required. The repository includes `.node-version` for compatible environments.

## Build and preview

```sh
npm run check
npm run build
npm run preview
```

The static site is generated in `dist/`. Set the optional AdSense values in the build environment to enable configured ad slots:

```text
PUBLIC_ADSENSE_CLIENT_ID=
PUBLIC_ADSENSE_SLOT_TOP=
PUBLIC_ADSENSE_SLOT_SIDEBAR=
PUBLIC_ADSENSE_SLOT_BELOW=
```

Ad slots are omitted unless both the client ID and the selected slot ID are non-empty.

## Cloudflare Pages

Create a Pages project with the build command `npm run build` and output directory `dist`. To deploy a local build with Wrangler:

```sh
npx wrangler pages deploy ./dist --project-name pulsegrid-sortstoolstack
```

The project is configured for the production hostname `https://pulsegrid.sortstoolstack.in`. Update DNS and the Pages custom-domain settings for that host before launch.
