"use client";

import { useState } from "react";
import Link from "next/link";
import { useCreateCommentMutation, useGetCommentsQuery, useGetMeQuery } from "@/lib/api";
import type { Comment as CommentType } from "@/types/api";
import { timeAgo } from "@/lib/format";
import Button from "./Button";

function CommentForm({
  articleId,
  parentId,
  onDone,
  compact,
}: {
  articleId: string;
  parentId?: string;
  onDone?: () => void;
  compact?: boolean;
}) {
  const [createComment, { isLoading }] = useCreateCommentMutation();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setError(null);
    try {
      await createComment({ articleId, content, parentId }).unwrap();
      setContent("");
      onDone?.();
    } catch {
      // Previously an unhandled rejection — the comment silently vanished.
      setError("Imeshindikana kutuma maoni. Jaribu tena.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label className="sr-only" htmlFor={`c-${parentId ?? "root"}`}>
        Maoni yako
      </label>
      <textarea
        id={`c-${parentId ?? "root"}`}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={parentId ? "Andika jibu..." : "Andika maoni yako..."}
        maxLength={2000}
        className="rounded border border-secondary-50 p-2 text-sm focus:border-primary-500 focus:outline-none"
        rows={compact ? 2 : 3}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={isLoading} className="self-end" size={compact ? "sm" : "md"}>
        {parentId ? "Jibu" : "Tuma"}
      </Button>
    </form>
  );
}

function CommentItem({ comment, articleId, canReply }: { comment: CommentType; articleId: string; canReply: boolean }) {
  const [replying, setReplying] = useState(false);
  return (
    <div className="border-l-2 border-secondary-50 pl-3">
      <p className="text-sm">
        <span className="font-semibold text-ink">{comment.user.username}</span>{" "}
        <time dateTime={comment.createdAt} className="text-xs text-secondary-500">
          · {timeAgo(comment.createdAt)}
        </time>
      </p>
      <p className="mt-0.5 whitespace-pre-line text-sm text-secondary-500">{comment.content}</p>
      {canReply && (
        <button
          type="button"
          onClick={() => setReplying((r) => !r)}
          className="mt-1 text-xs font-semibold text-primary-600 hover:underline"
        >
          {replying ? "Ghairi" : "Jibu"}
        </button>
      )}
      {replying && (
        <div className="mt-2">
          <CommentForm articleId={articleId} parentId={comment.id} onDone={() => setReplying(false)} compact />
        </div>
      )}
      {comment.replies.length > 0 && (
        <div className="mt-3 flex flex-col gap-3">
          {comment.replies.map((r) => (
            <CommentItem key={r.id} comment={r} articleId={articleId} canReply={canReply} />
          ))}
        </div>
      )}
    </div>
  );
}

function countAll(list: CommentType[]): number {
  return list.reduce((n, c) => n + 1 + countAll(c.replies), 0);
}

// Client component hydrated under the server-rendered article page —
// comments need interactivity (posting, replies) that a Server Component
// can't provide. Anonymous readers see the thread and a sign-in prompt
// instead of a form that would just fail with 401.
export default function CommentsSection({ articleId }: { articleId: string }) {
  const { data: comments, isLoading } = useGetCommentsQuery(articleId);
  const { data: me } = useGetMeQuery();
  const signedIn = Boolean(me?.user);

  return (
    <section className="mt-10 border-t border-secondary-50 pt-6" aria-labelledby="comments-heading">
      <h2 id="comments-heading" className="font-serif text-lg font-bold text-ink">
        Maoni {comments ? `(${countAll(comments)})` : ""}
      </h2>

      <div className="mt-4">
        {signedIn ? (
          <CommentForm articleId={articleId} />
        ) : (
          <p className="rounded bg-secondary-50/60 px-4 py-3 text-sm text-secondary-500">
            <Link href="/ingia" className="font-semibold text-primary-600 hover:underline">
              Ingia
            </Link>{" "}
            au{" "}
            <Link href="/jiunge" className="font-semibold text-primary-600 hover:underline">
              jisajili
            </Link>{" "}
            ili kutoa maoni.
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {isLoading && <p className="text-sm text-secondary-500">Inapakia maoni...</p>}
        {comments?.map((c) => (
          <CommentItem key={c.id} comment={c} articleId={articleId} canReply={signedIn} />
        ))}
        {comments?.length === 0 && <p className="text-sm text-secondary-500">Bado hakuna maoni. Kuwa wa kwanza!</p>}
      </div>
    </section>
  );
}
