import type { SubtabContentId } from './subtab-content';

export interface ResearchEffort {
  /** Original research-effort number; independent of ordering and stable ID. */
  number: number;
  title: string;
  /** Navigation label, limited to five words. */
  shortTitle: string;
  /** Registry key matching the MDX filename without its extension. */
  content: SubtabContentId;
  /** Display text preserves the supplied names, roles, and affiliations. */
  researchers: string;
}

/** Stable descriptive IDs also identify subtabs and URL fragments.
 * Keep these IDs fixed when titles, filenames, or navigation order change.
 */
export const researchEfforts = {
  'wide-area-survey': {
    number: 1,
    shortTitle: 'Wide Area Survey Synthesis',
    content: 'wide-area-survey-synthesis',
    title: 'Wide area survey synthesis',
    researchers: 'Eric Terrill, Sophia Merrifield',
  },
  'dumpsite-2-mooring': {
    number: 2,
    shortTitle: 'Dumpsite 2 Mooring Measurements',
    content: 'dumpsite-2-mooring-measurements',
    title: 'Moored chemical and physical measurements at Dump Site 2',
    researchers: 'Uwe Send & Matthias Lankhorst',
  },
  'sediment-transport-model': {
    number: 3,
    shortTitle: 'Modeling Sediment Resuspension and Transport',
    content: 'modeling-sediment-resuspension-and-transport',
    title: 'Numerical model: Bottom disturbances, sediment resuspension, and transport',
    researchers: 'Sarah Gille & Matthew Mazloff',
  },
  'sediment-ddt-distribution': {
    number: 4,
    shortTitle: 'Sediment DDT Distribution and Fate',
    content: 'sediment-ddt-distribution-and-fate',
    title: 'Distribution and disposition of DDT wastes in sediment west of Dumpsite 2',
    researchers: 'David Valentine (UCSB)',
  },
  'deepwater-biota-exposure': {
    number: 5,
    shortTitle: 'Deepwater Biota DDT Exposure',
    content: 'deepwater-biota-ddt-exposure',
    title: 'DDT+ in deepwater biota at Dumpsites I and II and potential routes of exposure and transfer',
    researchers: '(PIs) Lihini Aluwihare, Anela Choy, and (Co-PI) Eunha Hoh (SDSU)',
  },
  'benthic-ddt-redistribution': {
    number: 6,
    shortTitle: 'Benthic DDT Accumulation and Redistribution',
    content: 'benthic-ddt-accumulation-and-redistribution',
    title: 'DDT+ accumulation and redistribution by benthic fauna',
    researchers: 'Lisa Levin & Carlos Neira',
  },
  'benthic-fauna-identification': {
    number: 7,
    shortTitle: 'Benthic Fauna Identification',
    content: 'benthic-fauna-identification',
    title: 'Benthic fauna identification at Dumpsites I, II and control sites',
    researchers: 'Greg Rouse',
  },
  'ecosystem-seafood-safety': {
    number: 8,
    shortTitle: 'Ecosystem, Seafood, and Fishing Safety',
    content: 'ecosystem-seafood-and-fishing-safety',
    title: 'Assessing the health and safety of marine ecosystems, seafood, and fishing activities in the Southern California Bight',
    researchers: 'Brice Semmens',
  },
  'microbial-ddt-mitigation': {
    number: 9,
    shortTitle: 'Microbial DDT Mitigation',
    content: 'microbial-ddt-mitigation',
    title: 'Harnessing microbial metabolic pathways to reduce the bioavailability of DDT toxic breakdown products to wildlife',
    researchers: 'Jack Gilbert & Paul Jensen',
  },
} as const satisfies Record<string, ResearchEffort>;

export type ResearchEffortId = keyof typeof researchEfforts;
