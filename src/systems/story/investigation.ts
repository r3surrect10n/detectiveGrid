import type { CaseDef } from '../grid/types';

export function investigationState(caseDef: CaseDef, inspected: Record<string, boolean>) {
  const notes = caseDef.evidenceNotes ?? [];
  const missing = notes.filter((note) => !inspected[`${note.r},${note.c}`]);
  const testimony = Object.fromEntries(
    caseDef.suspects.map((person) => {
      const pending = missing.find((note) => note.followUp.suspectId === person.id);
      return [person.id, pending?.followUp.initialClue ?? person.clue];
    }),
  );
  return { testimony, missing, count: notes.length - missing.length };
}
