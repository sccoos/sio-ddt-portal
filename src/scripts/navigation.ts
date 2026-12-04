import { HSTabs } from 'preline/non-auto';

const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-topic]'));
const panel = document.querySelector<HTMLElement>('#content-pane');
const control = document.querySelector<HTMLElement>('[data-subtab-control]');
const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-subtab-group]'));
const subtabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-subtab]'));
const contentPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-subtab-content]'));
const restoreMap = document.querySelector<HTMLButtonElement>('[data-map-restore]');

// Preline owns top-level activation; the content pane and map remain mounted.
HSTabs.autoInit();

function selectTopic(tab: HTMLButtonElement, subtabId?: string, updateHash = false) {
  HSTabs.open(tab);
  tabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  panel?.setAttribute('aria-labelledby', tab.id);

  const topicId = tab.dataset.topic!;
  const buttons = subtabButtons.filter((button) => button.dataset.parentTopic === topicId);
  const selectedButton = buttons.find((button) => button.dataset.subtab === subtabId);
  const selectedId = selectedButton?.dataset.subtab;
  contentPanels.forEach((content) => {
    content.hidden = !(selectedId && content.dataset.contentTopic === topicId && content.dataset.subtabContent === selectedId);
  });
  const minimized = Boolean(selectedId);
  if (panel) panel.dataset.mapState = minimized ? 'minimized' : 'full';
  if (restoreMap) restoreMap.hidden = !minimized;
  window.dispatchEvent(new CustomEvent('mapviewchange', { detail: { minimized } }));

  groups.forEach((group) => { group.hidden = group.dataset.subtabGroup !== topicId; });
  if (control) control.hidden = buttons.length === 0;
  subtabButtons.forEach((button) => {
    const selected = button === selectedButton;
    button.setAttribute('aria-pressed', String(selected));
    button.tabIndex = selected || (!selectedButton && button === buttons[0]) ? 0 : -1;
  });

  const hash = `#${topicId}${selectedId ? `/${selectedId}` : ''}`;
  if (updateHash && window.location.hash !== hash) window.history.pushState(null, '', hash);
  // Future geometries and SVG overlays can subscribe without replacing the map.
  window.dispatchEvent(new CustomEvent('topicchange', { detail: { id: topicId, subtabId: selectedId } }));
  window.dispatchEvent(new CustomEvent('subtabchange', { detail: { topicId, id: selectedId ?? null } }));
}

function syncFromHash() {
  const [topicId, subtabId] = window.location.hash.slice(1).split('/');
  const tab = tabs.find((item) => item.dataset.topic === topicId) ?? tabs[0];
  if (tab) selectTopic(tab, subtabId);
}

function activateParentTopic(tab: HTMLButtonElement) {
  const children = subtabButtons.filter((button) => button.dataset.parentTopic === tab.dataset.topic);
  const defaultSubtabId = children.length === 1 ? children[0]?.dataset.subtab : undefined;
  selectTopic(tab, defaultSubtabId, true);
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateParentTopic(tab));
  tab.addEventListener('keydown', (event) => {
    let next: number;
    switch (event.key) {
      case 'ArrowDown': next = (index + 1) % tabs.length; break;
      case 'ArrowUp': next = (index - 1 + tabs.length) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    const target = tabs[next];
    if (target) {
      target.focus();
      activateParentTopic(target);
    }
  });
});

subtabButtons.forEach((button) => {
  function activate(target: HTMLButtonElement) {
    const tab = tabs.find((item) => item.dataset.topic === target.dataset.parentTopic);
    if (tab) selectTopic(tab, target.dataset.subtab, true);
  }
  button.addEventListener('click', () => activate(button));
  button.addEventListener('keydown', (event) => {
    const siblings = subtabButtons.filter((item) => item.dataset.parentTopic === button.dataset.parentTopic);
    const index = siblings.indexOf(button);
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % siblings.length; break;
      case 'ArrowLeft': next = (index - 1 + siblings.length) % siblings.length; break;
      case 'Home': next = 0; break;
      case 'End': next = siblings.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const target = siblings[next];
    if (target) {
      target.focus();
      activate(target);
    }
  });
});
restoreMap?.addEventListener('click', () => {
  const tab = tabs.find((item) => item.getAttribute('aria-selected') === 'true');
  if (tab) selectTopic(tab, undefined, true);
  const canvas = panel?.querySelector<HTMLCanvasElement>('canvas');
  (canvas ?? panel)?.focus({ preventScroll: true });
});
window.addEventListener('hashchange', syncFromHash);
window.addEventListener('popstate', syncFromHash);
syncFromHash();
