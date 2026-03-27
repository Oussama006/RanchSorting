import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const BackgroundDecor = () => {
  return (
    <View style={styles.container} pointerEvents="none">
      <Text style={[styles.cactus, { top: 20, right: 20 }]}>🌵</Text>
      <Text style={[styles.cactus, { bottom: 24, left: 24 }]}>🌵</Text>
      <Text style={[styles.cactus, { top: 60, left: 12 }]}>🌵</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cactus: {
    position: 'absolute',
    fontSize: 28,
    opacity: 0.75,
  },
});

export default BackgroundDecor;
