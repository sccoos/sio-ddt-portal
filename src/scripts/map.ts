import { Map, NavigationControl, ScaleControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { mapConfig } from '../data/map';
import { initializeSamplingInteractions } from './sampling';
import { initializeSamplingView } from './sampling-view';

const container = document.querySelector<HTMLElement>('#regional-map');
const mapLayer = container?.closest<HTMLElement>('.map-layer');
const contentPane = document.querySelector<HTMLElement>('#content-pane');
const status = document.querySelector<HTMLElement>('[data-map-status]');
const message = document.querySelector<HTMLElement>('[data-map-message]');
const retry = document.querySelector<HTMLButtonElement>('[data-map-retry]');
let map: Map | undefined;
let removeSamplingInteractions: (() => void) | undefined;
let samplingView: ReturnType<typeof initializeSamplingView> | undefined;
let loadingTimer: ReturnType<typeof setTimeout>;
let resizeFrame = 0;
let renderedWidth = 0;
let preserveView = false;
let minimizedView = contentPane?.dataset.mapState === 'minimized';

function showError() {
  clearTimeout(loadingTimer);
  container?.setAttribute('aria-busy', 'false');
  if (message) message.textContent = 'The map could not load. Check your connection and try again.';
  if (status) status.hidden = false;
  if (retry) retry.hidden = false;
}

function updatePaneAspectRatio() {
  if (contentPane?.clientWidth) {
    contentPane.style.setProperty('--map-pane-height-ratio', String(contentPane.clientHeight / contentPane.clientWidth));
  }
}

function initializeMap() {
  if (!container) return;
  samplingView?.dispose();
  removeSamplingInteractions?.();
  map?.remove();
  updatePaneAspectRatio();
  renderedWidth = container.clientWidth;
  minimizedView = contentPane?.dataset.mapState === 'minimized';
  preserveView = minimizedView;
  if (status) status.hidden = false;
  if (message) message.textContent = 'Loading map…';
  if (retry) retry.hidden = true;
  container.setAttribute('aria-busy', 'true');
  clearTimeout(loadingTimer);
  loadingTimer = setTimeout(showError, 20000);
  try {
    // Our observer handles resizing after CSS transitions; disable MapLibre's parallel observer.
    const initialScale = minimizedView && contentPane?.clientWidth ? renderedWidth / contentPane.clientWidth : 1;
    map = new Map({
      container,
      ...mapConfig,
      zoom: mapConfig.zoom + Math.log2(initialScale),
      trackResize: false,
      attributionControl: { compact: true },
    });
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');
    removeSamplingInteractions = initializeSamplingInteractions(map);
    samplingView = initializeSamplingView(map);
    updateMapView();
    const activeMap = map;
    let usingFallback = false;
    let sourceError = false;
    const showSourceWarning = (text: string) => {
      clearTimeout(loadingTimer);
      container.setAttribute('aria-busy', 'false');
      if (message) message.textContent = text;
      if (status) status.hidden = false;
      if (retry) retry.hidden = false;
    };
    const useFallback = () => {
      if (usingFallback) return;
      usingFallback = true;
      // Swap only the basemap, preserving research layers, camera, and interactions.
      activeMap.setLayoutProperty('ocean-fallback', 'visibility', 'visible');
      activeMap.removeLayer('noaa-ncei-relief');
      activeMap.removeSource('noaa-ncei-relief');
      if (!sourceError) {
        if (status) status.hidden = true;
        if (retry) retry.hidden = true;
      }
    };
    activeMap.on('load', () => {
      clearTimeout(loadingTimer);
      container.setAttribute('aria-busy', 'false');
      if (status && !sourceError) status.hidden = true;
    });
    activeMap.on('error', (event) => {
      // Source errors bubble with sourceId, which MapLibre's generic error type omits.
      const sourceId = 'sourceId' in event ? event.sourceId : undefined;
      if (sourceId === 'noaa-ncei-relief') {
        useFallback();
      } else if (sourceId) {
        sourceError = true;
        showSourceWarning(sourceId === 'ocean-fallback'
          ? 'Basemap imagery is unavailable. Research layers remain interactive. Try again to reload imagery.'
          : 'Some research layers could not load. Try again to reload them.');
      } else {
        showError();
      }
    });
  } catch {
    showError();
  }
}

// Scale the last rendered canvas while the pane moves; redraw only once it settles.
function resizeWhenSettled() {
  resizeFrame = 0;
  const animating = mapLayer?.getAnimations().some((animation) =>
    animation.playState === 'running' || animation.pending,
  );
  if (animating) {
    resizeFrame = requestAnimationFrame(resizeWhenSettled);
    return;
  }
  mapLayer?.classList.remove('is-resizing');
  const width = container?.clientWidth ?? 0;
  if (map && preserveView && renderedWidth > 0 && width > 0) {
    const center = map.getCenter();
    const zoom = map.getZoom() + Math.log2(width / renderedWidth);
    map.resize(undefined, false);
    map.jumpTo({ center, zoom });
  } else {
    map?.resize();
  }
  renderedWidth = width;
  preserveView = false;
  samplingView?.resizeSettled();
}

function scheduleMapResize() {
  mapLayer?.classList.add('is-resizing');
  if (!resizeFrame) resizeFrame = requestAnimationFrame(resizeWhenSettled);
}

function updateMapView() {
  const minimized = contentPane?.dataset.mapState === 'minimized';
  if (minimized !== minimizedView) preserveView = true;
  minimizedView = minimized;
  updatePaneAspectRatio();
  scheduleMapResize();
  const attribution = container?.querySelector<HTMLElement>('.maplibregl-ctrl-attrib');
  attribution?.classList.toggle('maplibregl-compact-show', !minimized);
  if (attribution instanceof HTMLDetailsElement) attribution.open = !minimized;
}
window.addEventListener('mapviewchange', updateMapView);
retry?.addEventListener('click', initializeMap);
initializeMap();
const resizeObserver = new ResizeObserver(() => {
  updatePaneAspectRatio();
  scheduleMapResize();
});
if (container) resizeObserver.observe(container);
if (contentPane) resizeObserver.observe(contentPane);
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  clearTimeout(loadingTimer);
  resizeObserver.disconnect();
  cancelAnimationFrame(resizeFrame);
  resizeFrame = 0;
  samplingView?.dispose();
  removeSamplingInteractions?.();
  map?.remove();
});
window.addEventListener('pageshow', scheduleMapResize);
