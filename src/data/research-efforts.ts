import type { SubtabContentId } from './subtab-content';

export interface Researcher {
  name: string;
  profileUrl: string;
  /** Supplied affiliation and project role are metadata, not display suffixes. */
  institution?: string;
  role?: 'PI' | 'Co-PI';
}

export interface ResearchResource {
  title: string;
  url: string;
  /** Authors and year for papers; collection or provider for other resources. */
  attribution: string;
  /** Journal, publication type, or resource type. */
  source: string;
}

export interface ResearchEffort {
  title: string;
  projectSummary: string;
  dataAccessUrl: string;
  resources: readonly ResearchResource[];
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
    shortTitle: 'Wide-Area Seabed Survey',
    content: 'wide-area-survey-synthesis',
    title: 'Wide-area seabed survey and synthesis',
    projectSummary: 'High-resolution sonar, underwater imagery, and historical records reveal the scale and complexity of ocean dumping in San Pedro Basin. Together, these surveys distinguish barrels, military munitions, and other debris, providing a spatial foundation for understanding the region’s overlapping disposal histories.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [
      {
        "title": "Wide-Area Debris Field and Seabed Characterization of a Deep Ocean Dump Site Surveyed by Autonomous Underwater Vehicles",
        "url": "https://pubs.acs.org/esthag/article/57/46/18162/882922/Wide-Area-Debris-Field-and-Seabed-Characterization",
        "attribution": "Merrifield et al. · 2023",
        "source": "Environmental Science & Technology"
      },
      {
        "title": "Dumpsite Seabed Characterization of the San Pedro Basin, CA, From Autonomous Vehicle Observations",
        "url": "https://onlinelibrary.wiley.com/doi/10.1002/rob.70310",
        "attribution": "McCarthy et al. · 2026",
        "source": "Journal of Field Robotics"
      }
    ],
    researchers: [
      { name: 'Eric Terrill', profileUrl: 'https://eterrill.scrippsprofiles.ucsd.edu/' },
      { name: 'Sophia Merrifield', profileUrl: 'https://scripps.ucsd.edu/profiles/smerrifield' },
    ],
  },
  'dumpsite-2-mooring': {
    shortTitle: 'Dumpsite 2 Mooring Measurements',
    content: 'dumpsite-2-mooring-measurements',
    title: 'Moored chemical and physical measurements at Dumpsite 2',
    projectSummary: 'Instruments moored near the seafloor capture the changing physical and chemical conditions of San Pedro Basin. Paired measurements of currents, water properties, and DDT-related compounds help explain how basin flushing and mixing may carry contamination away from sediments and into surrounding waters.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [],
    researchers: [
      { name: 'Uwe Send', profileUrl: 'https://usend.scrippsprofiles.ucsd.edu/' },
      { name: 'Matthias Lankhorst', profileUrl: 'https://profiles.ucsd.edu/matthias.lankhorst' },
    ],
  },
  'sediment-transport-model': {
    shortTitle: 'Sediment Resuspension and Transport Modeling',
    content: 'modeling-sediment-resuspension-and-transport',
    title: 'Modeling sediment resuspension and contaminant transport',
    projectSummary: 'Ocean circulation and particle-tracking models reconstruct how DDT-related pollutants may have spread from historical disposal sites and wastewater outfalls. The simulations explore where particles settle, how readily they can be disturbed, and what these processes mean for the persistence of contaminated sediments.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [],
    researchers: [
      { name: 'Sarah Gille', profileUrl: 'https://sgille.scrippsprofiles.ucsd.edu/' },
      { name: 'Matthew Mazloff', profileUrl: 'https://mmazloff.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'sediment-ddt-distribution': {
    shortTitle: 'Sediment DDT Distribution and Fate',
    content: 'sediment-ddt-distribution-and-fate',
    title: 'Distribution and fate of DDT wastes in sediments west of Dumpsite 2',
    projectSummary: 'Sediment cores between Dumpsite 2 and Santa Catalina Island reveal where DDT wastes accumulated and how they have changed since disposal. Mapping contaminant concentrations, burial depths, and chemical transformation helps establish the extent of contamination beyond designated dumpsite boundaries and its long-term fate.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [
      {
        "title": "Disentangling the history of unregulated ocean disposal for DDT and other industrial wastes off Southern California",
        "url": "https://pubmed.ncbi.nlm.nih.gov/38380834/",
        "attribution": "Schmidt et al. · 2024",
        "source": "Environmental Science & Technology"
      },
      {
        "title": "Geospatial and temporal inventory for industrial DDT waste disposal to a deep coastal ocean environment",
        "url": "https://doi.org/10.1021/acs.est.5c03851",
        "attribution": "Wu et al. · 2025",
        "source": "Environmental Science & Technology"
      }
    ],
    researchers: [
      { name: 'David Valentine', profileUrl: 'https://www.igpms.ucsb.edu/people/core-faculty/david-valentine', institution: 'UCSB' },
    ],
  },
  'benthic-fauna-identification': {
    shortTitle: 'Benthic Invertebrate Identification',
    content: 'benthic-fauna-identification',
    title: 'Benthic fauna identification at Dumpsites 1, 2, and control sites',
    projectSummary: 'Detailed species identification and DNA sequencing document the diversity of seafloor life at Dumpsites 1 and 2 and nearby control sites, including species new to science. Preserved specimens and publicly accessible genetic records establish a lasting reference for tracking biodiversity and assessing future environmental change.',
    dataAccessUrl: 'https://www.ncbi.nlm.nih.gov/bioproject/1127652',
    resources: [
      {
        "title": "Scripps Benthic Invertebrate Collection: DDT research specimens",
        "url": "https://sioapps.ucsd.edu/collections/bi/search/?q=%23ddtresearch",
        "attribution": "Scripps Institution of Oceanography",
        "source": "Specimen records"
      },
      {
        "title": "Benthic invertebrate reference sequences: NCBI BioProject 1127652",
        "url": "https://www.ncbi.nlm.nih.gov/bioproject/1127652",
        "attribution": "NCBI BioProject / GenBank",
        "source": "DNA sequence records"
      },
      {
        "title": "Scripps Benthic Invertebrate Collection records on GBIF",
        "url": "http://tinyurl.com/siobicgbif",
        "attribution": "Global Biodiversity Information Facility",
        "source": "Collection mirror · Includes records beyond this project"
      },
      {
        "title": "Scripps Benthic Invertebrate Collection records on iDigBio",
        "url": "http://tinyurl.com/siobicidigbio",
        "attribution": "Integrated Digitized Biocollections",
        "source": "Collection mirror · Includes records beyond this project"
      }
    ],
    researchers: [
      { name: 'Greg Rouse', profileUrl: 'https://grouse.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'benthic-ddt-redistribution': {
    shortTitle: 'Benthic Invertebrate DDT+ Accumulation and Redistribution',
    content: 'benthic-ddt-accumulation-and-redistribution',
    title: 'DDT+ accumulation and redistribution by benthic fauna',
    projectSummary: 'Seafloor animals connect contaminated sediments with the wider marine food web. By examining pollutants in animal tissues alongside sediment conditions and community composition, this work investigates how benthic fauna accumulate DDT-related compounds, may redistribute them, and respond to the environments they inhabit.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [
      {
        "title": "Benthic macrofaunal invertebrates in the San Pedro Basin and the relationship to DDT waste barrels",
        "url": "https://escholarship.org/uc/item/3pd1q4fv",
        "attribution": "A. M. Bradley · 2023",
        "source": "Master’s thesis · University of California San Diego"
      },
      {
        "title": "Waste barrel contamination and macrobenthic communities in the San Pedro Basin DDT dumpsite",
        "url": "https://doi.org/10.1016/j.marpolbul.2024.116463",
        "attribution": "Neira et al. · 2024",
        "source": "Marine Pollution Bulletin"
      }
    ],
    researchers: [
      { name: 'Lisa Levin', profileUrl: 'https://scripps.ucsd.edu/profiles/llevin' },
      { name: 'Greg Rouse', profileUrl: 'https://grouse.scrippsprofiles.ucsd.edu/' },
      { name: 'Carlos Neira', profileUrl: 'https://cneira.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'deepwater-biota-exposure': {
    shortTitle: 'Deepwater Biota DDT+ Exposure',
    content: 'deepwater-biota-ddt-exposure',
    title: 'DDT+ exposure and transfer in deepwater food webs at Dumpsites 1 and 2',
    projectSummary: 'Chemical fingerprints in deepwater organisms offer a window into the persistence and movement of DDT+ through marine food webs. Comparing modern and archived samples across locations and decades helps distinguish contaminant sources, track changing exposure, and investigate connections between contaminated sediments and life in the water column.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [
      {
        "title": "Identification of DDT+ in Deep Ocean Sediment and Biota in the Southern California Bight",
        "url": "https://doi.org/10.1021/acs.estlett.4c00115",
        "attribution": "Stack et al. · 2024",
        "source": "Environmental Science & Technology Letters"
      }
    ],
    researchers: [
      { name: 'Lihini Aluwihare', profileUrl: 'https://scripps.ucsd.edu/profiles/laluwihare', role: 'PI' },
      { name: 'Anela Choy', profileUrl: 'https://scripps.ucsd.edu/profiles/anela', role: 'PI' },
      { name: 'Eunha Hoh', profileUrl: 'https://publichealth.sdsu.edu/people/faculty/hoh-eunha', institution: 'SDSU', role: 'Co-PI' },
    ],
  },
  'ecosystem-seafood-safety': {
    shortTitle: 'Ecosystem, Seafood, and Fishing Safety',
    content: 'ecosystem-seafood-and-fishing-safety',
    title: 'Marine ecosystem health, seafood safety, and fishing practices in the Southern California Bight',
    projectSummary: 'Contaminant measurements in Southern California Bight fishes reveal how exposure varies with location, ecology, and time. Combined with surveys of anglers and their fishing and consumption practices, these findings support seafood guidance and outreach that reflect both environmental conditions and the communities who rely on local fisheries.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [
      {
        "title": "The persistent DDT footprint of ocean disposal, and ecological controls on bioaccumulation in fishes",
        "url": "https://www.pnas.org/doi/10.1073/pnas.2401500121",
        "attribution": "McGill et al. · 2024",
        "source": "Proceedings of the National Academy of Sciences"
      },
      {
        "title": "SaferSeafood",
        "url": "https://shiny.calcofi.io/SaferSeafood/",
        "attribution": "Brice Semmens and UC Santa Barbara collaborators",
        "source": "Interactive seafood contamination tool"
      }
    ],
    researchers: [
      { name: 'Brice Semmens', profileUrl: 'https://bsemmens.scrippsprofiles.ucsd.edu/' },
    ],
  },
  'microbial-ddt-mitigation': {
    shortTitle: 'Microbial DDT Mitigation',
    content: 'microbial-ddt-mitigation',
    title: 'Microbial breakdown of DDT and its transformation products in marine sediments',
    projectSummary: 'Microorganisms in deep-sea sediments may influence how DDT persists and changes after disposal. By combining microbial community analyses with laboratory experiments, this work investigates the biological pathways that transform DDT and explores their potential to inform future bioremediation strategies.',
    dataAccessUrl: 'https://www.ncei.noaa.gov/',
    resources: [],
    researchers: [
      { name: 'Jack Gilbert', profileUrl: 'https://scripps.ucsd.edu/profiles/jagilbert' },
      { name: 'Paul Jensen', profileUrl: 'https://pjensen.scrippsprofiles.ucsd.edu/' },
    ],
  },
} as const satisfies Record<string, ResearchEffort>;

export type ResearchEffortId = keyof typeof researchEfforts;
