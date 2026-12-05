const KEY = 'iph.deck.v1';

export interface Deck {
  ids: string[];
  label: string;
}

export function saveDeck(deck: Deck) {
  sessionStorage.setItem(KEY, JSON.stringify(deck));
}

export function loadDeck(): Deck | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Deck;
    if (!parsed?.ids?.length || typeof parsed.label !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}
