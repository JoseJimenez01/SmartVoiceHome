// src/screens/RoutineScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import FocusCard from '../components/FocusCard';
import ListeningBadge from '../components/ListeningBadge';
import { StatusPill } from '../components/AnimatedToggle';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';
import { VoiceCommand } from '../utils/voiceCommands';
import { useAppContext } from '../utils/AppContext';

interface Props {
  isListening: boolean;
  onVoiceCommand: (cb: (cmd: VoiceCommand) => void) => void;
  onNavigate: (tab: string) => void;
}

export default function RoutineScreen({ isListening, onVoiceCommand, onNavigate }: Props) {
  const { routines, toggleRoutine, requestConfirm } = useAppContext();
  const [focusIdx, setFocusIdx] = useState(0);

  const handleCommand = useCallback((cmd: VoiceCommand) => {
    switch (cmd) {
      case 'up':
        setFocusIdx(i => Math.max(0, i - 1));
        break;
      case 'down':
        setFocusIdx(i => Math.min(routines.length - 1, i + 1));
        break;
      case 'left':
        onNavigate('Device');
        break;
      case 'go': {
        const routine = routines[focusIdx];
        if (routine.isRunning) {
          // está en STOP, go lo activa de nuevo
          requestConfirm(`Activate "${routine.name}"?`, () => {
            toggleRoutine(routine.id);
          });
          onNavigate('Confirm');
        }
        break;
      }
      case 'stop': {
        const routine = routines[focusIdx];
        if (!routine.isRunning) {
          // está en GO, stop lo detiene
          requestConfirm(`Stop "${routine.name}"?`, () => {
            toggleRoutine(routine.id);
          });
          onNavigate('Confirm');
        }
        break;
      }
    }
  }, [focusIdx, routines, toggleRoutine, requestConfirm, onNavigate]);

  useEffect(() => {
    onVoiceCommand(handleCommand);
  }, [handleCommand]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ListeningBadge isListening={isListening} hint={isListening ? "Listening..." : "No audio"} />
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.title}>Routines</Text>
        <Text style={styles.screenNum}>Screen 3/4</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {routines.map((routine, idx) => {
          const isFocused = idx === focusIdx;
          const actionLabel = routine.isRunning ? 'STOP' : 'GO';
          const actionVariant = routine.isRunning ? 'off' : 'action';

          return (
            <FocusCard
              key={routine.id}
              isFocused={isFocused}
              onPress={() => setFocusIdx(idx)}
              style={styles.routineCard}
            >
              <View style={styles.routineInner}>
                <View style={styles.routineInfo}>
                  <Text style={styles.routineTitle}>{routine.name}</Text>
                  <Text style={styles.routineDesc}>{routine.description}</Text>
                </View>
                <StatusPill label={actionLabel} variant={actionVariant as any} />
              </View>
            </FocusCard>
          );
        })}
      </ScrollView>

      <View style={styles.hint}>
        <Text style={styles.hintText}>
          <Text style={styles.hintBold}>Voice flow:</Text> move with{' '}
          <Text style={styles.hintBold}>up/down/left</Text>, activate with{' '}
          <Text style={styles.hintBold}>go</Text>, interrupt with{' '}
          <Text style={styles.hintBold}>stop.</Text>
        </Text>
      </View>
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
    fontSize: Typography.sizes.xxl,
    fontWeight: Typography.weights.extrabold,
    letterSpacing: -0.5,
  },
  screenNum: { color: Colors.textMuted, fontSize: Typography.sizes.sm },
  content: { paddingHorizontal: Spacing.lg, gap: Spacing.md, paddingTop: Spacing.md },
  routineCard: { marginBottom: 0 },
  routineInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routineInfo: { flex: 1, marginRight: Spacing.md },
  routineTitle: { color: Colors.textPrimary, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, marginBottom: 4 },
  routineDesc: { color: Colors.textSecondary, fontSize: Typography.sizes.sm, lineHeight: 18 },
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
});