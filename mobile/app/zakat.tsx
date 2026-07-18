import { Redirect } from "expo-router";

/**
 * The Zakat calculator was removed. This file remains only because it can't be
 * auto-deleted here; it now redirects to Explore so /zakat is never a dead end.
 * Safe to delete manually.
 */
export default function RemovedZakat() {
  return <Redirect href="/(tabs)/explore" />;
}
