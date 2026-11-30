import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { HoneycombLayout } from "@/components/HoneycombLayout";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { Users, MessageCircle, Inbox, SlidersHorizontal, Code2, Trophy } from "lucide-react";
import { HubSidebar } from "@/components/collab/HubSidebar";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/collab")({
  head: () => pageMeta("Student Hub", "CodeRace conversations, group collaboration, Code Space and coding challenges."),
  component: CollabLayout,
});
const TABS = [
  { to: "/collab/groups", label: "Groups", icon: Users },
  { to: "/collab/direct", label: "Direct", icon: MessageCircle },
  { to: "/collab/code", label: "Code space", icon: Code2 },
  { to: "/collab/arena", label: "Code arena", icon: Trophy },
  { to: "/collab/requests", label: "Requests", icon: Inbox },
  { to: "/collab/settings", label: "Hub settings", icon: SlidersHorizontal },
] as const;

function CollabLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const inRoom = pathname.startsWith("/collab/g/") || (pathname.startsWith("/collab/direct") && !!(search as { user?: string }).user);
  const inChats = inRoom || pathname.startsWith("/collab/groups") || pathname.startsWith("/collab/direct");
  useEffect(() => { if (!loading && !user) void navigate({ to: "/login" }); }, [user, loading, navigate]);
  return (
    <HoneycombLayout>
      <Navbar />
      <div className="hub-workspace">
        <nav className="hub-rail" aria-label="Student Hub sections">
          {TABS.map((tab) => {
            const active = pathname.startsWith(tab.to) || (tab.to === "/collab/groups" && pathname.startsWith("/collab/g/"));
            const contents = <><tab.icon className="h-5 w-5" aria-hidden /><span className="sr-only">{tab.label}</span></>;
            return tab.to === "/collab/direct" ? <Link key={tab.to} to="/collab/direct" search={{ user: undefined }} title={tab.label} aria-current={active ? "page" : undefined} className="hub-rail-link">{contents}</Link> : <Link key={tab.to} to={tab.to} title={tab.label} aria-current={active ? "page" : undefined} className="hub-rail-link">{contents}</Link>;
          })}
        </nav>
        <div className="hub-columns" data-room={inRoom} data-list={false}>
          <HubSidebar className="hub-conversations" />
          <div className="hub-main"><Outlet /></div>
        </div>
      </div>
    </HoneycombLayout>
  );
}
