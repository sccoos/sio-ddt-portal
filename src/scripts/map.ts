import { Map, NavigationControl, ScaleControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { mapConfig } from '../data/map';

const container = document.querySelector<HTMLElement>('#regional-map');
const status = document.querySelector<HTMLElement>('[data-map-status]');
const message = document.querySelector<HTMLElement>('[data-map-message]');
const retry = document.querySelector<HTMLButtonElement>('[data-map-retry]');
let map: Map | undefined;
let loadingTimer: ReturnType<typeof setTimeout>;

function showError() {
  clearTimeout(loadingTimer);
  container?.setAttribute('aria-busy', 'false');
  if (message) message.textContent = 'The map could not load. Check your connection and try again.';
  if (status) status.hidden = false;
  if (retry) retry.hidden = false;
}

function initializeMap() {
  if (!container) return;
  map?.remove();
  if (status) status.hidden = false;
  if (message) message.textContent = 'Loading map…';
  if (retry) retry.hidden = true;
  container.setAttribute('aria-busy', 'true');
  clearTimeout(loadingTimer);
  loadingTimer = setTimeout(showError, 20000);
  try {
    map = new Map({ container, ...mapConfig, attributionControl: { compact: true } });
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');
    updateMapView();
    map.on('load', () => {
      clearTimeout(loadingTimer);
      container.setAttribute('aria-busy', 'false');
      if (status) status.hidden = true;
    });
    map.on('error', showError);
  } catch {
    showError();
  }
}

function updateMapView() {
  const minimized = document.querySelector('#content-pane')?.getAttribute('data-map-state') === 'minimized';
  map?.resize();
  const attribution = container?.querySelector<HTMLElement>('.maplibregl-ctrl-attrib');
  attribution?.classList.toggle('maplibregl-compact-show', !minimized);
  if (attribution instanceof HTMLDetailsElement) attribution.open = !minimized;
}
window.addEventListener('mapviewchange', updateMapView);
retry?.addEventListener('click', initializeMap);
initializeMap();
updateMapView();
const resizeObserver = new ResizeObserver(() => map?.resize());
if (container) resizeObserver.observe(container);
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  clearTimeout(loadingTimer);
  resizeObserver.disconnect();
  map?.remove();
});
window.addEventListener('pageshow', () => map?.resize());
