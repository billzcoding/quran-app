import { supabase } from "@/lib/supabase";

export interface Author {
  id: string;
  display_name: string | null;
  role: string;
  headline: string | null;
  is_private: boolean;
  avatar_url?: string | null;
}
export interface FeedPost {
  id: string;
  author_id: string;
  content: string | null;
  media_url: string | null;
  media_type: "image" | "video" | null;
  verse_ref: string | null;
  verse_text: string | null;
  repost_of: string | null;
  created_at: string;
  author: Author | null;
  likeCount: number;
  liked: boolean;
  commentCount: number;
  original?: FeedPost | null;
}

export interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  author: Author | null;
}

async function myId(): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function fetchAuthors(ids: string[]): Promise<Map<string, Author>> {
  if (ids.length === 0) return new Map();
  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, role, headline, is_private, avatar_url")
    .in("id", ids);
  return new Map((data ?? []).map((p: any) => [p.id, p as Author]));
}

/** Attach author + like metadata (no repost expansion). */
async function attachMeta(rows: any[]): Promise<FeedPost[]> {
  const me = await myId();
  const ids = rows.map((r) => r.id);
  const authors = await fetchAuthors([...new Set(rows.map((r) => r.author_id))]);
  const { data: likes } = ids.length
    ? await supabase.from("post_likes").select("post_id, user_id").in("post_id", ids)
    : { data: [] as any[] };
  const counts = new Map<string, number>();
  const mine = new Set<string>();
  (likes ?? []).forEach((l: any) => {
    counts.set(l.post_id, (counts.get(l.post_id) ?? 0) + 1);
    if (l.user_id === me) mine.add(l.post_id);
  });
  const { data: comments } = ids.length
    ? await supabase.from("post_comments").select("post_id").in("post_id", ids)
    : { data: [] as any[] };
  const cCounts = new Map<string, number>();
  (comments ?? []).forEach((c: any) => cCounts.set(c.post_id, (cCounts.get(c.post_id) ?? 0) + 1));
  return rows.map((r) => ({
    ...r,
    author: authors.get(r.author_id) ?? null,
    likeCount: counts.get(r.id) ?? 0,
    liked: mine.has(r.id),
    commentCount: cCounts.get(r.id) ?? 0,
  }));
}

async function withMeta(rows: any[]): Promise<FeedPost[]> {
  const base = await attachMeta(rows);
  const repostIds = [...new Set(base.map((p) => p.repost_of).filter(Boolean))] as string[];
  const originals = new Map<string, FeedPost>();
  if (repostIds.length) {
    const { data: origRows } = await supabase.from("posts").select("*").in("id", repostIds);
    (await attachMeta(origRows ?? [])).forEach((o) => originals.set(o.id, o));
  }
  return base.map((p) => ({ ...p, original: p.repost_of ? originals.get(p.repost_of) ?? null : null }));
}

export async function listFeed(): Promise<FeedPost[]> {
  // RLS already limits to posts I'm allowed to see (mine, public authors, accepted follows).
  const { data } = await supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(60);
  return withMeta(data ?? []);
}

export async function listUserPosts(userId: string): Promise<FeedPost[]> {
  const { data } = await supabase.from("posts").select("*").eq("author_id", userId).order("created_at", { ascending: false });
  return withMeta(data ?? []);
}

export async function createPost(input: {
  content?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  verseRef?: string;
  verseText?: string;
  repostOf?: string;
}) {
  const id = await myId();
  if (!id) throw new Error("Not signed in.");
  const { error } = await supabase.from("posts").insert({
    author_id: id,
    content: input.content || null,
    media_url: input.mediaUrl || null,
    media_type: input.mediaType || null,
    verse_ref: input.verseRef || null,
    verse_text: input.verseText || null,
    repost_of: input.repostOf || null,
  });
  if (error) throw error;
}

/** Repost someone else's post (optionally with your own comment). */
export async function repostPost(original: FeedPost, comment?: string) {
  const me = await myId();
  await createPost({ repostOf: original.id, content: comment });
  if (me && original.author_id !== me) {
    await supabase.from("notifications").insert({ user_id: original.author_id, actor_id: me, type: "repost", post_id: original.id });
  }
}

export async function deletePost(postId: string) {
  await supabase.from("posts").delete().eq("id", postId);
}

export async function getPost(postId: string): Promise<FeedPost | null> {
  const { data } = await supabase.from("posts").select("*").eq("id", postId).single();
  if (!data) return null;
  return (await withMeta([data]))[0] ?? null;
}

export async function listComments(postId: string): Promise<Comment[]> {
  const { data } = await supabase.from("post_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true });
  const rows = data ?? [];
  const authors = await fetchAuthors([...new Set(rows.map((r: any) => r.user_id))]);
  return rows.map((r: any) => ({ ...r, author: authors.get(r.user_id) ?? null }));
}

export async function addComment(post: FeedPost, content: string): Promise<Comment | null> {
  const me = await myId();
  if (!me) throw new Error("Not signed in.");
  const { data } = await supabase.from("post_comments").insert({ post_id: post.id, user_id: me, content }).select("*").single();
  if (me && post.author_id !== me) {
    await supabase.from("notifications").insert({ user_id: post.author_id, actor_id: me, type: "comment", post_id: post.id });
  }
  const authors = await fetchAuthors([me]);
  return data ? { ...(data as any), author: authors.get(me) ?? null } : null;
}

export async function toggleLike(post: FeedPost) {
  const me = await myId();
  if (!me) return;
  if (post.liked) {
    await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", me);
  } else {
    await supabase.from("post_likes").insert({ post_id: post.id, user_id: me });
    if (post.author_id !== me) {
      await supabase.from("notifications").insert({ user_id: post.author_id, actor_id: me, type: "like", post_id: post.id });
    }
  }
}

/** Upload a picked image/video to the public 'media' bucket → returns URL. */
export async function uploadMedia(uri: string, kind: "image" | "video" | "audio"): Promise<string> {
  const me = await myId();
  const resp = await fetch(uri);
  const blob = await resp.blob();
  const ext = (blob.type && blob.type.split("/")[1]) || (kind === "video" ? "mp4" : "jpg");
  const path = `${me}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, blob, { contentType: blob.type || undefined, upsert: false });
  if (error) throw error;
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

// ===== Follow / connect =====
export type FollowState = "none" | "pending" | "accepted";
export interface Relationship {
  state: FollowState;
  isPrivate: boolean;
  followers: number;
  following: number;
}

export async function getRelationship(otherId: string): Promise<Relationship> {
  const me = await myId();
  const [{ data: prof }, { data: mine }, { count: followers }, { count: following }] = await Promise.all([
    supabase.from("profiles").select("is_private").eq("id", otherId).single(),
    supabase.from("follows").select("status").eq("follower_id", me).eq("following_id", otherId).maybeSingle(),
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("following_id", otherId).eq("status", "accepted"),
    supabase.from("follows").select("*", { count: "exact", head: true }).eq("follower_id", otherId).eq("status", "accepted"),
  ]);
  return {
    state: (mine as any)?.status ?? "none",
    isPrivate: (prof as any)?.is_private ?? false,
    followers: followers ?? 0,
    following: following ?? 0,
  };
}

/** Follow (public → accepted) or send connection request (private → pending). */
export async function followUser(otherId: string): Promise<FollowState> {
  const me = await myId();
  if (!me) throw new Error("Not signed in.");
  const { data: prof } = await supabase.from("profiles").select("is_private").eq("id", otherId).single();
  const status: FollowState = (prof as any)?.is_private ? "pending" : "accepted";
  await supabase.from("follows").upsert({ follower_id: me, following_id: otherId, status }, { onConflict: "follower_id,following_id" });
  await supabase.from("notifications").insert({ user_id: otherId, actor_id: me, type: status === "pending" ? "request" : "follow" });
  return status;
}

export async function unfollowUser(otherId: string) {
  const me = await myId();
  await supabase.from("follows").delete().eq("follower_id", me).eq("following_id", otherId);
}

export async function acceptRequest(followerId: string) {
  const me = await myId();
  await supabase.from("follows").update({ status: "accepted" }).eq("follower_id", followerId).eq("following_id", me);
  await supabase.from("notifications").insert({ user_id: followerId, actor_id: me, type: "accept" });
}

// ===== Notifications =====
export interface Notif {
  id: string;
  type: string;
  actor_id: string | null;
  post_id: string | null;
  read: boolean;
  created_at: string;
  actor: Author | null;
}

export async function listNotifications(): Promise<Notif[]> {
  const me = await myId();
  const { data } = await supabase.from("notifications").select("*").eq("user_id", me).order("created_at", { ascending: false }).limit(60);
  const rows = data ?? [];
  const authors = await fetchAuthors([...new Set(rows.map((r: any) => r.actor_id).filter(Boolean))]);
  return rows.map((r: any) => ({ ...r, actor: r.actor_id ? authors.get(r.actor_id) ?? null : null }));
}

export async function markNotificationsRead() {
  const me = await myId();
  await supabase.from("notifications").update({ read: true }).eq("user_id", me).eq("read", false);
}

export async function unreadNotifCount(): Promise<number> {
  const me = await myId();
  const { count } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", me).eq("read", false);
  return count ?? 0;
}
