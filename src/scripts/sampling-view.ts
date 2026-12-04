import { LngLatBounds, type GeoJSONSource, type Map as MapLibreMap } from 'maplibre-gl';
import { mapConfig } from '../data/map';
import { samplingConfig } from '../data/sampling';

/** Fit complete source geometries after selection and pane resizing have settled. */
export function initializeSamplingView(map: MapLibreMap) {
  const boundsByEffort = new Map<string, LngLatBounds>();
  const selectedEffort = () => document.querySelector<HTMLButtonElement>('[data-subtab][aria-pressed="true"]')?.dataset.subtab;
  let pendingEffort = selectedEffort();
  let paneReady = false;
  let boundsReady = false;
  let readingBounds = false;
  let disposed = false;

  function flyToSelection() {
    if (disposed || !paneReady || !boundsReady || !pendingEffort) return;
    const bounds = boundsByEffort.get(pendingEffort);
    pendingEffort = undefined;
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : samplingConfig.flight.duration;
    if (bounds) {
      map.fitBounds(bounds, {
        padding: samplingConfig.flight.padding,
        maxZoom: samplingConfig.flight.maxZoom,
        duration,
      });
    } else {
      // Keep the same regional framing in either map size, as with expand/minimize.
      const paneWidth = document.querySelector<HTMLElement>('#content-pane')?.clientWidth || map.getContainer().clientWidth;
      const scale = map.getContainer().clientWidth / paneWidth;
      map.flyTo({ center: mapConfig.center, zoom: mapConfig.zoom + Math.log2(scale), duration });
    }
  }

  async function readBounds() {
    if (disposed || boundsReady || readingBounds) return;
    const source = map.getSource<GeoJSONSource>(samplingConfig.sourceId);
    if (!source || !map.isSourceLoaded(samplingConfig.sourceId)) return;
    readingBounds = true;
    try {
      // Full source data includes outliers and offscreen points; rendered tiles do not.
      const data = await source.getData();
      if (disposed) return;
      if (data.type === 'FeatureCollection') {
        for (const feature of data.features) {
          const effort: unknown = feature.properties?.effort_id;
          const geometry = feature.geometry;
          if (typeof effort !== 'string' || !geometry) continue;
          const positions = geometry.type === 'MultiPoint' ? geometry.coordinates
            : geometry.type === 'Point' ? [geometry.coordinates] : [];
          for (const [longitude, latitude] of positions) {
            if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) continue;
            const bounds = boundsByEffort.get(effort) ?? new LngLatBounds();
            bounds.extend([longitude, latitude]);
            boundsByEffort.set(effort, bounds);
          }
        }
      }
      boundsReady = true;
      flyToSelection();
    } finally {
      readingBounds = false;
    }
  }

  function onSourceData() {
    // Map source errors already surface through the map's loading/retry UI.
    void readBounds().catch(() => {});
  }

  function onSelectionChange() {
    map.stop();
    pendingEffort = selectedEffort();
    paneReady = false;
  }

  window.addEventListener('subtabchange', onSelectionChange);
  map.on('sourcedata', onSourceData);
  onSourceData();

  return {
    resizeSettled() {
      paneReady = true;
      flyToSelection();
    },
    dispose() {
      disposed = true;
      window.removeEventListener('subtabchange', onSelectionChange);
      map.off('sourcedata', onSourceData);
    },
  };
}
