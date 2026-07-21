import { useRef, useState } from "react";
import { Platform } from "react-native";
import { Audio } from "expo-av";

/**
 * Cross-platform voice recorder.
 * Web: MediaRecorder (getUserMedia). Native: expo-av Audio.Recording.
 * `stop()` resolves to a local uri you can upload, or null if nothing recorded.
 */
export function useVoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<any>(null);

  // web
  const mediaRecRef = useRef<any>(null);
  const chunksRef = useRef<any[]>([]);
  // native
  const recRef = useRef<Audio.Recording | null>(null);

  const tick = () => {
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  };
  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const start = async (): Promise<boolean> => {
    try {
      if (Platform.OS === "web") {
        const stream = await (navigator as any).mediaDevices.getUserMedia({ audio: true });
        const mr = new (window as any).MediaRecorder(stream);
        chunksRef.current = [];
        mr.ondataavailable = (e: any) => e.data.size > 0 && chunksRef.current.push(e.data);
        mr.start();
        mediaRecRef.current = mr;
      } else {
        await Audio.requestPermissionsAsync();
        await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
        const rec = new Audio.Recording();
        await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        await rec.startAsync();
        recRef.current = rec;
      }
      setRecording(true);
      tick();
      return true;
    } catch {
      return false;
    }
  };

  const stop = async (): Promise<string | null> => {
    stopTimer();
    setRecording(false);
    try {
      if (Platform.OS === "web") {
        const mr = mediaRecRef.current;
        if (!mr) return null;
        const uri: string = await new Promise((resolve) => {
          mr.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
            resolve(URL.createObjectURL(blob));
          };
          mr.stop();
          mr.stream?.getTracks?.().forEach((t: any) => t.stop());
        });
        mediaRecRef.current = null;
        return uri;
      } else {
        const rec = recRef.current;
        if (!rec) return null;
        await rec.stopAndUnloadAsync();
        const uri = rec.getURI();
        recRef.current = null;
        return uri ?? null;
      }
    } catch {
      return null;
    }
  };

  const cancel = async () => {
    stopTimer();
    setRecording(false);
    try {
      if (Platform.OS === "web") {
        mediaRecRef.current?.stop?.();
        mediaRecRef.current?.stream?.getTracks?.().forEach((t: any) => t.stop());
        mediaRecRef.current = null;
      } else {
        await recRef.current?.stopAndUnloadAsync();
        recRef.current = null;
      }
    } catch {}
  };

  return { recording, elapsed, start, stop, cancel };
}

export const fmtElapsed = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
