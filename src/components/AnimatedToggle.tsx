// src/components/AnimatedToggle.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Pressable, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../utils/theme';

interface Props {
  isOn: boolean;
  onToggle?: () => void;
  size?: 'sm' | 'md';
}

export default function AnimatedToggle({ isOn, onToggle, size = 'sm' }: Props) {
  const slide = useRef(new Animated.Value(isOn ? 1 : 0)).current;
  const glow = useRef(new Animated.Value(isOn ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slide, {
        toValue: isOn ? 1 : 0,
        useNativeDriver: true,
        bounciness: 8,
      }),
      Animated.timing(glow, {
        toValue: isOn ? 1 : 0,
        duration: 250,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isOn, slide, glow]);

  const thumbTranslate = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [2, size === 'sm' ? 18 : 22],
  });

  const bgColor = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.bgCardHover, Colors.royalBlue],
  });

  const trackW = size === 'sm' ? 44 : 52;
  const trackH = size === 'sm' ? 24 : 28;
  const thumbSize = size === 'sm' ? 20 : 24;

  return (
    <Pressable onPress={onToggle} hitSlop={8}>
      <Animated.View style={[styles.track, { width: trackW, height: trackH, backgroundColor: bgColor, borderColor: isOn ? Colors.royalBlueLight : Colors.borderDim }]}>
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumbSize,
              height: thumbSize,
              backgroundColor: isOn ? Colors.accent : Colors.silverDark,
              transform: [{ translateX: thumbTranslate }],
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

// ─── Status pill (ON / OFF / GO / STOP / OPEN / BACK) ─────────────────────
interface StatusPillProps {
  label: string;
  active?: boolean;
  variant?: 'on' | 'off' | 'action' | 'back' | 'open';
}

export function StatusPill({ label, active, variant = 'action' }: StatusPillProps) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.15, duration: 120, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
  }, [label, active]);

  const getBg = () => {
    if (variant === 'on') return Colors.onGreen;
    if (variant === 'off') return Colors.offRed;
    if (variant === 'back') return Colors.royalBlue;
    if (variant === 'open') return Colors.royalBlue;
    return Colors.royalBlueLight;
  };

  return (
    <Animated.View style={[styles.pill, { backgroundColor: getBg(), transform: [{ scale }] }]}>
      <Text style={styles.pillText}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: Radius.full,
    borderWidth: 1,
    justifyContent: 'center',
  },
  thumb: {
    borderRadius: Radius.full,
    shadowColor: Colors.accent,
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 4,
  },
  pill: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    minWidth: 44,
    alignItems: 'center',
  },
  pillText: {
    color: Colors.bgDeep,
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
    letterSpacing: 0.8,
  },
});