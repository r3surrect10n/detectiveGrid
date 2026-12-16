import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { SEASON1_CUTSCENES } from './content/campaigns/s01-mirage/cutscenes';
import { SEASON1_CH1_BOARD, SEASON1_CH2_BOARD } from './content/campaigns/s01-mirage/evidence_board';
import { M01_CASES } from './content/campaigns/s01-mirage/m01_cases';
import { EXPRESS_CASES } from './content/campaigns/s01-mirage/s02_express_cases';
import { soundEngine } from './core/audio';
import { parseDebugArgs } from './core/debugArgs';
import {
  createDefaultSave,
  loadSave,
  persistSave,
  recordCampaignCaseSolved,
  recordDailyCaseSolved,
  recordOrdinaryCaseSolved,
  type ActiveCaseProgress,
  type GameSettings,
  type SaveData,
} from './core/save';
import { initPlatformBridge } from './platform/bridge';
import { BoardScreen } from './screens/BoardScreen';
import { CampaignScreen } from './screens/CampaignScreen';
import { CasePlayScreen } from './screens/CasePlayScreen';
import { DailyScreen } from './screens/DailyScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { CreditsModal, SettingsModal } from './screens/SettingsCreditsModal';
import { TutorialModal } from './screens/TutorialModal';
import {
  DIFFICULTY_META,
  generateDailyCase,
  generateOrdinaryCase,
  getTodayDateKey,
  type DailyCaseResult,
} from './systems/generator/dailyGenerator';
import type { EverydayDifficulty } from './systems/grid/types';
import { ComicCutscene } from './view/ComicCutscene';

// Lazy-load isolated dev/tuning gyms so Telegram Mini App initial bundle stays lean
const LookDevScene = lazy(() =>
  import('./gyms/LookDevScene').then((m) => ({ default: m.LookDevScene })),
);
const M01GridGym = lazy(() =>
  import('./gyms/M01GridGym').then((m) => ({ default: m.M01GridGym })),
);
const M02M03DeductionGym = lazy(() =>
  import('./gyms/M02M03DeductionGym').then((m) => ({ default: m.M02M03DeductionGym })),
);
const M04StoryBoardGym = lazy(() =>
  import('./gyms/M04StoryBoardGym').then((m) => ({ default: m.M04StoryBoardGym })),
);
const M07DailyGym = lazy(() =>
  import('./gyms/M07DailyGym').then((m) => ({ default: m.M07DailyGym })),
);
const AvatarBuilderGym = lazy(() =>
  import('./gyms/AvatarBuilderGym').then((m) => ({ default: m.AvatarBuilderGym })),
);

const SEASON1_CASES = [...M01_CASES, ...EXPRESS_CASES];
const ALL_BOARD_NODES = [...SEASON1_CH1_BOARD.nodes, ...SEASON1_CH2_BOARD.nodes];

type ScreenState =
  | { kind: 'menu' }
  | { kind: 'comic'; cutsceneId: 'CS01' | 'CS02'; nextCaseIdx: number | null }
  | { kind: 'campaign'; chapter?: 1 | 2 }
  | { kind: 'board'; chapter?: 1 | 2 }
  | { kind: 'ordinary' }
  | { kind: 'daily' }
  | { kind: 'play_campaign'; caseIdx: number }
  | { kind: 'play_daily'; daily: DailyCaseResult }
  | { kind: 'play_ordinary'; daily: DailyCaseResult; difficulty: EverydayDifficulty };

export function App() {
  const args = useMemo(() => parseDebugArgs(), []);
  const platform = useMemo(() => initPlatformBridge(), []);

  // Isolated gym harness routes kept intact for Phase 9 tuning
  const [debugGym, setDebugGym] = useState<'M02' | 'M04' | 'M07' | null>(() => {
    if (args.gym === 'M02' || args.gym === 'M04' || args.gym === 'M07') return args.gym;
    return null;
  });

  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<ScreenState>(() => {
    if (args.state === 'campaign') return { kind: 'campaign' };
    if (args.state === 'ch2') return { kind: 'campaign', chapter: 2 };
    if (args.state === 'board') return { kind: 'board' };
    if (args.state === 'board2') return { kind: 'board', chapter: 2 };
    if (args.state === 'ordinary') return { kind: 'ordinary' };
    if (args.state === 'daily') return { kind: 'daily' };
    if (args.state === 'comic') return { kind: 'comic', cutsceneId: 'CS01', nextCaseIdx: 0 };
    if (args.state === 'cs02') return { kind: 'comic', cutsceneId: 'CS02', nextCaseIdx: 4 };
    if (args.state === 'play') return { kind: 'play_campaign', caseIdx: 0 };
    if (args.state === 'case3') return { kind: 'play_campaign', caseIdx: 2 };
    if (args.state === 'case4') return { kind: 'play_campaign', caseIdx: 3 };
    if (args.state === 'case5') return { kind: 'play_campaign', caseIdx: 4 };
    if (args.state === 'case7') return { kind: 'play_campaign', caseIdx: 6 };
    return { kind: 'menu' };
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [showTutorial, setShowTutorial] = useState(args.state === 'tutorial');

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const todayDaily = useMemo(() => generateDailyCase(todayKey), [todayKey]);

  // Sync audio volumes + persist SaveData
  useEffect(() => {
    soundEngine.setVolumes(save.settings.musicVolume, save.settings.sfxVolume);
    persistSave(save);
  }, [save]);

  useEffect(() => {
    window.__GAME__ = { ready: true };
    if (
      screen.kind !== 'play_campaign' &&
      screen.kind !== 'play_daily' &&
      screen.kind !== 'play_ordinary'
    ) {
      window.__metrics = {
        completed: true,
        screen: screen.kind,
        solvedCases: Object.keys(save.solvedCases).length,
        unlockedEvidence: save.unlockedEvidenceIds.length,
        foundLinks: save.foundBoardLinks.length,
      };
    }
  }, [save.foundBoardLinks.length, save.solvedCases, save.unlockedEvidenceIds.length, screen.kind]);

  const handleSettingsChange = useCallback((next: GameSettings) => {
    setSave((prev) => ({ ...prev, settings: next }));
  }, []);

  const handleProgressChange = useCallback((progress: ActiveCaseProgress | null) => {
    setSave((prev) => {
      if (progress === null && prev.activeCaseProgress === null) return prev;
      return { ...prev, activeCaseProgress: progress };
    });
  }, []);

  // Legacy/gym debug routes (lazy-loaded)
  if (args.gym === 'lookdev' || args.state === 'opera9') {
    return (
      <Suspense fallback={null}>
        <LookDevScene
          platform={platform}
          initialMode={args.state === 'opera9' ? 'opera9' : 'hotel6'}
        />
      </Suspense>
    );
  }
  if (args.gym === 'avatar') {
    return (
      <Suspense fallback={null}>
        <AvatarBuilderGym />
      </Suspense>
    );
  }
  if (args.gym === 'M01') {
    return (
      <Suspense fallback={null}>
        <M01GridGym platform={platform} initialCaseIdx={args.state === 'case2' ? 1 : 0} />
      </Suspense>
    );
  }
  if (debugGym === 'M04') {
    return (
      <Suspense fallback={null}>
        <M04StoryBoardGym
          initialView={args.state === 'board' ? 'board' : 'comic'}
          onSwitchGym={setDebugGym}
        />
      </Suspense>
    );
  }
  if (debugGym === 'M07') {
    return (
      <Suspense fallback={null}>
        <M07DailyGym platform={platform} onSwitchGym={setDebugGym} />
      </Suspense>
    );
  }
  if (debugGym === 'M02') {
    return (
      <Suspense fallback={null}>
        <M02M03DeductionGym
          platform={platform}
          initialCaseIdx={
            args.state === 'case2' || args.state === 'accuse' || args.state === 'hint' ? 1 : 0
          }
          initialState={args.state}
          onSwitchGym={setDebugGym}
        />
      </Suspense>
    );
  }

  // ========== PRODUCTION VERTICAL SLICE FLOW ==========
  const handleStartOrContinue = () => {
    if (save.activeCaseProgress) {
      if (save.activeCaseProgress.mode === 'daily' && save.activeCaseProgress.dailyDateKey) {
        const resumedDaily = generateDailyCase(save.activeCaseProgress.dailyDateKey);
        setScreen({ kind: 'play_daily', daily: resumedDaily });
        return;
      }
      if (
        save.activeCaseProgress.mode === 'ordinary' &&
        save.activeCaseProgress.ordinaryDifficulty &&
        save.activeCaseProgress.ordinarySeed
      ) {
        const diff = save.activeCaseProgress.ordinaryDifficulty;
        const resumedOrd = generateOrdinaryCase(diff, save.activeCaseProgress.ordinarySeed);
        setScreen({ kind: 'play_ordinary', daily: resumedOrd, difficulty: diff });
        return;
      }
      const idx = SEASON1_CASES.findIndex((c) => c.id === save.activeCaseProgress?.caseId);
      if (idx >= 0) {
        setScreen({ kind: 'play_campaign', caseIdx: idx });
        return;
      }
    }

    if (!save.introSeen && !SEASON1_CASES.some((c) => save.solvedCases[c.id])) {
      setScreen({ kind: 'comic', cutsceneId: 'CS01', nextCaseIdx: 0 });
      return;
    }

    const nextUnsolved = SEASON1_CASES.findIndex((c) => !save.solvedCases[c.id]);
    if (nextUnsolved >= 0) {
      setScreen({ kind: 'play_campaign', caseIdx: nextUnsolved });
    } else {
      setScreen({ kind: 'board', chapter: 2 });
    }
  };

  const enterCampaignCase = (caseIdx: number) => {
    setScreen({ kind: 'play_campaign', caseIdx });
    if (!save.tutorialSeen && caseIdx === 0) {
      setShowTutorial(true);
    }
  };

  if (screen.kind === 'comic') {
    const targetChapter: 1 | 2 = screen.cutsceneId === 'CS02' ? 2 : 1;
    return (
      <main className="lookdev-shell">
        <div className="deco-corners" aria-hidden="true" />
        <ComicCutscene
          cutscene={SEASON1_CUTSCENES[screen.cutsceneId]}
          onFinish={() => {
            if (screen.cutsceneId === 'CS01') {
              setSave((prev) => ({ ...prev, introSeen: true }));
            }
            if (screen.nextCaseIdx !== null) {
              enterCampaignCase(screen.nextCaseIdx);
            } else {
              setScreen({ kind: 'campaign', chapter: targetChapter });
            }
          }}
        />
      </main>
    );
  }

  if (screen.kind === 'campaign') {
    return (
      <CampaignScreen
        save={save}
        initialChapter={screen.chapter}
        onBack={() => setScreen({ kind: 'menu' })}
        onPlayIntro={(cutsceneId) => setScreen({ kind: 'comic', cutsceneId, nextCaseIdx: null })}
        onSelectCase={enterCampaignCase}
        onOpenBoard={(chapter) => setScreen({ kind: 'board', chapter })}
      />
    );
  }

  if (screen.kind === 'board') {
    return (
      <BoardScreen
        save={save}
        initialChapter={screen.chapter}
        onBack={() => setScreen({ kind: 'menu' })}
        onOpenCampaign={(chapter) => setScreen({ kind: 'campaign', chapter })}
        onStartChapter2={() => setScreen({ kind: 'comic', cutsceneId: 'CS02', nextCaseIdx: 4 })}
        onLinkFound={(linkId) =>
          setSave((prev) =>
            prev.foundBoardLinks.includes(linkId)
              ? prev
              : { ...prev, foundBoardLinks: [...prev.foundBoardLinks, linkId] },
          )
        }
      />
    );
  }

  if (screen.kind === 'ordinary' || screen.kind === 'daily') {
    return (
      <DailyScreen
        key={screen.kind}
        save={save}
        platform={platform}
        initialTab={screen.kind}
        onBack={() => setScreen({ kind: 'menu' })}
        onStartDailyCase={(daily) => setScreen({ kind: 'play_daily', daily })}
        onStartOrdinaryCase={(daily, difficulty) =>
          setScreen({ kind: 'play_ordinary', daily, difficulty })
        }
      />
    );
  }

  if (screen.kind === 'play_campaign') {
    const caseDef = SEASON1_CASES[screen.caseIdx];
    const isCh2 = screen.caseIdx >= M01_CASES.length;
    const chapterStart = isCh2 ? M01_CASES.length : 0;
    const chapterEnd = isCh2 ? SEASON1_CASES.length : M01_CASES.length;
    let nextIdx = -1;
    for (let i = chapterStart; i < chapterEnd; i++) {
      if (i !== screen.caseIdx && !save.solvedCases[SEASON1_CASES[i].id]) {
        nextIdx = i;
        break;
      }
    }
    const unlockedNode = ALL_BOARD_NODES.find((n) => n.caseId === caseDef.id);
    return (
      <>
        <CasePlayScreen
          key={caseDef.id}
          caseDef={caseDef}
          mode="campaign"
          initialProgress={save.activeCaseProgress}
          settings={save.settings}
          platform={platform}
          hasNextCampaignCase={nextIdx >= 0}
          unlockedClueNote={unlockedNode ? `${unlockedNode.title}. ${unlockedNode.caption}` : null}
          onOpenTutorial={() => setShowTutorial(true)}
          onChangeSettings={handleSettingsChange}
          onProgressChange={handleProgressChange}
          onCaseSolved={({ stars, moves }) => {
            setSave((prev) => recordCampaignCaseSolved(prev, caseDef.id, stars, moves));
          }}
          onNextCase={() => enterCampaignCase(nextIdx)}
          onOpenBoard={() => setScreen({ kind: 'board', chapter: isCh2 ? 2 : 1 })}
          onExitToMenu={() => setScreen({ kind: 'menu' })}
        />
        {showTutorial && (
          <TutorialModal
            onClose={() => {
              setShowTutorial(false);
              setSave((prev) => (prev.tutorialSeen ? prev : { ...prev, tutorialSeen: true }));
            }}
          />
        )}
      </>
    );
  }

  if (screen.kind === 'play_daily') {
    return (
      <>
        <CasePlayScreen
          key={screen.daily.caseDef.id}
          caseDef={screen.daily.caseDef}
          mode="daily"
          dailyMeta={{
            dateKey: screen.daily.dateKey,
            templateName: screen.daily.templateName,
          }}
          initialProgress={save.activeCaseProgress}
          settings={save.settings}
          platform={platform}
          onOpenTutorial={() => setShowTutorial(true)}
          onChangeSettings={handleSettingsChange}
          onProgressChange={handleProgressChange}
          onCaseSolved={({ stars, elapsedSeconds, hintsUsed, wrongVerdicts }) => {
            setSave((prev) =>
              recordDailyCaseSolved(prev, {
                dateKey: screen.daily.dateKey,
                templateName: screen.daily.templateName,
                stars,
                elapsedSeconds,
                hintsUsed,
                wrongVerdicts,
              }),
            );
          }}
          onExitToMenu={() => setScreen({ kind: 'daily' })}
        />
        {showTutorial && (
          <TutorialModal
            onClose={() => {
              setShowTutorial(false);
              setSave((prev) => (prev.tutorialSeen ? prev : { ...prev, tutorialSeen: true }));
            }}
          />
        )}
      </>
    );
  }

  if (screen.kind === 'play_ordinary') {
    const { difficulty, daily } = screen;
    return (
      <>
        <CasePlayScreen
          key={daily.caseDef.id}
          caseDef={daily.caseDef}
          mode="ordinary"
          ordinaryMeta={{
            difficulty,
            difficultyLabel: DIFFICULTY_META[difficulty].label,
            seed: daily.seed,
          }}
          initialProgress={save.activeCaseProgress}
          settings={save.settings}
          platform={platform}
          onOpenTutorial={() => setShowTutorial(true)}
          onChangeSettings={handleSettingsChange}
          onProgressChange={handleProgressChange}
          onCaseSolved={() => {
            setSave((prev) => recordOrdinaryCaseSolved(prev, difficulty));
          }}
          onPlayAnotherOrdinary={() => {
            const nextSeed = (daily.seed + 997) >>> 0;
            const nextCase = generateOrdinaryCase(difficulty, nextSeed);
            setScreen({ kind: 'play_ordinary', daily: nextCase, difficulty });
          }}
          onExitToMenu={() => setScreen({ kind: 'ordinary' })}
        />
        {showTutorial && (
          <TutorialModal
            onClose={() => {
              setShowTutorial(false);
              setSave((prev) => (prev.tutorialSeen ? prev : { ...prev, tutorialSeen: true }));
            }}
          />
        )}
      </>
    );
  }

  return (
    <>
      <MainMenuScreen
        save={save}
        todayDailyName={todayDaily.templateName}
        todayDailySolved={save.dailyRecords.some((r) => r.dateKey === todayKey)}
        onStartOrContinue={handleStartOrContinue}
        onOpenCampaign={() => setScreen({ kind: 'campaign' })}
        onOpenOrdinary={() => setScreen({ kind: 'ordinary' })}
        onOpenDaily={() => setScreen({ kind: 'daily' })}
        onOpenBoard={() => setScreen({ kind: 'board' })}
        onOpenTutorial={() => setShowTutorial(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenCredits={() => setShowCredits(true)}
      />

      {showTutorial && (
        <TutorialModal
          onClose={() => {
            setShowTutorial(false);
            setSave((prev) => (prev.tutorialSeen ? prev : { ...prev, tutorialSeen: true }));
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={save.settings}
          onChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
          onOpenTutorial={() => setShowTutorial(true)}
          onResetSave={() => setSave(createDefaultSave())}
        />
      )}

      {showCredits && <CreditsModal onClose={() => setShowCredits(false)} />}
    </>
  );
}
