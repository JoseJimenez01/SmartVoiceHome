// src/hooks/useOnnxVoice.ts
import { useEffect, useRef, useCallback, useState } from 'react';
import { VoiceCommand } from '../utils/voiceCommands';
import { Buffer } from 'buffer';

// ─── Labels del modelo (orden exacto del labels.json) ───────────────────────
const IDX_TO_LABEL: VoiceCommand[] = [
  'yes', 'no', 'up', 'down', 'left', 'right', 'on', 'off', 'stop', 'go'
];

// ─── Config del modelo (preprocessing_config.json) ──────────────────────────
const SAMPLE_RATE     = 16000;
const NUM_SAMPLES     = 16000; // 1 segundo de audio
const INPUT_NAME      = 'waveform';
const OUTPUT_NAME     = 'output';
const CONFIDENCE_THRESHOLD = 0.20;

// ─── Imports con guard ───────────────────────────────────────────────────────
let InferenceSession: any = null;
let Tensor: any = null;
try {
  const ort = require('onnxruntime-react-native');
  InferenceSession = ort.InferenceSession;
  Tensor = ort.Tensor;
} catch {
  console.warn('[useOnnxVoice] onnxruntime-react-native no disponible.');
}

let AudioRecord: any = null;
try {
  AudioRecord = require('react-native-audio-record').default;
} catch {
  console.warn('[useOnnxVoice] react-native-audio-record no disponible.');
}

// ─── Tipos ───────────────────────────────────────────────────────────────────

export interface UseOnnxVoiceOptions {
  onCommand: (cmd: VoiceCommand) => void;
  onListeningChange?: (listening: boolean) => void;
  onError?: (err: string) => void;
  useOnnxClassifier?: boolean;
}

export interface UseOnnxVoiceReturn {
  isListening: boolean;
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  onnxReady: boolean;
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useOnnxVoice({
  onCommand,
  onListeningChange,
  onError,
  useOnnxClassifier = false,
}: UseOnnxVoiceOptions): UseOnnxVoiceReturn {
  const [isListening, setIsListening] = useState(false);
  const [onnxReady, setOnnxReady] = useState(false);
  const sessionRef = useRef<any>(null);
  const audioBufferRef = useRef<number[]>([]);
  const intervalRef = useRef<any>(null);

  // ── Cargar modelo ONNX ───────────────────────────────────────────────────
  useEffect(() => {
    if (!useOnnxClassifier || !InferenceSession) return;
    let mounted = true;
    (async () => {
      try {
        // Copiar modelo desde assets a directorio accesible
        const RNFS = require('react-native-fs');
        const destPath = `${RNFS.DocumentDirectoryPath}/best_voice_command_model.onnx`;
        const exists = await RNFS.exists(destPath);
        if (!exists) {
          await RNFS.copyFileAssets('best_voice_command_model.onnx', destPath);
          console.log('[ONNX] Modelo copiado a:', destPath);
        } else {
          console.log('[ONNX] Modelo ya existe en:', destPath);
        }

        console.log('[ONNX] Intentando crear sesión...');
        const session = await InferenceSession.create(destPath, {
          executionProviders: ['cpu'],
        });
        console.log('[ONNX] Sesión creada exitosamente');
        if (mounted) {
          sessionRef.current = session;
          setOnnxReady(true);
          console.log('[ONNX] Modelo listo para inferencia.');
        }
      } catch (err) {
        console.warn('[useOnnxVoice] No se pudo cargar el modelo:', JSON.stringify(err), String(err));
      }
    })();
    return () => { mounted = false; };
  }, [useOnnxClassifier]);

  // ── Inferencia ───────────────────────────────────────────────────────────
  const runInference = useCallback(async (pcm: Float32Array) => {
    if (!sessionRef.current || !Tensor) return;
    try {
      console.log(`[ONNX] PCM stats: min=${Math.min(...Array.from(pcm)).toFixed(3)} max=${Math.max(...Array.from(pcm)).toFixed(3)}`);

      const inputTensor = new Tensor('float32', pcm, [1, NUM_SAMPLES]);
      const results = await sessionRef.current.run({ [INPUT_NAME]: inputTensor });
      const outputData: Float32Array = results[OUTPUT_NAME]?.data;
      if (!outputData) return;

      const max = Math.max(...outputData);
      const exps = Array.from(outputData).map(v => Math.exp(v - max));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map(v => v / sum);

      const maxIdx = probs.indexOf(Math.max(...probs));
      const confidence = probs[maxIdx];

      console.log(`[ONNX] probs: ${Array.from(probs).map((p,i) => `${IDX_TO_LABEL[i]}:${(p*100).toFixed(0)}%`).join(' ')}`);
      console.log(`[ONNX] ${IDX_TO_LABEL[maxIdx]} (${(confidence * 100).toFixed(1)}%)`);

      if (confidence >= CONFIDENCE_THRESHOLD) {
        console.log(`[ONNX] Comando disparado: ${IDX_TO_LABEL[maxIdx]}`);
        onCommand(IDX_TO_LABEL[maxIdx]);
      } else {
        console.log(`[ONNX] Confianza baja (${(confidence*100).toFixed(1)}%), ignorado`);
      }
    } catch (err) {
      console.error('[ONNX inference error]', err);
    }
  }, [onCommand]);

  // ── Iniciar grabación ────────────────────────────────────────────────────
  const startListening = useCallback(async () => {
    if (!AudioRecord) {
      console.warn('[useOnnxVoice] AudioRecord no disponible.');
      return;
    }
    console.log('[Audio] Iniciando grabación...');
    audioBufferRef.current = [];
    AudioRecord.init({
      sampleRate: SAMPLE_RATE,
      channels: 1,
      bitsPerSample: 16,
      wavFile: 'voice_input.wav',
    });
    AudioRecord.on('data', (data: string) => {
      const bytes = Buffer.from(data, 'base64');
      const samples = new Int16Array(bytes.buffer);
      const maxSample = Math.max(...Array.from(samples).map(Math.abs));
      if (audioBufferRef.current.length < 512)
        console.log(`[Audio] maxAmplitud=${maxSample} (${(maxSample/32768*100).toFixed(1)}%)`);
      for (let i = 0; i < samples.length; i++) {
        audioBufferRef.current.push(samples[i] / 32768.0);
      }
    });
    await AudioRecord.start();
    setIsListening(true);
    onListeningChange?.(true);

  }, [onListeningChange]);

  // ── Detener y procesar ───────────────────────────────────────────────────
  const stopListening = useCallback(async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (!AudioRecord) return;
    await AudioRecord.stop();
    setIsListening(false);
    onListeningChange?.(false);

    const raw = audioBufferRef.current;
    if (raw.length > 0) {
      const pcm = new Float32Array(NUM_SAMPLES);
      for (let i = 0; i < NUM_SAMPLES; i++) pcm[i] = raw[i] ?? 0;

      //-------------------------------- Bloque para amplificar audio --------------------------------, eliminar si hace falta
      // Amplificar audio
      const GAIN = 20.0; // factor de amplificación
      let maxAmp = 0;
      for (let i = 0; i < pcm.length; i++) if (Math.abs(pcm[i]) > maxAmp) maxAmp = Math.abs(pcm[i]);
      console.log(`[Audio] Amplitud antes: ${(maxAmp * 100).toFixed(1)}%`);

      if (maxAmp > 0) {
        // Normalizar primero al máximo posible
        const normalizedGain = Math.min(GAIN, 0.99 / maxAmp);
        for (let i = 0; i < pcm.length; i++) pcm[i] = pcm[i] * normalizedGain;
      }

      const maxAmpAfter = Math.max(...Array.from(pcm).map(Math.abs));
      console.log(`[Audio] Amplitud después: ${(maxAmpAfter * 100).toFixed(1)}%`);
      //-------------------------------- Termina Bloque ----------------------------------------------
      if (useOnnxClassifier && sessionRef.current) {
        await runInference(pcm);
      }
    }

  }, [onListeningChange, runInference, useOnnxClassifier]);

  return { isListening, startListening, stopListening, onnxReady };
}