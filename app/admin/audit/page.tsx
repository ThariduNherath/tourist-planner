"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";

interface Row { id: number; email: string | null; action: string; place_name: string | null; created_at: string; }
const tone: Record<string, string> = { INSERT: "text-jade-light", UPDATE: "text-gold", DELETE: "text-terracotta" };

export default function AuditPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("Loading...");

  useEffect(() => {
    createClient().from("audit_log").select("id,email,action,place_name,created_at")
      .order("created_at", { ascending: false }).limit(100)
      .then(({ data, error }) => {
        if (error) return setMsg(error.message);
        setRows(data as Row[]);
        setMsg(data && data.length ? "" : "No changes recorded yet.");
      });
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl text-ink">Audit log</h1>
        <Link href="/admin/dashboard" className="text-sm text-gold hover:text-gold-hover">← Dashboard</Link>
      </div>
      {msg && <p className="text-muted text-sm">{msg}</p>}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="max-h-[560px] overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="sticky top-0 bg-surface2 text-muted text-xs font-mono uppercase">
              <tr><th className="px-4 py-3">When</th><th className="px-3 py-3">Admin</th><th className="px-3 py-3">Action</th><th className="px-3 py-3">Place</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-4 py-3 font-mono text-xs text-muted whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="px-3 py-3 text-ink">{r.email ?? "—"}</td>
                  <td className={`px-3 py-3 font-mono text-xs ${tone[r.action] ?? ""}`}>{r.action}</td>
                  <td className="px-3 py-3 text-ink">{r.place_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}