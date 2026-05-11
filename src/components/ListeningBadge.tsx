// src/components/ListeningBadge.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';

interface Props {
  isListening: boolean;
  hint: string;
}

export default function ListeningBadge({ isListening, hint }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(pulse, { toValue: 1.2, duration: 700, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.6, duration: 700, useNativeDriver: true }),
          ]),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      opacity.stopAnimation();
      Animated.parallel([
        Animated.timing(pulse, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [isListening, pulse, opacity]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.badge, isListening && styles.badgeActive, { transform: [{ scale: pulse }], opacity }]}>
        <View style={[styles.dot, isListening && styles.dotActive]} />
        <Text style={styles.text}>{hint}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(36, 81, 183, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(0, 194, 255, 0.3)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  badgeActive: {
    backgroundColor: 'rgba(0, 230, 118, 0.15)',
    borderColor: 'rgba(0, 230, 118, 0.5)',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.silverDark,
  },
  dotActive: {
    backgroundColor: '#00E676',
    shadowColor: '#00E676',
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 6,
  },
  text: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    letterSpacing: 0.3,
  },
});