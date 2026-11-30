import { PageHeader } from "@/components/PageHeader";
import { PageSkeleton } from "@/components/PageSkeleton";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { HoneycombLayout } from "@/components/HoneycombLayout";
import { Navbar } from "@/components/Navbar";
import { GlowCard } from "@/components/GlowCard";
import { Button } from "@/components/ui/button";
import { BookOpen, Bookmark, Search, Sparkles, Book, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/learn/")({
  validateSearch: (s: Record<string, unknown>): { tab?: "flashcards" | "lessons" } => ({
    tab: (s.tab as "flashcards" | "lessons" | undefined) || undefined,
  }),
  component: LearnerDashboard,
});

interface FlashSet {
  id: string;
  title: string;
  description: string | null;
  subject: string | null;
  card_count: number;
  saved: boolean;
}

function LearnerDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { isSetter, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();
  const { tab = "flashcards" } = Route.useSearch();
  const [sets, setSets] = useState<FlashSet[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/login" });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    if (!roleLoading && isSetter) {
      navigate({ to: "/dashboard" });
      return;
    }
    loadSets();
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, roleLoading, isSetter]);

  const loadSets = async () => {
    setLoading(true);
    const { data: setsData } = await supabase
      .from("flashcard_sets")
      .select("id, title, description, subject")
      .eq("is_public", true)
      .order("created_at", { ascending: false });

    const { data: savedData } = await supabase
      .from("learner_saved_sets")
      .select("set_id")
      .eq("user_id", user!.id);
    const savedIds = new Set((savedData || []).map((s) => s.set_id));

    const enriched = await Promise.all(
      (setsData || []).map(async (s) => {
        const { count } = await supabase
          .from("flashcards")
          .select("*", { count: "exact", head: true })
          .eq("set_id", s.id);
        return { ...s, card_count: count || 0, saved: savedIds.has(s.id) };
      })
    );
    setSets(enriched);
    setLoading(false);
  };

  const loadCourses = async () => {
    const { data } = await supabase.from("lesson_courses" as any).select("id, title, description, subject, cover_image_url").eq("is_public", true).order("created_at", { ascending: false });
    setCourses((data as any) || []);
  };

  const toggleSave = async (setId: string, currentlySaved: boolean) => {
    if (currentlySaved) {
      await supabase.from("learner_saved_sets").delete().eq("user_id", user!.id).eq("set_id", setId);
    } else {
      await supabase.from("learner_saved_sets").insert({ user_id: user!.id, set_id: setId });
    }
    loadSets();
  };

  const filtered = sets.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      (s.subject || "").toLowerCase().includes(search.toLowerCase())
  );
  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.subject || "").toLowerCase().includes(search.toLowerCase())
  );

  if (authLoading || roleLoading || loading) {
    return (
      <HoneycombLayout>
        <Navbar />
        <PageSkeleton />
      </HoneycombLayout>
    );
  }

  return (
    <HoneycombLayout>
      <Navbar />
      <main className="app-page">
        <PageHeader title="Learning library" context="Curriculum" icon={GraduationCap} actions={<Button asChild variant="neon"><Link to="/join"><Sparkles />Join a race</Link></Button>} />
        <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground"><span>{courses.length} lesson courses</span><span className="h-1 w-1 rounded-full bg-muted-foreground" /><span>{sets.length} flashcard sets</span></div>

        <div className="mb-6 relative max-w-2xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search learning resources"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab === "lessons" ? "lesson courses" : "flashcard sets"} by title or subject...`}
            className="bg-card pl-10"
          />
        </div>

        <nav aria-label="Learning resources" className="mb-6 flex gap-2 border-b border-border pb-3">
          <Button asChild variant={tab === "flashcards" ? "secondary" : "ghost"}><Link to="/learn" search={{ tab: "flashcards" }} aria-current={tab === "flashcards" ? "page" : undefined}><BookOpen />Flashcards</Link></Button>
          <Button asChild variant={tab === "lessons" ? "secondary" : "ghost"}><Link to="/learn" search={{ tab: "lessons" }} aria-current={tab === "lessons" ? "page" : undefined}><GraduationCap />Lessons</Link></Button>
        </nav>

        {tab === "lessons" ? (
          filteredCourses.length === 0 ? (
            <GlowCard className="py-12 text-center">
              <Book className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No lesson courses found.</p>
            </GlowCard>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((c) => (
                <Link key={c.id} to="/learn/course/$courseId" params={{ courseId: c.id }} className="block h-full">
                  <GlowCard className="h-full resource-card transition-colors hover:border-primary/40">
                    {c.cover_image_url ? (
                      <img src={c.cover_image_url} alt="" className="mb-3 h-32 w-full rounded-lg object-cover" />
                    ) : (
                      <div className="mb-3 flex h-24 w-full items-center justify-center rounded-lg border-b border-border bg-surface">
                        <Book className="h-10 w-10 text-primary" />
                      </div>
                    )}
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="font-semibold">{c.title}</h3>
                      {c.subject && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">{c.subject}</span>}
                    </div>
                    {c.description && <p className="line-clamp-2 text-xs text-muted-foreground">{c.description}</p>}
                  </GlowCard>
                </Link>
              ))}
            </div>
          )
        ) : filtered.length === 0 ? (
          <GlowCard className="py-12 text-center">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">
              No flashcard sets found.
            </p>
          </GlowCard>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((s) => (
              <div key={s.id} className="group relative">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate({ to: "/learn/$setId", params: { setId: s.id } })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate({ to: "/learn/$setId", params: { setId: s.id } });
                    }
                  }}
                  className="cursor-pointer"
                >
                  <GlowCard className="h-full resource-card transition-colors hover:border-primary/40">
                    <div className="mb-3 flex items-start justify-between gap-3 pr-12">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      {s.subject && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                          {s.subject}
                        </span>
                      )}
                    </div>
                    <h3 className="mb-1 font-semibold">{s.title}</h3>
                    {s.description && (
                      <p className="mb-3 line-clamp-2 text-xs text-muted-foreground">
                        {s.description}
                      </p>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {s.card_count} card{s.card_count === 1 ? "" : "s"}
                    </div>
                  </GlowCard>
                </div>
                <Button variant="ghost" size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    toggleSave(s.id, s.saved);
                  }}
                  className={`absolute right-3 top-3 rounded p-1.5 transition ${
                    s.saved ? "bg-primary/20 text-primary" : "text-muted-foreground hover:bg-primary/10"
                  }`}
                  aria-label={s.saved ? "Unsave" : "Save"}
                >
                  <Bookmark className={`h-4 w-4 ${s.saved ? "fill-current" : ""}`} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
    </HoneycombLayout>
  );
}
