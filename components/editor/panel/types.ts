/** Applies a partial update; `merge` folds a run of changes (a scrub, held arrows) into one undo step. */
export type Change<T> = (patch: Partial<T>, merge?: string) => void;

/** For sections whose +/− adds and removes their settings. */
export type Addable = { added: boolean; onAddedChange: (added: boolean) => void };
