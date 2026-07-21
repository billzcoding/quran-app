/**
 * seed-community.ts — populate the community with 10 demo users so the feed,
 * directory, and messaging feel alive for a demo.
 *
 * Creates auth users (confirmed), fills their profiles, and adds posts, follows,
 * likes, comments and a few DMs. Prints all login credentials at the end.
 *
 * Requires (scripts/.env):
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   (service-role — admin powers)
 *   MAIN_USER_EMAIL   (optional) — a couple of scholars will DM/follow this user
 *
 * Run:  npm run seed:community
 */
import { createClient } from "@supabase/supabase-js";

const URL = process.env.SUPABASE_URL!;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const MAIN_EMAIL = process.env.MAIN_USER_EMAIL || "";
if (!URL || !KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in scripts/.env");
  process.exit(1);
}
const sb = createClient(URL, KEY, { auth: { persistSession: false } });
const PASSWORD = "QuranChat2026!";

type Role = "scholar" | "student" | "learner";
interface Seed {
  email: string;
  name: string;
  role: Role;
  country: string;
  city: string;
  headline: string;
  bio: string;
  specialties?: string[];
  posts: string[];
}

const USERS: Seed[] = [
  { email: "sh.ahmad@qcdemo.app", name: "Shaykh Ahmad Rahman", role: "scholar", country: "Egypt", city: "Cairo", headline: "Teacher of Tafsir & Arabic", bio: "Studied at Al-Azhar. I love helping people connect with the meanings of the Qur'an.", specialties: ["Tafsir", "Arabic", "Aqeedah"], posts: ["Reflect on Surah Al-Fatiha — the whole relationship between us and Allah is contained in seven verses. 'You alone we worship, and You alone we ask for help.' (1:5)", "A reminder: knowledge without humility is a heavy burden. Seek 'ilm to draw closer to Allah, not to win arguments.", "Whoever memorizes and understands even a short surah has taken a treasure with them for life."] },
  { email: "aisha.noor@qcdemo.app", name: "Ustadha Aisha Noor", role: "scholar", country: "United Kingdom", city: "London", headline: "Tajweed & Seerah instructor", bio: "Passionate about the beauty of recitation and the life of the Prophet ﷺ.", specialties: ["Tajweed", "Seerah", "Women's studies"], posts: ["The Prophet ﷺ said: 'The best of you are those who learn the Qur'an and teach it.' Never underestimate the reward of a single lesson.", "Tajweed tip: give the letter ق its heavy, deep sound from the back of the throat. Slow down — beauty is in the details."] },
  { email: "mufti.bilal@qcdemo.app", name: "Mufti Bilal Khan", role: "scholar", country: "Pakistan", city: "Lahore", headline: "Fiqh & Hadith", bio: "Answering questions with mercy. Always consult a scholar for your specific situation.", specialties: ["Fiqh", "Hadith", "Family matters"], posts: ["Sincere repentance (tawbah) has three parts: stop, regret, and resolve not to return. And Allah's door is always open. (Az-Zumar 39:53)", "Patience isn't passive. It's actively trusting Allah's plan while doing your part."] },
  { email: "yusuf.a@qcdemo.app", name: "Yusuf Adeyemi", role: "student", country: "Nigeria", city: "Lagos", headline: "Studying Qur'an & Tajweed", bio: "On a journey to complete my hifz, insha'Allah. Looking for study partners!", posts: ["Alhamdulillah, completed Juz Amma today! Any tips for staying consistent with revision?", "The morning routine that changed my life: Fajr, then 20 minutes with the Qur'an before anything else."] },
  { email: "fatima.z@qcdemo.app", name: "Fatima Zahra", role: "student", country: "Morocco", city: "Rabat", headline: "Learning Arabic & Tafsir", bio: "Trying to understand the Qur'an in its original language, one word at a time.", posts: ["Learning that 'rahma' (mercy) shares its root with 'rahim' (womb) completely changed how I understand Allah's mercy. SubhanAllah.", "Which translation do you all recommend for a deeper study? I've been using Sahih International."] },
  { email: "omar.f@qcdemo.app", name: "Omar Farooq", role: "student", country: "United States", city: "Chicago", headline: "Reverted 2 years ago, still learning", bio: "Every day is a new lesson. Grateful for this community.", posts: ["Two years since I took my shahada and the Qur'an still amazes me every single day.", "Struggling with consistency in prayer lately. Any brothers want to keep each other accountable?"] },
  { email: "maryam.s@qcdemo.app", name: "Maryam Siddiqui", role: "learner", country: "India", city: "Hyderabad", headline: "Exploring my faith", bio: "Reading a little every day and asking a lot of questions.", posts: ["The ayah of the day feature has become part of my morning. Small habits, big changes.", "Reading about Prophet Yusuf (AS) — such patience through betrayal. What a story of forgiveness."] },
  { email: "hamza.ali@qcdemo.app", name: "Hamza Ali", role: "learner", country: "Turkey", city: "Istanbul", headline: "Curious and learning", bio: "Coming back to the deen after some years away. Bismillah.", posts: ["First time using this app to find prayer times — the qibla compass is so helpful when traveling."] },
  { email: "layla.h@qcdemo.app", name: "Layla Hassan", role: "learner", country: "United Arab Emirates", city: "Dubai", headline: "Daily reflections", bio: "Trying to make dhikr a habit. The tasbih counter helps a lot.", posts: ["'Verily, in the remembrance of Allah do hearts find rest.' (Ar-Ra'd 13:28) — needed this today.", "33x SubhanAllah, 33x Alhamdulillah, 33x Allahu Akbar after every prayer. Simple and powerful."] },
  { email: "imran.m@qcdemo.app", name: "Imran Malik", role: "student", country: "Canada", city: "Toronto", headline: "Weekend Qur'an circle organizer", bio: "Building community, one halaqa at a time.", posts: ["We're starting a weekend tafsir circle. If anyone in Toronto wants to join, reach out!", "The Prophet ﷺ never turned away a sincere question. Ask, learn, grow."] },
];

async function getOrCreateUser(email: string): Promise<string> {
  const { data, error } = await sb.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (data?.user) return data.user.id;
  // Already exists — find the id.
  let page = 1;
  for (;;) {
    const { data: list } = await sb.auth.admin.listUsers({ page, perPage: 200 });
    const found = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (found) return found.id;
    if (!list.users.length || list.users.length < 200) break;
    page++;
  }
  throw new Error(`Could not create or find user ${email}: ${error?.message}`);
}

async function main() {
  console.log("Seeding community…\n");
  const ids: string[] = [];
  const postIds: string[] = [];

  for (const u of USERS) {
    const id = await getOrCreateUser(u.email);
    ids.push(id);
    await sb.from("profiles").update({
      display_name: u.name,
      role: u.role,
      country: u.country,
      city: u.city,
      headline: u.headline,
      bio: u.bio,
      specialties: u.specialties ?? null,
      is_public: true,
      is_private: false,
    }).eq("id", id);

    for (const content of u.posts) {
      const { data } = await sb.from("posts").insert({ author_id: id, content }).select("id").single();
      if (data) postIds.push(data.id);
    }
    console.log(`✓ ${u.name} (${u.email})`);
  }

  // Follows: everyone follows the 3 scholars; scholars follow a few students.
  const scholars = ids.slice(0, 3);
  const rest = ids.slice(3);
  for (const f of ids) for (const s of scholars) if (f !== s) await upsertFollow(f, s);
  for (const s of scholars) for (const r of rest.slice(0, 4)) await upsertFollow(s, r);

  // Likes: each user likes a handful of posts.
  for (const uid of ids) {
    for (const pid of pickRandom(postIds, 6)) {
      await sb.from("post_likes").upsert({ post_id: pid, user_id: uid }, { onConflict: "post_id,user_id" });
    }
  }

  // A couple of comments.
  await sb.from("post_comments").insert([
    { post_id: postIds[0], user_id: ids[4], content: "JazakAllahu khayran, Shaykh. Beautiful reminder." },
    { post_id: postIds[3], user_id: ids[1], content: "MashaAllah Yusuf — try revising right after Fajr, it sticks best." },
  ]);

  // Some DMs between demo users.
  await sb.from("dm_messages").insert([
    { sender_id: ids[3], recipient_id: ids[0], content: "Assalamu alaikum Shaykh, could you recommend a tafsir for beginners?" },
    { sender_id: ids[0], recipient_id: ids[3], content: "Wa alaikum salam! Start with Tafsir al-Muyassar — clear and concise. May Allah bless your studies." },
    { sender_id: ids[5], recipient_id: ids[9], content: "Salam brother, is your Toronto circle open to reverts? I'd love to join." },
  ]);

  // DM + follow the MAIN user, if provided.
  if (MAIN_EMAIL) {
    try {
      const mainId = await findUserId(MAIN_EMAIL);
      if (mainId) {
        await upsertFollow(ids[0], mainId);
        await upsertFollow(ids[1], mainId);
        await sb.from("dm_messages").insert([
          { sender_id: ids[0], recipient_id: mainId, content: "Assalamu alaikum, and welcome to the community! Feel free to ask anything about the Qur'an." },
          { sender_id: ids[1], recipient_id: mainId, content: "Salam! If you'd ever like help with Tajweed, I'm happy to guide you. 😊" },
        ]);
        console.log(`\n✓ Two scholars followed & messaged ${MAIN_EMAIL}`);
      }
    } catch {
      console.log(`\n(!) Couldn't find MAIN_USER_EMAIL ${MAIN_EMAIL} — skipped.`);
    }
  }

  console.log("\n========== DEMO LOGIN CREDENTIALS ==========");
  console.log(`Password for ALL accounts:  ${PASSWORD}\n`);
  USERS.forEach((u) => console.log(`${u.role.padEnd(8)}  ${u.email.padEnd(24)}  ${u.name}`));
  console.log("============================================");
  console.log("\n✅ Community seeded. Reload the app — the feed & directory are now populated.");
}

async function upsertFollow(follower: string, following: string) {
  await sb.from("follows").upsert({ follower_id: follower, following_id: following, status: "accepted" }, { onConflict: "follower_id,following_id" });
}
async function findUserId(email: string): Promise<string | null> {
  let page = 1;
  for (;;) {
    const { data } = await sb.auth.admin.listUsers({ page, perPage: 200 });
    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (found) return found.id;
    if (!data.users.length || data.users.length < 200) return null;
    page++;
  }
}
function pickRandom<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

main().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
