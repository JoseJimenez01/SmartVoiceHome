// src/screens/DeviceScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import FocusCard from '../components/FocusCard';
import ListeningBadge from '../components/ListeningBadge';
import { StatusPill } from '../components/AnimatedToggle';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';
import { VoiceCommand } from '../utils/voiceCommands';
import { useAppContext } from '../utils/AppContext';

const ACTIONS = ['turnOn', 'turnOff', 'brightness', 'back'] as const;
type ActionId = typeof ACTIONS[number];

interface Props {
  isListening: boolean;
  onVoiceCommand: (cb: (cmd: VoiceCommand) => void) => void;
  onNavigate: (tab: string) => void;
}

export default function DeviceScreen({ isListening, onVoiceCommand, onNavigate }: Props) {
  const { devices, setDeviceOn, requestConfirm } = useAppContext();
  const [showBrightness, setShowBrightness] = useState(false);
  const [brightness, setBrightness] = useState(70);
  const lights = devices.find(d => d.id === 'lights')!;

  const [focusIdx, setFocusIdx] = useState(0);

  const handleCommand = useCallback((cmd: VoiceCommand) => {
    switch (cmd) {
      case 'up':
        setFocusIdx(i => Math.max(0, i - 1));
        break;
      case 'down':
        setFocusIdx(i => Math.min(ACTIONS.length - 1, i + 1));
        break;
      case 'left':
        if (focusIdx === 0 || focusIdx === 2 || focusIdx === 3) {
          onNavigate('Dashboard');
        } else if (focusIdx === 1) {
          setFocusIdx(0);
        }
        break;
      case 'right':
        if (focusIdx === 1 || focusIdx === 2 || focusIdx === 3) {
          onNavigate('Routine');
        } else if (focusIdx === 0) {
          setFocusIdx(1);
        }
        break;
      case 'on':
        setFocusIdx(0); // focus en Turn On
        setDeviceOn('lights', true);
        break;
      case 'off':
        setFocusIdx(1); // focus en Turn Off
        setDeviceOn('lights', false);
        break;
      case 'yes': {
        const action = ACTIONS[focusIdx];
        if (action === 'turnOn')  requestConfirm('Turn on all lights?', () => setDeviceOn('lights', true));
        if (action === 'turnOff') requestConfirm('Turn off all lights?', () => setDeviceOn('lights', false));
        if (action === 'brightness') setShowBrightness(true);
        if (action === 'back') onNavigate('Dashboard');
        break;
      }
      case 'no': onNavigate('Dashboard'); break;
    }
  }, [focusIdx, setDeviceOn, requestConfirm, onNavigate]);

  useEffect(() => {
    onVoiceCommand(handleCommand);
  }, [handleCommand]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ListeningBadge isListening={isListening} hint={isListening ? "Listening..." : "No audio"} />
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.title}>Living Room Lights</Text>
        <Text style={styles.screenNum}>Screen 2/4</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.statusLabel}>Current state</Text>
            <Text style={styles.statusSub}>Primary device selected</Text>
          </View>
          <StatusPill label={lights.isOn ? 'ON' : 'OFF'} variant={lights.isOn ? 'on' : 'off'} />
        </View>

        {/* Action Grid */}
        <View style={styles.actionRow}>
          <View style={styles.actionCardWrapper}>
            <FocusCard isFocused={focusIdx === 0} onPress={() => setFocusIdx(0)}>
              <Text style={styles.actionTitle}>Turn On</Text>
              <Text style={styles.actionDesc}>Activate with command <Text style={styles.bold}>on.</Text></Text>
            </FocusCard>
          </View>
          <View style={styles.actionCardWrapper}>
            <FocusCard isFocused={focusIdx === 1} onPress={() => setFocusIdx(1)}>
              <Text style={styles.actionTitle}>Turn Off</Text>
              <Text style={styles.actionDesc}>Deactivate with command <Text style={styles.bold}>off.</Text></Text>
            </FocusCard>
          </View>
        </View>

        {/* Brightness Mode */}
        <FocusCard
          isFocused={focusIdx === 2}
          onPress={() => setFocusIdx(2)}
          style={styles.rowCard}
        >
          <View style={styles.rowCardInner}>
            <View>
              <Text style={styles.rowCardTitle}>Brightness mode</Text>
              <Text style={styles.rowCardDesc}>Adjust scene intensity after confirmation.</Text>
            </View>
            <StatusPill label="YES" variant="action" />
          </View>
        </FocusCard>

        {/* Back to Dashboard */}
        <FocusCard
          isFocused={focusIdx === 3}
          onPress={() => { setFocusIdx(3); onNavigate('Dashboard'); }}
          style={styles.rowCard}
        >
          <View style={styles.rowCardInner}>
            <View>
              <Text style={styles.rowCardTitle}>Back to dashboard</Text>
              <Text style={styles.rowCardDesc}>Return using the command <Text style={styles.bold}>no.</Text></Text>
            </View>
            <StatusPill label="BACK" variant="back" />
          </View>
        </FocusCard>
      </ScrollView>

      <View style={styles.hint}>
        <Text style={styles.hintText}>
          <Text style={styles.hintBold}>Voice flow:</Text> use {' '}
          <Text style={styles.hintBold}>on/off</Text>to control the selected device or{' '}
          <Text style={styles.hintBold}>yes</Text> confirms a highlighted action or{' '}
          <Text style={styles.hintBold}>no</Text> returns or{' '}
          <Text style={styles.hintBold}>up/down/left/right</Text> to move between elements or windows.
        </Text>
      </View>

      {showBrightness && (
        <View style={styles.brightnessOverlay}>
          <View style={styles.brightnessModal}>
            <Text style={styles.brightnessTitle}>Brightness</Text>
            <Text style={styles.brightnessValue}>{brightness}%</Text>
            <View style={styles.brightnessBar}>
              <View style={[styles.brightnessFill, { width: `${brightness}%` }]} />
            </View>
            <View style={styles.brightnessButtons}>
              <FocusCard isFocused={false} onPress={() => setBrightness(b => Math.max(0, b - 10))} style={styles.brightBtn}>
                <Text style={styles.brightBtnText}>− Less</Text>
              </FocusCard>
              <FocusCard isFocused={false} onPress={() => setBrightness(b => Math.min(100, b + 10))} style={styles.brightBtn}>
                <Text style={styles.brightBtnText}>+ More</Text>
              </FocusCard>
            </View>
            <FocusCard isFocused={false} onPress={() => setShowBrightness(false)} style={styles.brightClose}>
              <Text style={styles.brightBtnText}>Close</Text>
            </FocusCard>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.extrabold,
    letterSpacing: -0.5,
    flex: 1,
  },
  screenNum: { color: Colors.textMuted, fontSize: Typography.sizes.sm },
  content: { paddingHorizontal: Spacing.lg, gap: Spacing.md },
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderDim,
  },
  statusLabel: { color: Colors.textPrimary, fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  statusSub: { color: Colors.textSecondary, fontSize: Typography.sizes.sm, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: Spacing.md },
  actionCardWrapper: { flex: 1 },
  actionCard: { minHeight: 90 },
  actionTitle: { color: Colors.textPrimary, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, marginBottom: Spacing.sm },
  actionDesc: { color: Colors.textSecondary, fontSize: Typography.sizes.sm, flexWrap: 'wrap', flexShrink: 1 },
  bold: { color: Colors.textPrimary, fontWeight: Typography.weights.bold },
  rowCard: { marginBottom: 0 },
  rowCardInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowCardTitle: { color: Colors.textPrimary, fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  rowCardDesc: { color: Colors.textSecondary, fontSize: Typography.sizes.sm, marginTop: 3, maxWidth: 200 },
  hint: {
    margin: Spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderDim,
  },
  hintText: { color: Colors.textSecondary, fontSize: Typography.sizes.xs, lineHeight: 18 },
  hintBold: { color: Colors.textPrimary, fontWeight: Typography.weights.semibold },
  brightnessOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: Colors.bgOverlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brightnessModal: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    width: '80%',
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    gap: Spacing.md,
  },
  brightnessTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
  },
  brightnessValue: {
    color: Colors.accent,
    fontSize: Typography.sizes.xxxl,
    fontWeight: Typography.weights.extrabold,
    textAlign: 'center',
  },
  brightnessBar: {
    height: 12,
    backgroundColor: Colors.bgCardHover,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  brightnessFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: Radius.full,
  },
  brightnessButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  brightBtn: { flex: 1, alignItems: 'center' },
  brightBtnText: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    textAlign: 'center',
  },
  brightClose: { alignItems: 'center' },
});