import { Redirect } from "expo-router";

/**
 * DEPRECATED FILE — please delete `app/quiz.tsx`.
 *
 * The knowledge quiz now lives at `app/trivia.tsx` (route `/trivia`). This file
 * only exists because it can't be auto-removed here; it collides with the
 * onboarding personalization quiz at `app/(onboarding)/quiz.tsx` (both resolve
 * to `/quiz`). Deleting this file removes the collision.
 */
export default function DeprecatedQuiz() {
  return <Redirect href="/trivia" />;
}
