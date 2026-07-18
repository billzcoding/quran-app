import { useEffect, useState } from "react";
import * as Location from "expo-location";

/**
 * Location → prayer times (Aladhan API) + Qibla bearing.
 *
 * - Uses expo-location, which works on web (browser geolocation) and native.
 * - Falls back to Mecca if permission is denied, so the screen always shows
 *   something meaningful in a demo.
 * - Aladhan is free and needs no API key.
 */

export interface Prayer {
  name: string;
  time: string; // "HH:MM"
  date: Date; // today at that time (local)
  obligatory: boolean;
}

interface PrayerData {
  loading: boolean;
  error: string | null;
  location: string;
  usingFallback: boolean;
  prayers: Prayer[];
  nextIndex: number; // index into prayers of the next obligatory prayer
  qibla: number | null; // degrees from North
  refresh: () => void;
}

const MECCA = { lat: 21.4225, lng: 39.8262, label: "Mecca (default)" };
const ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
const OBLIGATORY = new Set(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]);

function parseTimeToday(hhmm: string): Date {
  const m = /(\d{1,2}):(\d{2})/.exec(hhmm);
  const d = new Date();
  if (m) d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d;
}

/**
 * Great-circle initial bearing from (lat,lng) to the Kaʿbah, in degrees from
 * North. Computed locally so the compass never depends on a network call.
 */
function computeQibla(lat: number, lng: number): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const toDeg = (x: number) => (x * 180) / Math.PI;
  const φ1 = toRad(lat);
  const φ2 = toRad(MECCA.lat);
  const Δλ = toRad(MECCA.lng - lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function usePrayerTimes(): PrayerData {
  const [state, setState] = useState<Omit<PrayerData, "refresh">>({
    loading: true,
    error: null,
    location: "",
    usingFallback: false,
    prayers: [],
    nextIndex: 0,
    qibla: null,
  });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setState((s) => ({ ...s, loading: true, error: null }));

      // 1. Resolve a location (real, else Mecca fallback).
      let lat = MECCA.lat;
      let lng = MECCA.lng;
      let label = MECCA.label;
      let usingFallback = true;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const loc = await Location.getCurrentPositionAsync({});
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
          usingFallback = false;
          label = "Your location";
          // Best-effort city name (works on native; often empty on web).
          try {
            const geo = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
            const g = geo?.[0];
            if (g) label = [g.city || g.subregion, g.country].filter(Boolean).join(", ") || label;
          } catch {
            /* ignore */
          }
        }
      } catch {
        /* denied / unavailable → keep Mecca fallback */
      }

      if (cancelled) return;

      // 2. Fetch prayer times + qibla in parallel.
      try {
        const now = new Date();
        const dateStr = `${String(now.getDate()).padStart(2, "0")}-${String(
          now.getMonth() + 1,
        ).padStart(2, "0")}-${now.getFullYear()}`;

        const timingsRes = await fetch(
          `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${lat}&longitude=${lng}&method=2`,
        ).then((r) => r.json());

        const timings = timingsRes?.data?.timings ?? {};
        const prayers: Prayer[] = ORDER.map((name) => ({
          name,
          time: (timings[name] ?? "--:--").slice(0, 5),
          date: parseTimeToday(timings[name] ?? "00:00"),
          obligatory: OBLIGATORY.has(name),
        }));

        // Next obligatory prayer (first in the future; else tomorrow's Fajr).
        const nowMs = Date.now();
        let nextIndex = prayers.findIndex(
          (p) => p.obligatory && p.date.getTime() > nowMs,
        );
        if (nextIndex === -1) nextIndex = prayers.findIndex((p) => p.name === "Fajr");

        const qibla = computeQibla(lat, lng);

        if (cancelled) return;
        setState({
          loading: false,
          error: null,
          location: label,
          usingFallback,
          prayers,
          nextIndex,
          qibla,
        });
      } catch (e: any) {
        if (!cancelled)
          setState((s) => ({
            ...s,
            loading: false,
            error: "Couldn't load prayer times. Check your connection and try again.",
          }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [nonce]);

  return { ...state, refresh: () => setNonce((n) => n + 1) };
}

/** Format the countdown until a target time as "1h 23m" / "12m". */
export function formatCountdown(target: Date): string {
  let diff = target.getTime() - Date.now();
  if (diff < 0) diff += 24 * 3600 * 1000; // next day (e.g., Fajr)
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
