import { useMemo, useState } from 'react';
import { parseDebugArgs } from './core/debugArgs';
import { LookDevScene } from './gyms/LookDevScene';
import { M01GridGym } from './gyms/M01GridGym';
import { M02M03DeductionGym } from './gyms/M02M03DeductionGym';
import { M04StoryBoardGym } from './gyms/M04StoryBoardGym';
import { M07DailyGym } from './gyms/M07DailyGym';
import { initPlatformBridge } from './platform/bridge';

export function App() {
  const args = useMemo(() => parseDebugArgs(), []);
  const platform = useMemo(() => initPlatformBridge(), []);
  const [activeGym, setActiveGym] = useState<'M02' | 'M04' | 'M07'>(() => {
    if (args.gym === 'M04') return 'M04';
    if (args.gym === 'M07') return 'M07';
    return 'M02';
  });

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

  if (activeGym === 'M04') {
    return (
      <M04StoryBoardGym
        initialView={args.state === 'board' ? 'board' : 'comic'}
        onSwitchGym={setActiveGym}
      />
    );
  }

  if (activeGym === 'M07') {
    return <M07DailyGym platform={platform} onSwitchGym={setActiveGym} />;
  }

  return (
    <M02M03DeductionGym
      platform={platform}
      initialCaseIdx={
        args.state === 'case2' || args.state === 'accuse' || args.state === 'hint' ? 1 : 0
      }
      initialState={args.state}
      onSwitchGym={setActiveGym}
    />
  );
}
