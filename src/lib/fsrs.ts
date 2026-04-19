import {
  createEmptyCard,
  fsrs,
  Rating,
  type Card,
  type CardInput,
  type Grade,
  type RecordLogItem,
} from "ts-fsrs";

const FSRS = fsrs({});

export { Rating, type Card, type CardInput, type Grade };

/**
 * Create a new FSRS card (New state, due now)
 */
export function newCard(): Omit<Card, "last_review"> {
  const card = createEmptyCard();
  return card;
}

/**
 * Given a card and a rating (Again/Hard/Good/Easy), compute the next review schedule.
 * Returns the updated card and a review log entry.
 */
export function getNextSchedule(card: CardInput, rating: Grade): RecordLogItem {
  const scheduling = FSRS.repeat(card, new Date());
  return scheduling[rating];
}

/**
 * Get the retrievability (memory retention rate) for a card.
 */
export function getRetrievability(card: Card): number {
  return Number(FSRS.get_retrievability(card, new Date()) ?? 0);
}

/**
 * Map rating number (1-4) to Grade enum
 */
export function ratingToGrade(rating: number): Grade {
  const map: Record<number, Grade> = {
    1: Rating.Again,
    2: Rating.Hard,
    3: Rating.Good,
    4: Rating.Easy,
  };
  return map[rating] ?? Rating.Good;
}
