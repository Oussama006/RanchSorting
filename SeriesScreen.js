import React, { useMemo, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import BackgroundDecor from './BackgroundDecor';

const colors = {
  bg: '#C49A6C',
  text: '#4E342E',
  panel: '#FFFFFF',
  border: '#D7CCC8',
  accent: '#8D6E63',
  highlight: '#E3F2FD',
  highlightBorder: '#1976D2',
};

function rotateRandom(list) {
  if (!list || list.length === 0) return [];
  const idx = Math.floor(Math.random() * list.length);
  return [...list.slice(idx), ...list.slice(0, idx)];
}

const SeriesScreen = ({ series, onStartSeries, onCancel, category }) => {
  const [order, setOrder] = useState(series || []);
  const [first, setFirst] = useState(order[0]);
  const [shuffling, setShuffling] = useState(true);
  const [shuffleRuns, setShuffleRuns] = useState(0);

  useEffect(() => {
    setOrder(series || []);
    setShuffling(true);
    let count = 0;
    const id = setInterval(() => {
      setOrder((prev) => rotateRandom(series || prev || []));
      count++;
      if (count >= 8) {
        clearInterval(id);
        setShuffling(false);
        setFirst((cur) => (order && order[0]) || (series && series[0]) || null);
      }
    }, 180);
    return () => clearInterval(id);
  }, [series]);

  const handleShuffle = () => {
    if (!series || series.length === 0) return;
    setShuffling(true);
    setShuffleRuns((n) => n + 1);
    let count = 0;
    const id = setInterval(() => {
      setOrder((prev) => {
        const rotated = rotateRandom(series || prev || []);
        setFirst(rotated[0]);
        return rotated;
      });
      count++;
      if (count >= 10) {
        clearInterval(id);
        setShuffling(false);
      }
    }, 140);
  };
  return (
    <View style={styles.container}>
      <BackgroundDecor />
      <Text style={styles.title}>Orden de salida</Text>
      {category && (
        <Text style={styles.subtitle}>{category === 'Open' ? 'Modalidad: Open (60s)' : 'Modalidad: No Pro (75s)'}</Text>
      )}
      <View style={styles.list}>
        {order.map((t, i) => (
          <View
            key={`${t.teamName}-${i}`}
            style={[styles.item, i === 0 && styles.itemFirst]}
          >
            <Text style={[styles.itemIndex, i === 0 && styles.itemIndexFirst]}>{i + 1}</Text>
            <View style={styles.itemBody}>
              <Text style={[styles.itemName, i === 0 && styles.itemNameFirst]}>{t.teamName}</Text>
              <Text style={styles.itemMeta}>ENTRA: {t.cowboyEntra} · BLOQUEJA: {t.cowboyBloqueja}</Text>
            </View>
          </View>
        ))}
      </View>
      {shuffling && <Text style={styles.shuffleText}>Sorteando inicio...</Text>}
      <View style={styles.buttons}>
        <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={onCancel} activeOpacity={0.85}>
          <Text style={styles.btnSecondaryText}>Volver</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnAccent]}
          onPress={handleShuffle}
          activeOpacity={0.9}
        >
          <Text style={styles.btnText}>Sortear</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btn, styles.btnPrimary]}
          onPress={() => onStartSeries(order)}
          activeOpacity={0.85}
        >
          <Text style={styles.btnText}>Comenzar</Text>
        </TouchableOpacity>
      </View>
      {first && (
        <Text style={styles.startsText}>Empieza: {first.teamName}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    color: colors.accent,
    marginBottom: 12,
    fontWeight: '700',
  },
  list: {
    gap: 8,
    marginBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  itemFirst: {
    backgroundColor: colors.highlight,
    borderColor: colors.highlightBorder,
    borderWidth: 2,
  },
  itemIndex: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FFF',
    borderColor: colors.border,
    borderWidth: 1,
    textAlign: 'center',
    lineHeight: 28,
    fontWeight: '800',
    color: colors.text,
    marginRight: 10,
  },
  itemIndexFirst: {
    borderColor: colors.highlightBorder,
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    color: colors.text,
    fontWeight: '700',
  },
  itemNameFirst: {
    color: colors.highlightBorder,
  },
  itemMeta: {
    color: colors.accent,
    fontWeight: '600',
    marginTop: 2,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnSecondary: {
    backgroundColor: '#FFC107',
  },
  btnAccent: {
    backgroundColor: '#1976D2',
  },
  btnPrimary: {
    backgroundColor: '#3E2723',
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
  },
  btnSecondaryText: {
    color: '#3E2723',
    fontWeight: '800',
  },
  shuffleText: {
    textAlign: 'center',
    color: colors.accent,
    fontWeight: '700',
    marginBottom: 8,
  },
  startsText: {
    textAlign: 'center',
    marginTop: 10,
    color: colors.text,
    fontWeight: '700',
  },
});

export default SeriesScreen;
