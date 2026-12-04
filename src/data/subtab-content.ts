import Survey1 from '../content/subtabs/wide-area-survey-synthesis.mdx';
import Survey2 from '../content/subtabs/dumpsite-2-mooring-measurements.mdx';
import Survey3 from '../content/subtabs/modeling-sediment-resuspension-and-transport.mdx';
import Survey4 from '../content/subtabs/sediment-ddt-distribution-and-fate.mdx';
import Biology5 from '../content/subtabs/deepwater-biota-ddt-exposure.mdx';
import Biology6 from '../content/subtabs/benthic-ddt-accumulation-and-redistribution.mdx';
import Biology7 from '../content/subtabs/benthic-fauna-identification.mdx';
import Biology9 from '../content/subtabs/microbial-ddt-mitigation.mdx';
import HealthSafety8 from '../content/subtabs/ecosystem-seafood-and-fishing-safety.mdx';

/** Imported content modules; research-efforts.ts assigns these files to stable IDs. */
export const subtabContents = {
  'wide-area-survey-synthesis': Survey1,
  'dumpsite-2-mooring-measurements': Survey2,
  'modeling-sediment-resuspension-and-transport': Survey3,
  'sediment-ddt-distribution-and-fate': Survey4,
  'deepwater-biota-ddt-exposure': Biology5,
  'benthic-ddt-accumulation-and-redistribution': Biology6,
  'benthic-fauna-identification': Biology7,
  'microbial-ddt-mitigation': Biology9,
  'ecosystem-seafood-and-fishing-safety': HealthSafety8,
} as const;

export type SubtabContentId = keyof typeof subtabContents;
