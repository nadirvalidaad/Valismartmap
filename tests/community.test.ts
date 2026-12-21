import { describe, expect, it } from "vitest";
import {
  EMPTY_COMMUNITY, addComment, addPost, deletePost, detectPersonalContact, isHidden, openReports, parseCommunity, reportTarget, resolveReport,
  serializeCommunity, toggleReaction, visibleComments, visibleFeed, type PostType,
} from "@/features/community/community-store";
import { commentSchema, postSchema, reportSchema } from "@/features/community/schema";
import { SAMPLE_POSTS } from "@/data/mock/community";
import { DEMO_CITIES } from "@/data/mock/demo-data";

let n = 0;
const ctx = { id: () => `i${++n}`, now: () => "2026-12-21T10:00:00.000Z" };
const post = { type: "question" as PostType, title: "Best sweets?", body: "Where?", cityId: "demo-city-meerut" };

describe("community store", () => {
  it("adds posts as 'you' and merges with sample posts, newest first, filterable", () => {
    const db = addPost(EMPTY_COMMUNITY, post, ctx);
    const feed = visibleFeed(db, SAMPLE_POSTS);
    expect(feed).toHaveLength(SAMPLE_POSTS.length + 1);
    expect(feed[0].author).toBe("you");
    expect(visibleFeed(db, SAMPLE_POSTS, { type: "event" }).every((p) => p.type === "event")).toBe(true);
    expect(visibleFeed(db, SAMPLE_POSTS, { cityId: "demo-city-delhi" }).every((p) => p.cityId === "demo-city-delhi")).toBe(true);
    expect(EMPTY_COMMUNITY.posts).toHaveLength(0);
  });

  it("marks every sample post as sample and every sample city as a known demo city", () => {
    const cityIds = new Set(DEMO_CITIES.map((c) => c.id));
    for (const p of SAMPLE_POSTS) {
      expect(p.author).toBe("sample");
      expect(cityIds.has(p.cityId)).toBe(true);
    }
  });

  it("comments and helpful reactions toggle", () => {
    let db = addComment(EMPTY_COMMUNITY, "sample-1", "Try the tutorial near the market.", ctx);
    expect(visibleComments(db, "sample-1")).toHaveLength(1);
    db = toggleReaction(db, "sample-1");
    expect(db.reactions).toEqual(["sample-1"]);
    expect(toggleReaction(db, "sample-1").reactions).toEqual([]);
  });

  it("hides reported content while open, restores on dismiss, keeps hidden on removal", () => {
    const db = reportTarget(EMPTY_COMMUNITY, "post", "sample-1", "spam", ctx);
    expect(isHidden(db, "post", "sample-1")).toBe(true);
    expect(visibleFeed(db, SAMPLE_POSTS).some((p) => p.id === "sample-1")).toBe(false);
    expect(openReports(db)).toHaveLength(1);
    const id = db.reports[0].id;
    const dismissed = resolveReport(db, id, "dismissed");
    expect(isHidden(dismissed, "post", "sample-1")).toBe(false);
    const removed = resolveReport(db, id, "removed");
    expect(isHidden(removed, "post", "sample-1")).toBe(true);
    expect(openReports(removed)).toHaveLength(0);
  });

  it("ignores a duplicate open report on the same target but allows re-reporting after dismissal", () => {
    const once = reportTarget(EMPTY_COMMUNITY, "post", "p", "spam", ctx);
    expect(reportTarget(once, "post", "p", "abuse", ctx).reports).toHaveLength(1);
    const dismissed = resolveReport(once, once.reports[0].id, "dismissed");
    expect(reportTarget(dismissed, "post", "p", "abuse", ctx).reports).toHaveLength(2);
  });

  it("hides a reported comment only", () => {
    let db = addComment(EMPTY_COMMUNITY, "sample-1", "rude", ctx);
    const cid = db.comments[0].id;
    db = reportTarget(db, "comment", cid, "abuse", ctx);
    expect(visibleComments(db, "sample-1")).toHaveLength(0);
    expect(isHidden(db, "post", "sample-1")).toBe(false);
  });

  it("deleting a post removes its comments, reaction and reports", () => {
    let db = addPost(EMPTY_COMMUNITY, post, ctx);
    const id = db.posts[0].id;
    db = toggleReaction(addComment(db, id, "hi", ctx), id);
    db = reportTarget(db, "post", id, "spam", ctx);
    const out = deletePost(db, id);
    expect(out).toMatchObject({ posts: [], comments: [], reactions: [], reports: [] });
  });

  it("round-trips and survives corrupt storage", () => {
    const db = addPost(EMPTY_COMMUNITY, post, ctx);
    expect(parseCommunity(serializeCommunity(db)).posts).toHaveLength(1);
    for (const bad of [null, "{", '{"version":1}', '{"version":2,"posts":[],"comments":[],"reactions":[],"reports":[]}']) expect(parseCommunity(bad)).toBe(EMPTY_COMMUNITY);
  });
});

describe("personal contact warning", () => {
  it("flags phone numbers and emails, not ordinary numbers", () => {
    expect(detectPersonalContact("call me on +91 98765 43210")).toEqual(["phone"]);
    expect(detectPersonalContact("mail asha@example.com")).toEqual(["email"]);
    expect(detectPersonalContact("Meet at 5 pm, 3 people, room 12")).toEqual([]);
  });
});

describe("validation", () => {
  it("requires a date for events only", () => {
    expect(postSchema.safeParse({ ...post, type: "event", eventDate: "" }).success).toBe(false);
    expect(postSchema.safeParse({ ...post, type: "event", eventDate: "2027-01-10" }).success).toBe(true);
    expect(postSchema.safeParse({ ...post, eventDate: "" }).success).toBe(true);
  });
  it("rejects short titles, unknown types and empty comments or reasons", () => {
    expect(postSchema.safeParse({ ...post, title: "ab" }).success).toBe(false);
    expect(postSchema.safeParse({ ...post, type: "ad" }).success).toBe(false);
    expect(commentSchema.safeParse({ text: " " }).success).toBe(false);
    expect(reportSchema.safeParse({ reason: "dislike" }).success).toBe(false);
  });
});
