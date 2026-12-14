import { useCallback, useEffect, useMemo, useState } from 'react';
import { SEASON1_CUTSCENES } from './content/campaigns/s01-mirage/cutscenes';
import { SEASON1_CH1_BOARD } from './content/campaigns/s01-mirage/evidence_board';
import { M01_CASES } from './content/campaigns/s01-mirage/m01_cases';
import { soundEngine } from './core/audio';
import { parseDebugArgs } from './core/debugArgs';
import {
  createDefaultSave,
  loadSave,
  persistSave,
  recordCampaignCaseSolved,
  recordDailyCaseSolved,
  type ActiveCaseProgress,
  type GameSettings,
  type SaveData,
} from './core/save';
import { LookDevScene } from './gyms/LookDevScene';
import { M01GridGym } from './gyms/M01GridGym';
import { M02M03DeductionGym } from './gyms/M02M03DeductionGym';
import { M04StoryBoardGym } from './gyms/M04StoryBoardGym';
import { M07DailyGym } from './gyms/M07DailyGym';
import { initPlatformBridge } from './platform/bridge';
import { BoardScreen } from './screens/BoardScreen';
import { CampaignScreen } from './screens/CampaignScreen';
import { CasePlayScreen } from './screens/CasePlayScreen';
import { DailyScreen } from './screens/DailyScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { CreditsModal, SettingsModal } from './screens/SettingsCreditsModal';
import { TutorialModal } from './screens/TutorialModal';
import {
  generateDailyCase,
  getTodayDateKey,
  type DailyCaseResult,
} from './systems/generator/dailyGenerator';
import { ComicCutscene } from './view/ComicCutscene';

type ScreenState =
  | { kind: 'menu' }
  | { kind: 'comic'; nextCaseIdx: number | null }
  | { kind: 'campaign' }
  | { kind: 'board' }
  | { kind: 'daily' }
  | { kind: 'play_campaign'; caseIdx: number }
  | { kind: 'play_daily'; daily: DailyCaseResult };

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
    if (args.state === 'board') return { kind: 'board' };
    if (args.state === 'daily') return { kind: 'daily' };
    if (args.state === 'comic') return { kind: 'comic', nextCaseIdx: 0 };
    if (args.state === 'play') return { kind: 'play_campaign', caseIdx: 0 };
    if (args.state === 'case3') return { kind: 'play_campaign', caseIdx: 2 };
    if (args.state === 'case4') return { kind: 'play_campaign', caseIdx: 3 };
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
    if (screen.kind !== 'play_campaign' && screen.kind !== 'play_daily') {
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

  // Legacy/gym debug routes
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
  if (debugGym === 'M04') {
    return (
      <M04StoryBoardGym
        initialView={args.state === 'board' ? 'board' : 'comic'}
        onSwitchGym={setDebugGym}
      />
    );
  }
  if (debugGym === 'M07') {
    return <M07DailyGym platform={platform} onSwitchGym={setDebugGym} />;
  }
  if (debugGym === 'M02') {
    return (
      <M02M03DeductionGym
        platform={platform}
        initialCaseIdx={
          args.state === 'case2' || args.state === 'accuse' || args.state === 'hint' ? 1 : 0
        }
        initialState={args.state}
        onSwitchGym={setDebugGym}
      />
    );
  }

  // ========== PRODUCTION VERTICAL SLICE FLOW ==========
  const handleStartOrContinue = () => {
    // Resume mid-case save if present
    if (save.activeCaseProgress) {
      if (save.activeCaseProgress.mode === 'daily' && save.activeCaseProgress.dailyDateKey) {
        const resumedDaily = generateDailyCase(save.activeCaseProgress.dailyDateKey);
        setScreen({ kind: 'play_daily', daily: resumedDaily });
        return;
      }
      const idx = M01_CASES.findIndex((c) => c.id === save.activeCaseProgress?.caseId);
      if (idx >= 0) {
        setScreen({ kind: 'play_campaign', caseIdx: idx });
        return;
      }
    }

    // First-time player sees CS01 Comic Intro -> Case #01
    if (!save.introSeen) {
      setScreen({ kind: 'comic', nextCaseIdx: 0 });
      return;
    }

    // Otherwise jump to next unsolved campaign case (or campaign overview if all solved)
    const nextUnsolved = M01_CASES.findIndex((c) => !save.solvedCases[c.id]);
    if (nextUnsolved >= 0) {
      setScreen({ kind: 'play_campaign', caseIdx: nextUnsolved });
    } else {
      setScreen({ kind: 'campaign' });
    }
  };

  const enterCampaignCase = (caseIdx: number) => {
    setScreen({ kind: 'play_campaign', caseIdx });
    if (!save.tutorialSeen && caseIdx === 0) {
      setShowTutorial(true);
    }
  };

  if (screen.kind === 'comic') {
    return (
      <main className="lookdev-shell">
        <div className="deco-corners" aria-hidden="true" />
        <ComicCutscene
          cutscene={SEASON1_CUTSCENES.CS01}
          onFinish={() => {
            setSave((prev) => ({ ...prev, introSeen: true }));
            if (screen.nextCaseIdx !== null) {
              enterCampaignCase(screen.nextCaseIdx);
            } else {
              setScreen({ kind: 'campaign' });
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
        onBack={() => setScreen({ kind: 'menu' })}
        onPlayIntro={() => setScreen({ kind: 'comic', nextCaseIdx: null })}
        onSelectCase={enterCampaignCase}
        onOpenBoard={() => setScreen({ kind: 'board' })}
      />
    );
  }

  if (screen.kind === 'board') {
    return (
      <BoardScreen
        save={save}
        onBack={() => setScreen({ kind: 'menu' })}
        onOpenCampaign={() => setScreen({ kind: 'campaign' })}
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

  if (screen.kind === 'daily') {
    return (
      <DailyScreen
        save={save}
        platform={platform}
        onBack={() => setScreen({ kind: 'menu' })}
        onStartDailyCase={(daily) => setScreen({ kind: 'play_daily', daily })}
      />
    );
  }

  if (screen.kind === 'play_campaign') {
    const caseDef = M01_CASES[screen.caseIdx];
    const unlockedNode = SEASON1_CH1_BOARD.nodes.find((n) => n.caseId === caseDef.id);
    return (
      <>
        <CasePlayScreen
          key={caseDef.id}
          caseDef={caseDef}
          mode="campaign"
          initialProgress={save.activeCaseProgress}
          existingChoice={save.storyChoices[caseDef.id] ?? null}
          settings={save.settings}
          platform={platform}
          hasNextCampaignCase={screen.caseIdx + 1 < M01_CASES.length}
          unlockedClueNote={unlockedNode?.title ?? null}
          onOpenTutorial={() => setShowTutorial(true)}
          onChangeSettings={handleSettingsChange}
          onProgressChange={handleProgressChange}
          onCaseSolved={({ stars, moves }) => {
            setSave((prev) => recordCampaignCaseSolved(prev, caseDef.id, stars, moves));
          }}
          onDecisionMade={(choice) => {
            setSave((prev) => ({
              ...prev,
              storyChoices: { ...prev.storyChoices, [choice.caseId]: choice },
            }));
          }}
          onNextCase={() => setScreen({ kind: 'play_campaign', caseIdx: screen.caseIdx + 1 })}
          onOpenBoard={() => setScreen({ kind: 'board' })}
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

  return (
    <>
      <MainMenuScreen
        save={save}
        todayDailyName={todayDaily.templateName}
        todayDailySolved={save.dailyRecords.some((r) => r.dateKey === todayKey)}
        onStartOrContinue={handleStartOrContinue}
        onOpenCampaign={() => setScreen({ kind: 'campaign' })}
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
