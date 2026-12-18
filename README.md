# SIO DDT Portal

A static Astro website for DDT & Chemical Dumping in the Southern California Bight. The initial layout has a non-clickable title, a configurable column of topic tabs, and an independent content pane containing a persistent MapLibre map centered over San Pedro Basin and floating subtab buttons. All topics show the disposal-site polygons and associated sampling points. Hovering or keyboard-focusing a visible floating subtab highlights its sampling points. Help is deferred. Phone-specific controls and layouts are deferred; keep one shared layout until those requirements are established.

## Development

Use Node.js 22.22.2 (`nvm install && nvm use`) and npm 10 or newer.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4321
```

Open http://127.0.0.1:4321/sio-ddt-portal/.

```sh
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

The production build is written to `dist/` and needs no Node.js server. Commit `package-lock.json` with dependency changes; use `npm ci` for reproducible installs.

## Structure and editing

- `src/pages/`: page composition.
- `src/layouts/`: shared HTML layout and metadata.
- `src/components/`: reusable navigation, content pane, map layer, and floating subtab controls.
- `src/data/navigation.ts`: title and ordered tab definitions. Overview is first and Additional Resources is last; both have no subtabs and hide the floating subtab control. Overview displays its introduction over the map; Additional Resources displays a scrollable resource list. IDs must be unique URL-safe strings. Optional subtab definitions control the floating buttons: omit `subtabs` or use an empty list to hide them. Subtab lists contain stable research IDs; labels and content references are derived from `research-efforts.ts`. Research efforts numbered 1–4 belong to Surveying & Site Analysis and 5, 6, 7 to Biological Impact; Health & Safety contains effort 8 (`ecosystem-seafood-safety`) and effort 9 (`microbial-ddt-mitigation`). An empty topic list leaves the map available.
- `src/data/research-efforts.ts`: source of truth for each stable descriptive research ID, original `number`, full title, short title (at most five words), researcher records (`name`, institutional `profileUrl`, and optional `institution`/`role` metadata), content reference, and a `resources` list of full linked titles with attribution and source metadata. Short titles supply the navigation labels. Keep IDs fixed when titles, filenames, or ordering change. MDX filenames use the lowercase, hyphenated short titles with punctuation removed; when changing a title, rename its file and update the content reference and registry import together.
- `src/data/additional-resources.ts`: grouped background, community, documentary, and commentary links displayed by `src/components/AdditionalResources.astro`.
- `src/data/subtab-content.ts`: typed registry linking content IDs to individual MDX files.
- `src/content/subtabs/*.mdx`: one editorial file per subtab. Edit each independently.
- `src/components/SubtabContentLayout.astro`: shared content structure with a smaller parent category, full research title, Principal Investigators line of comma-separated linked names from the research mapping (without visible institution suffixes or role annotations), a framed results area for MDX with its own loader and a Publications & Resources section inside the same frame when links are available. An archive link sits below the frame at the right. The header and minimized map share the same top inset.
- `src/components/SubtabContentLayer.astro`: prepares the content panels above the map; panels are hidden by default. Selecting a subtab shows its content and minimizes the persistent map to the top right. The miniature follows the full content pane aspect ratio and preserves the geographic framing when minimized or expanded. Panning or zooming the miniature carries through on expansion. The miniature retains pan, zoom, and keyboard interaction. Its separate Expand map button restores the full-pane map and deselects the subtab. Map minimization and expansion use a 300 ms ease-in-out transition; the system reduced-motion preference disables this animation. During resizing, CSS scales the existing map canvas; MapLibre resizes after the pane settles to avoid repeated tile redraws at intermediate sizes.
- `src/data/map.ts`: initial camera, basemap style, disposal-site polygons/labels, and sampling layers.
- `src/data/sampling.ts`: sampling data URL, layer IDs, shared highlight color, and camera flight settings.
- `src/scripts/sampling-view.ts`: selected-subtab camera fitting after map resizing, including all associated points and regional outliers; resets to San Pedro Basin for efforts without sampling.
- `src/content/`: independently editable MDX editorial content, including the map description.
- `src/scripts/`: TypeScript map lifecycle and navigation interactions.
- `src/styles/global.css`: responsive layout and shared light/dark design tokens.
- `public/`: future static datasets, SVGs, and other files copied unchanged.

Topic/subtab selection is reflected in the URL hash (`#topic/subtab`), for example `#surveying-site-analysis/wide-area-survey`. These descriptive subtab IDs replace the former numeric URL fragments. No subtab is selected by default. Activating a parent with exactly one child automatically selects that subtab. Activating a parent with multiple children clears subtab selection; explicit subtab deep links and browser history restore the corresponding content view. Selection dispatches `topicchange` with `detail.id` and `detail.subtabId`, plus `subtabchange` with `detail.topicId` and `detail.id` (null for topics without subtabs). Future overlays can use these stable IDs; changing tabs does not recreate or reset the map. Use Up/Down, Home/End, and Enter/Space in the topic navigation. Use Left/Right, Home/End, and Enter/Space for floating subtab buttons. Tab to the map canvas for MapLibre's keyboard pan/zoom controls. A skip link goes directly to the map panel.

The initial camera is near the [San Pedro Basin DDT mooring](https://erddap.cencoos.org/erddap/info/san-pedro-basin-ddt-mooring/index.html); it does not depict a dumpsite boundary. The basemap uses [Esri's World Ocean Base tiles](https://services.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer), with attribution to Esri and its data contributors. MapLibre requests 256-pixel Web Mercator tiles without a token, using cached zoom levels through 16. The previous NOAA DEM Global Mosaic image-service specification remains commented out in `src/data/map.ts` for a possible return when service is restored. Esri Ocean is the sole basemap; there is no automatic fallback. Basemap imagery requires internet access; a loading message, timeout, and retry action handle failures. The site's own files are static. The surrounding UI follows the system light/dark preference; the geographic basemap retains the same Esri Ocean imagery in both modes.

D3 can be added when a custom visualization is introduced.

## GitHub Pages deployment

In the repository's **Settings → Pages**, select **GitHub Actions** as the source. The workflow checks and builds on pushes to `main` and supports manual runs. No publishing command runs on your local machine; push the reviewed changes to `main` to deploy, or select **Run workflow** in GitHub Actions.

The configured URL is https://sccoos.github.io/sio-ddt-portal/. For a different repository or custom domain, update `site` and `base` in `astro.config.mjs`. Use `import.meta.env.BASE_URL` for future local asset URLs so the GitHub Pages repository subpath remains supported.

Before delivery, run checks/build and inspect the desktop layout, keyboard navigation and focus, tab history/deep links, sampling highlights, and map loading/error/retry behavior.
