// src/screens/ConfirmScreen.tsx
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import FocusCard from '../components/FocusCard';
import ListeningBadge from '../components/ListeningBadge';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';
import { VoiceCommand } from '../utils/voiceCommands';
import { useAppContext } from '../utils/AppContext';

interface Props {
  isListening: boolean;
  onVoiceCommand: (cb: (cmd: VoiceCommand) => void) => void;
  onNavigate: (tab: string) => void;
}

export default function ConfirmScreen({ isListening, onVoiceCommand, onNavigate }: Props) {
  const { pendingConfirm, executeConfirm, cancelConfirm } = useAppContext();
  const [focusIdx, setFocusIdx] = useState(0); // 0 = yes, 1 = no
  const cardScale = useRef(new Animated.Value(0.95)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, damping: 14 }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 280, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleCommand = useCallback((cmd: VoiceCommand) => {
    switch (cmd) {
      case 'left':
        setFocusIdx(0);
        break;
      case 'right':
        setFocusIdx(1);
        break;
      case 'yes':
        setFocusIdx(0);
        setTimeout(() => {
          executeConfirm();
          onNavigate('Routine');
        }, 300);
        break;
      case 'no':
        setFocusIdx(1);
        setTimeout(() => {
          cancelConfirm();
          onNavigate('Routine');
        }, 300);
        break;
    }
  }, [executeConfirm, cancelConfirm, onNavigate]);

  useEffect(() => {
    onVoiceCommand(handleCommand);
  }, [handleCommand]);

  const message = pendingConfirm?.message ?? 'Confirm this action?';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ListeningBadge isListening={isListening} hint={isListening ? "Listening..." : "No audio"} />
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.title}>Confirm action</Text>
        <Text style={styles.screenNum}>Screen 4/4</Text>
      </View>

      <Animated.View style={[styles.confirmCard, { transform: [{ scale: cardScale }], opacity: cardOpacity }]}>
        <Text style={styles.questionText}>{message}</Text>
        <Text style={styles.questionDesc}>
          This confirmation view appears after a sensitive command. The user must explicitly say{' '}
          <Text style={styles.bold}>yes</Text> to accept or{' '}
          <Text style={styles.bold}>no</Text> to cancel and return.
        </Text>

        <View style={styles.choiceRow}>
          <FocusCard
            isFocused={focusIdx === 0}
            onPress={() => { setFocusIdx(0); executeConfirm(); onNavigate('Dashboard'); }}
            style={styles.choiceCard}
          >
            <Text style={styles.choiceYes}>yes</Text>
            <Text style={styles.choiceDesc}>Execute the action.</Text>
          </FocusCard>

          <FocusCard
            isFocused={focusIdx === 1}
            onPress={() => { setFocusIdx(1); cancelConfirm(); onNavigate('Dashboard'); }}
            style={styles.choiceCard}
          >
            <Text style={styles.choiceNo}>no</Text>
            <Text style={styles.choiceDesc}>Cancel and go back.</Text>
          </FocusCard>
        </View>
      </Animated.View>

      <View style={styles.spacer} />

      <View style={styles.hint}>
        <Text style={styles.hintText}>
          <Text style={styles.hintBold}>Voice flow:</Text> confirmation screens reduce ambiguity and make the application safer and more structured.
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
  confirmCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl * 1.5,
    borderWidth: 1,
    borderColor: Colors.borderDim,
  },
  questionText: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  questionDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.sm,
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  bold: { color: Colors.accent, fontWeight: Typography.weights.bold },
  choiceRow: { flexDirection: 'row', gap: Spacing.md, minHeight: 90 },
  choiceCard: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 80 },
  choiceYes: {
    color: Colors.accent,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.extrabold,
    marginBottom: 6,
  },
  choiceNo: {
    color: Colors.silverLight,
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.extrabold,
    marginBottom: 6,
  },
  choiceDesc: { color: Colors.textSecondary, fontSize: Typography.sizes.sm, textAlign: 'center' },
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
  spacer: { flex: 1 },
});