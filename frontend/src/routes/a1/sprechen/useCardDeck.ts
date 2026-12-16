import { useCallback, useEffect, useState } from "react";

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Shuffle, but never start a new round with the card that ended the previous one.
function newRound<T extends { id: string }>(pool: T[], lastId?: string): T[] {
  const deck = shuffle(pool);
  if (deck.length > 1 && deck[0].id === lastId) {
    [deck[0], deck[1]] = [deck[1], deck[0]];
  }
  return deck;
}

/**
 * Random flashcard deck: deals every card in `pool` once in random order, then reshuffles.
 * Resets when `pool` changes (pass a memoised array). Space/Enter toggles the reveal, → deals the next card.
 */
export function useCardDeck<T extends { id: string }>(pool: T[]) {
  const [deck, setDeck] = useState<T[]>(() => newRound(pool));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setDeck(newRound(pool));
    setIndex(0);
    setRevealed(false);
  }, [pool]);

  const next = useCallback(() => {
    setRevealed(false);
    if (index + 1 < deck.length) {
      setIndex(index + 1);
    } else {
      setDeck(newRound(pool, deck[index]?.id));
      setIndex(0);
    }
  }, [deck, index, pool]);

  const toggleReveal = useCallback(() => setRevealed((r) => !r), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("button, input, textarea, [role=tab]")) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleReveal();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, toggleReveal]);

  return { card: deck[index] as T | undefined, index, total: deck.length, revealed, toggleReveal, next };
}
