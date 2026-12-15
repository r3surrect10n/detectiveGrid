import type { EvidenceKind } from '../../view/EvidenceSvg';
import type { FloorplanSpec, SuspectView } from '../../view/FloorplanView';
import type { FurnitureKind } from '../../view/furnitureMeta';

export type EverydayDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ClueConstraint =
  | { type: 'in_room'; roomId: string }
  | { type: 'not_in_room'; roomId: string }
  | { type: 'on_furniture'; kind: FurnitureKind }
  | { type: 'empty_floor' }
  | { type: 'adjacent_to_furniture'; kind: FurnitureKind }
  | { type: 'adjacent_to_window' }
  | { type: 'not_adjacent_to_window' }
  | { type: 'on_or_adjacent_evidence'; kind: EvidenceKind }
  | { type: 'in_row'; row: number }
  | { type: 'in_col'; col: number }
  | { type: 'north_of'; targetId: string }
  | { type: 'south_of'; targetId: string }
  | { type: 'west_of'; targetId: string }
  | { type: 'east_of'; targetId: string }
  | { type: 'adjacent_to_person'; targetId: string }
  | { type: 'same_room_as'; targetId: string }
  | { type: 'not_same_room_as'; targetId: string }
  | { type: 'alone_in_room' }
  | { type: 'alone_with_killer' };

export interface CaseSuspect extends SuspectView {
  isVictim?: boolean;
  confession?: string;
  constraints: ClueConstraint[];
}

export interface FloorEvidenceNote {
  r: number;
  c: number;
  kind: EvidenceKind;
  title: string;
  inspectionNote: string;
}

export interface MotiveOption {
  id: string;
  label: string;
  correct: boolean;
  wrongFeedback: string;
}

export interface CaseMotiveQuestion {
  prompt: string;
  options: MotiveOption[];
}

export interface DetectiveChoiceOption {
  id: string;
  title: string;
  subtitle: string;
  effectText: string;
  tag: 'order' | 'cunning';
}

export interface DetectiveDecision {
  kicker: string;
  prompt: string;
  options: [DetectiveChoiceOption, DetectiveChoiceOption];
}

export interface CaseDef {
  id: string;
  title: string;
  subtitle: string;
  intro: string;
  floorplan: FloorplanSpec;
  suspects: CaseSuspect[];
  evidenceNotes?: FloorEvidenceNote[];
  motiveQuestion?: CaseMotiveQuestion;
  decision?: DetectiveDecision;
}

export interface GridTuning {
  autoCrossRowCol: boolean;
  autoCrossOpacity: number;
  highlightConflicts: boolean;
  showTargetDots: boolean;
  dragPaintX: boolean;
  maxUndoSteps: number;
}
