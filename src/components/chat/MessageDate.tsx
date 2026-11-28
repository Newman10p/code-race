export function MessageDate({ at, previous }: { at: string; previous?: string }) {
  const date = new Date(at);
  if (previous && date.toDateString() === new Date(previous).toDateString()) return null;
  return <div className="chat-divider" role="separator"><span>{date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })}</span></div>;
}