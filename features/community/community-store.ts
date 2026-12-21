import type { Ctx } from "@/lib/local/store";

export const POST_TYPES = [
  { id: "question", label: "Question" },
  { id: "recommendation", label: "Recommendation" },
  { id: "event", label: "Event" },
  { id: "lost_found", label: "Lost & found" },
  { id: "issue", label: "Local issue" },
] as const;
export type PostType = (typeof POST_TYPES)[number]["id"];

export const REPORT_REASONS = [
  { id: "spam", label: "Spam or advertising" },
  { id: "abuse", label: "Abusive or hateful" },
  { id: "personal_info", label: "Shares personal information" },
  { id: "misleading", label: "Misleading or false" },
  { id: "other", label: "Something else" },
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number]["id"];

export interface Post {
  id: string;
  type: PostType;
  title: string;
  body: string;
  cityId: string;
  createdAt: string;
  /** YYYY-MM-DD, only for events. */
  eventDate?: string;
  author: "you" | "sample";
}
export interface Comment { id: string; postId: string; text: string; createdAt: string }
export type ReportStatus = "open" | "dismissed" | "removed";
export interface Report {
  id: string;
  targetKind: "post" | "comment";
  targetId: string;
  reason: ReportReason;
  createdAt: string;
  status: ReportStatus;
}

/** Device-local community state. Sample posts live in data/mock and are merged at read time. */
export interface CommunityDb {
  version: 1;
  posts: Post[];
  comments: Comment[];
  /** Post ids the user marked helpful. */
  reactions: string[];
  reports: Report[];
}

export const COMMUNITY_KEY = "vali.community.v1";
export const EMPTY_COMMUNITY: CommunityDb = Object.freeze({ version: 1, posts: [], comments: [], reactions: [], reports: [] }) as CommunityDb;

export function parseCommunity(raw: string | null): CommunityDb {
  if (!raw) return EMPTY_COMMUNITY;
  try {
    const v = JSON.parse(raw) as Partial<CommunityDb>;
    if (v?.version !== 1 || ![v.posts, v.comments, v.reactions, v.reports].every(Array.isArray)) return EMPTY_COMMUNITY;
    return v as CommunityDb;
  } catch {
    return EMPTY_COMMUNITY;
  }
}
export const serializeCommunity = (db: CommunityDb) => JSON.stringify(db);

export interface NewPost { type: PostType; title: string; body: string; cityId: string; eventDate?: string }

export function addPost(db: CommunityDb, input: NewPost, ctx: Ctx): CommunityDb {
  const post: Post = { id: `post-${ctx.id()}`, ...input, createdAt: ctx.now(), author: "you" };
  return { ...db, posts: [post, ...db.posts] };
}

export function deletePost(db: CommunityDb, id: string): CommunityDb {
  return {
    ...db,
    posts: db.posts.filter((p) => p.id !== id),
    comments: db.comments.filter((c) => c.postId !== id),
    reactions: db.reactions.filter((r) => r !== id),
    reports: db.reports.filter((r) => !(r.targetKind === "post" && r.targetId === id)),
  };
}

export function addComment(db: CommunityDb, postId: string, text: string, ctx: Ctx): CommunityDb {
  return { ...db, comments: [...db.comments, { id: `comment-${ctx.id()}`, postId, text, createdAt: ctx.now() }] };
}

export function toggleReaction(db: CommunityDb, postId: string): CommunityDb {
  return { ...db, reactions: db.reactions.includes(postId) ? db.reactions.filter((r) => r !== postId) : [...db.reactions, postId] };
}

/** One open report per target; reporting again is a no-op. */
export function reportTarget(db: CommunityDb, kind: Report["targetKind"], targetId: string, reason: ReportReason, ctx: Ctx): CommunityDb {
  if (db.reports.some((r) => r.targetKind === kind && r.targetId === targetId && r.status === "open")) return db;
  return { ...db, reports: [{ id: `report-${ctx.id()}`, targetKind: kind, targetId, reason, createdAt: ctx.now(), status: "open" }, ...db.reports] };
}

export function resolveReport(db: CommunityDb, reportId: string, status: "dismissed" | "removed"): CommunityDb {
  return { ...db, reports: db.reports.map((r) => (r.id === reportId ? { ...r, status } : r)) };
}

// ---- selectors ----
/** Content is hidden while a report on it is open or once a moderator removed it. */
export function isHidden(db: CommunityDb, kind: Report["targetKind"], id: string): boolean {
  return db.reports.some((r) => r.targetKind === kind && r.targetId === id && (r.status === "open" || r.status === "removed"));
}

export function visibleFeed(db: CommunityDb, samples: Post[], filter: { type?: PostType; cityId?: string } = {}): Post[] {
  return [...db.posts, ...samples]
    .filter((p) => !isHidden(db, "post", p.id))
    .filter((p) => !filter.type || p.type === filter.type)
    .filter((p) => !filter.cityId || p.cityId === filter.cityId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const visibleComments = (db: CommunityDb, postId: string): Comment[] =>
  db.comments.filter((c) => c.postId === postId && !isHidden(db, "comment", c.id));

export const openReports = (db: CommunityDb): Report[] => db.reports.filter((r) => r.status === "open");

/** Flags text that appears to contain a phone number or email, so the author can reconsider. Never blocks. */
export function detectPersonalContact(text: string): Array<"phone" | "email"> {
  const found: Array<"phone" | "email"> = [];
  if (/(?:\+?\d[\s-]?){8,}/.test(text)) found.push("phone");
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(text)) found.push("email");
  return found;
}
