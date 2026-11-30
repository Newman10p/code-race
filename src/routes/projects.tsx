import { PageHeader } from "@/components/PageHeader";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HoneycombLayout } from "@/components/HoneycombLayout";
import { Navbar } from "@/components/Navbar";
import { GlowCard } from "@/components/GlowCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { myDisplayName } from "@/lib/collab";
import { toast } from "sonner";
import { FileText, Plus, Trash2, Upload, X, Download } from "lucide-react";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Project Submissions | CodeRace" },
      { name: "description", content: "Learners submit project links and design documents; setters review them by name and school." },
      { property: "og:title", content: "Project Submissions | CodeRace" },
      { property: "og:description", content: "Share your project links and architecture document with your setter." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProjectsPage,
});

type Extra = { label: string; url: string };

function ProjectsPage() {
  const { user, loading } = useAuth();
  const { isSetter, isPatron, loading: roleLoading } = useUserRole();
  const reviewer = isSetter || isPatron;

  if (loading || roleLoading) return <HoneycombLayout><Navbar /><p className="p-6 text-muted-foreground">Loading…</p></HoneycombLayout>;
  if (!user) return <HoneycombLayout><Navbar /><p className="p-6 text-muted-foreground">Please sign in.</p></HoneycombLayout>;

  return (
    <HoneycombLayout>
      <Navbar />
      <div className={reviewer ? "app-page space-y-5" : "app-page app-page--reading space-y-5"}>
        <PageHeader title={reviewer ? "Project reviews" : "My projects"} context={reviewer ? "Learner submissions" : "Portfolio & feedback"} icon={FileText} />
        {reviewer ? <ReviewerView /> : <LearnerView userId={user.id} email={user.email ?? null} />}
      </div>
    </HoneycombLayout>
  );
}

function LearnerView({ userId, email }: { userId: string; email: string | null }) {
  const [mine, setMine] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [extras, setExtras] = useState<Extra[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => supabase.from("project_submissions").select("*").eq("user_id", userId)
    .order("created_at", { ascending: false }).then(({ data }) => setMine(data || []));
  useEffect(() => { load(); }, [userId]);

  const submit = async () => {
    if (!title.trim()) return toast.error("Give your project a title.");
    setBusy(true);
    try {
      const learner_name = await myDisplayName(userId, email);
      const { data: member } = await supabase
        .from("organization_members")
        .select("organization_id, organizations(school_name)")
        .eq("user_id", userId).maybeSingle();

      let document_path: string | null = null;
      let document_name: string | null = null;
      if (file) {
        const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, "_")}`;
        const { error } = await supabase.storage.from("project-docs").upload(path, file);
        if (error) throw error;
        document_path = path;
        document_name = file.name;
      }

      const { error } = await supabase.from("project_submissions").insert({
        user_id: userId,
        learner_name,
        school_name: (member as any)?.organizations?.school_name ?? null,
        organization_id: (member as any)?.organization_id ?? null,
        title: title.trim(),
        description: description.trim(),
        project_url: projectUrl.trim() || null,
        repo_url: repoUrl.trim() || null,
        extra_links: extras.filter((e) => e.url.trim()) as any,
        document_path,
        document_name,
      });
      if (error) throw error;
      toast.success("Submitted — your setter can now see it.");
      setTitle(""); setDescription(""); setProjectUrl(""); setRepoUrl(""); setExtras([]); setFile(null);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    await supabase.from("project_submissions").delete().eq("id", id);
    load();
  };

  return (
    <>
      <GlowCard className="space-y-3 p-5">
        <Input placeholder="Project title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea rows={3} placeholder="Short description of what you built" value={description} onChange={(e) => setDescription(e.target.value)} />
        <Input placeholder="Live project link (https://…)" value={projectUrl} onChange={(e) => setProjectUrl(e.target.value)} />
        <Input placeholder="GitHub repository link" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} />
        {extras.map((x, i) => (
          <div key={i} className="flex gap-2">
            <Input className="w-40" placeholder="Label" value={x.label}
              onChange={(e) => setExtras(extras.map((v, j) => j === i ? { ...v, label: e.target.value } : v))} />
            <Input placeholder="https://…" value={x.url}
              onChange={(e) => setExtras(extras.map((v, j) => j === i ? { ...v, url: e.target.value } : v))} />
            <Button variant="ghost" size="icon" onClick={() => setExtras(extras.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setExtras([...extras, { label: "", url: "" }])}>
          <Plus className="mr-1 h-4 w-4" />Add another link
        </Button>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">System architecture document (Word or PDF)</label>
          <input type="file" accept=".doc,.docx,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-xs text-muted-foreground file:mr-2 file:rounded file:border file:border-input file:bg-background file:px-2 file:py-1 file:text-xs file:text-foreground" />
        </div>
        <Button onClick={submit} disabled={busy}><Upload className="mr-1 h-4 w-4" />Submit project</Button>
      </GlowCard>

      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">My submissions</h2>
      {mine.length === 0 && <p className="text-sm text-muted-foreground">You haven't submitted a project yet.</p>}
      {mine.map((s) => (
        <GlowCard key={s.id} className="flex items-start justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="font-semibold">{s.title}</p>
            <p className="text-xs text-muted-foreground">Sent {new Date(s.created_at).toLocaleString()}</p>
            <LinkList s={s} />
            <div className="mt-2"><StatusPill s={s} /></div>
            {s.feedback && <p className="mt-2 text-sm"><span className="text-muted-foreground">Feedback: </span>{s.feedback}</p>}
          </div>
          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => remove(s.id)}><Trash2 className="h-4 w-4" /></Button>
        </GlowCard>
      ))}
    </>
  );
}

function LinkList({ s }: { s: any }) {
  const links: Extra[] = [
    ...(s.project_url ? [{ label: "Project", url: s.project_url }] : []),
    ...(s.repo_url ? [{ label: "GitHub", url: s.repo_url }] : []),
    ...((s.extra_links as Extra[]) || []),
  ];
  return (
    <div className="mt-2 flex flex-wrap gap-2 text-xs">
      {links.map((l, i) => (
        <a key={i} href={l.url} target="_blank" rel="noreferrer"
          className="rounded-full border border-primary/40 px-2 py-0.5 text-primary hover:bg-primary/10">{l.label || "Link"}</a>
      ))}
    </div>
  );
}

function ReviewerView() {
  const { isSetter } = useUserRole();
  const [rows, setRows] = useState<any[]>([]);
  const [rubrics, setRubrics] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [school, setSchool] = useState("all");
  const [status, setStatus] = useState("all");

  const load = () => supabase.from("project_submissions").select("*").order("created_at", { ascending: false })
    .then(({ data }) => setRows(data || []));
  useEffect(() => {
    load();
    supabase.from("criteria_rubrics").select("id, title, dimensions, passing_score").order("created_at", { ascending: false })
      .then(({ data }) => setRubrics(data || []));
  }, []);

  const open = async (s: any) => {
    const { data, error } = await supabase.storage.from("project-docs").createSignedUrl(s.document_path, 300);
    if (error || !data) return toast.error("Couldn't open that document.");
    window.open(data.signedUrl, "_blank");
  };

  const schools = Array.from(new Set(rows.map((r) => r.school_name || "No school linked"))).sort();
  const filtered = rows.filter((r) =>
    `${r.learner_name} ${r.school_name ?? ""} ${r.title}`.toLowerCase().includes(q.toLowerCase()) &&
    (school === "all" || (r.school_name || "No school linked") === school) &&
    (status === "all" || r.review_status === status));
  const counts = { pending: rows.filter((r) => r.review_status === "pending").length, reviewed: rows.filter((r) => r.review_status === "reviewed").length };

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input placeholder="Search by learner, school or project" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={school} onChange={(e) => setSchool(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="all">All schools</option>
          {schools.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="all">All statuses</option>
          <option value="pending">Awaiting review ({counts.pending})</option>
          <option value="reviewed">Reviewed ({counts.reviewed})</option>
          <option value="needs_changes">Needs changes</option>
        </select>
      </div>
      {filtered.length === 0 && <p className="text-sm text-muted-foreground">No submissions match.</p>}
      {filtered.map((s) => (
        <GlowCard key={s.id} className="space-y-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{s.learner_name}</p>
              <p className="text-xs text-muted-foreground">{s.school_name || "No school linked"} · {new Date(s.created_at).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusPill s={s} />
              {s.document_path && (
                <Button size="sm" variant="outline" onClick={() => open(s)}>
                  <Download className="mr-1 h-4 w-4" />{s.document_name || "Design document"}
                </Button>
              )}
            </div>
          </div>
          <p className="font-medium">{s.title}</p>
          {s.description && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{s.description}</p>}
          <LinkList s={s} />
          {isSetter ? <ReviewPanel s={s} rubrics={rubrics} onSaved={load} /> : s.feedback && (
            <p className="rounded-md border border-border bg-card p-2 text-sm"><span className="text-muted-foreground">Setter feedback: </span>{s.feedback}</p>
          )}
        </GlowCard>
      ))}
    </>
  );
}

function StatusPill({ s }: { s: any }) {
  const label = s.review_status === "reviewed" ? `Reviewed${s.total_score != null ? ` · ${Math.round(s.total_score)}%` : ""}`
    : s.review_status === "needs_changes" ? "Needs changes" : "Awaiting review";
  const tone = s.review_status === "reviewed" ? "border-primary/50 text-primary" : s.review_status === "needs_changes" ? "border-destructive/50 text-destructive" : "border-border text-muted-foreground";
  return <span className={`rounded-full border px-2 py-0.5 text-xs ${tone}`}>{label}</span>;
}

function ReviewPanel({ s, rubrics, onSaved }: { s: any; rubrics: any[]; onSaved: () => void }) {
  const [openPanel, setOpenPanel] = useState(false);
  const [rubricId, setRubricId] = useState<string>(s.rubric_id || "");
  const [scores, setScores] = useState<Record<string, number>>(s.dimension_scores || {});
  const [feedback, setFeedback] = useState(s.feedback || "");
  const [overall, setOverall] = useState<string>(s.total_score != null ? String(s.total_score) : "");
  const [busy, setBusy] = useState(false);
  const rubric = rubrics.find((r) => r.id === rubricId);
  const dims: any[] = (rubric?.dimensions as any[]) || [];
  const totalWeight = dims.reduce((a, d) => a + (Number(d.weight) || 0), 0);
  const computed = rubric && totalWeight > 0
    ? dims.reduce((a, d) => a + Math.min(Number(scores[d.key]) || 0, Number(d.weight) || 0), 0) / totalWeight * 100
    : null;

  const save = async (st: "reviewed" | "needs_changes") => {
    const total = computed ?? (overall.trim() ? Number(overall) : null);
    if (total != null && (isNaN(total) || total < 0 || total > 100)) return toast.error("Score must be 0–100.");
    setBusy(true);
    const { error } = await supabase.rpc("review_project_submission", {
      _id: s.id, _status: st, _rubric: rubricId || (null as any), _scores: scores as any,
      _total: total as any, _feedback: feedback.trim() || (null as any),
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(st === "reviewed" ? "Review saved." : "Marked as needing changes.");
    setOpenPanel(false); onSaved();
  };

  if (!openPanel) return (
    <Button size="sm" variant="outline" onClick={() => setOpenPanel(true)}>{s.review_status === "pending" ? "Review & grade" : "Edit review"}</Button>
  );

  return (
    <div className="space-y-3 rounded-lg border border-primary/30 bg-card/60 p-3">
      <select value={rubricId} onChange={(e) => setRubricId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
        <option value="">No rubric — give an overall score</option>
        {rubrics.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
      </select>
      {rubric ? (
        <div className="space-y-2">
          {dims.map((d) => (
            <div key={d.key} className="flex items-center justify-between gap-2 text-sm">
              <span>{d.label}</span>
              <div className="flex items-center gap-1">
                <Input type="number" min={0} max={d.weight} className="h-8 w-20" value={scores[d.key] ?? ""}
                  onChange={(e) => setScores({ ...scores, [d.key]: Number(e.target.value) })} />
                <span className="text-xs text-muted-foreground">/ {d.weight}</span>
              </div>
            </div>
          ))}
          <p className="text-sm">Total: <span className="font-semibold text-primary">{Math.round(computed ?? 0)}%</span>
            {rubric.passing_score != null && <span className="text-muted-foreground"> · pass mark {rubric.passing_score}%</span>}</p>
        </div>
      ) : (
        <Input type="number" min={0} max={100} placeholder="Overall score (0–100)" value={overall} onChange={(e) => setOverall(e.target.value)} />
      )}
      <Textarea rows={3} placeholder="Feedback for the learner" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => save("reviewed")}>Save review</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => save("needs_changes")}>Needs changes</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpenPanel(false)}>Cancel</Button>
      </div>
    </div>
  );
}
