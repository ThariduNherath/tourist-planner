"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useToast } from "@/components/Toast";

export default function FavouriteButton({ placeId }: { placeId: string }) {
  const supabase = createClient();
  const toast = useToast();
  const [uid, setUid] = useState<string | null>(null);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      setUid(data.user?.id ?? null);
      if (data.user) {
        const r = await supabase.from("favourites").select("place_id").eq("place_id", placeId).maybeSingle();
        setFav(!!r.data);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId]);

  const toggle = async () => {
    if (!uid) return toast("Sign in on the Account page to save favourites", "err");
    const r = fav
      ? await supabase.from("favourites").delete().eq("place_id", placeId).eq("user_id", uid)
      : await supabase.from("favourites").insert({ user_id: uid, place_id: placeId });
    if (r.error) return toast(r.error.message, "err");
    setFav(!fav);
  };

  return (
    <button onClick={toggle} className="px-6 py-2.5 rounded-lg text-sm font-medium border border-border text-ink hover:border-gold transition-colors">
      {fav ? "♥ Saved" : "♡ Save place"}
    </button>
  );
}