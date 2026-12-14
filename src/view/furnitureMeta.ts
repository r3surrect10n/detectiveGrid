export type FurnitureKind =
  | 'armchair'
  | 'sofa'
  | 'round_table'
  | 'dining_table'
  | 'plant'
  | 'piano'
  | 'bar_counter'
  | 'rug'
  | 'chair'
  | 'desk';

export function isBlockingFurniture(kind: FurnitureKind): boolean {
  return (
    kind === 'round_table' ||
    kind === 'dining_table' ||
    kind === 'plant' ||
    kind === 'piano' ||
    kind === 'bar_counter' ||
    kind === 'desk'
  );
}
