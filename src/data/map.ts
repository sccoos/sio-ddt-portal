import type { StyleSpecification } from 'maplibre-gl';
import { samplingConfig } from './sampling';

// Temporarily disabled while the DEM Global Mosaic image service returns 503s.
/*
const reliefService = 'https://gis.ngdc.noaa.gov/arcgis/rest/services/DEM_mosaics/DEM_global_mosaic_hillshade/ImageServer';
const reliefParameters = new URLSearchParams({
  bboxSR: '3857',
  imageSR: '3857',
  size: '512,512',
  format: 'png32',
  renderingRule: JSON.stringify({ rasterFunction: 'ColorHillshade' }),
  f: 'image',
});
*/

/** Public Esri Ocean basemap tiles; no token required. */
const reliefStyle: StyleSpecification = {
  version: 8,
  sources: {
    [samplingConfig.sourceId]: {
      type: 'geojson',
      data: samplingConfig.url,
    },
    'disposal-sites-sccwrp-1973': {
      type: 'geojson',
      data: `${import.meta.env.BASE_URL}data/disposal-sites/disposal-sites-sccwrp-1973.geojson`,
    },
    /*
    'noaa-ncei-relief': {
      type: 'raster',
      tiles: [`${reliefService}/exportImage?bbox={bbox-epsg-3857}&${reliefParameters}`],
      tileSize: 512,
      attribution: '<a href="https://www.ncei.noaa.gov/products/bathymetry">NOAA NCEI</a>',
    },
    */
    'esri-ocean': {
      type: 'raster',
      tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 16,
      attribution: 'Ocean basemap: Esri, Garmin, GEBCO, NOAA NGDC, and other contributors',
    },
  },
  layers: [
    /*
    {
      id: 'noaa-ncei-relief',
      type: 'raster',
      source: 'noaa-ncei-relief',
      paint: { 'raster-fade-duration': 0 },
    },
    */
    {
      id: 'esri-ocean',
      type: 'raster',
      source: 'esri-ocean',
      paint: { 'raster-fade-duration': 0 },
    },
    {
      id: 'disposal-sites-fill',
      type: 'fill',
      source: 'disposal-sites-sccwrp-1973',
      paint: { 'fill-color': '#ffffff', 'fill-opacity': 0.08 },
    },
    {
      id: 'disposal-sites-outline',
      type: 'line',
      source: 'disposal-sites-sccwrp-1973',
      paint: { 'line-color': '#ffffff', 'line-opacity': 0.9, 'line-width': 1.25 },
    },
    {
      id: samplingConfig.pointsLayerId,
      type: 'circle',
      source: samplingConfig.sourceId,
      paint: {
        'circle-radius': samplingConfig.radius,
        'circle-color': samplingConfig.color,
        'circle-stroke-color': samplingConfig.strokeColor,
        'circle-stroke-width': 0.75,
      },
    },
    {
      id: samplingConfig.highlightLayerId,
      type: 'circle',
      source: samplingConfig.sourceId,
      filter: ['==', ['get', 'effort_id'], ''],
      paint: {
        'circle-radius': samplingConfig.highlightRadius,
        'circle-color': samplingConfig.highlightColor,
        'circle-stroke-color': samplingConfig.strokeColor,
        'circle-stroke-width': 1,
      },
    },
    {
      id: 'disposal-sites-labels',
      type: 'symbol',
      source: 'disposal-sites-sccwrp-1973',
      layout: {
        'text-field': ['concat', 'Site ', ['to-string', ['get', 'Site_Numbe']]],
        'text-font': ['sans-serif'],
        'text-size': 13,
        'text-padding': 3,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': '#17303e',
        'text-halo-width': 1.25,
      },
    },
  ],
};

/** Initial regional view, near the San Pedro Basin DDT mooring.
 * Coordinate reference: https://erddap.cencoos.org/erddap/info/san-pedro-basin-ddt-mooring/index.html
 * This camera position is not a delineation of a dumping site.
 */
export const mapConfig = {
  center: [-118.46, 33.58] as [number, number],
  zoom: 8.8,
  style: reliefStyle,
};
