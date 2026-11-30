import { PageHeader } from "@/components/PageHeader";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HoneycombLayout } from "@/components/HoneycombLayout";
import { Navbar } from "@/components/Navbar";
import { GlowCard } from "@/components/GlowCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Trophy, Clock, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/competitions/")({
  head: () => ({
    meta: [
      { title: "Competitions | CodeRace" },
      { name: "description", content: "Upcoming and live CodeRace championships open to you and your school." },
      { property: "og:title", content: "Competitions | CodeRace" },
      { property: "og:description", content: "Join scheduled multi-school championships on CodeRace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompetitionsList,
});

export function phaseOf(c: { starts_at: string; ends_at: string }, now = Date.now()) {
  if (now < new Date(c.starts_at).getTime()) return "upcoming";
  if (now < new Date(c.ends_at).getTime()) return "live";
  return "ended";
}

function CompetitionsList() {
  const [list, setList] = useState<any[]>([]);
  const [, tick] = useState(0);
  const { user } = useAuth();
  const [mine, setMine] = useState<Record<string, any>>({});
  useEffect(() => {
    if (!user) return;
    supabase.from("competition_submissions").select("competition_id,total_score,submitted_at").eq("user_id", user.id)
      .then(({ data }) => setMine(Object.fromEntries((data || []).map((r) => [r.competition_id, r]))));
  }, [user]);
  useEffect(() => {
    supabase.from("competitions").select("id,title,description,starts_at,ends_at,visibility,status")
      .eq("status", "published").order("starts_at").then(({ data }) => setList(data || []));
    const t = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <HoneycombLayout>
      <Navbar />
      <div className="app-page space-y-5">
        <PageHeader title="Competitions" context="Championships" icon={Trophy} />
        {list.length === 0 && <p className="text-muted-foreground">No competitions announced yet.</p>}
        <div className="grid gap-5 xl:grid-cols-2">{list.map((c) => {
          const p = phaseOf(c);
          const done = mine[c.id]?.submitted_at;
          return (
            <Link key={c.id} to={p === "ended" || done ? "/competition-results/$id" : "/competitions/$id"} params={{ id: c.id }}>
              <GlowCard className="resource-card h-full p-5 hover:border-primary/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-semibold">{c.title}</h2>
                  {done && <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary">Completed · {Number(mine[c.id].total_score)} pts</span>}
                  <span className={`rounded-full px-2 py-0.5 text-xs ${p === "live" ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>
                    {p === "live" ? "Live now" : p === "upcoming" ? "Upcoming" : "Ended"}
                  </span>
                </div>
                {c.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>}
                <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground"><Clock className="h-3 w-3" />
                  {new Date(c.starts_at).toLocaleString()} – {new Date(c.ends_at).toLocaleString()}</p>
                <span className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-primary">{p === "ended" || done ? "View results" : p === "live" ? "Enter competition" : "View competition"}<ArrowUpRight className="h-4 w-4" /></span>
              </GlowCard>
            </Link>
          );
        })}</div>
      </div>
    </HoneycombLayout>
  );
}
