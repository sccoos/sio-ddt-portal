import WideAreaSurvey from '../content/subtabs/wide-area-survey-synthesis.mdx';
import DumpsiteMooring from '../content/subtabs/dumpsite-2-mooring-measurements.mdx';
import SedimentTransportModel from '../content/subtabs/modeling-sediment-resuspension-and-transport.mdx';
import SedimentDdtDistribution from '../content/subtabs/sediment-ddt-distribution-and-fate.mdx';
import DeepwaterBiotaExposure from '../content/subtabs/deepwater-biota-ddt-exposure.mdx';
import BenthicDdtRedistribution from '../content/subtabs/benthic-ddt-accumulation-and-redistribution.mdx';
import BenthicFaunaIdentification from '../content/subtabs/benthic-fauna-identification.mdx';
import MicrobialDdtMitigation from '../content/subtabs/microbial-ddt-mitigation.mdx';
import EcosystemSeafoodSafety from '../content/subtabs/ecosystem-seafood-and-fishing-safety.mdx';

/** Imported content modules; research-efforts.ts assigns these files to stable IDs. */
export const subtabContents = {
  'wide-area-survey-synthesis': WideAreaSurvey,
  'dumpsite-2-mooring-measurements': DumpsiteMooring,
  'modeling-sediment-resuspension-and-transport': SedimentTransportModel,
  'sediment-ddt-distribution-and-fate': SedimentDdtDistribution,
  'deepwater-biota-ddt-exposure': DeepwaterBiotaExposure,
  'benthic-ddt-accumulation-and-redistribution': BenthicDdtRedistribution,
  'benthic-fauna-identification': BenthicFaunaIdentification,
  'microbial-ddt-mitigation': MicrobialDdtMitigation,
  'ecosystem-seafood-and-fishing-safety': EcosystemSeafoodSafety,
} as const;

export type SubtabContentId = keyof typeof subtabContents;
