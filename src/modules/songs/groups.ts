export type GroupId = 'dzieciece' | 'swiat' | 'ludowe' | 'koledy' | 'klasyka' | 'cwiczenia';

/** Grupy tematyczne. Każda piosenka należy dokładnie do jednej. */
export const SONG_GROUPS: readonly { id: GroupId; name: string; songs: readonly string[] }[] = [
  { id: 'dzieciece', name: 'Dziecięce',
    songs: ['kotek', 'gwiazdko', 'panie-janie', 'sto-lat', 'niedzwiedz', 'kolko', 'chusteczka', 'na-low', 'a-luli', 'kotki', 'pociag'] },
  { id: 'ludowe', name: 'Ludowe', songs: ['krakowiaczek', 'karolinka', 'baran', 'bartosz'] },
  { id: 'koledy', name: 'Kolędy',
    songs: ['betlejem', 'przybiezeli', 'chrystus-rodzi', 'zlobie', 'aniol', 'malusienki', 'wsrod', 'lulajze', 'dzwoneczki'] },
  { id: 'klasyka', name: 'Klasyka', songs: ['labedzie', 'oda', 'brahms', 'menuet', 'largo', 'kanon'] },
  { id: 'swiat', name: 'Ze świata',
    songs: ['mary', 'pajak', 'farma', 'lodka', 'most', 'ksiezyc', 'jas', 'swieci', 'kukulka', 'owieczka', 'buleczki'] },
  { id: 'cwiczenia', name: 'Ćwiczenia', songs: ['gama', 'skoczek'] },
];
