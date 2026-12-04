/** Rendering and interaction IDs for the reviewed sampling/research associations. */
export const samplingConfig = {
  sourceId: 'completed-sampling',
  pointsLayerId: 'completed-sampling-points',
  highlightLayerId: 'completed-sampling-highlight',
  url: `${import.meta.env.BASE_URL}data/completed-sampling/ddt_completed_sampling_research.geojson`,
  color: '#ffffff',
  highlightColor: '#f2b544',
  strokeColor: '#17303e',
  radius: 2.5,
  highlightRadius: 4.5,
  flight: {
    duration: 900,
    padding: 48,
    maxZoom: 12,
  },
};
