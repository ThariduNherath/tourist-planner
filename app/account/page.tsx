"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase";
import { usePlaces } from "@/components/DataContext";
import { usePlan, type Item } from "@/components/PlanContext";
import { useToast } from "@/components/Toast";

interface Saved { id: string; name: string; items: Item[]; created_at: string; }
const inp = "w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-gold";

export default function AccountPage() {
  const supabase = createClient();
  const toast = useToast();
  const { places } = usePlaces();
  const { items, replace } = usePlan();
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [plans, setPlans] = useState<Saved[]>([]);
  const [favs, setFavs] = useState<string[]>([]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {   // RLS නිසා තමන්ගේ rows පමණක් එනවා
    const p = await supabase.from("saved_plans").select("*").order("created_at", { ascending: false });
    setPlans((p.data as Saved[]) ?? []);
    const f = await supabase.from("favourites").select("place_id");
    setFavs((f.data ?? []).map((r: { place_id: string }) => r.place_id));
  };
  useEffect(() => {
    if (user) load(); else { setPlans([]); setFavs([]); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    if (error) return toast(error.message, "err");
    toast(mode === "in" ? "Signed in" : "Account created");
  };
  const save = async () => {
    if (!items.length) return toast("Your plan is empty", "err");
    const { error } = await supabase.from("saved_plans").insert({ user_id: user!.id, name: name.trim() || "My plan", items });
    if (error) return toast(error.message, "err");
    setName(""); toast("Plan saved"); load();
  };
  const del = async (id: string) => {
    const { error } = await supabase.from("saved_plans").delete().eq("id", id);
    if (error) return toast(error.message, "err");
    load();
  };

  if (!user)
    return (
      <form onSubmit={submit} className="max-w-sm mx-auto mt-6 bg-surface border border-border rounded-xl p-6 space-y-3 animate-fade-up">
        <h1 className="font-display text-2xl text-ink">{mode === "in" ? "Sign in" : "Create account"}</h1>
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inp} />
        <input type="password" required minLength={6} placeholder="Password (min 6)" value={password} onChange={(e) => setPassword(e.target.value)} className={inp} />
        <button className="w-full bg-gold text-bg rounded-lg py-2 text-sm font-medium hover:bg-gold-hover">{mode === "in" ? "Sign in" : "Sign up"}</button>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-xs text-muted hover:text-gold">
          {mode === "in" ? "No account? Sign up" : "Have an account? Sign in"}
        </button>
      </form>
    );

  const favPlaces = places.filter((p) => favs.includes(p.id));
  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink">My account</h1>
          <p className="text-xs font-mono text-muted mt-1">{user.email}</p>
        </div>
        <button onClick={() => supabase.auth.signOut()} className="text-sm text-terracotta hover:opacity-70">Sign out</button>
      </div>

      <section className="bg-surface border border-border rounded-xl p-4">
        <h2 className="font-display text-lg text-ink mb-3">Save current plan ({items.length} stops)</h2>
        <div className="flex gap-2">
          <input placeholder="Plan name" value={name} onChange={(e) => setName(e.target.value)} className={inp} />
          <button onClick={save} className="px-5 rounded-lg bg-gold text-bg text-sm font-medium hover:bg-gold-hover">Save</button>
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-ink mb-3">Saved plans</h2>
        {plans.length === 0 && <p className="text-muted text-sm">No saved plans yet.</p>}
        <div className="space-y-2">
          {plans.map((p) => (
            <div key={p.id} className="bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-ink">{p.name}</p>
                <p className="text-xs font-mono text-muted">{p.items.length} stops · {new Date(p.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-4 text-xs font-medium">
                <Link href="/plan" onClick={() => { replace(p.items); toast("Plan loaded"); }} className="text-gold hover:text-gold-hover">Load</Link>
                <button onClick={() => del(p.id)} className="text-terracotta hover:opacity-70">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-ink mb-3">Favourite places</h2>
        {favPlaces.length === 0 && <p className="text-muted text-sm">Use "Save place" on a place page.</p>}
        <div className="flex flex-wrap gap-2">
          {favPlaces.map((p) => (
            <Link key={p.id} href={`/places/${p.id}`} className="px-3 py-1.5 rounded-full bg-surface border border-border text-sm text-ink hover:border-gold">{p.name}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}