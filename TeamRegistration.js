import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, useWindowDimensions, ScrollView } from 'react-native';
import BackgroundDecor from './BackgroundDecor';

const colors = {
  bg: '#C49A6C',
  text: '#4E342E',
  panel: '#FFFFFF',
  border: '#D7CCC8',
  primary: '#3E2723',
  accent: '#8D6E63',
  muted: 'rgba(78,52,46,0.5)',
};

const TeamRegistration = ({ onStartGame, teams: teamsProp, onTeamsChange, seriesResults = [], rankings = { Open: [], NoPro: [] }, onShowRanking }) => {
  const [teamName, setTeamName]           = useState('');
  const [cowboyEntra, setCowboyEntra]     = useState('');
  const [cowboyBloqueja, setCowboyBloqueja] = useState('');
  const [category, setCategory]           = useState('Open');
  const [goOpenClosed, setGoOpenClosed]   = useState(false);
  const [goNoProClosed, setGoNoProClosed] = useState(false);
  const [categoryOpen, setCategoryOpen]   = useState(false);
  const [playMusic, setPlayMusic]         = useState(true);
  const [localTeams, setLocalTeams]       = useState([]);

  const teams    = teamsProp ?? localTeams;
  const setTeams = onTeamsChange ?? setLocalTeams;
  const { width } = useWindowDimensions();

  const allFilled = teamName && cowboyEntra && cowboyBloqueja;
  const catClosed = category === 'Open' ? goOpenClosed : goNoProClosed;

  const handleAddTeam = () => {
    if (!allFilled || catClosed) return;
    setTeams((prev) => [...prev, {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      teamName, cowboyEntra, cowboyBloqueja, category, playMusic,
    }]);
    setTeamName(''); setCowboyEntra(''); setCowboyBloqueja('');
  };

  const removeTeam = (id) => setTeams((prev) => prev.filter((t) => t.id !== id));

  const startOnCloseIfReady = (cat) => {
    const filtered = teams.filter((t) => t.category === cat);
    if (filtered.length > 0) onStartGame({ series: filtered, category: cat });
  };

  const openTeams  = teams.filter((t) => t.category === 'Open');
  const noProTeams = teams.filter((t) => t.category === 'NoPro');

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <BackgroundDecor />

        {/* ── Título ── */}
        <Text style={styles.title}>Ranch Sorting</Text>
        <Text style={styles.subtitle}>Inscripció d'equips</Text>

        {/* ── Formulario ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Nou equip</Text>

          <TextInput
            style={styles.input}
            placeholder="Nom de l'equip"
            placeholderTextColor={colors.muted}
            value={teamName}
            onChangeText={setTeamName}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.inputHalf]}
              placeholder="🐎 Cowboy Entra"
              placeholderTextColor={colors.muted}
              value={cowboyEntra}
              onChangeText={setCowboyEntra}
              numberOfLines={1}
            />
            <TextInput
              style={[styles.input, styles.inputHalf]}
              placeholder="🛑 Cowboy Bloqueja"
              placeholderTextColor={colors.muted}
              value={cowboyBloqueja}
              onChangeText={setCowboyBloqueja}
              numberOfLines={1}
            />
          </View>

          {/* Categoria */}
          <View style={styles.categoryRow}>
            <TouchableOpacity
              style={[styles.catBtn, category === 'Open' && styles.catBtnActive]}
              onPress={() => setCategory('Open')}
            >
              <Text style={[styles.catBtnText, category === 'Open' && styles.catBtnTextActive]}>Open · 60s</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.catBtn, category === 'NoPro' && styles.catBtnActive]}
              onPress={() => setCategory('NoPro')}
            >
              <Text style={[styles.catBtnText, category === 'NoPro' && styles.catBtnTextActive]}>No Pro · 75s</Text>
            </TouchableOpacity>
          </View>

          {/* Música */}
          <TouchableOpacity
            style={[styles.musicBtn, playMusic ? styles.musicOn : styles.musicOff]}
            onPress={() => setPlayMusic((v) => !v)}
            activeOpacity={0.8}
          >
            <Text style={styles.musicText}>{playMusic ? '🎵 Música activada' : '🔇 Música desactivada'}</Text>
          </TouchableOpacity>

          {/* Botón inscribir */}
          <TouchableOpacity
            style={[styles.addBtn, (!allFilled || catClosed) && styles.addBtnDisabled]}
            onPress={handleAddTeam}
            disabled={!allFilled || catClosed}
            activeOpacity={0.85}
          >
            <Text style={styles.addBtnText}>+ Inscriure equip</Text>
          </TouchableOpacity>
        </View>

        {/* ── GO buttons ── */}
        <View style={styles.goRow}>
          <TouchableOpacity
            style={[styles.goBtn, goOpenClosed && styles.goBtnClosed]}
            onPress={() => {
              const next = !goOpenClosed;
              setGoOpenClosed(next);
              if (next) startOnCloseIfReady('Open');
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.goBtnText}>{goOpenClosed ? '🔒 Open tancat' : '🟢 Tancar GO Open'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.goBtn, goNoProClosed && styles.goBtnClosed]}
            onPress={() => {
              const next = !goNoProClosed;
              setGoNoProClosed(next);
              if (next) startOnCloseIfReady('NoPro');
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.goBtnText}>{goNoProClosed ? '🔒 No Pro tancat' : '🟢 Tancar GO No Pro'}</Text>
          </TouchableOpacity>
        </View>

        {/* ── Clasificación ── */}
        <TouchableOpacity style={styles.rankBtn} onPress={onShowRanking} activeOpacity={0.85}>
          <Text style={styles.rankBtnText}>🏆 Veure clasificació</Text>
        </TouchableOpacity>

        {/* ── Listado equipos ── */}
        {teams.length > 0 && (
          <View style={styles.listSection}>
            <Text style={styles.listTitle}>Equips inscrits ({teams.length})</Text>

            {openTeams.length > 0 && (
              <>
                <Text style={styles.listCatLabel}>Open</Text>
                {openTeams.map((t) => <TeamCard key={t.id} t={t} onRemove={() => removeTeam(t.id)} />)}
              </>
            )}

            {noProTeams.length > 0 && (
              <>
                <Text style={styles.listCatLabel}>No Pro</Text>
                {noProTeams.map((t) => <TeamCard key={t.id} t={t} onRemove={() => removeTeam(t.id)} />)}
              </>
            )}
          </View>
        )}

      </View>
    </ScrollView>
  );
};

const TeamCard = ({ t, onRemove }) => (
  <View style={styles.teamCard}>
    <View style={styles.teamCardLeft}>
      <Text style={styles.teamCardName}>{t.teamName}</Text>
      <Text style={styles.teamCardSub}>🐎 {t.cowboyEntra}  ·  🛑 {t.cowboyBloqueja}</Text>
    </View>
    <TouchableOpacity onPress={onRemove} style={styles.removeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
      <Text style={styles.removeBtnText}>✕</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  scrollContainer: { flexGrow: 1, paddingBottom: 32 },
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 18 },

  // ── Título ───────────────────────────────────────────────────────────────
  title: { fontSize: 30, fontWeight: '900', color: colors.primary, textAlign: 'center', letterSpacing: 0.5 },
  subtitle: { fontSize: 13, color: colors.primary, opacity: 0.5, textAlign: 'center', marginBottom: 22, marginTop: 2, fontWeight: '600', letterSpacing: 0.3 },

  // ── Card formulario ───────────────────────────────────────────────────────
  card: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  cardLabel: { fontSize: 11, fontWeight: '800', color: colors.primary, opacity: 0.5, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },

  input: {
    height: 40,
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  row: { flexDirection: 'row', gap: 8 },
  inputHalf: { flex: 1, minWidth: 0 },

  // ── Categoria ────────────────────────────────────────────────────────────
  categoryRow: { flexDirection: 'row', gap: 8 },
  catBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(62,39,35,0.06)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  catBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  catBtnText: { fontSize: 13, fontWeight: '700', color: colors.primary, opacity: 0.6 },
  catBtnTextActive: { color: '#fff', opacity: 1 },

  // ── Música ───────────────────────────────────────────────────────────────
  musicBtn: { paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  musicOn: { backgroundColor: 'rgba(46,125,50,0.12)', borderWidth: 1, borderColor: 'rgba(46,125,50,0.25)' },
  musicOff: { backgroundColor: 'rgba(183,28,28,0.08)', borderWidth: 1, borderColor: 'rgba(183,28,28,0.2)' },
  musicText: { fontSize: 13, fontWeight: '700', color: colors.primary },

  // ── Botón añadir ─────────────────────────────────────────────────────────
  addBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 2,
  },
  addBtnDisabled: { opacity: 0.4 },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },

  // ── GO buttons ───────────────────────────────────────────────────────────
  goRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  goBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#3E2723',
  },
  goBtnClosed: {},
  goBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  // ── Clasificación ────────────────────────────────────────────────────────
  rankBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 18,
    backgroundColor: '#a57901ee',
  },
  rankBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  // ── Lista equipos ─────────────────────────────────────────────────────────
  listSection: { gap: 6 },
  listTitle: { fontSize: 13, fontWeight: '800', color: colors.primary, opacity: 0.6, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  listCatLabel: { fontSize: 11, fontWeight: '700', color: colors.primary, opacity: 0.45, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 6, marginBottom: 2 },

  teamCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  teamCardLeft: { flex: 1 },
  teamCardName: { fontSize: 14, fontWeight: '800', color: colors.primary },
  teamCardSub: { fontSize: 12, color: colors.accent, fontWeight: '500', marginTop: 2 },

  removeBtn: {
    backgroundColor: 'rgba(211,47,47,0.1)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  removeBtnText: { color: colors.primary, fontWeight: '900', fontSize: 13, opacity: 0.6 },
});

export default TeamRegistration;