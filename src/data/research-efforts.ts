import type { SubtabContentId } from './subtab-content';

export interface Researcher {
  name: string;
  profileUrl: string;
  /** Supplied affiliation and project role are metadata, not display suffixes. */
  institution?: string;
  role?: 'PI' | 'Co-PI';
}

export interface ResearchEffort {
  /** Original research-effort number; independent of ordering and stable ID. */
  number: number;
  title: string;
  /** Navigation label, limited to five words. */
  shortTitle: string;
  /** Registry key matching the MDX filename without its extension. */
  content: SubtabContentId;
  /** Ordered researchers, displayed as comma-separated linked names. */
  researchers: readonly Researcher[];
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
    researchers: [
      { name: 'Eric Terrill', profileUrl: 'https://eterrill.scrippsprofiles.ucsd.edu/' },
      { name: 'Sophia Merrifield', profileUrl: 'https://scripps.ucsd.edu/profiles/smerrifield' },
    ],
  },
  'dumpsite-2-mooring': {
    number: 2,
    shortTitle: 'Dumpsite 2 Mooring Measurements',
    content: 'dumpsite-2-mooring-measurements',
    title: 'Moored chemical and physical measurements at Dump Site 2',
    researchers: [
      { name: 'Uwe Send', profileUrl: 'https://usend.scrippsprofiles.ucsd.edu/' },
      { name: 'Matthias Lankhorst', profileUrl: 'https://profiles.ucsd.edu/matthias.lankhorst' },
    ],
  },
  'sediment-transport-model': {
    number: 3,
    shortTitle: 'Modeling Sediment Resuspension and Transport',
    content: 'modeling-sediment-resuspension-and-transport',
    title: 'Numerical model: Bottom disturbances, sediment resuspension, and transport',
    researchers: [
      { name: 'Sarah Gille', profileUrl: 'https://sgille.scrippsprofiles.ucsd.edu/' },
      { name: 'Matthew Mazloff', profileUrl: 'https://mmazloff.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'sediment-ddt-distribution': {
    number: 4,
    shortTitle: 'Sediment DDT Distribution and Fate',
    content: 'sediment-ddt-distribution-and-fate',
    title: 'Distribution and disposition of DDT wastes in sediment west of Dumpsite 2',
    researchers: [
      { name: 'David Valentine', profileUrl: 'https://www.igpms.ucsb.edu/people/core-faculty/david-valentine', institution: 'UCSB' },
    ],
  },
  'deepwater-biota-exposure': {
    number: 5,
    shortTitle: 'Deepwater Biota DDT Exposure',
    content: 'deepwater-biota-ddt-exposure',
    title: 'DDT+ in deepwater biota at Dumpsites I and II and potential routes of exposure and transfer',
    researchers: [
      { name: 'Lihini Aluwihare', profileUrl: 'https://scripps.ucsd.edu/profiles/laluwihare', role: 'PI' },
      { name: 'Anela Choy', profileUrl: 'https://scripps.ucsd.edu/profiles/anela', role: 'PI' },
      { name: 'Eunha Hoh', profileUrl: 'https://publichealth.sdsu.edu/people/faculty/hoh-eunha', institution: 'SDSU', role: 'Co-PI' },
    ],
  },
  'benthic-ddt-redistribution': {
    number: 6,
    shortTitle: 'Benthic DDT Accumulation and Redistribution',
    content: 'benthic-ddt-accumulation-and-redistribution',
    title: 'DDT+ accumulation and redistribution by benthic fauna',
    researchers: [
      { name: 'Lisa Levin', profileUrl: 'https://scripps.ucsd.edu/profiles/llevin' },
      { name: 'Carlos Neira', profileUrl: 'https://cneira.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'benthic-fauna-identification': {
    number: 7,
    shortTitle: 'Benthic Fauna Identification',
    content: 'benthic-fauna-identification',
    title: 'Benthic fauna identification at Dumpsites I, II and control sites',
    researchers: [
      { name: 'Greg Rouse', profileUrl: 'https://grouse.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'ecosystem-seafood-safety': {
    number: 8,
    shortTitle: 'Ecosystem, Seafood, and Fishing Safety',
    content: 'ecosystem-seafood-and-fishing-safety',
    title: 'Assessing the health and safety of marine ecosystems, seafood, and fishing activities in the Southern California Bight',
    researchers: [
      { name: 'Brice Semmens', profileUrl: 'https://bsemmens.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'microbial-ddt-mitigation': {
    number: 9,
    shortTitle: 'Microbial DDT Mitigation',
    content: 'microbial-ddt-mitigation',
    title: 'Harnessing microbial metabolic pathways to reduce the bioavailability of DDT toxic breakdown products to wildlife',
    researchers: [
      { name: 'Jack Gilbert', profileUrl: 'https://scripps.ucsd.edu/profiles/jagilbert' },
      { name: 'Paul Jensen', profileUrl: 'https://pjensen.scrippsprofiles.ucsd.edu/' },
    ],
  },
} as const satisfies Record<string, ResearchEffort>;

export type ResearchEffortId = keyof typeof researchEfforts;
