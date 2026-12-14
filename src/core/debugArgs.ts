export interface DebugArgs {
  seed: number;
  gym: string | null;
  state: string | null;
  capture: boolean;
}

export function parseDebugArgs(search: string = window.location.search): DebugArgs {
  const params = new URLSearchParams(search);
  const rawSeed = Number(params.get('seed'));
  return {
    seed: Number.isFinite(rawSeed) && params.has('seed') ? rawSeed : 1928,
    gym: params.get('gym') ?? params.get('scene'),
    state: params.get('state'),
    capture: params.get('capture') === '1',
  };
}
