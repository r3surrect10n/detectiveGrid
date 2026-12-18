export type FurnitureKind =
  | 'armchair'
  | 'sofa'
  | 'round_table'
  | 'dining_table'
  | 'plant'
  | 'piano'
  | 'bar_counter'
  | 'bookshelf'
  | 'billiard_table'
  | 'rug'
  | 'chair'
  | 'desk'
  | 'bed'
  | 'cafe_counter'
  | 'pedestal'
  | 'fireplace'
  | 'wardrobe_vanity'
  | 'train_seat'
  | 'luggage_rack'
  | 'opera_seat'
  | 'serving_trolley'
  | 'brake_console'
  | 'music_stand'
  | 'fountain';

export function isBlockingFurniture(kind: FurnitureKind): boolean {
  return (
    kind === 'round_table' ||
    kind === 'dining_table' ||
    kind === 'plant' ||
    kind === 'piano' ||
    kind === 'bar_counter' ||
    kind === 'bookshelf' ||
    kind === 'billiard_table' ||
    kind === 'desk' ||
    kind === 'bed' ||
    kind === 'cafe_counter' ||
    kind === 'pedestal' ||
    kind === 'fireplace' ||
    kind === 'wardrobe_vanity' ||
    kind === 'luggage_rack' ||
    kind === 'serving_trolley' ||
    kind === 'brake_console' ||
    kind === 'music_stand' ||
    kind === 'fountain'
  );
}
