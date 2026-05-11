// src/utils/AppContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface DeviceState {
  id: string;
  name: string;
  description: string;
  isOn: boolean;
  brightness?: number;
}

export interface RoutineState {
  id: string;
  name: string;
  description: string;
  isRunning: boolean;
  action: string;
}

export interface AppContextType {
  devices: DeviceState[];
  routines: RoutineState[];
  pendingConfirm: { message: string; onConfirm: () => void } | null;
  toggleDevice: (id: string) => void;
  setDeviceOn: (id: string, on: boolean) => void;
  toggleRoutine: (id: string) => void;
  requestConfirm: (message: string, onConfirm: () => void) => void;
  cancelConfirm: () => void;
  executeConfirm: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const INITIAL_DEVICES: DeviceState[] = [
  { id: 'lights', name: 'Living Room Lights', description: 'Living room and bedroom lights', isOn: true },
  { id: 'fan', name: 'Fan', description: 'Air circulation and comfort mode', isOn: false },
  { id: 'tv', name: 'TV', description: 'Media and ambient screen', isOn: false },
];

const INITIAL_ROUTINES: RoutineState[] = [
  { id: 'study', name: 'Study Mode', description: 'Desk light on, fan low, notifications muted.', isRunning: true, action: 'GO' },
  { id: 'night', name: 'Night Mode', description: 'Warm lights, TV off, reduced brightness.', isRunning: false, action: 'STOP' },
  { id: 'welcome', name: 'Welcome Home', description: 'Lights on and ambient music prepared.', isRunning: false, action: 'GO' },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [devices, setDevices] = useState<DeviceState[]>(INITIAL_DEVICES);
  const [routines, setRoutines] = useState<RoutineState[]>(INITIAL_ROUTINES);
  const [pendingConfirm, setPendingConfirm] = useState<AppContextType['pendingConfirm']>(null);

  const toggleDevice = (id: string) =>
    setDevices(prev => prev.map(d => d.id === id ? { ...d, isOn: !d.isOn } : d));

  const setDeviceOn = (id: string, on: boolean) =>
    setDevices(prev => prev.map(d => d.id === id ? { ...d, isOn: on } : d));

  const toggleRoutine = (id: string) =>
    setRoutines(prev => prev.map(r => r.id === id ? { ...r, isRunning: !r.isRunning } : r));

  const requestConfirm = (message: string, onConfirm: () => void) =>
    setPendingConfirm({ message, onConfirm });

  const cancelConfirm = () => setPendingConfirm(null);

  const executeConfirm = () => {
    pendingConfirm?.onConfirm();
    setPendingConfirm(null);
  };

  return (
    <AppContext.Provider value={{
      devices, routines, pendingConfirm,
      toggleDevice, setDeviceOn, toggleRoutine,
      requestConfirm, cancelConfirm, executeConfirm,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}