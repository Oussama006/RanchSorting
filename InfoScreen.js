import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

const colors = {
  bg: '#C49A6C',
  text: '#4E342E',
  panel: '#FFFFFF',
  border: '#D7CCC8',
  primary: '#3E2723',
  ok: '#2E7D32',
  ko: '#D32F2F',
  time: '#F9A825',
};

const sortRank = (arr) => {
  return [...arr].sort((a, b) => {
    // 1. Más vacas primero
    if (b.score !== a.score) return b.score - a.score;

    // 2. Empate → menor tiempo de primera vaca gana
    const af = a.firstCowTime ?? Infinity;
    const bf = b.firstCowTime ?? Infinity;
    if (af !== bf) return af - bf;

    // 3. Empate → menor tiempo total
    const at = a.finishTime ?? Infinity;
    const bt = b.finishTime ?? Infinity;
    if (at !== bt) return at - bt;

    // 4. Último desempate → alfabético
    return (a.teamName || '').localeCompare(b.teamName || '');
  });
};

const getStatusColor = (r) =>
  r.gameWon ? colors.ok : r.failureType === 'time' ? colors.time : colors.ko;

const getStatusLabel = (r) =>
  r.gameWon ? '✅ Victoria' : r.failureType === 'time' ? '⏰ Tiempo' : '❌ No Time';

const podiumBg = ['rgba(249,168,37,0.12)', 'rgba(176,190,197,0.18)', 'rgba(188,170,164,0.18)'];
const podiumBorder = ['#F9A825', '#B0BEC5', '#BCAAA4'];
const podiumMedal = ['🥇', '🥈', '🥉'];

const InfoScreen = ({ result, results = [], onContinue, onBack }) => {
  const { team, score, gameWon, failureType, firstCowTime, finishTime, nextTeamName, hasNext } = result || {};

  const sortedResults = useMemo(() => sortRank(results), [results]);

  const titleText =
    gameWon ? '¡Enhorabuena!' :
    failureType === 'time' ? 'Tiempo agotado' :
    failureType === 'notime' ? 'No time' :
    failureType === 'wrong' ? 'Vaca equivocada' :
    'Fin de partida';

  const subtitleText =
    gameWon ? 'Todas las vacas metidas' :
    failureType === 'time' ? 'Se acabó el tiempo' :
    failureType === 'notime' ? 'Se ha colado una vaca' :
    failureType === 'wrong' ? 'Descalificado' : '';

  const titleColor = gameWon ? colors.ok : failureType === 'time' ? colors.time : colors.ko;
  const titleEmoji = gameWon ? '🎉' : failureType === 'time' ? '⏰' : '❌';

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>

      {/* ── Resultado principal ── */}
      <View style={styles.resultCard}>
        <Text style={styles.resultEmoji}>{titleEmoji}</Text>
        <Text style={[styles.resultTitle, { color: titleColor }]}>{titleText}</Text>
        {subtitleText ? <Text style={styles.resultSubtitle}>{subtitleText}</Text> : null}

        <View style={styles.sep} />

        {team && (
          <Text style={styles.teamName}>{team.teamName}</Text>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{score ?? 0}</Text>
            <Text style={styles.statLabel}>Vacas</Text>
          </View>
          {firstCowTime != null && (
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{firstCowTime}s</Text>
              <Text style={styles.statLabel}>1ª vaca</Text>
            </View>
          )}
          {finishTime != null && gameWon && (
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{finishTime}s</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          )}
        </View>

        {hasNext && nextTeamName && (
          <View style={styles.nextBadge}>
            <Text style={styles.nextLabel}>Siguiente</Text>
            <Text style={styles.nextTeam}>{nextTeamName}</Text>
          </View>
        )}
      </View>

      {/* ── Clasificación ── */}
      {Array.isArray(sortedResults) && sortedResults.length > 0 && (
        <View style={styles.boardCard}>
          <View style={styles.boardHeader}>
            <Text style={styles.boardTitle}>🏆 Clasificación</Text>
          </View>
          <View style={styles.boardDivider} />
          {sortedResults.map((r, i) => (
            <View
              key={`${r.teamName}-${i}`}
              style={[
                styles.boardRow,
                i < 3 && { backgroundColor: podiumBg[i], borderLeftWidth: 3, borderLeftColor: podiumBorder[i] },
                i % 2 === 0 && i >= 3 && { backgroundColor: 'rgba(0,0,0,0.02)' },
                r.teamName === team?.teamName && styles.boardRowHighlight,
              ]}
            >
              <Text style={styles.boardPos}>{i < 3 ? podiumMedal[i] : `${i + 1}`}</Text>
              <Text style={styles.boardTeam} numberOfLines={1}>{r.teamName}</Text>
              <Text style={[styles.boardStatus, { color: getStatusColor(r) }]}>{getStatusLabel(r)}</Text>
              <Text style={styles.boardScore}>{r.score} 🐄</Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Botones ── */}
      <View style={styles.btnGroup}>
        <TouchableOpacity
          style={styles.btn}
          onPress={hasNext ? onContinue : onBack}
          activeOpacity={0.85}
        >
          <Text style={styles.btnText}>
            {hasNext ? `➡️ Siguiente equipo${nextTeamName ? `: ${nextTeamName}` : ''}` : '🏠 Volver al inicio'}
          </Text>
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: 'transparent' },
  container: { flexGrow: 1, padding: 6, paddingBottom: 30, alignItems: 'center' },

  // ── Resultado ──
  resultCard: {
    width: '100%',
    backgroundColor: colors.panel,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultEmoji: { fontSize: 44, marginBottom: 6 },
  resultTitle: { fontSize: 26, fontWeight: '900', textAlign: 'center' },
  resultSubtitle: { fontSize: 14, color: colors.text, opacity: 0.6, marginTop: 3, textAlign: 'center' },

  sep: { width: '30%', height: 1, backgroundColor: colors.border, marginVertical: 14 },

  teamName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 14,
    textAlign: 'center',
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 14,
  },
  statBox: { alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: '900', color: colors.primary },
  statLabel: { fontSize: 11, fontWeight: '600', color: colors.text, opacity: 0.55, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },

  nextBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(25,118,210,0.08)',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(25,118,210,0.2)',
  },
  nextLabel: { fontSize: 11, fontWeight: '600', color: '#1976D2', opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.5 },
  nextTeam: { fontSize: 14, fontWeight: '800', color: '#1976D2' },

  // ── Clasificación ──
  boardCard: {
    width: '100%',
    backgroundColor: colors.panel,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  boardHeader: {
    backgroundColor: 'rgba(62,39,35,0.05)',
    paddingVertical: 10,
    alignItems: 'center',
  },
  boardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.3,
  },
  boardDivider: { height: 1, backgroundColor: colors.border },
  boardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
    gap: 8,
  },
  boardRowHighlight: {
    backgroundColor: 'rgba(62,39,35,0.07)',
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  boardPos: { fontSize: 14, fontWeight: '800', width: 26, color: colors.primary },
  boardTeam: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.text },
  boardStatus: { fontSize: 11, fontWeight: '700', width: 72, textAlign: 'center' },
  boardScore: { fontSize: 13, fontWeight: '700', color: colors.primary, width: 40, textAlign: 'right' },

  // ── Botones ──
  btnGroup: {
    width: '100%',
    gap: 10,
  },
  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    width: '100%',
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

export default InfoScreen;