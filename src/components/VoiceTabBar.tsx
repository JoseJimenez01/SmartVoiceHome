// src/components/VoiceTabBar.tsx
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';

interface Tab {
  key: string;
  label: string;
}

const TABS: Tab[] = [
  { key: 'Dashboard', label: 'Dashboard' },
  { key: 'Device', label: 'Device' },
  { key: 'Routine', label: 'Routine' },
];

interface Props {
  activeTab: string;
  onTabPress: (key: string) => void;
}

export default function VoiceTabBar({ activeTab, onTabPress }: Props) {
  return (
    <View style={styles.container}>
      {TABS.map(tab => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            style={[styles.tab, isActive && styles.tabActive]}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.full,
    padding: 3,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderDim,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: Colors.royalBlue,
    shadowColor: Colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
  },
  labelActive: {
    color: Colors.textPrimary,
    fontWeight: Typography.weights.bold,
  },
});