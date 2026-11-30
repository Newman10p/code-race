import { useEffect, useState } from "react";
import { GlowCard } from "@/components/GlowCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRound } from "lucide-react";

export function ProfileCard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState("");
  const [school, setSchool] = useState<string | null>(null);
  const [className, setClassName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) { setProfile(data); setName(data.display_name || ""); }
    });
    supabase.from("organization_members").select("class_name, organizations(school_name)").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => {
        setSchool((data as any)?.organizations?.school_name ?? null);
        setClassName((data as any)?.class_name ?? null);
      });
  }, [user]);

  if (!user) return null;

  const windowOpen = !profile?.name_window_started_at ||
    new Date(profile.name_window_started_at).getTime() < Date.now() - 365 * 86400000;
  const used = windowOpen ? 0 : (profile?.name_changes_used ?? 0);
  const left = Math.max(0, 2 - used);

  const save = async () => {
    const clean = name.trim();
    if (clean.length < 3) return toast.error("Use at least 3 characters.");
    if (clean === (profile?.display_name || "")) return toast.info("That's already your username.");
    if (left === 0) return toast.error("You've used both name changes for this year.");
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ display_name: clean }).eq("user_id", user.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
    setProfile(data);
    toast.success("Username updated — it now shows across the Hub.");
  };

  return (
    <section id="profile" className="mb-8 space-y-5 border-b border-border pb-8">
      <div className="flex items-center gap-2">
        <UserRound className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">My Profile</h2>
      </div>
      <div>
        <label htmlFor="profile-name" className="mb-1 block text-sm text-muted-foreground">Username shown to others</label>
        <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. farid_codes" maxLength={32} />
        <p className="mt-1 text-xs text-muted-foreground">
          {left === 2 ? "You can change this twice this year." : left === 1 ? "You have 1 name change left this year." : "No name changes left this year."}
        </p>
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-3">
        <div className="border-l border-border pl-3">
          <p className="text-xs text-muted-foreground">Email</p>
          <p className="truncate font-medium">{profile?.email || user.email}</p>
        </div>
        <div className="border-l border-border pl-3">
          <p className="text-xs text-muted-foreground">School</p>
          <p className="font-medium">{school || "Not linked to a school"}</p>
        </div>
        <div className="border-l border-border pl-3">
          <p className="text-xs text-muted-foreground">Class</p>
          <p className="font-medium">{className || "—"}</p>
        </div>
      </div>
      <Button onClick={save} disabled={busy || left === 0}>Save username</Button>
    </section>
  );
}
