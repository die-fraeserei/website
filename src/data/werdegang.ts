// Content of the "Über mich" page (src/pages/ueber-mich.astro): milestones of the journey into guitar making and CNC.
//
// TODO(owner): replace the placeholders (years marked "20XX", texts) with your own milestones. Add, remove or reorder
// entries freely – they are shown top to bottom, oldest first. Icons: any Tabler icon (https://tabler.io/icons),
// written as 'tabler:<name>'.

export interface Milestone {
  /** Year or period, e.g. '2019' or '2016–2019'. */
  year: string;
  title: string;
  text: string;
  icon?: string;
}

export const MILESTONES: Milestone[] = [
  {
    year: '1980',
    title: 'In Immenstadt im Allgäu das Licht der Welt erblickt.',
    text: 'Ein paar Tage später erstes mal Werkstattluft geschnuppert',
    icon: 'tabler:baby-carriage',
  },
  {
    year: '1985',
    title: 'Mein erstes Elektrowerkzeug',
    text: 'Der ausrangierte Bosch-Schwingschleifer von meinem Papa hat mir noch lange gute Dienste getan.',
    icon: 'tabler:plug',
  },
  {
    year: '1995',
    title: 'Gitarre spielen',
    text: 'Inspiriert durch die Folk-Music LPs meiner Eltern hab ich angefangen Gitarre zu spielen. Aus nicht-nachhvollziehbaren Gründen blieb die große Karriere als Sänger und Gitarrist aus - aber die Freude am Instrument hält bis heute.',
    icon: 'tabler:music',
  },
  {
    year: '1997',
    title: 'Erste Gitarre gebaut',
    text: 'Nach einem Gitarrenbau-Buch von unserem Nachbarn habe ich mir eine erste eigene Gitarre gebaut.',
    icon: 'tabler:guitar-pick',
  },
  {
    year: '2001',
    title: 'Ausbildung zum Gitarrenbauer',
    text: 'Im Gitarrenladen von Andreas Dill in Weingarten habe ich meine Ausbildung zum Gitarrenbauer begonnen und 2004 mit der Gesellenprüfung abgeschlossen.',
    icon: 'tabler:certificate-2',
  },
  {
    year: '2013',
    title: 'Diplom Informatiker',
    text: 'Abschluss meines Studiums zum Diplom Informatiker an der Universität Karlsruhe.',
    icon: 'tabler:certificate-2',
  },
  {
    year: '2025',
    title: 'Eigene CNC Fräse',
    text: 'Über einen Zeitraum von 12 Monaten habe ich mir (rein autodidaktisch) eine eigene CNC-Fräse gebaut.',
    icon: 'tabler:robot',
  },
  {
    year: '2026',
    title: 'Gründung "Die Fräserei"',
    text: 'Eigener Handwerksbetrieb mit dem Zweck der Fertigung von CNC-Frästeilen für den Gitarrenbau.',
    icon: 'tabler:building-store',
  },
];
