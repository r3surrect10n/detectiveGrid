import { useMemo } from 'react';
import { parseDebugArgs } from './core/debugArgs';
import { LookDevScene } from './gyms/LookDevScene';
import { M01GridGym } from './gyms/M01GridGym';
import { M02M03DeductionGym } from './gyms/M02M03DeductionGym';
import { initPlatformBridge } from './platform/bridge';

export function App() {
  const args = useMemo(() => parseDebugArgs(), []);
  const platform = useMemo(() => initPlatformBridge(), []);

  if (args.gym === 'lookdev' || args.state === 'opera9') {
    return (
      <LookDevScene
        platform={platform}
        initialMode={args.state === 'opera9' ? 'opera9' : 'hotel6'}
      />
    );
  }

  if (args.gym === 'M01') {
    return <M01GridGym platform={platform} initialCaseIdx={args.state === 'case2' ? 1 : 0} />;
  }

  return (
    <M02M03DeductionGym
      platform={platform}
      initialCaseIdx={args.state === 'case2' || args.state === 'accuse' || args.state === 'hint' ? 1 : 0}
      initialState={args.state}
    />
  );
}
