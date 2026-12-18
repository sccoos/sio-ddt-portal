import { researchEfforts, type ResearchEffortId } from './research-efforts';
import type { SubtabContentId } from './subtab-content';

export interface NavigationSubtab {
  /** Stable ID used by URL fragments and future content/layer behavior. */
  id: ResearchEffortId;
  /** Derived from the research effort short title. */
  label: string;
  content: SubtabContentId;
}

export interface NavigationTab {
  /** Stable URL fragment and future map-layer association. */
  id: string;
  label: string;
  /** Omit or leave empty to hide the floating subtab control. */
  subtabs?: readonly NavigationSubtab[];
}

/** Keep parent assignments here; research metadata supplies labels and content. */
function researchSubtabs(ids: readonly ResearchEffortId[]): NavigationSubtab[] {
  return ids.map((id) => ({
    id,
    label: researchEfforts[id].shortTitle,
    content: researchEfforts[id].content,
  }));
}

export const pageTitle = 'DDT & Chemical Dumping in the Southern California Bight';

/** Edit this list to add, remove, rename, or reorder the navigation tabs. */
export const navigationTabs: readonly NavigationTab[] = [
  { id: 'overview', label: 'Overview' },
  {
    id: 'surveying-site-analysis',
    label: 'Surveying & Site Analysis',
    subtabs: researchSubtabs([
      'wide-area-survey',
      'dumpsite-2-mooring',
      'sediment-transport-model',
      'sediment-ddt-distribution',
    ]),
  },
  {
    id: 'biological-impact',
    label: 'Biological Impact',
    subtabs: researchSubtabs([
      'deepwater-biota-exposure',
      'benthic-ddt-redistribution',
      'benthic-fauna-identification',
    ]),
  },
  {
    id: 'health-safety',
    label: 'Health & Safety',
    subtabs: researchSubtabs([
      'ecosystem-seafood-safety',
      'microbial-ddt-mitigation',
    ]),
  },
  { id: 'additional-resources', label: 'Additional Resources' },
];
