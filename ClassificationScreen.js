import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

const colors = {
  bg: '#C49A6C',
  text: '#4E342E',
  panel: '#FFFFFF',
  border: '#D7CCC8',
  primary: '#3E2723',
  ok: '#2E7D32',
  time: '#F9A825',
  ko: '#D32F2F',
  gold: '#FFF8E1',
  goldBorder: '#F9A825',
  silver: '#F5F5F5',
  silverBorder: '#B0BEC5',
  bronze: '#FBE9E7',
  bronzeBorder: '#BCAAA4',
};

const sortRank = (arr) => {
  const statusPriority = (r) => (r.gameWon ? 0 : r.failureType === 'time' ? 1 : 2);
  return [...arr].sort((a, b) => {
    const sp = statusPriority(a) - statusPriority(b);
    if (sp !== 0) return sp;
    if (b.score !== a.score) return b.score - a.score;
    const af = a.firstCowTime ?? Infinity;
    const bf = b.firstCowTime ?? Infinity;
    if (af !== bf) return af - bf;
    const at = a.finishTime ?? Infinity;
    const bt = b.finishTime ?? Infinity;
    if (at !== bt) return at - bt;
    return (a.teamName || '').localeCompare(b.teamName || '');
  });
};

const podiumColors = [
  { bg: colors.gold,   border: colors.goldBorder,   medal: '🥇' },
  { bg: colors.silver, border: colors.silverBorder,  medal: '🥈' },
  { bg: colors.bronze, border: colors.bronzeBorder,  medal: '🥉' },
];

const statusLabel = (r) =>
  r.gameWon ? '✅ Completado'
  : r.failureType === 'time' ? '⏰ Tiempo'
  : '❌ No Time';

const statusColor = (r) =>
  r.gameWon ? colors.ok
  : r.failureType === 'time' ? colors.time
  : colors.ko;

// ─── Cabecera de tabla ────────────────────────────────────────────────────
const TableHeader = () => (
  <View style={styles.tableHeader}>
    <Text style={[styles.thCell, { width: 32 }]}>#</Text>
    <Text style={[styles.thCell, { flex: 1 }]}>Equipo</Text>
    <Text style={[styles.thCell, styles.thCenter, { width: 44 }]}>Vacas</Text>
    <Text style={[styles.thCell, styles.thCenter, { width: 44 }]}>1ª vaca</Text>
    <Text style={[styles.thCell, styles.thCenter, { width: 48 }]}>Total</Text>
    <Text style={[styles.thCell, styles.thCenter, { width: 72 }]}>Estado</Text>
  </View>
);

// ─── Fila de equipo ───────────────────────────────────────────────────────
const TableRow = ({ r, index }) => {
  const pod = index < 3 ? podiumColors[index] : null;
  return (
    <View style={[
      styles.tableRow,
      pod && { backgroundColor: pod.bg, borderLeftWidth: 3, borderLeftColor: pod.border },
      index % 2 === 0 && !pod && { backgroundColor: 'rgba(0,0,0,0.02)' },
    ]}>
      <Text style={[styles.tdPos, { width: 32 }]}>
        {pod ? pod.medal : `${index + 1}`}
      </Text>
      <Text style={[styles.tdTeam, { flex: 1 }]} numberOfLines={1}>{r.teamName}</Text>
      <Text style={[styles.tdCell, { width: 44 }]}>{r.score}</Text>
      <Text style={[styles.tdCell, { width: 44 }]}>{r.firstCowTime != null ? `${r.firstCowTime}s` : '—'}</Text>
      <Text style={[styles.tdCell, { width: 48 }]}>{r.finishTime != null ? `${r.finishTime}s` : '—'}</Text>
      <Text style={[styles.tdStatus, { width: 72, color: statusColor(r) }]} numberOfLines={1}>
        {statusLabel(r)}
      </Text>
    </View>
  );
};

// ─── Tabla por categoría ──────────────────────────────────────────────────
const CategoryTable = ({ title, data }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {data.length === 0 ? (
      <Text style={styles.empty}>Sin resultados aún</Text>
    ) : (
      <>
        <TableHeader />
        <View style={styles.divider} />
        {data.map((r, i) => (
          <TableRow key={`${r.teamName}-${i}`} r={r} index={i} />
        ))}
      </>
    )}
  </View>
);

// ─── Pantalla principal ───────────────────────────────────────────────────
const ClassificationScreen = ({ rankings = { Open: [], NoPro: [] }, onBack }) => {
  const [tab, setTab] = useState('Open');
  const openSorted  = useMemo(() => sortRank(rankings.Open  || []), [rankings]);
  const noProSorted = useMemo(() => sortRank(rankings.NoPro || []), [rankings]);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>

      {/* Título */}
      <Text style={styles.screenTitle}>Clasificació</Text>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'Open' && styles.tabActive]}
          onPress={() => setTab('Open')}
        >
          <Text style={[styles.tabText, tab === 'Open' && styles.tabTextActive]}>Open</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'NoPro' && styles.tabActive]}
          onPress={() => setTab('NoPro')}
        >
          <Text style={[styles.tabText, tab === 'NoPro' && styles.tabTextActive]}>No Pro</Text>
        </TouchableOpacity>
      </View>

      {/* Tabla activa */}
      {tab === 'Open'
        ? <CategoryTable title="Clasificación — Open"  data={openSorted}  />
        : <CategoryTable title="Clasificación — No Pro" data={noProSorted} />
      }

      {/* Volver */}
      <TouchableOpacity style={styles.backBtn} onPress={onBack}>
        <Text style={styles.backBtnText}>← Enrere</Text>
      </TouchableOpacity>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, padding: 14, paddingBottom: 30 },

  screenTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 12,
  },

  // ── Tabs ────────────────────────────────────────────────────────────────
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 10,
    padding: 3,
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    opacity: 0.6,
  },
  tabTextActive: {
    color: '#fff',
    opacity: 1,
  },

  // ── Card tabla ──────────────────────────────────────────────────────────
  card: {
    backgroundColor: colors.panel,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(62,39,35,0.05)',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  empty: {
    color: colors.text,
    opacity: 0.5,
    textAlign: 'center',
    paddingVertical: 20,
    fontSize: 13,
  },

  // ── Cabecera tabla ───────────────────────────────────────────────────────
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: 'rgba(62,39,35,0.06)',
  },
  thCell: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    opacity: 0.55,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  thCenter: { textAlign: 'center' },
  divider: { height: 1, backgroundColor: colors.border },

  // ── Filas ────────────────────────────────────────────────────────────────
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  tdPos: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'left',
  },
  tdTeam: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    paddingRight: 4,
  },
  tdCell: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    opacity: 0.8,
  },
  tdStatus: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },

  // ── Botón volver ─────────────────────────────────────────────────────────
  backBtn: {
    alignSelf: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 11,
    paddingHorizontal: 28,
    borderRadius: 10,
    marginTop: 4,
  },
  backBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ClassificationScreen;