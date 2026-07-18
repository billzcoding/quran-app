import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, Pressable, ActivityIndicator, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";

interface Mosque {
  id: number;
  name: string;
  lat: number;
  lng: number;
  distance: number; // km
}

function haversine(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export default function Mosques() {
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission is needed to find nearby mosques.");
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const { latitude: lat, longitude: lng } = loc.coords;

      // Free OpenStreetMap Overpass query — no API key, no cost.
      const query = `[out:json][timeout:25];(node["amenity"="place_of_worship"]["religion"="muslim"](around:6000,${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:6000,${lat},${lng}););out center 40;`;
      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: query,
      }).then((r) => r.json());

      const items: Mosque[] = (res.elements ?? [])
        .map((el: any) => {
          const eLat = el.lat ?? el.center?.lat;
          const eLng = el.lon ?? el.center?.lon;
          if (eLat == null || eLng == null) return null;
          return {
            id: el.id,
            name: el.tags?.name || "Mosque / Masjid",
            lat: eLat,
            lng: eLng,
            distance: haversine(lat, lng, eLat, eLng),
          };
        })
        .filter(Boolean)
        .sort((a: Mosque, b: Mosque) => a.distance - b.distance)
        .slice(0, 25);

      setMosques(items);
      if (items.length === 0) setError("No mosques found nearby. Try again later.");
    } catch {
      setError("Couldn't load nearby mosques. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const directions = (m: Mosque) =>
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Nearby Mosques" subtitle="Find masjids around you" rightIcon="refresh" onRightPress={load} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["2xl"] }} />
        ) : error ? (
          <View style={{ alignItems: "center", marginTop: spacing["2xl"] }}>
            <Ionicons name="location-outline" size={44} color={colors.textFaint} />
            <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
              {error}
            </Text>
          </View>
        ) : (
          mosques.map((m) => (
            <View key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
              <View style={{ width: 42, height: 42, borderRadius: radius.full, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="business" size={20} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" numberOfLines={1}>
                  {m.name}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {m.distance < 1 ? `${Math.round(m.distance * 1000)} m` : `${m.distance.toFixed(1)} km`} away
                </Text>
              </View>
              <Pressable onPress={() => directions(m)} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
                <Ionicons name="navigate" size={14} color={colors.gold} />
                <Text variant="caption" color={colors.gold}>
                  Directions
                </Text>
              </Pressable>
            </View>
          ))
        )}
        <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.md, paddingHorizontal: spacing.sm }}>
          <Ionicons name="information-circle-outline" size={14} color={colors.textFaint} />
          <Text variant="caption" color={colors.textFaint} style={{ flex: 1 }}>
            Data from OpenStreetMap — free and community-maintained. No paid API required.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
