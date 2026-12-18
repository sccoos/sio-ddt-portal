export interface AdditionalResource {
  title: string;
  url: string;
  description: string;
}

export const additionalResourceGroups = [
  {
    title: 'Background and project context',
    resources: [
      {
        title: 'Sea Grant DDT+ StoryMap',
        url: 'https://storymaps.arcgis.com/collections/31291fb6d63a45259da5b1d0e17b11ae',
        description: 'Historical context for DDT contamination in Southern California.',
      },
      {
        title: 'Scripps Chemical Dumpsite website',
        url: 'https://scripps.ucsd.edu/ddtcoastaldumpsite',
        description: 'Project background and overviews of the research efforts.',
      },
    ],
  },
  {
    title: 'Community information and documentary',
    resources: [
      {
        title: 'DDT community meeting FAQ',
        url: 'https://docs.google.com/document/d/1KlDr64geh85xWQNS-EwuKrEiorhByhegnxqDVh4J7AE/edit?usp=sharing',
        description: 'Questions and answers prepared for DDT community meetings.',
      },
      {
        title: 'Out of Plain Sight',
        url: 'https://www.outofplainsight.com/about',
        description: 'Learn about the documentary exploring the history and impacts of ocean dumping.',
      },
    ],
  },
  {
    title: 'Research commentary',
    resources: [
      {
        title: 'The legacy of DDT lives on in the Southern California Bight',
        url: 'https://www.pnas.org/doi/10.1073/pnas.2421473121',
        description: 'A 2024 commentary by A. A. Almada in Proceedings of the National Academy of Sciences.',
      },
    ],
  },
] as const satisfies readonly { title: string; resources: readonly AdditionalResource[] }[];
