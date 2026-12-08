// Milestone 2, feature 10 "Inline lyrics": the trailing-space rule, ported from the old
// src/lyrics/finalizeSyllable.ts. Spec: docs/milestones/02-editor/10-inline-lyrics.md

/** Turns a syllable typed with trailing whitespace into the continuation form ('far ' → 'far -'). */
export function finalizeSyllable(text: string): string | undefined {
  const trimmed = text.trimEnd();
  if (trimmed === text) return text || undefined;
  if (trimmed === '') return undefined;
  return trimmed.endsWith('-') ? trimmed : `${trimmed} -`;
}
