// App.tsx
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  Pressable,
  Text,
  Animated,
  Platform,
  PermissionsAndroid,
} from 'react-native';

import { AppProvider } from './src/utils/AppContext';
import { Colors, Typography, Spacing, Radius } from './src/utils/theme';
import { VoiceCommand } from './src/utils/voiceCommands';
import { useOnnxVoice } from './src/hooks/useOnnxVoice';
import VoiceTabBar from './src/components/VoiceTabBar';
import DashboardScreen from './src/views/Dashboard';
import DeviceScreen from './src/views/Device';
import RoutineScreen from './src/views/Routine';
import ConfirmScreen from './src/views/Confirm';

type TabKey = 'Dashboard' | 'Device' | 'Routine' | 'Confirm';

// ─── Mic FAB ────────────────────────────────────────────────────────────────
function MicButton({ isListening, onPressIn, onPressOut }: { isListening: boolean; onPressIn: () => void; onPressOut: () => void }) {
  const ring = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(ring, { toValue: 1.5, duration: 900, useNativeDriver: true }),
          Animated.timing(ring, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    } else {
      ring.stopAnimation();
      Animated.timing(ring, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    }
  }, [isListening]);

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} style={styles.micWrapper}>
      {isListening && (
        <Animated.View
          style={[
            styles.micRing,
            { transform: [{ scale: ring }], opacity: ring.interpolate({ inputRange: [1, 1.5], outputRange: [0.6, 0] }) },
          ]}
        />
      )}
      <View style={[styles.micBtn, isListening && styles.micBtnActive]}>
        <Text style={styles.micIcon}>{isListening ? '🎙' : '🎤'}</Text>
      </View>
    </Pressable>
  );
}

// ─── Root App ────────────────────────────────────────────────────────────────
function AppContent() {
  const [activeTab, setActiveTab] = useState<TabKey>('Dashboard');
  const commandHandlerRef = useRef<((cmd: VoiceCommand) => void) | null>(null);

  // Register per-screen command handler
  const registerCommandHandler = useCallback((cb: (cmd: VoiceCommand) => void) => {
    commandHandlerRef.current = cb;
  }, [activeTab]);

  const { isListening, startListening, stopListening } = useOnnxVoice({
    onCommand: (cmd: VoiceCommand) => {
      console.log(`[App] Comando recibido: ${cmd}, handler: ${!!commandHandlerRef.current}`);
      commandHandlerRef.current?.(cmd);
    },
    useOnnxClassifier: true, // Set to true when model file is present
  });

  const toggleListening = useCallback(() => {
    if (isListening) stopListening();
    else startListening();
  }, [isListening, startListening, stopListening]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Permiso de micrófono',
          message: 'La app necesita acceso al micrófono para reconocer comandos de voz.',
          buttonPositive: 'Permitir',
          buttonNegative: 'Cancelar',
        }
      );
    }
  }, []);

  const handleNavigate = useCallback((tab: string) => {
    setActiveTab(tab as TabKey);
  }, []);

  const renderScreen = () => {
    const props = {
      isListening,
      onVoiceCommand: registerCommandHandler,
      onNavigate: handleNavigate,
    };
    switch (activeTab) {
      case 'Dashboard': return <DashboardScreen {...props} />;
      case 'Device': return <DeviceScreen {...props} />;
      case 'Routine': return <RoutineScreen {...props} />;
      case 'Confirm': return <ConfirmScreen {...props} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bgDeep} />
      <View style={styles.phone}>
        {/* Notch / pill */}
        <View style={styles.cameraSpace} />

        {/* Tab bar */}
        <VoiceTabBar activeTab={activeTab} onTabPress={tab => setActiveTab(tab as TabKey)} />

        {/* Screen content */}
        <View style={styles.screen}>
          {renderScreen()}
        </View>

        {/* Floating mic button */}
        <MicButton
          isListening={isListening}
          onPressIn={startListening}
          onPressOut={stopListening}
        />
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone: {
    width: '100%',
    maxWidth: 390,
    flex: 1,
    backgroundColor: Colors.bgDark,
    // Subtle blue gradient via shadow
    shadowColor: Colors.royalBlue,
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 20,
    overflow: 'hidden',
  },
  cameraSpace: {
    height: 36,
  },
  screen: {
    flex: 1,
  },
  micWrapper: {
    position: 'absolute',
    bottom: 120,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micRing: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  micBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.royalBlue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.royalBlueLight,
    shadowColor: Colors.accent,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  micBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accentDim,
  },
  micIcon: {
    fontSize: 22,
  },
});