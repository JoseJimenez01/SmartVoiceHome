// src/components/FocusCard.tsx
// src/components/FocusCard.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Radius, Spacing } from '../utils/theme';

interface Props {
  isFocused: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function FocusCard({ isFocused, onPress, children, style }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isFocused ? 1.025 : 1,
      useNativeDriver: true,  // solo scale, compatible con native
      damping: 12,
    }).start();
  }, [isFocused]);

  return (
    <Pressable onPress={onPress}>
      <Animated.View
        style={[
          styles.card,
          style,
          {
            borderColor: isFocused ? Colors.accent : Colors.borderDim,
            backgroundColor: isFocused ? Colors.bgCardHover : Colors.bgCard,
            transform: [{ scale: scaleAnim }],
            elevation: isFocused ? 8 : 2,
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
});