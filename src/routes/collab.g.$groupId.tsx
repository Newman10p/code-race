import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { myDisplayName, REPORT_CATEGORIES } from "@/lib/collab";
import { useUserRole } from "@/hooks/useUserRole";
import { Settings2, ShieldCheck, Info } from "lucide-react";
import { CodeBlock, detectLanguage } from "@/components/collab/CodeBlock";
import { ChatSurface } from "@/components/chat/ChatSurface";
import { MessageDate } from "@/components/chat/MessageDate";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatAppearanceButton } from "@/components/chat/ChatAppearanceButton";
import { useChatAppearance } from "@/hooks/useChatAppearance";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Code2, CornerUpLeft, Flag, Pin, Send, Smile, Trash2, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/collab/g/$groupId")({
  head: () => ({
    meta: [
      { title: "Group chat — Student Hub | CodeRace" },
      { name: "description", content: "Chat with your group, share runnable code snippets, pin key answers and collaborate on projects." },
      { property: "og:title", content: "Group chat — Student Hub | CodeRace" },
      { property: "og:description", content: "Share code, pin answers and collaborate with your class." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GroupChat,
});

interface Msg {
  id: string;
  body: string;
  kind: string;
  code_language: string | null;
  code_filename: string | null;
  sender_id: string;
  sender_name: string;
  created_at: string;
  edited_at: string | null;
  deleted_at: string | null;
  is_pinned: boolean;
  reply_to_id: string | null;
}

const EMOJI = ["👍", "🎉", "🔥", "💡", "❓", "✅"];

function GroupChat() {
  const { groupId } = Route.useParams();
  const { user } = useAuth();
  const { prefs, update, uploadWallpaper, removeWallpaper } = useChatAppearance();
  const [group, setGroup] = useState<{ name: string; status: string; description: string | null } | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [reactions, setReactions] = useState<{ message_id: string; emoji: string; user_id: string }[]>([]);
  const [members, setMembers] = useState<{ user_id: string; display_name: string | null; role: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [body, setBody] = useState("");
  const [codeMode, setCodeMode] = useState(false);
  const [filename, setFilename] = useState("");
  const [replyTo, setReplyTo] = useState<Msg | null>(null);
  const [sending, setSending] = useState(false);
  const [reportOn, setReportOn] = useState<Msg | null>(null);
  const [reportCat, setReportCat] = useState<string>(REPORT_CATEGORIES[0]);
  const [reportNote, setReportNote] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { isSetter, isAdmin } = useUserRole();
  const isStaff = isSetter || isAdmin;
  const isMod = isStaff || role === "owner" || role === "moderator" || role === "patron";
  const isManager = isStaff || role === "owner" || role === "patron";
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [controlsOpen, setControlsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const [{ data: g }, { data: mem }, { data: msgs }] = await Promise.all([
      supabase.from("collab_groups").select("name, status, description").eq("id", groupId).maybeSingle(),
      supabase.from("collab_group_members").select("user_id, display_name, role").eq("group_id", groupId),
      supabase.from("collab_messages").select("*").eq("group_id", groupId).order("created_at", { ascending: true }).limit(300),
    ]);
    setGroup(g ?? null);
    setMembers(mem || []);
    setRole((mem || []).find((m) => m.user_id === user.id)?.role ?? null);
    setMessages((msgs || []) as Msg[]);
    const ids = (msgs || []).map((m) => m.id);
    if (ids.length) {
      const { data: rx } = await supabase.from("collab_reactions").select("message_id, emoji, user_id").in("message_id", ids);
      setReactions(rx || []);
    }
    setLoading(false);
  }, [groupId, user]);

  useEffect(() => {
    const ids = Array.from(new Set([...members.map((m) => m.user_id), ...messages.map((m) => m.sender_id)])).filter((id) => !(id in labels));
    if (!ids.length) return;
    void Promise.all(ids.map(async (id) => [id, (await supabase.rpc("chat_role_label", { _user: id })).data || ""] as const)).then((rows) =>
      setLabels((l) => ({ ...l, ...Object.fromEntries(rows) })),
    );
  }, [members, messages, labels]);

  const saveGroup = async (patch: Record<string, unknown>) => {
    const { error } = await supabase.from("collab_groups").update(patch as never).eq("id", groupId);
    if (error) return toast.error(error.message);
    toast.success("Group updated");
    void load();
  };
  const kick = async (uid: string) => {
    const { error } = await supabase.from("collab_group_members").delete().eq("group_id", groupId).eq("user_id", uid);
    if (error) return toast.error(error.message);
    void load();
  };
  const setMemberRole = async (uid: string, r: "moderator" | "member") => {
    const { error } = await supabase.from("collab_group_members").update({ role: r }).eq("group_id", groupId).eq("user_id", uid);
    if (error) return toast.error(error.message);
    void load();
  };

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const channel = supabase
      .channel(`collab_group_${groupId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "collab_messages", filter: `group_id=eq.${groupId}` }, () => void load())
      .on("postgres_changes", { event: "*", schema: "public", table: "collab_reactions" }, () => void load())
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [groupId, load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const nameRef = useRef<string | null>(null);
  useEffect(() => {
    if (user) void myDisplayName(user.id, user.email).then((n) => { nameRef.current = n; });
  }, [user]);

  const send = async () => {
    if (!body.trim() || !user) return;
    const name = nameRef.current || user.email || "Student";
    const fenced = body.trim().match(/^```(\w+)?\n([\s\S]*?)```$/);
    const isCode = codeMode || !!fenced;
    const text = fenced ? fenced[2] : body.trim();
    const row = {
      id: crypto.randomUUID(),
      group_id: groupId,
      sender_id: user.id,
      sender_name: name,
      body: text,
      kind: isCode ? "code" : "text",
      code_language: isCode ? (fenced?.[1] || detectLanguage(text)) : null,
      code_filename: isCode && filename.trim() ? filename.trim() : null,
      reply_to_id: replyTo?.id ?? null,
    };
    const prev = { body, filename, replyTo, codeMode };
    // Show instantly, confirm in background
    setMessages((m) => [...m, { ...row, created_at: new Date().toISOString(), edited_at: null, deleted_at: null, is_pinned: false } as unknown as Msg]);
    setBody("");
    setFilename("");
    setReplyTo(null);
    setCodeMode(false);
    const { error } = await supabase.from("collab_messages").insert(row as never);
    if (error) {
      setMessages((m) => m.filter((x) => x.id !== row.id));
      setBody(prev.body); setFilename(prev.filename); setReplyTo(prev.replyTo); setCodeMode(prev.codeMode);
      toast.error(error.message);
    }
  };

  const react = async (messageId: string, emoji: string) => {
    if (!user) return;
    const mine = reactions.find((r) => r.message_id === messageId && r.emoji === emoji && r.user_id === user.id);
    if (mine) {
      await supabase.from("collab_reactions").delete().eq("message_id", messageId).eq("emoji", emoji).eq("user_id", user.id);
    } else {
      await supabase.from("collab_reactions").insert({ message_id: messageId, emoji, user_id: user.id });
    }
    void load();
  };

  const togglePin = async (m: Msg) => {
    await supabase.from("collab_messages").update({ is_pinned: !m.is_pinned }).eq("id", m.id);
    void load();
  };

  const remove = async (m: Msg) => {
    await supabase.from("collab_messages").update({ deleted_at: new Date().toISOString() }).eq("id", m.id);
    void load();
  };

  const submitReport = async () => {
    if (!reportOn || !user) return;
    const name = await myDisplayName(user.id, user.email);
    const { error } = await supabase.from("collab_reports").insert({
      reporter_id: user.id,
      reporter_name: name,
      category: reportCat,
      description: reportNote.trim() || null,
      evidence: reportOn.body.slice(0, 2000),
      evidence_submitted_by_reporter: true,
      target_type: "message",
      target_id: reportOn.id,
      target_user_id: reportOn.sender_id,
      target_user_name: reportOn.sender_name,
      severity: "normal",
    });
    if (error) return toast.error(error.message);
    setReportOn(null);
    setReportNote("");
    toast.success("Report sent to your school administrator.");
  };

  if (loading) return <p className="py-16 text-center text-sm hub-text-dim">Loading conversation…</p>;
  if (!group) return <p className="py-16 text-center text-sm hub-text-dim">This group is not available to you.</p>;

  const pinned = messages.filter((m) => m.is_pinned && !m.deleted_at);
  const frozen = group.status === "frozen";

  const groupInfo = (<div className="space-y-6">
        <div><h3 className="text-base font-semibold">{group.name}</h3>{group.description && <p className="mt-2 text-sm text-muted-foreground">{group.description}</p>}</div>
        <section><h3 className="mb-3 text-sm font-semibold">Members · {members.length}</h3><ul className="space-y-3">{members.map((m) => <li key={m.user_id} className="min-w-0"><p className="break-words text-sm font-medium">{m.display_name || "Student"}</p><p className="text-xs text-primary">{labels[m.user_id] || (m.role !== "member" ? m.role : "Learner")}</p></li>)}</ul></section>
        {pinned.length > 0 && <section><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Pin className="h-4 w-4" />Pinned messages</h3><div className="space-y-3">{pinned.map((m) => <div key={m.id} className="border-l-2 border-primary/40 pl-3"><p className="text-xs font-medium">{m.sender_name}</p><p className="mt-1 line-clamp-4 text-xs text-muted-foreground">{m.body}</p></div>)}</div></section>}
      </div>);

  return (
    <div className="hub-room hub-room--group">
      <ChatSurface prefs={prefs} className="chat-stage">
        <header className="chat-header">
          <Link to="/collab/groups" aria-label="Back to groups" className="chat-icon-btn hub-back">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold chat-strong">{group.name}</h2>
            <p className="truncate text-xs chat-dim">{members.length} members{frozen ? " · messaging restricted" : ""}</p>
          </div>
          <Button variant="ghost" size="icon" className="chat-icon-btn hub-info-trigger" aria-label="Group information" title="Group information" onClick={() => setInfoOpen(true)}><Info className="h-4 w-4" /></Button>
          {isManager && (<Button variant="ghost" size="icon" className="chat-icon-btn" aria-label="Group controls" onClick={() => { setEditName(group.name); setEditDesc(group.description || ""); setControlsOpen(true); }}><Settings2 className="h-4 w-4" /></Button>)}
          <ChatAppearanceButton prefs={prefs} onChange={update} onUploadWallpaper={uploadWallpaper} onRemoveWallpaper={removeWallpaper} />
        </header>

        {pinned.length > 0 && (
          <div className="border-b px-4 py-2" style={{ borderColor: "var(--chat-border)" }}>
            <p className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider chat-strong">
              <Pin className="h-3 w-3" aria-hidden /> Pinned
            </p>
            {pinned.slice(-2).map((m) => (
              <p key={m.id} className="truncate text-xs chat-dim">{m.sender_name}: {m.body}</p>
            ))}
          </div>
        )}

        <div className="chat-scroll" role="log" aria-label="Group messages" aria-live="polite">
          {messages.length === 0 && <p className="py-10 text-center text-sm chat-dim">No messages yet — start the conversation.</p>}
          {messages.map((m, index) => {
            const mine = m.sender_id === user?.id;
            const parent = m.reply_to_id ? messages.find((x) => x.id === m.reply_to_id) : null;
            const mrx = reactions.filter((r) => r.message_id === m.id);
            if (m.deleted_at) {
              return <p key={m.id} className="text-xs italic chat-dim">Message removed.</p>;
            }
            return (
              <div key={m.id}><MessageDate at={m.created_at} {...(messages[index - 1] ? { previous: messages[index - 1]?.created_at } : {})} />
              <ChatBubble
                key={m.id}
                mine={mine}
                grouped={messages[index - 1]?.sender_id === m.sender_id && new Date(m.created_at).getTime() - new Date(messages[index - 1]?.created_at || "").getTime() < 120000}
                name={m.sender_name}
                wide={m.kind === "code"}
                time={new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                meta={labels[m.sender_id] ? <span className="chat-chip chat-chip--on"><ShieldCheck className="inline h-3 w-3" /> {labels[m.sender_id]}</span> : m.edited_at ? <span className="chat-chip">edited</span> : m.is_pinned ? <span className="chat-chip chat-chip--on">pinned</span> : null}
                reply={parent ? <span className="chat-reply">{parent.sender_name}: {parent.body.slice(0, 80)}</span> : null}
                actions={
                  <>
                    <Button variant="ghost" onClick={() => setReplyTo(m)} aria-label="Reply"><CornerUpLeft className="h-3.5 w-3.5" /></Button>
                    {isMod && <Button variant="ghost" onClick={() => togglePin(m)} aria-label="Pin message"><Pin className="h-3.5 w-3.5" /></Button>}
                    {(mine || isMod) && <Button variant="ghost" onClick={() => remove(m)} aria-label="Delete message"><Trash2 className="h-3.5 w-3.5" /></Button>}
                    {!mine && <Button variant="ghost" onClick={() => setReportOn(m)} aria-label="Report message"><Flag className="h-3.5 w-3.5" /></Button>}
                  </>
                }
                footer={
                  <>
                    {EMOJI.map((e) => {
                      const count = mrx.filter((r) => r.emoji === e).length;
                      if (!count) return null;
                      const active = mrx.some((r) => r.emoji === e && r.user_id === user?.id);
                      return (
                        <Button variant="ghost" key={e} onClick={() => react(m.id, e)} aria-label={`React ${e}`} className={`chat-chip${active ? " chat-chip--on" : ""}`}>
                          {e} {count}
                        </Button>
                      );
                    })}
                    <span className="flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                      {EMOJI.map((e) => (
                        <Button variant="ghost" key={e} onClick={() => react(m.id, e)} aria-label={`Add reaction ${e}`} className="rounded px-1 text-xs">{e}</Button>
                      ))}
                    </span>
                  </>
                }
              >
                {m.kind === "code" ? (
                  <CodeBlock code={m.body} language={m.code_language} filename={m.code_filename} />
                ) : (
                  <span className="whitespace-pre-wrap">{m.body}</span>
                )}
              </ChatBubble></div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <div className="chat-composer">
          {replyTo && (
            <div className="mb-2 flex items-center justify-between rounded-lg border px-2 py-1 text-xs chat-dim" style={{ borderColor: "var(--chat-border)" }}>
              <span className="truncate">Replying to {replyTo.sender_name}</span>
              <Button variant="ghost" onClick={() => setReplyTo(null)} aria-label="Cancel reply"><X className="h-3 w-3" /></Button>
            </div>
          )}
          {codeMode && (
            <input
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="filename (optional), e.g. solution.py"
              aria-label="Filename"
              className="chat-input mb-2"
            />
          )}
          <div className="flex items-end gap-2">
            <Button variant="ghost"
              type="button"
              onClick={() => setCodeMode((v) => !v)}
              aria-pressed={codeMode}
              aria-label="Toggle code mode"
              className={`chat-icon-btn${codeMode ? " chat-icon-btn--on" : ""}`}
            >
              <Code2 className="h-4 w-4" />
            </Button>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !codeMode) {
                  e.preventDefault();
                  void send();
                }
              }}
              disabled={frozen && !isMod}
              placeholder={frozen && !isMod ? "Messaging is temporarily restricted" : codeMode ? "Paste your code…" : "Message your group… (``` for code)"}
              className={`chat-input ${codeMode ? "min-h-[120px] font-mono text-xs" : "min-h-[52px]"}`}
              aria-label="Message"
            />
            <Button variant="ghost"
              type="button"
              onClick={send}
              disabled={sending || !body.trim() || (frozen && !isMod)}
              aria-label="Send message"
              className="chat-send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </ChatSurface>

      <aside className="hub-context" aria-label="Group information">{groupInfo}</aside>
      <Sheet open={infoOpen} onOpenChange={setInfoOpen}><SheetContent className="overflow-y-auto bg-surface"><SheetHeader className="mb-6"><SheetTitle>Group information</SheetTitle><SheetDescription>{members.length} members</SheetDescription></SheetHeader>{groupInfo}</SheetContent></Sheet>

      <Dialog open={controlsOpen} onOpenChange={setControlsOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Group controls</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="gn">Name</Label><Input id="gn" value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={80} /></div>
            <div className="space-y-1.5"><Label htmlFor="gd">Description</Label><Textarea id="gd" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} maxLength={500} /></div>
            <div className="flex flex-wrap gap-2">
              <Button variant="neon" onClick={() => editName.trim() && saveGroup({ name: editName.trim(), description: editDesc.trim() || null })}>Save details</Button>
              <Button variant="outline" onClick={() => saveGroup({ status: frozen ? "active" : "frozen" })}>{frozen ? "Unfreeze messaging" : "Freeze messaging"}</Button>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Members</p>
              <ul className="space-y-2">
                {members.filter((m) => m.user_id !== user?.id).map((m) => (
                  <li key={m.user_id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{m.display_name || "Student"} <span className="text-[10px] uppercase text-primary">{m.role}</span></span>
                    {(m.role === "member" || m.role === "moderator") && (
                      <span className="flex shrink-0 gap-1">
                        <Button size="sm" variant="outline" onClick={() => setMemberRole(m.user_id, m.role === "member" ? "moderator" : "member")}>{m.role === "member" ? "Make mod" : "Remove mod"}</Button>
                        <Button size="sm" variant="destructive" onClick={() => kick(m.user_id)}>Remove</Button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!reportOn} onOpenChange={(o) => !o && setReportOn(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Report this message</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rc">Category</Label>
              <Select value={reportCat} onValueChange={setReportCat}>
                <SelectTrigger id="rc"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {REPORT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rn">What happened?</Label>
              <Textarea id="rn" value={reportNote} onChange={(e) => setReportNote(e.target.value)} maxLength={1000} />
            </div>
            <p className="text-xs hub-text-dim">Your report goes to your school administrator. The reported message is attached as evidence.</p>
            <Button variant="neon" className="w-full" onClick={submitReport}>Send report</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
