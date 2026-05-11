// src/utils/voiceCommands.ts
export type VoiceCommand =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'yes'
  | 'no'
  | 'on'
  | 'off'
  | 'go'
  | 'stop';

export const VOICE_COMMAND_LIST: VoiceCommand[] = [
  'up', 'down', 'left', 'right',
  'yes', 'no',
  'on', 'off',
  'go', 'stop',
];

/**
 * Maps raw speech recognition text to a normalized VoiceCommand.
 * Returns null if no match found.
 */
export function parseVoiceCommand(rawText: string): VoiceCommand | null {
  const normalized = rawText.toLowerCase().trim();

  // Direct matches
  for (const cmd of VOICE_COMMAND_LIST) {
    if (normalized === cmd) return cmd;
  }

  // Fuzzy / contains matches (useful when ASR adds filler words)
  if (normalized.includes('arriba') || normalized.includes('up')) return 'up';
  if (normalized.includes('abajo') || normalized.includes('down')) return 'down';
  if (normalized.includes('izquierda') || normalized.includes('left')) return 'left';
  if (normalized.includes('derecha') || normalized.includes('right')) return 'right';
  if (normalized.includes('sí') || normalized.includes('yes')) return 'yes';
  if (normalized.includes('no')) return 'no';
  if (normalized.includes('encender') || normalized.includes(' on')) return 'on';
  if (normalized.includes('apagar') || normalized.includes(' off')) return 'off';
  if (normalized.includes('ir') || normalized.includes('go')) return 'go';
  if (normalized.includes('parar') || normalized.includes('stop')) return 'stop';

  return null;
}

/**
 * Describes each command for the user-facing hint bar.
 */
export const COMMAND_HINTS: Record<string, string> = {
  dashboard: 'up/down/left/right move focus • yes opens card',
  device: 'on/off control device • yes confirms action • no returns',
  routine: 'up/down move • go activates • stop interrupts',
  confirm: 'yes executes action • no cancels and goes back',
};