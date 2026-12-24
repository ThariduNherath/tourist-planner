"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { useToast } from "@/components/Toast";

interface Review { id: string; user_id: string; author: string; rating: number; comment: string | null; created_at: string; }
const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export default function Reviews({ placeId }: { placeId: string }) {
  const supabase = createClient();
  const toast = useToast();
  const [list, setList] = useState<Review[]>([]);
  const [uid, setUid] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase.from("reviews").select("*").eq("place_id", placeId).order("created_at", { ascending: false });
    setList((data as Review[]) ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId]);

  useEffect(() => {
    load();
    supabase.auth.getUser().then(({ data }) => { setUid(data.user?.id ?? null); setEmail(data.user?.email ?? ""); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("reviews").insert({
      place_id: placeId, user_id: uid, author: email.split("@")[0], rating, comment: comment.trim() || null,
    });
    if (error) return toast(error.message.includes("duplicate") ? "You already reviewed this place" : error.message, "err");
    setComment(""); toast("Review added"); load();
  };
  const remove = async (id: string) => {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) return toast(error.message, "err");
    load();
  };

  const avg = list.length ? (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1) : null;

  return (
    <section className="mt-10">
      <h2 className="font-display text-xl text-ink mb-1">Reviews</h2>
      <p className="text-sm text-muted mb-4">{avg ? `★ ${avg} / 5 · ${list.length} review${list.length > 1 ? "s" : ""}` : "No reviews yet."}</p>

      {uid ? (
        <form onSubmit={submit} className="bg-surface border border-border rounded-xl p-4 space-y-2 mb-4">
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="bg-bg border border-border rounded-lg px-3 py-2 text-sm text-ink">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{stars(n)}</option>)}
          </select>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} placeholder="Share your experience (optional)"
            className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-ink placeholder:text-muted" />
          <button className="px-5 py-2 rounded-lg bg-gold text-bg text-sm font-medium hover:bg-gold-hover">Post review</button>
        </form>
      ) : (
        <p className="text-sm text-muted mb-4"><Link href="/account" className="text-gold underline">Sign in</Link> to write a review.</p>
      )}

      <div className="space-y-3">
        {list.map((r) => (
          <div key={r.id} className="bg-surface border border-border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink"><span className="text-gold">{stars(r.rating)}</span> · {r.author}</p>
              {r.user_id === uid && <button onClick={() => remove(r.id)} className="text-xs text-terracotta hover:opacity-70">Delete</button>}
            </div>
            {r.comment && <p className="text-sm text-muted mt-1">{r.comment}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}