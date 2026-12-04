import type { Map as MapLibreMap } from 'maplibre-gl';
import { samplingConfig } from '../data/sampling';

/** Keep selected sampling highlighted; parent/subtab hover or focus adds a preview. */
export function initializeSamplingInteractions(map: MapLibreMap): () => void {
  const control = document.querySelector<HTMLElement>('[data-subtab-control]');
  const subtabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-subtab]'));
  const parents = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-topic]'));
  const buttons = [...parents, ...subtabs];
  const controller = new AbortController();
  const { signal } = controller;
  let hoveredButton: HTMLButtonElement | undefined;
  let focusedButton: HTMLButtonElement | undefined;
  let appliedEfforts: string | undefined;

  control?.style.setProperty('--sampling-highlight', samplingConfig.highlightColor);

  function visible(button: HTMLButtonElement | undefined) {
    return button && !button.closest('[hidden]');
  }

  function renderHighlight() {
    const button = visible(hoveredButton) ? hoveredButton : visible(focusedButton) ? focusedButton : undefined;
    // Read parent-child membership from the rendered navigation, not a second mapping.
    const previewEfforts = button?.dataset.topic
      ? subtabs.filter((subtab) => subtab.dataset.parentTopic === button.dataset.topic).map((subtab) => subtab.dataset.subtab!)
      : button?.dataset.subtab ? [button.dataset.subtab] : [];
    const selected = subtabs.find((subtab) => visible(subtab) && subtab.getAttribute('aria-pressed') === 'true');
    const efforts = [...new Set([...(selected?.dataset.subtab ? [selected.dataset.subtab] : []), ...previewEfforts])];
    const key = efforts.join(',');
    if (map.getLayer(samplingConfig.highlightLayerId) && key !== appliedEfforts) {
      map.setFilter(samplingConfig.highlightLayerId, efforts.length > 1
        ? ['in', ['get', 'effort_id'], ['literal', efforts]]
        : ['==', ['get', 'effort_id'], efforts[0] ?? '']);
      appliedEfforts = key;
    }
    subtabs.forEach((subtab) => subtab.classList.toggle('is-sampling-highlighted', subtab === button));
  }

  buttons.forEach((button) => {
    button.addEventListener('pointerenter', () => { hoveredButton = button; renderHighlight(); }, { signal });
    button.addEventListener('pointerleave', () => { hoveredButton = undefined; renderHighlight(); }, { signal });
    button.addEventListener('focus', () => {
      focusedButton = button.matches(':focus-visible') ? button : undefined;
      renderHighlight();
    }, { signal });
    button.addEventListener('blur', () => { focusedButton = undefined; renderHighlight(); }, { signal });
  });

  function onTopicChange() {
    hoveredButton = buttons.find((button) => visible(button) && button.matches(':hover'));
    focusedButton = buttons.find((button) => button === document.activeElement && button.matches(':focus-visible'));
    renderHighlight();
  }

  window.addEventListener('topicchange', onTopicChange, { signal });
  window.addEventListener('blur', () => {
    hoveredButton = undefined;
    focusedButton = undefined;
    renderHighlight();
  }, { signal });
  map.on('load', renderHighlight);
  renderHighlight();

  return () => {
    controller.abort();
    map.off('load', renderHighlight);
    hoveredButton = undefined;
    focusedButton = undefined;
    renderHighlight();
  };
}
