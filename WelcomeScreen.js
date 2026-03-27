import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const colors = {
  bg: '#F8F9FC',
  primary: '#2E7D32',
  secondary: '#1976D2',
  accent: '#FFC107',
  text: '#1F2937',
  muted: '#6B7280',
  panel: '#FFFFFF',
  border: '#E5E7EB',
};

const WelcomeScreen = ({ onContinue }) => {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Image
          source={require('./assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Ranch Sorting</Text>
        <Text style={styles.subtitle}>
          Projecte solidari per a la Jeb Andrews Foundation
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Visió general</Text>
        <Text style={styles.body}>
          Joc cooperatiu i competitiu inspirat en el sorting rancher. Dos
          jugadors treballen en equip per ordenar vaques numerades i conduir-les
          al corral destí seguint una seqüència específica dins d’un temps
          limitat.
        </Text>
        <View style={styles.bullets}>
          <Text style={styles.bullet}>• Coordinació</Text>
          <Text style={styles.bullet}>• Estratègia</Text>
          <Text style={styles.bullet}>• Decisió ràpida</Text>
          <Text style={styles.bullet}>• Treball en equip</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryBtn} onPress={onContinue}>
          <Text style={styles.primaryText}>Inscriure Equip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onContinue}>
          <Text style={styles.secondaryText}>Començar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 96,
    height: 96,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    color: colors.text,
    fontWeight: '600',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    color: colors.secondary,
    fontWeight: '600',
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  bullets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  bullet: {
    backgroundColor: '#EEF5FF',
    color: colors.secondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  primaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryBtn: {
    backgroundColor: '#E3F2FD',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderColor: colors.secondary,
    borderWidth: 1,
    marginLeft: 12,
  },
  secondaryText: {
    color: colors.secondary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WelcomeScreen;
