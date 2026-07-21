import { supabase } from "@/lib/supabase";

export type Role = "learner" | "student" | "scholar";

export interface CommunityProfile {
  id: string;
  display_name: string | null;
  role: Role;
  country: string | null;
  city: string | null;
  headline: string | null;
  bio: string | null;
  specialties: string[] | null;
  is_public: boolean;
  is_private?: boolean;
  avatar_url?: string | null;
}

export interface DM {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  created_at: string;
  read: boolean;
  edited?: boolean;
  type?: string; // 'text' | 'audio'
  media_url?: string | null;
}

export interface Conversation {
  otherId: string;
  other: CommunityProfile | null;
  lastMessage: string;
  lastType?: string;
  lastAt: string;
  fromMe: boolean;
}

async function myId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function getMyProfile(): Promise<CommunityProfile | null> {
  const id = await myId();
  if (!id) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, role, country, city, headline, bio, specialties, is_public, is_private, avatar_url")
    .eq("id", id)
    .single();
  return (data as CommunityProfile) ?? null;
}

export async function updateMyProfile(patch: Partial<CommunityProfile>) {
  const id = await myId();
  if (!id) throw new Error("Not signed in.");
  const { error } = await supabase.from("profiles").update(patch).eq("id", id);
  if (error) throw error;
}

export async function listDirectory(opts: { role?: Role; country?: string } = {}): Promise<CommunityProfile[]> {
  const id = await myId();
  let q = supabase
    .from("profiles")
    .select("id, display_name, role, country, city, headline, bio, specialties, is_public, avatar_url")
    .eq("is_public", true)
    .limit(60);
  if (opts.role) q = q.eq("role", opts.role);
  if (opts.country) q = q.ilike("country", `%${opts.country}%`);
  const { data } = await q;
  return ((data as CommunityProfile[]) ?? [])
    .filter((p) => p.id !== id)
    .sort((a, b) => (a.role === "scholar" ? -1 : 1) - (b.role === "scholar" ? -1 : 1));
}

export async function getThread(otherId: string): Promise<DM[]> {
  const id = await myId();
  if (!id) return [];
  const { data } = await supabase
    .from("dm_messages")
    .select("*")
    .or(`and(sender_id.eq.${id},recipient_id.eq.${otherId}),and(sender_id.eq.${otherId},recipient_id.eq.${id})`)
    .order("created_at", { ascending: true });
  return (data as DM[]) ?? [];
}

export async function sendMessage(otherId: string, content: string): Promise<DM | null> {
  const id = await myId();
  if (!id) throw new Error("Not signed in.");
  const { data, error } = await supabase
    .from("dm_messages")
    .insert({ sender_id: id, recipient_id: otherId, content })
    .select("*")
    .single();
  if (error) throw error;
  return data as DM;
}

export async function sendAudioMessage(otherId: string, mediaUrl: string): Promise<DM | null> {
  const id = await myId();
  if (!id) throw new Error("Not signed in.");
  const { data, error } = await supabase
    .from("dm_messages")
    .insert({ sender_id: id, recipient_id: otherId, content: "", type: "audio", media_url: mediaUrl })
    .select("*")
    .single();
  if (error) throw error;
  return data as DM;
}

export async function sendImageMessage(otherId: string, mediaUrl: string): Promise<DM | null> {
  const id = await myId();
  if (!id) throw new Error("Not signed in.");
  const { data, error } = await supabase
    .from("dm_messages")
    .insert({ sender_id: id, recipient_id: otherId, content: "", type: "image", media_url: mediaUrl })
    .select("*")
    .single();
  if (error) throw error;
  return data as DM;
}

export async function editMessage(id: string, content: string) {
  const { error } = await supabase.from("dm_messages").update({ content, edited: true }).eq("id", id);
  if (error) throw error;
}

export async function deleteMessage(id: string) {
  await supabase.from("dm_messages").delete().eq("id", id);
}

export async function markRead(otherId: string) {
  const id = await myId();
  if (!id) return;
  await supabase.from("dm_messages").update({ read: true }).eq("sender_id", otherId).eq("recipient_id", id).eq("read", false);
}

export async function listConversations(): Promise<Conversation[]> {
  const id = await myId();
  if (!id) return [];
  const { data } = await supabase
    .from("dm_messages")
    .select("*")
    .or(`sender_id.eq.${id},recipient_id.eq.${id}`)
    .order("created_at", { ascending: false })
    .limit(300);
  const msgs = (data as DM[]) ?? [];

  const byOther = new Map<string, DM>();
  for (const m of msgs) {
    const other = m.sender_id === id ? m.recipient_id : m.sender_id;
    if (!byOther.has(other)) byOther.set(other, m);
  }
  const otherIds = [...byOther.keys()];
  if (otherIds.length === 0) return [];

  const { data: profs } = await supabase
    .from("profiles")
    .select("id, display_name, role, country, city, headline, bio, specialties, is_public, avatar_url")
    .in("id", otherIds);
  const pMap = new Map((profs ?? []).map((p: any) => [p.id, p as CommunityProfile]));

  return otherIds.map((oid) => {
    const m = byOther.get(oid)!;
    return {
      otherId: oid,
      other: pMap.get(oid) ?? null,
      lastMessage: m.content,
      lastType: m.type,
      lastAt: m.created_at,
      fromMe: m.sender_id === id,
    };
  });
}

/** Subscribe to messages sent TO me; returns an unsubscribe function. */
export function subscribeIncoming(onMessage: (m: DM) => void): () => void {
  let channel: any;
  let cancelled = false;
  myId().then((id) => {
    if (!id || cancelled) return;
    // Unique channel name per subscription so multiple screens don't collide
    // (adding a callback to an already-subscribed shared channel throws).
    channel = supabase.channel(`dm-in-${id}-${Math.random().toString(36).slice(2)}`);
    channel
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "dm_messages", filter: `recipient_id=eq.${id}` },
        (payload: any) => onMessage(payload.new as DM),
      )
      .subscribe();
  });
  return () => {
    cancelled = true;
    if (channel) supabase.removeChannel(channel);
  };
}
