import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import BackgroundDecor from './BackgroundDecor';
import BackgroundAudio from './BackgroundAudio';

const TOTAL_COWS = 10;
const NO_NUM_COW = -1;
const COW_NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const colors = {
  bg: '#C49A6C',
  text: '#4E342E',
  primary: '#3E2723',
  secondary: '#47332cff',
  border: '#D7CCC8',
  wrong: '#D32F2F',
  fence: '#6B3A2A',
  fenceRail: '#9C6844',
  penGround: '#C8A87A',
  penGroundDest: '#B5C99A',
};

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function pickRandom(arr, exclude = null) {
  if (!arr || arr.length === 0) return null;
  const candidates = arr.length > 1 ? arr.filter((x) => x !== exclude) : arr;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

const FigureEightFence = ({ penR, gapAngleDeg = 30 }) => {
  const totalW = penR * 4;
  const totalH = penR * 2;
  const cx1 = penR;
  const cy = penR;
  const cx2 = penR * 3;
  const gapRad = (gapAngleDeg * Math.PI) / 180;

  const arcPath = (cx, cy, r, gapCenter) => {
    const start = gapCenter + gapRad / 2;
    const end = gapCenter - gapRad / 2 + Math.PI * 2;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 1 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };

  const posts = (cx, cy, r, gapCenter, n = 14) => {
    const gapRad2 = (gapAngleDeg * Math.PI) / 180;
    const start = gapCenter + gapRad2 / 2;
    const totalArc = Math.PI * 2 - gapRad2;
    const result = [];
    for (let i = 0; i <= n; i++) {
      const angle = start + (totalArc * i) / n;
      const px = cx + r * Math.cos(angle);
      const py = cy + r * Math.sin(angle);
      const rot = (angle * 180) / Math.PI + 90;
      result.push(
        <Rect
          key={i}
          x={px - 3.5}
          y={py - 7}
          width={7}
          height={14}
          rx={2}
          fill={colors.fence}
          transform={`rotate(${rot.toFixed(1)}, ${px.toFixed(2)}, ${py.toFixed(2)})`}
        />
      );
    }
    return result;
  };

  return (
    <Svg width={totalW} height={totalH}>
      <Circle cx={cx1} cy={cy} r={penR - 4} fill={colors.penGround} />
      <Circle cx={cx2} cy={cy} r={penR - 4} fill={colors.penGroundDest} />
      <Path d={arcPath(cx1, cy, penR - 2, 0)} stroke={colors.fence} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d={arcPath(cx1, cy, penR * 0.78, 0)} stroke={colors.fenceRail} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="10 5" />
      <Path d={arcPath(cx2, cy, penR - 2, Math.PI)} stroke={colors.fence} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d={arcPath(cx2, cy, penR * 0.78, Math.PI)} stroke={colors.fenceRail} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="10 5" />
      {posts(cx1, cy, penR - 2, 0, 13)}
      {posts(cx2, cy, penR - 2, Math.PI, 13)}
    </Svg>
  );
};

const GameScreen = ({ team, onGameEnd, onProceedNext, hasNext = false, nextTeamName = null }) => {
  const maxTime = team.category === 'Open' ? 60 : 75;
  const selectionMs = team.category === 'Open' ? 1500 : 2000;

  const { width, height } = useWindowDimensions();

  const sidePadding = 8;
  const available = width - sidePadding * 2;
  const penR = Math.max(100, Math.min(Math.floor(available / 4), Math.floor(height * 0.26)));
  const penSize = penR * 2;
  const totalW = penR * 4;
  const totalH = penSize;
  const tokenAreaSize = Math.floor(penR * 1.45);

  const computeLayout = () => {
    const inner = tokenAreaSize;
    const spacing = 2;
    const count = TOTAL_COWS + 1;
    let best = { tokenSize: 0 };
    for (let cols = Math.ceil(Math.sqrt(count)); cols >= 1; cols--) {
      const rows = Math.ceil(count / cols);
      const ts = Math.min(
        Math.floor((inner - (cols + 1) * spacing) / cols),
        Math.floor((inner - (rows + 1) * spacing) / rows)
      );
      if (ts > best.tokenSize) best = { tokenSize: ts };
    }
    return { tokenSize: Math.max(32, best.tokenSize), spacing };
  };
  const shared = computeLayout();

  const [startCountdown, setStartCountdown] = useState(3);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [sourceCows, setSourceCows] = useState([]);
  const [destCows, setDestCows] = useState([]);
  const [target, setTarget] = useState(null);
  const [highlighted, setHighlighted] = useState(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [failureType, setFailureType] = useState(null);
  const [firstCowTime, setFirstCowTime] = useState(null);
  const [finishTime, setFinishTime] = useState(null);
  const [audioStarted] = useState(team?.playMusic !== false);

  const autoPassTimerRef = useRef(null);
  const timeElapsedRef = useRef(0);
  const sourceCowsRef = useRef([]);
  const highlightedRef = useRef(null);
  const scoreRef = useRef(0);
  const firstCowTimeRef = useRef(null);
  const blockedRef = useRef(false);

  const clearTimers = () => {
    if (autoPassTimerRef.current) clearTimeout(autoPassTimerRef.current);
    autoPassTimerRef.current = null;
  };

  useEffect(() => {
    const numbers = COW_NUMBERS;
    const initial = shuffle([...numbers, NO_NUM_COW]);
    sourceCowsRef.current = initial;
    scoreRef.current = 0;
    setSourceCows(initial);
    setDestCows([]);
    setTarget(pickRandom(numbers));
    setScore(0);
    setTimeElapsed(0);
    timeElapsedRef.current = 0;
    setGameOver(false);
    setGameWon(false);
    setFailureType(null);
    setFirstCowTime(null);
    firstCowTimeRef.current = null;
    setFinishTime(null);
    setHighlighted(null);
    highlightedRef.current = null;
    blockedRef.current = false;
    setStartCountdown(3);
    clearTimers();
  }, [team]);

  useEffect(() => {
    if (startCountdown <= 0) return;
    const id = setTimeout(() => setStartCountdown((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [startCountdown]);

  useEffect(() => {
    if (startCountdown > 0 || gameOver) return;
    if (timeElapsed >= maxTime) {
      clearTimers();
      setGameOver(true);
      setGameWon(false);
      setFailureType('time');
      setFinishTime(timeElapsedRef.current);
      onGameEnd({ team, score: scoreRef.current, gameWon: false, failureType: 'time', firstCowTime: firstCowTimeRef.current, finishTime: timeElapsedRef.current, hasNext, nextTeamName });
      return;
    }
    const id = setTimeout(() => {
      timeElapsedRef.current = timeElapsed + 1;
      setTimeElapsed((t) => t + 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [timeElapsed, gameOver, startCountdown, maxTime]);

  const scheduleNextSelection = useCallback((currentSource, currentHighlighted) => {
    clearTimers();
    blockedRef.current = false;
    const next = pickRandom(currentSource, currentHighlighted);
    highlightedRef.current = next;
    setHighlighted(next);
    autoPassTimerRef.current = setTimeout(() => {
      if (blockedRef.current) {
        blockedRef.current = false;
        scheduleNextSelection(sourceCowsRef.current, highlightedRef.current);
      } else {
        const slipped = highlightedRef.current;
        const newSource = sourceCowsRef.current.filter((c) => c !== slipped);
        sourceCowsRef.current = newSource;
        setSourceCows(newSource);
        setDestCows((prev) => (slipped != null ? [...prev, slipped] : prev));
        setHighlighted(null);
        highlightedRef.current = null;
        setGameOver(true);
        setGameWon(false);
        setFailureType('notime');
        setFinishTime(timeElapsedRef.current);
        onGameEnd({ team, score: scoreRef.current, gameWon: false, failureType: 'notime', firstCowTime: firstCowTimeRef.current, finishTime: timeElapsedRef.current, hasNext, nextTeamName });
      }
    }, selectionMs);
  }, [selectionMs]);

  useEffect(() => {
    if (startCountdown > 0 || gameOver) return;
    scheduleNextSelection(sourceCowsRef.current, null);
    return () => clearTimers();
  }, [startCountdown, gameOver]);

  const handleBlock = () => {
    if (gameOver || startCountdown > 0 || highlighted == null) return;
    blockedRef.current = true;
  };

  const handlePass = () => {
    if (gameOver || startCountdown > 0 || highlighted == null) return;
    clearTimers();
    if (highlighted !== target) {
      const wrong = highlighted;
      const newSource = sourceCowsRef.current.filter((c) => c !== wrong);
      sourceCowsRef.current = newSource;
      setSourceCows(newSource);
      setDestCows((prev) => [...prev, wrong]);
      setHighlighted(null);
      highlightedRef.current = null;
      setGameOver(true);
      setGameWon(false);
      setFailureType('wrong');
      setFinishTime(timeElapsedRef.current);
      onGameEnd({ team, score: scoreRef.current, gameWon: false, failureType: 'wrong', firstCowTime: firstCowTimeRef.current, finishTime: timeElapsedRef.current, hasNext, nextTeamName });
      return;
    }
    const passed = highlighted;
    const newSource = sourceCowsRef.current.filter((c) => c !== passed);
    sourceCowsRef.current = newSource;
    const newScore = scoreRef.current + 1;
    scoreRef.current = newScore;
    setSourceCows(newSource);
    setDestCows((prev) => [...prev, passed]);
    setScore(newScore);
    setHighlighted(null);
    highlightedRef.current = null;
    if (newScore === 1) {
      firstCowTimeRef.current = timeElapsedRef.current;
      setFirstCowTime(timeElapsedRef.current);
    }
    const remaining = newSource.filter((c) => c !== NO_NUM_COW);
    if (remaining.length === 0) {
      setGameOver(true);
      setGameWon(true);
      setFinishTime(timeElapsedRef.current);
      onGameEnd({ team, score: newScore, gameWon: true, failureType: null, firstCowTime: firstCowTimeRef.current, finishTime: timeElapsedRef.current, hasNext, nextTeamName });
      return;
    }
    setTarget(pickRandom(remaining));
    scheduleNextSelection(newSource, passed);
  };

  const renderCow = (num, isSource) => {
    const { tokenSize, spacing } = shared;
    const isHighlighted = isSource && num === highlighted;
    const isObjective = num === target;
    const s = tokenSize;

    const borderColor = isHighlighted
      ? isObjective ? '#1976D2' : '#2E7D32'
      : 'transparent';
    const borderWidth = isHighlighted && isObjective ? 3 : isHighlighted ? 2 : 0;

    return (
      <View
        key={`${isSource ? 'src' : 'dst'}-${num}`}
        style={{
          width: s,
          margin: Math.max(1, Math.floor(spacing / 2)),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.88)',
            borderRadius: Math.floor(s * 0.22),
            borderColor: borderColor,
            borderWidth: borderWidth,
            paddingTop: Math.floor(s * 0.06),
            paddingBottom: Math.floor(s * 0.04),
            paddingHorizontal: Math.floor(s * 0.06),
            width: s,
          }}
        >
          <Text style={{ fontSize: Math.floor(s * 0.62), lineHeight: Math.floor(s * 0.68) }}>🐮</Text>
          {num !== NO_NUM_COW && (
            <Text style={{
              fontSize: Math.max(10, Math.floor(s * 0.3)),
              fontWeight: '900',
              color: '#D32F2F',
              lineHeight: Math.max(13, Math.floor(s * 0.32)),
              marginTop: 1,
            }}>
              {num}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.scroll}>
      <View style={styles.container}>
        <BackgroundDecor />
        <BackgroundAudio play={audioStarted && !gameOver} />

        {/* ── CABECERA ── */}
        <View style={styles.header}>
          <View style={styles.headerPlayersRow}>
            <Text style={styles.headerPlayer} numberOfLines={1}>🐎 {team.cowboyEntra}</Text>
            <Text style={styles.headerTeamName} numberOfLines={1}>{team.teamName}</Text>
            <Text style={[styles.headerPlayer, { textAlign: 'right' }]} numberOfLines={1}>🛑 {team.cowboyBloqueja}</Text>
          </View>
          <View style={styles.headerStatsRow}>
            <View style={styles.timerBadge}>
              <Text style={styles.timerText}>⏱ {timeElapsed}s</Text>
            </View>
            <View style={styles.targetBadge}>
              <Text style={styles.targetBadgeLabel}>obj</Text>
              <Text style={styles.targetBadgeNum}>{target ?? '—'}</Text>
            </View>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreText}>🐄 {score}</Text>
            </View>
          </View>
        </View>

        {/* ── FIGURA 8 ── */}
        <View style={[styles.figureEight, { width: totalW, height: totalH }]}>
          <FigureEightFence penR={penR} gapAngleDeg={30} />
          <View style={[styles.penArea, { width: penSize, height: penSize, left: 0 }]}>
            <Text style={styles.penLabel}>Inicial</Text>
            <View style={[styles.penTokens, { width: tokenAreaSize, height: tokenAreaSize }]}>
              {sourceCows.map((num) => renderCow(num, true))}
            </View>
          </View>
          <View style={[styles.penArea, { width: penSize, height: penSize, left: penSize }]}>
            <Text style={styles.penLabel}>Destí</Text>
            <View style={[styles.penTokens, { width: tokenAreaSize, height: tokenAreaSize }]}>
              {destCows.map((num) => renderCow(num, false))}
            </View>
          </View>
        </View>

        {/* ── BOTONES ── */}
        <View style={styles.middleButtons}>
          <TouchableOpacity
            onPress={handleBlock}
            disabled={gameOver || startCountdown > 0}
            activeOpacity={0.8}
            style={[styles.gateBtn, styles.gateBtnBlock, (gameOver || startCountdown > 0) && styles.btnDisabled]}
          >
            <Text style={styles.gateBtnText}>🛑 Bloquear</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePass}
            disabled={gameOver || startCountdown > 0}
            activeOpacity={0.8}
            style={[styles.gateBtn, styles.gateBtnPass, (gameOver || startCountdown > 0) && styles.btnDisabled]}
          >
            <Text style={styles.gateBtnText}>✅ Pasar</Text>
          </TouchableOpacity>
        </View>

        {/* ── OVERLAY CUENTA ATRÁS ── */}
        {startCountdown > 0 && (
          <View style={styles.overlay}>
            <Text style={styles.countdownText}>{startCountdown}</Text>
          </View>
        )}

      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  scrollContainer: { flexGrow: 1 },
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 8, paddingTop: 10, paddingBottom: 12 },

  header: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 18,
  },
  headerPlayersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerPlayer: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondary,
    opacity: 0.85,
    flex: 1,
  },
  headerTeamName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  headerStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  targetBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 3,
    gap: 5,
  },
  targetBadgeLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '600',
  },
  targetBadgeNum: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 26,
  },
  timerBadge: {
    backgroundColor: 'rgba(62,39,35,0.12)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timerText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
  },
  scoreBadge: {
    backgroundColor: 'rgba(46,125,50,0.12)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2E7D32',
  },

  figureEight: { alignSelf: 'center', position: 'relative', marginBottom: 14 },
  penArea: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  penLabel: { fontSize: 11, fontWeight: '800', color: colors.fence, marginBottom: 2, opacity: 0.75 },
  penTokens: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', alignItems: 'center' },

  middleButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 8, paddingHorizontal: 4 },
  gateBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center', borderWidth: 1 },
  gateBtnBlock: { backgroundColor: '#D32F2F', borderColor: '#B71C1C' },
  gateBtnPass: { backgroundColor: '#2E7D32', borderColor: '#1B5E20' },
  btnDisabled: { opacity: 0.4 },
  gateBtnText: { fontWeight: '700', color: '#FFFFFF', fontSize: 16 },

  overlay: { marginTop: 10, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.93)', borderRadius: 14, padding: 16 },
  countdownText: { fontSize: 64, fontWeight: '900', color: colors.text, marginBottom: 8 },
});

export default GameScreen;