import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import { GlassComponent, MergingGlassElements } from '../components/GlassComponent';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
     
      <View style={styles.glassContainer}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Customize your preferences.</Text>
      
      </View>
      <GlassComponent />
      {/* <MergingGlassElements /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
  glassContainer: {
    marginBottom: 20,
    position: 'absolute',
  },
});
