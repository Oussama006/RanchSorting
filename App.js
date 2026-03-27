import { StatusBar } from 'expo-status-bar';
import { StyleSheet, SafeAreaView } from 'react-native';
import { useState } from 'react';
import TeamRegistration from './TeamRegistration';
import GameScreen from './GameScreen';
import SplashScreen from './SplashScreen';
import SeriesScreen from './SeriesScreen';
import InfoScreen from './InfoScreen';
import ClassificationScreen from './ClassificationScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [team, setTeam] = useState(null);
  const [teamQueue, setTeamQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [seriesDraft, setSeriesDraft] = useState(null);
  const [seriesCategory, setSeriesCategory] = useState(null);
  const [teams, setTeams] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [seriesResults, setSeriesResults] = useState([]);
  const [rankings, setRankings] = useState({ Open: [], NoPro: [] });

  const handleStartGame = (payload) => {
    if (payload && Array.isArray(payload.series)) {
      const series = payload.series;
      if (!series || series.length === 0) return;
      const ids = new Set(series.map((t) => t.id));
      setTeams((prev) => prev.filter((t) => !ids.has(t.id)));
      setSeriesDraft(series);
      setSeriesCategory(payload.category || null);
      setCurrentScreen('series');
      return;
    }
    setTeam(payload);
    setCurrentScreen('game');
  };

  const proceedToNextTeam = () => {
    const hasSeries = teamQueue && teamQueue.length > 0;
    const hasNext = hasSeries && queueIndex < teamQueue.length - 1;
    if (!hasNext) {
      setCurrentScreen('registration');
      setTeam(null);
      setTeamQueue([]);
      setQueueIndex(0);
      return;
    }
    const nextIndex = queueIndex + 1;
    const nextTeam = teamQueue[nextIndex];
    setQueueIndex(nextIndex);
    setTeam(nextTeam);
    setCurrentScreen('game');
  };

  const handleGameEnd = (details) => {
    setLastResult(details);
    setSeriesResults((prev) => [
      ...prev,
      {
        teamName: details?.team?.teamName ?? '—',
        score: details?.score ?? 0,
        failureType: details?.failureType ?? null,
        gameWon: !!details?.gameWon,
        finishTime: details?.finishTime ?? null,
        firstCowTime: details?.firstCowTime ?? null,
        category: details?.team?.category ?? null,
      },
    ]);
    const cat = details?.team?.category === 'NoPro' ? 'NoPro' : 'Open';
    setRankings((prev) => {
      const entry = {
        teamName: details?.team?.teamName ?? '—',
        score: details?.score ?? 0,
        failureType: details?.failureType ?? null,
        gameWon: !!details?.gameWon,
        finishTime: details?.finishTime ?? null,
        firstCowTime: details?.firstCowTime ?? null,
        category: cat,
      };
      return { ...prev, [cat]: [...(prev[cat] || []), entry] };
    });
  };

  const handleStartSeries = (rotatedOrder) => {
    if (!rotatedOrder || rotatedOrder.length === 0) {
      setCurrentScreen('registration');
      return;
    }
    setSeriesResults([]);
    setTeamQueue(rotatedOrder);
    setQueueIndex(0);
    setTeam(rotatedOrder[0]);
    setCurrentScreen('game');
  };

  return (
    <SafeAreaView style={styles.container}>
      {currentScreen === 'splash' && (
        <SplashScreen onDone={() => setCurrentScreen('registration')} />
      )}
      {currentScreen === 'registration' && (
        <TeamRegistration
          teams={teams}
          onTeamsChange={setTeams}
          seriesResults={seriesResults}
          rankings={rankings}
          onShowRanking={() => setCurrentScreen('ranking')}
          onStartGame={handleStartGame}
        />
      )}
      {currentScreen === 'series' && seriesDraft && (
        <SeriesScreen
          series={seriesDraft}
          category={seriesCategory}
          onStartSeries={handleStartSeries}
          onCancel={() => {
            setSeriesDraft(null);
            setSeriesCategory(null);
            setCurrentScreen('registration');
          }}
        />
      )}
      {currentScreen === 'game' && team && (
        <GameScreen
          team={team}
          hasNext={teamQueue && teamQueue.length > 0 && queueIndex < teamQueue.length - 1}
          nextTeamName={teamQueue && teamQueue.length > 0 && queueIndex < teamQueue.length - 1 ? teamQueue[queueIndex + 1].teamName : null}
          onProceedNext={proceedToNextTeam}
          onGameEnd={handleGameEnd}
        />
      )}
      {lastResult && (
        <SafeAreaView style={styles.overlayRoot}>
          <InfoScreen
            result={lastResult}
            results={seriesResults}
            onContinue={() => {
              const next = lastResult?.hasNext;
              setLastResult(null);
              if (next) {
                proceedToNextTeam();
              } else {
                setCurrentScreen('registration');
                setTeam(null);
                setTeamQueue([]);
                setQueueIndex(0);
              }
            }}
            onBack={() => {
              setLastResult(null);
              setCurrentScreen('registration');
              setTeam(null);
              setTeamQueue([]);
              setQueueIndex(0);
            }}
          />
        </SafeAreaView>
      )}
      {currentScreen === 'ranking' && (
        <ClassificationScreen
          rankings={rankings}
          onBack={() => setCurrentScreen('registration')}
        />
      )}
      <StatusBar style="light" hidden={currentScreen === 'splash'} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#C49A6C',
  },
  overlayRoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
