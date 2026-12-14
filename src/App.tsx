import { useMemo } from 'react';
import { parseDebugArgs } from './core/debugArgs';
import { LookDevScene } from './gyms/LookDevScene';
import { initPlatformBridge } from './platform/bridge';

export function App() {
  const args = useMemo(() => parseDebugArgs(), []);
  const platform = useMemo(() => initPlatformBridge(), []);

  if (args.gym === 'lookdev' || args.state === 'opera9' || !args.gym) {
    return (
      <LookDevScene
        platform={platform}
        initialMode={args.state === 'opera9' ? 'opera9' : 'hotel6'}
      />
    );
  }

  return <LookDevScene platform={platform} initialMode="hotel6" />;
}
