import { PageSkeleton } from "@/components/PageSkeleton";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { HoneycombLayout } from "@/components/HoneycombLayout";
import { Navbar } from "@/components/Navbar";
import { ChatSurface } from "@/components/chat/ChatSurface";
import { MessageDate } from "@/components/chat/MessageDate";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatAppearanceButton } from "@/components/chat/ChatAppearanceButton";
import { useChatAppearance } from "@/hooks/useChatAppearance";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Setter & Patron Chat | CodeRace" },
      { name: "description", content: "A shared room where school patrons and setters coordinate curriculum, quizzes and learner progress." },
      { property: "og:title", content: "Setter & Patron Chat | CodeRace" },
      { property: "og:description", content: "Coordinate curriculum and learner progress with setters and fellow patrons." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

interface Msg {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  body: string;
  created_at: string;
}

function ChatPage() {
  const { user, loading: authLoading } = useAuth();
  const { isSetter, isPatron, loading: roleLoading } = useUserRole();
  const { prefs, update, uploadWallpaper, removeWallpaper } = useChatAppearance();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/login" });
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user || roleLoading) return;
    if (!isSetter && !isPatron) { navigate({ to: "/learn" }); return; }
    load();
    const channel = supabase
      .channel("chat_messages_room")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (payload) => {
        const n = payload.new as Msg;
        setMessages((prev) => (prev.some((m) => m.id === n.id) ? prev : [...prev, n]));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, roleLoading, isSetter, isPatron]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(300);
    setMessages(((data || []) as unknown[]) as Msg[]);
    setLoading(false);
  };

  const nameRef = useRef<string | null>(null);
  useEffect(() => {
    if (!user) return;
    void supabase.from("profiles").select("display_name, email").eq("user_id", user.id).maybeSingle()
      .then(({ data }) => { nameRef.current = data?.display_name || data?.email || null; });
  }, [user]);

  const send = async () => {
    if (!body.trim() || !user) return;
    const row = {
      id: crypto.randomUUID(),
      sender_id: user.id,
      sender_name: nameRef.current || user.email || "Unknown",
      sender_role: isSetter ? "setter" : "patron",
      body: body.trim(),
    };
    const draft = body;
    setMessages((prev) => [...prev, { ...row, created_at: new Date().toISOString() }]);
    setBody("");
    const { error } = await supabase.from("chat_messages").insert(row);
    if (error) {
      setMessages((prev) => prev.filter((m) => m.id !== row.id));
      setBody(draft);
      toast.error(error.message);
    }
  };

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
      <main className="app-page app-page--reading">
        <Link to={isSetter ? "/dashboard" : "/organisation"} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <PageHeader title="Staff chat" context="Setters & school patrons" icon={MessageSquare} />

        <ChatSurface prefs={prefs} className="staff-chat-stage">
          <header className="chat-header">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold chat-strong">Setters &amp; patrons</p>
              <p className="truncate text-xs chat-dim">{messages.length} messages in this room</p>
            </div>
            <ChatAppearanceButton prefs={prefs} onChange={update} onUploadWallpaper={uploadWallpaper} onRemoveWallpaper={removeWallpaper} />
          </header>

          <div className="chat-scroll" role="log" aria-label="Staff messages" aria-live="polite">
            {messages.length === 0 && (
              <p className="py-10 text-center text-sm chat-dim">No messages yet. Say hello.</p>
            )}
            {messages.map((m, index) => (
              <div key={m.id}><MessageDate at={m.created_at} {...(messages[index - 1] ? { previous: messages[index - 1]?.created_at } : {})} />
              <ChatBubble
                key={m.id}
                mine={m.sender_id === user?.id}
                grouped={messages[index - 1]?.sender_id === m.sender_id && new Date(m.created_at).getTime() - new Date(messages[index - 1]?.created_at || "").getTime() < 120000}
                name={m.sender_name}
                meta={<span className="chat-chip">{m.sender_role}</span>}
                time={new Date(m.created_at).toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
              >
                <span className="whitespace-pre-wrap">{m.body}</span>
              </ChatBubble></div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="chat-composer">
            <div className="flex items-end gap-2">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); }
                }}
                placeholder="Write a message… (Enter to send)"
                className="chat-input min-h-[56px]"
                aria-label="Message"
              />
              <Button variant="ghost" type="button" onClick={send} disabled={sending || !body.trim()} aria-label="Send message" className="chat-send">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </ChatSurface>
      </main>
    </HoneycombLayout>
  );
}
