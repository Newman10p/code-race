import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { FolderOpen, Play, HelpCircle, Settings, BookOpen, Megaphone, Building2, MessageSquare, Trophy, Users, ShieldAlert, FileText, Menu, LogOut, ChevronDown, ChevronRight, Radio } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useUserRole } from "@/hooks/useUserRole";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { initials } from "@/lib/chat-theme";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from "@/components/ui/dropdown-menu";

const ITEMS = {
  dashboard: { label: "Overview", to: "/dashboard", icon: FolderOpen },
  learn: { label: "Learn", to: "/learn", icon: BookOpen },
  launch: { label: "Launch race", to: "/launch", icon: Play },
  patrons: { label: "Patrons", to: "/patrons", icon: Building2 },
  organisation: { label: "My school", to: "/organisation", icon: Building2 },
  projects: { label: "Projects", to: "/projects", icon: FileText },
  competitions: { label: "Competitions", to: "/competitions", icon: Trophy },
  manage: { label: "Competitions", to: "/competitions/manage", icon: Trophy },
  live: { label: "Live boards", to: "/competitions/live", icon: Radio },
  results: { label: "Results", to: "/results", icon: Trophy },
  hub: { label: "Student Hub", to: "/collab", icon: Users },
  chat: { label: "Staff chat", to: "/chat", icon: MessageSquare },
  hubAdmin: { label: "Hub controls", to: "/admin/collab", icon: ShieldAlert },
  announcements: { label: "Announcements", to: "/announcements", icon: Megaphone },
  manual: { label: "Manual", to: "/manual", icon: HelpCircle },
  settings: { label: "Settings", to: "/settings", icon: Settings },
} as const;
type ItemKey = keyof typeof ITEMS;
type NavGroup = { label: string; items: ItemKey[] };

export function Navbar() {
  const { pathname } = useLocation();
  const { isSetter, isPatron, isAdmin, loading } = useUserRole();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const inHub = pathname.startsWith("/collab");
  const groups: NavGroup[] = isSetter ? [
    { label: "Curriculum", items: ["dashboard", "projects"] },
    { label: "Competitions", items: ["manage", "launch", "live"] },
    { label: "Community", items: ["hub", "chat"] },
    { label: "Management", items: ["patrons", "announcements", "hubAdmin"] },
  ] : isPatron ? [
    { label: "School", items: ["organisation", "projects"] },
    { label: "Competitions", items: ["competitions", "live", "results"] },
    { label: "Community", items: ["hub", "chat"] },
  ] : [
    { label: "Curriculum", items: ["learn", "projects"] },
    { label: "Competitions", items: ["competitions", "results"] },
    { label: "Community", items: ["hub"] },
  ];
  const home = isSetter ? "/dashboard" : isPatron ? "/organisation" : "/learn";
  const current = Object.values(ITEMS).filter((item) => pathname === item.to || pathname.startsWith(item.to + "/")).sort((a, b) => b.to.length - a.to.length)[0];
  const role = loading ? "Account" : isAdmin ? "Admin" : isSetter ? "Setter" : isPatron ? "Patron" : "Learner";

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!user) { setName(""); setSchool(""); return; }
    let cancelled = false;
    void (async () => {
      const { data: profile } = await supabase.from("profiles").select("display_name").eq("user_id", user.id).maybeSingle();
      const { data: member } = await supabase.from("organization_members").select("organizations(school_name)").eq("user_id", user.id).limit(1).maybeSingle();
      const { data: org } = isPatron ? await supabase.from("organizations").select("school_name").eq("patron_user_id", user.id).limit(1).maybeSingle() : { data: null };
      if (!cancelled) {
        setName(profile?.display_name || "Account");
        setSchool(org?.school_name || member?.organizations?.school_name || "");
      }
    })();
    return () => { cancelled = true; };
  }, [user, isPatron, pathname]);

  const renderItem = (key: ItemKey) => {
    const item = ITEMS[key];
    const active = current?.to === item.to;
    const contents = <><item.icon className="h-4 w-4 shrink-0" aria-hidden /><span>{item.label}</span>{active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}</>;
    const cls = cn("app-nav-link", active && "app-nav-link--active");
    return item.to === "/launch"
      ? <Link key={key} to="/launch" search={{ sessionId: "" }} className={cls} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>{contents}</Link>
      : <Link key={key} to={item.to} className={cls} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>{contents}</Link>;
  };
  const navigation = <>
    <Link to={home} className="mb-5 flex min-h-12 items-center gap-2 px-3"><Logo className="h-8 w-8" /><span className="text-lg font-semibold">Code<span className="text-primary">Race</span></span></Link>
    <nav aria-label="Main navigation" className="min-h-0 flex-1 space-y-5 overflow-y-auto">
      {groups.map((group) => <div key={group.label}><p className="mb-1.5 px-3 text-xs font-medium text-muted-foreground">{group.label}</p><div className="space-y-1">{group.items.map(renderItem)}</div></div>)}
    </nav>
    <nav aria-label="Help and account" className="mt-5 space-y-1 border-t border-border pt-3">{renderItem("manual")}{renderItem("settings")}</nav>
  </>;

  return (
    <header className="app-nav" data-hub={inHub}>
      <aside className="app-sidebar">{navigation}</aside>
      <div className="app-topbar">
        <Button variant="ghost" size="icon" className={cn("app-menu-trigger", inHub && "app-menu-trigger--hub")} onClick={() => setOpen(true)} aria-label="Open navigation" title="Navigation"><Menu /></Button>
        <Link to={home} className="flex shrink-0 items-center gap-2 lg:hidden"><Logo className="h-7 w-7" /><span className="text-sm font-semibold">CodeRace</span></Link>
        <div className="hidden min-w-0 items-center gap-2 text-sm sm:flex"><span className="text-muted-foreground">CodeRace</span><ChevronRight className="h-3 w-3 text-muted-foreground" /><span className="truncate font-medium">{current?.label || "Workspace"}</span></div>
        <div className="ml-auto">
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="max-w-64 gap-2 px-2" aria-label="Account menu">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{initials(name || "Account")}</span>
            <span className="hidden min-w-0 text-left sm:block"><span className="block truncate text-xs font-semibold">{name || "Account"}</span><span className="block text-[11px] text-muted-foreground">{role}</span></span><ChevronDown className="h-3 w-3" />
          </Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="space-y-1"><p className="break-words">{name || "Account"}</p><p className="text-xs font-normal text-muted-foreground">{role}{school ? ` · ${school}` : ""}</p></DropdownMenuLabel>
            <DropdownMenuSeparator /><DropdownMenuItem asChild><Link to="/settings"><Settings />Settings &amp; profile</Link></DropdownMenuItem><DropdownMenuItem asChild><Link to="/manual"><HelpCircle />Manual</Link></DropdownMenuItem>
            {user && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => void signOut()}><LogOut />Sign out</DropdownMenuItem></>}
          </DropdownMenuContent></DropdownMenu>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}><SheetContent side="left" className="flex w-72 flex-col bg-surface p-4"><SheetHeader className="sr-only"><SheetTitle>CodeRace navigation</SheetTitle><SheetDescription>Workspace sections and account settings.</SheetDescription></SheetHeader>{navigation}</SheetContent></Sheet>
    </header>
  );
}
