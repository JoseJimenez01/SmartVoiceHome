// src/screens/DashboardScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import FocusCard from '../components/FocusCard';
import ListeningBadge from '../components/ListeningBadge';
import { StatusPill } from '../components/AnimatedToggle';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';
import { VoiceCommand } from '../utils/voiceCommands';
import { useAppContext } from '../utils/AppContext';

// Grid layout: [row][col]
const GRID = [
  ['lights', 'fan'],
  ['tv', 'routines'],
];

interface Props {
  isListening: boolean;
  onVoiceCommand: (cb: (cmd: VoiceCommand) => void) => void;
  onNavigate: (tab: string) => void;
}

export default function DashboardScreen({ isListening, onVoiceCommand, onNavigate }: Props) {
  const { devices, toggleDevice, setDeviceOn } = useAppContext();
  const [focusRow, setFocusRow] = useState(0);
  const [focusCol, setFocusCol] = useState(0);

  const lights = devices.find(d => d.id === 'lights');
  const fan = devices.find(d => d.id === 'fan');
  const tv = devices.find(d => d.id === 'tv');

  const CARDS = {
    lights: {
      title: 'Lights',
      desc: 'Living room and bedroom lights',
      pill: <StatusPill label={lights?.isOn ? 'ON' : 'OFF'} variant={lights?.isOn ? 'on' : 'off'} active={lights?.isOn} />,
    },
    fan: {
      title: 'Fan',
      desc: 'Air circulation and comfort mode',
      pill: <StatusPill label={fan?.isOn ? 'ON' : 'OFF'} variant={fan?.isOn ? 'on' : 'off'} active={fan?.isOn} />,
    },
    tv: {
      title: 'TV',
      desc: 'Media and ambient screen',
      pill: <StatusPill label={tv?.isOn ? 'ON' : 'OFF'} variant={tv?.isOn ? 'on' : 'off'} active={tv?.isOn} />,
    },
    routines: {
      title: 'Routines',
      desc: 'Study, sleep and welcome scenes',
      pill: <StatusPill label="OPEN" variant="open" />,
    },
  };

  const handleCommand = useCallback((cmd: VoiceCommand) => {
    switch (cmd) {
      case 'up':
        setFocusRow(r => Math.max(0, r - 1));
        break;
      case 'down':
        setFocusRow(r => Math.min(GRID.length - 1, r + 1));
        break;
      case 'left':
        setFocusCol(c => Math.max(0, c - 1));
        break;
      case 'right': {
        if (focusCol === 1) {
          const focusedId = GRID[focusRow][focusCol];
          if (focusedId !== 'routines') onNavigate('Device');
        } else {
          setFocusCol(c => Math.min(1, c + 1));
        }
        break;
      }
      case 'yes': {
        const focusedId = GRID[focusRow][focusCol];
        if (focusedId === 'routines') {
          onNavigate('Routine');
        } else if (focusedId === 'lights' || focusedId === 'fan' || focusedId === 'tv') {
          toggleDevice(focusedId);
        }
        break;
      }
      case 'on': {
        const focusedId = GRID[focusRow][focusCol];
        if (focusedId !== 'routines') setDeviceOn(focusedId, true);
        break;
      }
      case 'off': {
        const focusedId = GRID[focusRow][focusCol];
        if (focusedId !== 'routines') setDeviceOn(focusedId, false);
        break;
      }
    }
  }, [focusRow, focusCol, onNavigate]);

  // Register command handler
  useEffect(() => {
    onVoiceCommand(handleCommand);
  }, [handleCommand]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ListeningBadge isListening={isListening} hint={isListening ? "Listening..." : "No audio"} />
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.title}>Home Dashboard</Text>
        <Text style={styles.screenNum}>Screen 1/4</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {GRID.map((row, rIdx) => (
          <View key={rIdx} style={styles.row}>
            {row.map((cardId, cIdx) => {
              const card = CARDS[cardId as keyof typeof CARDS];
              const isFocused = rIdx === focusRow && cIdx === focusCol;
              return (
                <View key={cardId} style={styles.cardWrapper}>
                  <FocusCard
                    isFocused={isFocused}
                    onPress={() => {
                      if (focusRow === rIdx && focusCol === cIdx) {
                        // segunda vez que toca = toggle
                        if (cardId !== 'routines') toggleDevice(cardId);
                        else onNavigate('Routine');
                      } else {
                        // primera vez = solo focus
                        setFocusRow(rIdx);
                        setFocusCol(cIdx);
                      }
                    }}
                  >
                    <Text style={styles.cardTitle}>{card.title}</Text>
                    <Text style={styles.cardDesc} numberOfLines={2} ellipsizeMode="tail">{card.desc}</Text>
                    <View style={styles.cardFooter}>{card.pill}</View>
                  </FocusCard>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <View style={styles.hint}>
        <Text style={styles.hintText}>
          <Text style={styles.hintBold}>Voice flow:</Text> use{' '}
          <Text style={styles.hintBold}>up/down/left/right</Text> to move the focus or{' '}
          <Text style={styles.hintBold}>yes</Text> to change the state of theselected card or {' '}
          <Text style={styles.hintBold}>on/off</Text> to activate or deactivate selected card.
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
  scrollView: { width: '100%' },
  grid: { paddingHorizontal: 12, paddingRight: 12, paddingTop: 8, gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  cardWrapper: { flex: 1 },
  card: {},
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: 4,
  },
  cardDesc: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.sm,
    lineHeight: 18,
    marginBottom: Spacing.md,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  cardFooter: { alignItems: 'flex-start' },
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