import { PageHeader } from "@/components/PageHeader";
import { PageSkeleton } from "@/components/PageSkeleton";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { HoneycombLayout } from "@/components/HoneycombLayout";
import { Navbar } from "@/components/Navbar";
import { GlowCard } from "@/components/GlowCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FolderOpen, BookOpen, Plus, Play, Users, Shield, Code, ListChecks, Zap, AlertTriangle, Trophy, Maximize, Palette, Bot, Layers, Megaphone, GraduationCap, Lock, FileBarChart } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";
import { useEffect } from "react";

export const Route = createFileRoute("/manual")({
  head: () => ({ meta: [
    { title: "Setter Manual | CodeRace" },
    { name: "description", content: "CodeRace setter guide to lessons, competitions, imports and school collaboration." },
    { property: "og:title", content: "Setter Manual | CodeRace" },
    { property: "og:description", content: "Content formats, competition security and learner project workflows." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ManualPage,
});

function ManualPage() {
  const { isSetter, loading } = useUserRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isSetter) navigate({ to: "/learn" });
  }, [loading, isSetter, navigate]);

  if (loading || !isSetter) {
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
        <PageHeader title="Setter manual" context="CodeRace reference" icon={BookOpen} />

        {/* Table of Contents */}
        <section className="mb-8 border-b border-border pb-8">
          <h2 className="font-semibold mb-3">📑 Table of Contents</h2>
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            {[
              { group: "Getting started", items: [["overview","Platform Overview"],["folders","Managing Folders"],["themes","Theme Picker"],["tips","Tips & Best Practices"]] },
              { group: "Building content", items: [["quizzes","Creating & Editing Quizzes"],["questions","Question Types"],["code-questions","Code Questions & Test Cases"],["bulk","Bulk Import"],["bulk-format","Bulk Import Format Reference"],["ai","AI Assistant"]] },
              { group: "Running races", items: [["launching","Launching a Race"],["hosting","Hosting a Live Race"],["tournament","Tournament Mode (Rounds)"],["evaluation","Evaluation Mode"],["leaderboard","Leaderboard & Scoring"],["reports","Performance Reports"]] },
              { group: "Competitions", items: [["competitions","Scheduled Competitions"],["criteria","Criteria & Rubrics"]] },
              { group: "Security", items: [["anticheat","Anti-Cheat System"],["fullscreen","Fullscreen Security"],["authjoin","Sign-in Required to Join"]] },
              { group: "Learning", items: [["flashcards","Flashcards"],["lessons","Interactive Lesson Courses"],["tutorial","Learner Tutorial"]] },
              { group: "Community", items: [["announcements","Announcements"],["patrons","Patrons, Chat & Hub Access"],["hub-admin","Hub Moderation, Code Space & Arena"]] },
            ].map((g) => (
              <div key={g.group}>
                <p className="mb-1 font-semibold text-foreground">{g.group}</p>
                <ul className="space-y-1">
                  {g.items.map(([id, label]) => (
                    <li key={id}><a href={`#${id}`} className="text-primary hover:underline">{label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="manual-section" id="overview">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Zap className="h-5 w-5 text-primary" /> 1. Platform Overview
            </h2>
            <p className="text-sm text-muted-foreground mb-3">
              CodeRace is a real-time competitive quiz platform designed for ICT education. As a setter, you create quizzes organized in folders, then launch live "races" where students compete by answering questions as fast as possible.
            </p>
            <div className="rounded-lg border border-border bg-card/50 p-4 text-sm">
              <p className="font-medium mb-1">Key Concepts:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li><strong>Folders</strong> – Organize your quizzes by topic (e.g., "Networking", "Python Basics")</li>
                <li><strong>Quizzes</strong> – A set of questions with custom point values</li>
                <li><strong>Race</strong> – A live session where students compete in real-time</li>
                <li><strong>PIN</strong> – A 6-digit code students use to join your race</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="folders">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <FolderOpen className="h-5 w-5 text-primary" /> 2. Managing Folders
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p><strong>Creating a folder:</strong> Click the <span className="text-primary font-medium">"+ New Folder"</span> button on the Dashboard. Type a descriptive name and press Enter or click Create.</p>
              <p><strong>Opening a folder:</strong> Click on any folder card to see its quizzes.</p>
              <p><strong>Deleting a folder:</strong> Hover over a folder and click the red trash icon. <span className="text-destructive">Warning: This deletes ALL quizzes and questions inside it.</span></p>
            </div>
          </section>

          <section className="manual-section" id="themes">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Palette className="h-5 w-5 text-primary" /> 3. Theme Picker
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Open <strong>Settings → Theme Color</strong> and pick Cyan, Blue, Red, Purple, or Yellow. Your choice is saved to your profile and follows you across devices. The honeycomb background glows in the active theme color around your mouse cursor.</p>
            </div>
          </section>

          <section className="manual-section" id="tips">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Zap className="h-5 w-5 text-primary" /> 4. Tips & Best Practices
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <ul className="list-disc list-inside space-y-2">
                <li><strong>Prepare quizzes in advance:</strong> Create and organize quizzes before class. Use bulk import for large question sets.</li>
                <li><strong>Mix question types:</strong> Alternate between MCQ and Code questions to keep students engaged.</li>
                <li><strong>Vary point values:</strong> Assign more points to harder questions to reward effort.</li>
                <li><strong>Test your quiz first:</strong> Open two browser windows—one as setter, one as student—to verify everything works.</li>
                <li><strong>Display the PIN prominently:</strong> Use a projector to show the PIN screen so all students can see it.</li>
                <li><strong>Pace your questions:</strong> Don't rush. Give students time to read and answer before advancing.</li>
                <li><strong>Review flagged students:</strong> After the race, check for flagged students and discuss academic integrity.</li>
                <li><strong>Organize by topic:</strong> Use folders to group related quizzes (e.g., "Week 1", "Midterm Review").</li>
                <li><strong>Answers stay hidden:</strong> during a race learners only see whether their own pick was right or wrong — the correct option is never revealed on screen.</li>
              </ul>
            </div>
          </section>
          <section className="manual-section" id="quizzes">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <BookOpen className="h-5 w-5 text-primary" /> 5. Creating & Editing Quizzes
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p><strong>Create a quiz:</strong> Inside a folder, click <span className="text-primary font-medium">"+ Create Quiz"</span>. Fill in the title and description.</p>
              <p><strong>Edit a quiz:</strong> Click the "Edit" button next to any quiz to modify its title, description, or questions.</p>
              <p><strong>Save:</strong> Always click <span className="text-primary font-medium">"Save Quiz"</span> when you're done. Unsaved changes are lost.</p>
              <p><strong>Delete a quiz:</strong> Click the trash icon next to the quiz in the folder view.</p>
            </div>
          </section>

          <section className="manual-section" id="questions">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <ListChecks className="h-5 w-5 text-primary" /> 6. Question Types
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-card/50 p-4">
                <h3 className="flex items-center gap-2 font-semibold mb-2">
                  <ListChecks className="h-4 w-4 text-primary" /> MCQ (Multiple Choice)
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>4 options (A, B, C, D)</li>
                  <li>Click a letter button to set the correct answer (it turns blue)</li>
                  <li>Set custom point values per question</li>
                  <li>Students see instant feedback after submitting</li>
                </ul>
              </div>
              <div className="rounded-lg border border-border bg-card/50 p-4">
                <h3 className="flex items-center gap-2 font-semibold mb-2">
                  <Code className="h-4 w-4 text-primary" /> Code Completion
                </h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Provide starter code with blanks</li>
                  <li>Add the solution for reference</li>
                  <li>Students write code in a monospace editor</li>
                  <li>Code answers are submitted as text (manual grading)</li>
                </ul>
              </div>
            </div>
            <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <p className="font-medium text-primary mb-1">💡 Points:</p>
              <p className="text-muted-foreground">Each question has its own point value (default: 10). Use the point input next to each question to adjust. Higher points = harder questions.</p>
            </div>
          </section>

          <section className="manual-section" id="code-questions">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Code className="h-5 w-5 text-primary" /> 7. Code Questions & Test Cases
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Code questions in quizzes, tournaments, and evaluations now use the same Monaco editor. Setters pick a language and add test cases; learners get partial credit based on how many tests pass.</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Add a code question in the quiz creator, choose a language, then add tests (I/O pairs or assertions).</li>
                <li>Mark tests as <strong>hidden</strong> to prevent learners from seeing the expected output.</li>
                <li>Score = <code>(passed / total) × points</code> — partial credit is automatic.</li>
                <li>The evaluation report shows per-test pass/fail per learner.</li>
                <li>The AI Assistant can generate code questions with language + test cases on request.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="bulk">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Plus className="h-5 w-5 text-primary" /> 8. Bulk Import Formats
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Click <span className="text-primary font-medium">"ICT Bulk Upload"</span> in the quiz editor, then pick the format tab:
                Normal Quiz, Tournament, Evaluation, or Tournament Evaluation. You can paste text or upload a
                <code> .json</code> / <code>.csv</code> file. Anything declared inside the file (mode, rounds, evaluation) overrides the tab.
              </p>

              <p><strong>A. Normal quiz — JSON array (MCQ + code with test cases):</strong></p>
              <pre className="rounded-lg border border-input bg-background p-3 font-mono text-xs overflow-x-auto">
{`[
  {
    "type": "mcq",
    "content": "What layer is HTTP?",
    "points": 10,
    "timeLimit": 30,
    "options": ["Layer 1", "Layer 4", "Layer 7", "Layer 3"],
    "correctOption": 2
  },
  {
    "type": "code",
    "content": "Complete the function:",
    "points": 20,
    "language": "python",
    "testMode": "io",
    "starterCode": "def add(a, b):\\n    pass",
    "solution": "def add(a, b):\\n    return a + b",
    "testCases": [
      { "name": "adds", "stdin": "2 3", "expected": "5" },
      { "name": "hidden", "stdin": "10 1", "expected": "11", "is_hidden": true }
    ]
  }
]`}
              </pre>

              <p><strong>B. Tournament — wrap questions in an object with rounds:</strong></p>
              <pre className="rounded-lg border border-input bg-background p-3 font-mono text-xs overflow-x-auto">
{`{
  "mode": "tournament",
  "title": "ICT Championship",
  "rounds": [
    { "roundNumber": 1, "name": "Qualifiers", "durationSeconds": 300,
      "cutoffType": "top_n", "cutoffValue": 10 },
    { "roundNumber": 2, "name": "Finals", "durationSeconds": 420,
      "cutoffType": "top_pct", "cutoffValue": 50 }
  ],
  "questions": [
    { "type": "mcq", "content": "Binary of 10?", "roundNumber": 1,
      "options": ["1010","1100","1001","1110"], "correctOption": 0 }
  ]
}`}
              </pre>

              <p>
                <strong>C. Evaluation:</strong> same as A or B, but set <code>"mode": "evaluation"</code>.
                <strong> D. Tournament Evaluation:</strong> set <code>"mode": "tournament evaluation"</code> and include a
                <code> rounds</code> array — you get round cutoffs plus the full per-learner performance report.
              </p>

              <p><strong>E. CSV (MCQ only — code questions need JSON for their test cases):</strong></p>
              <pre className="rounded-lg border border-input bg-background p-3 font-mono text-xs overflow-x-auto">
{`type,content,points,timeLimit,round,options,correctIndex
mcq,"What does CPU stand for?",10,30,1,"Central Processing Unit|Computer Power Unit|Core Print Unit|Central Program Unit",0`}
              </pre>

              <p><strong>F. Test case fields</strong> — I/O mode: <code>name</code>, <code>stdin</code>, <code>expected</code>, <code>is_hidden</code>.
                Assertion mode: <code>name</code>, <code>code</code> (the assertion), <code>is_hidden</code>. Set the question's
                <code> testMode</code> to <code>"io"</code> or <code>"assert"</code>.</p>

              <p><strong>G. Lesson courses</strong> — in the lesson creator click "Bulk Import Lessons". Coding and plain text lessons can be mixed; see the plain text example in section 9.</p>
              <pre className="rounded-lg border border-input bg-background p-3 font-mono text-xs overflow-x-auto">
{`{
  "course": { "title": "Intro to Python", "subject": "Programming",
              "description": "Start coding" },
  "lessons": [
    { "title": "Variables",
      "concept_markdown": "A variable stores a value...",
      "objective": "Print the value of x",
      "hint": "Use print()",
      "language": "python",
      "starter_code": "x = 5\\n",
      "solution": "x = 5\\nprint(x)",
      "test_mode": "io",
      "test_cases": [{ "name": "prints 5", "expected": "5" }] }
  ]
}`}
              </pre>

              <p><strong>H. Flashcards</strong> — Settings → Flashcard Sets → Bulk import. One card per line
                (<code>front, back</code> / <code>front | back</code> / tab-separated), or JSON:</p>
              <pre className="rounded-lg border border-input bg-background p-3 font-mono text-xs overflow-x-auto">
{`[{ "front": "RAM", "back": "Random Access Memory" }]`}
              </pre>

              <p className="text-xs">
                Editing a course now updates lessons in place — learners keep their progress and never have to redo the course.
              </p>
            </div>
          </section>

          <section className="manual-section" id="bulk-format">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Zap className="h-5 w-5 text-primary" /> 9. Bulk Import Format Reference
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Works for quizzes, tournaments, evaluations and competitions. Paste JSON, CSV, or upload a .json/.csv/.docx file.</p>
              <p className="font-semibold text-foreground">Quiz / competition JSON</p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">{`{
  "title": "Python Basics",
  "description": "Week 3 check",
  "mode": "tournament",          // optional: "tournament" or "evaluation"
  "rounds": [
    { "name": "Round 1", "durationSeconds": 300, "cutoffType": "top_n", "cutoffValue": 10 }
  ],
  "questions": [
    {
      "type": "mcq",
      "content": "What does len('abc') return?",
      "points": 10, "timeLimit": 30, "round": 1,
      "options": ["2", "3", "4"],
      "correctOption": 1           // 0 = first option (or "answer": "3")
    },
    {
      "type": "code",
      "content": "Print the sum of two numbers read from input.",
      "points": 20, "language": "python",
      "testMode": "io",            // "io" (stdin/expected) or "assert"
      "starterCode": "a = int(input())\\nb = int(input())\\n",
      "solution": "print(a + b)",
      "testCases": [
        { "name": "Basic", "stdin": "2\\n3", "expected": "5" },
        { "name": "Hidden", "stdin": "10\\n5", "expected": "15", "hidden": true }
      ]
    }
  ]
}`}</pre>
              <p className="font-semibold text-foreground">Quiz CSV (multiple choice only)</p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">{`type,content,points,timeLimit,round,options,correct
mcq,"Capital of Uganda?",10,30,1,Kampala|Entebbe|Jinja,0`}</pre>
              <p className="font-semibold text-foreground">Lesson course JSON</p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">{`{ "title": "Intro to JS", "subject": "ICT",
  "lessons": [{ "title": "Variables", "concept_markdown": "# Variables...",
    "objective": "Log 5", "language": "javascript", "test_mode": "io",
    "starter_code": "", "solution": "console.log(5)",
    "test_cases": [{ "expected": "5" }] }] }`}</pre>
              <p className="font-semibold text-foreground">Plain text / AI prompting course JSON</p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">{`{
  "course": { "title": "AI Prompting", "subject": "ICT" },
  "lessons": [{
    "type": "text",
    "title": "Write a clear prompt",
    "concept_markdown": "# Clear prompts\\nDescribe the task, context and output format.",
    "objective": "Compose a useful prompt",
    "example_prompt": "Explain a computer network to a beginner in three bullet points.",
    "sample_answer": "A network connects devices so they can share data and resources."
  }]
}`}</pre>
              <p>Use <code>type: "text"</code>, <code>lesson_type: "text"</code> or <code>language: "text"</code>. Text lessons need no code or tests. The optional <code>example_prompt</code> and <code>sample_answer</code> fields appear in the reader; <code>starter_code</code> and <code>solution</code> are also accepted. Learners use <strong>Mark as complete</strong> to record progress.</p>
              <p className="font-semibold text-foreground">Flashcards</p>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">{`[{ "front": "CPU", "back": "Central Processing Unit" }]
// or one per line:  CPU | Central Processing Unit`}</pre>
            </div>
          </section>

          <section className="manual-section" id="ai">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Bot className="h-5 w-5 text-primary" /> 10. AI Assistant
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Click the floating <strong>bot icon</strong> (bottom-right) to open the AI assistant. It can help you draft questions, design rounds, build evaluations, manage flashcards, and explain concepts.</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Memory:</strong> the last 30 messages persist locally so the assistant remembers your conversation.</li>
                <li><strong>Resize/Expand:</strong> use the maximize button for a full-screen workspace.</li>
                <li><strong>Clear history:</strong> the trash icon resets memory.</li>
                <li><strong>Can create for you:</strong> standard quizzes, tournaments, <strong>evaluation tests</strong>, and flashcard sets (always with your explicit confirmation).</li>
                <li><strong>Publishing:</strong> ask the assistant to publish or unpublish any of your flashcard sets.</li>
                <li><strong>Lesson courses:</strong> the assistant can draft an outline, then create the full interactive course (with starter code + tests) once you approve.</li>
                <li><strong>Code questions:</strong> the assistant can add code questions with language + test cases directly into a quiz or evaluation.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="launching">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Play className="h-5 w-5 text-primary" /> 11. Launching a Race
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <ol className="list-decimal list-inside space-y-2">
                <li>Go to a folder and find the quiz you want to launch.</li>
                <li>Click the <span className="text-primary font-medium">"Launch"</span> button next to the quiz.</li>
                <li>A 6-digit PIN will be generated and displayed on screen.</li>
                <li>Share this PIN with your students (display on projector, read aloud, or copy).</li>
                <li>Students go to the homepage and click <span className="text-primary font-medium">"Join a Race"</span>, then enter the PIN and their name.</li>
                <li>You'll see students appear in the lobby in real-time.</li>
                <li>When ready, click <span className="text-primary font-medium">"Start Race"</span>.</li>
              </ol>
            </div>
          </section>

          <section className="manual-section" id="hosting">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Users className="h-5 w-5 text-primary" /> 12. Hosting a Live Race
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Once the race starts:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>The current question is shown on your screen with a live leaderboard.</li>
                <li>Click <span className="text-primary font-medium">"Next Question →"</span> to advance all students to the next question.</li>
                <li>Students can only see and answer the current question.</li>
                <li>The leaderboard updates in real-time as students submit answers.</li>
                <li>After the last question, click "Finish Race" to end the session.</li>
                <li>Use the "End" button to finish the race early at any time.</li>
              </ul>
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                <p className="font-medium text-primary mb-1">💡 Pro Tip:</p>
                <p>Display the launch screen on a projector so students can see the PIN and leaderboard. Control the pace by advancing questions when you're ready.</p>
              </div>
            </div>
          </section>

          <section className="manual-section" id="tournament">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Trophy className="h-5 w-5 text-primary" /> 13. Tournament Mode (Rounds)
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>In the quiz editor, toggle <strong>Tournament Rounds</strong> to group questions into elimination rounds.</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Assign each question a <code>round_number</code> (Round 1, 2, 3…).</li>
                <li>Per-round timer (e.g. 5 min) and qualification cutoff (top N or score threshold) advance only qualifiers.</li>
                <li>Eliminated participants enter <strong>Spectator Mode</strong> at <code>/standings</code> — they can still watch the live leaderboard.</li>
                <li>Animated round transitions play between rounds; auto-advance moves players to the next question once feedback is shown.</li>
                <li>The host can set a single global quiz duration in launch settings.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="evaluation">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Trophy className="h-5 w-5 text-primary" /> 14. Evaluation / Assessment Mode
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Evaluation mode turns a quiz into a live <strong>assessment</strong> for performance checking and grading.</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Toggle <strong>Evaluation / Assessment Mode</strong> in the quiz editor (mutually exclusive with Tournament).</li>
                <li>Plays live like a standard race with the same fullscreen & anti-cheat rules.</li>
                <li>At the end, every learner sees a <strong>per-question breakdown</strong>: correct, wrong, or skipped, plus points and accuracy percentage.</li>
                <li>The AI Assistant can create evaluations for you — just ask for a "test", "assessment", or "evaluation".</li>
                <li>Quizzes flagged as evaluations show an <span className="text-primary font-semibold">EVALUATION</span> badge in the folder view.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="leaderboard">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Trophy className="h-5 w-5 text-primary" /> 15. Leaderboard & Scoring
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <ul className="list-disc list-inside space-y-1">
                <li>Points are awarded based on the question's point value</li>
                <li>MCQ: Full points for correct answer, 0 for incorrect</li>
                <li>Code: Points are awarded at setter's discretion (manual review)</li>
                <li>The leaderboard ranks students by total score in descending order</li>
                <li>Students see a mini-leaderboard (top 5) during the race</li>
                <li>The full leaderboard is shown after the race finishes</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="reports">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <FileBarChart className="h-5 w-5 text-primary" /> 16. Performance Reports
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Every live session — race, tournament, or evaluation — now has a
                <strong> full report</strong> at{" "}
                <code>/report?sessionId=…</code>. Open it from the Launch page via the{" "}
                <span className="text-primary font-medium">Report</span> button.
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Ranking by performance</strong> — sorted by accuracy, with score as tie-breaker.</li>
                <li><strong>Per-question difficulty</strong> — see which questions the class struggled with (colour-coded pass rate).</li>
                <li><strong>Answer grid</strong> — for each learner, a check / cross / dash per question so you can spot patterns fast.</li>
                <li><strong>CSV export</strong> — one-click download for your gradebook.</li>
                <li>Updates in real time as answers come in — leave it open during the race.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="competitions">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Zap className="h-5 w-5 text-primary" /> 17. Scheduled Competitions
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Host one competition for learners in many places at the same time. Open <strong>Competitions</strong> in the top menu.</p>
              <ol className="list-decimal list-inside space-y-1">
                <li><strong>Appears on:</strong> when learners first see it listed (with a countdown).</li>
                <li><strong>Opens / Closes:</strong> the only window in which it can be taken. Questions stay hidden before it opens.</li>
                <li><strong>Time limit (optional):</strong> each learner's personal timer once they press Start; it auto-submits when time runs out.</li>
                <li><strong>Who can enter:</strong> everyone, or only chosen schools (patron organisations).</li>
                <li><strong>Questions:</strong> multiple choice, short answer (accepted answers list) and code (visible + hidden test cases).</li>
                <li><strong>Scoring:</strong> "points, then speed" breaks ties by finish time; "points only" keeps ties.</li>
                <li><strong>Live leaderboard:</strong> optionally shown while it's open; otherwise results appear after it closes. Setters see every school's results; patrons see their own students.</li>
                <li><strong>Question types:</strong> switch any question between Multiple choice, Short answer and Code with the type dropdown.</li>
                <li><strong>Per-question time (sec):</strong> leave blank for no limit. When a question's time runs out the learner moves on automatically and can't go back. The overall competition time still applies.</li>
                <li><strong>One question at a time:</strong> learners see questions one by one with a progress bar and a "Next question" button.</li>
                <li><strong>Server clock:</strong> all countdowns use the platform's clock, so a wrong device clock can't change opening or closing times.</li>
                <li><strong>Anti-cheat:</strong> computers only (phones blocked), fullscreen required, copy/paste disabled. The first fullscreen exit starts a 10-second warning: return in time or be disqualified. A second fullscreen exit disqualifies immediately. Leaving the competition tab still counts toward the separate 3-strike limit. Disqualification submits the attempt automatically.</li>
                <li>Keep it as <strong>Draft</strong> until ready, then <strong>Publish</strong>.</li>
              </ol>
              <p><strong>Results:</strong> each competition has a final rankings page showing school, time taken and score. Patrons see their own students' results.</p>
              <p><strong>Bulk import:</strong> use the same quiz format below. Short answer questions are added by hand.</p>
            </div>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">  <li><strong>Live boards:</strong> setters and patrons open <strong>Live boards</strong> in the menu to follow any competition's standings in real time (updates every 10 seconds), including who is still answering and strike counts. Patrons see their own school's students.</li>
                <li><strong>Export to Excel:</strong> on any leaderboard, click <strong>Export to Excel</strong> to download rank, name, school, score, time, tests passed, strikes and status as a spreadsheet file.</li>
                <li><strong>One attempt only:</strong> a learner who has already taken part only sees a summary of their past attempt, even if you later edit or reopen the competition.</li>
              </ul>
          </section>

          <section className="manual-section" id="criteria">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <FileBarChart className="h-5 w-5 text-primary" /> 18. Criteria & Rubrics
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Open <span className="text-primary font-medium">Criteria</span> from the dashboard to grade open-ended project work
                on creativity and problem solving instead of right/wrong answers.
              </p>
              <ol className="list-decimal list-inside space-y-2">
                <li><strong>Upload the brief:</strong> paste the project description or upload a <code>.txt</code>/<code>.md</code> file. The brief is what submissions are compared against.</li>
                <li><strong>Set the algorithm:</strong> each criterion has a label, a weight (%) and optional evidence keywords. Defaults are Creativity &amp; Originality (30%), Problem Solving (30%), Brief Alignment (25%) and Clarity &amp; Communication (15%). Keep the weights totalling 100%.</li>
                <li><strong>Set the passing score</strong> and publish the rubric when you want learners to see it.</li>
                <li><strong>Score submissions:</strong> paste or upload a learner's write-up/code, press <em>Run Algorithm</em>, review the per-criterion bars, then <em>Save Result</em>.</li>
                <li><strong>Ranked results:</strong> every saved submission appears ranked by weighted total, with pass/below-cutoff status and a criterion breakdown.</li>
              </ol>
              <p className="text-xs">
                How the score is derived: each criterion blends keyword evidence, answer depth, vocabulary variety and overlap with your
                brief into a 0–100 value; the final grade is the weighted average of those values. Adjust weights and keywords to tune it
                to your subject.
              </p>
            </div>
          </section>

          <section className="manual-section" id="anticheat">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Shield className="h-5 w-5 text-primary" /> 19. Anti-Cheat System
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>CodeRace includes a built-in anti-cheat system using the browser's Visibility API:</p>
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <h4 className="flex items-center gap-2 font-semibold text-destructive mb-2">
                  <AlertTriangle className="h-4 w-4" /> What Happens When a Student Switches Tabs:
                </h4>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Their current answer is <strong>auto-submitted immediately</strong></li>
                  <li>The answer is marked as <strong>"Flagged: Tab Switch"</strong></li>
                  <li>A full-screen warning overlay appears: <em>"Tab Switch Detected: Answer Auto-Submitted"</em></li>
                  <li>Their <strong>tab switch count increases</strong></li>
                  <li>A <AlertTriangle className="inline h-3 w-3 text-destructive" /> flag icon appears next to their name on the leaderboard</li>
                </ol>
              </div>
              <p>As the setter, you can see flagged students on the leaderboard with the warning icon. Hover to see the number of tab switches.</p>
            </div>
          </section>

          <section className="manual-section" id="fullscreen">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Maximize className="h-5 w-5 text-primary" /> 20. Fullscreen Security
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Live races require participants to be in fullscreen on a desktop browser:</p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Mobile is blocked entirely</strong> — participants must use a laptop/desktop.</li>
                <li>Exiting fullscreen issues a <strong>strike</strong> after a short debounce (so brief transitions or reloads don't count). A second exit triggers <strong>disqualification</strong>.</li>
                <li>On the first strike, a full-screen warning appears with a <strong>10-second countdown</strong> and a "Return to Fullscreen" button. Return in time to stay in the race.</li>
                <li>Tab switches still auto-submit the current answer and flag the participant.</li>
                <li>Disqualified players are moved to the spectator standings view.</li>
                <li>Page reloads and navigation away are detected and do <strong>not</strong> count as strikes.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="authjoin">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Lock className="h-5 w-5 text-primary" /> 21. Sign-in Required to Join
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                To keep races fair, every participant must be signed in. The <code>/join</code> page now
                shows a sign-in gate for anonymous visitors and pre-fills the participant name from their
                profile.
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Each user can join a given race <strong>only once</strong> — a database-level unique constraint blocks duplicate entries.</li>
                <li>If a signed-in learner rejoins by accident (e.g. after a refresh), they land back on their existing participant instead of a new one.</li>
                <li>Anonymous joins are no longer possible — the "Sign in to Join" panel replaces the PIN form until they authenticate.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="flashcards">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Layers className="h-5 w-5 text-primary" /> 22. Flashcards for Learners
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Setters can publish flashcard sets that learners study from their dashboard at <code>/learn</code>.</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Go to <strong>Settings → Flashcard Sets → New Set</strong>.</li>
                <li>Bulk import: paste one card per line as <code>front, back</code>, <code>front | back</code>, or tab-separated.</li>
                <li>New sets start as <strong>drafts</strong> (private). Click <strong>Publish</strong> on the set to make it visible to learners.</li>
                <li>Public sets appear in every learner's library and can be bookmarked. <strong>Unpublish</strong> anytime to pull it back.</li>
                <li>Ask the AI Assistant to draft flashcards from a topic and publish them for you.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="lessons">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <GraduationCap className="h-5 w-5 text-primary" /> 23. Interactive Lesson Courses
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Build guided, hands-on coding lessons. Learners see a three-column workbench: <strong>concept + objective</strong> on the left, a full <strong>Monaco (VS Code) editor</strong> in the middle, and <strong>live output / preview</strong> on the right.</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Click <strong>New Lesson Course</strong> on the dashboard (or ask the AI Assistant to draft an outline).</li>
                <li>Each lesson has: concept (markdown), objective, optional hint (unlocked after a failed run), starter code, and test cases.</li>
                <li>Languages: <strong>JavaScript</strong>, <strong>Python</strong> (Pyodide), <strong>HTML/CSS</strong> (live preview).</li>
                <li>Test modes: <strong>I/O</strong> (compare stdout to expected) or <strong>Assertion</strong> (write test code that throws on failure).</li>
                <li>Progress is saved per learner; the next lesson unlocks after the current one passes all tests.</li>
                <li><strong>Plain text lessons</strong> (AI prompting, theory, etc.): pick "Plain text lesson" on the lesson card. Add your explanation, an optional example prompt learners can copy, and an optional sample answer. Learners read it and click <strong>Mark as complete</strong> — no code needed.</li>
                <li>Manage your courses on the dashboard: edit, publish/unpublish, preview, or delete.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="tutorial">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <GraduationCap className="h-5 w-5 text-primary" /> 24. Learner Tutorial
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                First-time learners now see a short 5-step interactive walkthrough covering flashcards,
                joining races, tournaments, evaluations, and fair-play rules. It auto-appears once, and
                the completion timestamp is stored on their profile so it never bothers them again.
              </p>
              <p>
                Learners can also skip any step; skipping still marks the tutorial as complete.
              </p>
            </div>
          </section>

          <section className="manual-section" id="announcements">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Megaphone className="h-5 w-5 text-primary" /> 25. Announcements
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Post product updates that pop up as a modal on every signed-in user's screen. Perfect for
                announcing "new evaluation mode", schedule changes, or reminders.
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Open <strong>Announcements</strong> in the top navigation.</li>
                <li>Click <strong>New Announcement</strong>, add a title + body, and Publish.</li>
                <li>The popup appears once per user with an <strong>OK</strong> button; dismissals are stored so no one sees the same message twice.</li>
                <li>Toggle an announcement <em>Off</em> to stop delivery; toggle it back <em>On</em> to resurface it to anyone who hasn't already dismissed it.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="patrons">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Zap className="h-5 w-5 text-primary" /> 26. Patrons, Chat & Hub Access
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Patrons</strong> page: invite a school patron by email; they manage their students and see their progress and results.</li>
                <li><strong>Chat:</strong> setter ↔ patron coordination room.</li>
                <li><strong>Hub:</strong> setters and patrons can open groups and message students instantly; students need mutual approval to DM each other.</li>
                <li>Adults are always labelled ("Platform Setter", "Patron · School") so learners know who they're talking to.</li>
                <li>Group owners, patrons and setters use the gear icon to rename, freeze, promote moderators or remove members.</li>
              </ul>
            </div>
          </section>

          <section className="manual-section" id="hub-admin">
            <h2 className="flex items-center gap-2 text-lg font-bold mb-3">
              <Palette className="h-5 w-5 text-primary" /> 27. Student Hub — moderation &amp; code space
            </h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p><strong>Hub admin</strong> in your navbar opens the control center. It has four tabs:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li><strong>Reports</strong> — every report students file, with severity, category and who filed it. Type a reason (required) and move the report through new → under review → escalated → action taken / resolved / dismissed.</li>
                <li><strong>Groups</strong> — set any group to active, frozen (read-only) or archived. A reason is required.</li>
                <li><strong>Policies</strong> — switch student group creation, approval-before-live, the discover directory, private chat, mutual approval, blocking and reporting on or off. Two emergency switches freeze all group messaging or all group creation instantly. You also cap how many chat requests a student may send per hour.</li>
                <li><strong>Audit log</strong> — an immutable record of every administrative action: who, what, when and why. Message contents are never copied into it.</li>
              </ul>
              <p>Students get a <strong>Code space</strong> tab inside the hub: a scratch workbench with the same editor and runner used in races (JavaScript, Python, HTML/CSS). They run code in the browser and can share the result straight into a group conversation as a highlighted code block.</p>
              <p><strong>Code arena</strong> is the competition tab. Group owners, moderators and patrons create a mini competition (title, brief, language, duration), then press <em>Start sprint</em> to open the timer for everyone in that group. Members solve the brief in the built-in editor, run it, paste their output and submit once — resubmits overwrite the same entry.</p>
              <ul className="list-disc space-y-1 pl-5">
                <li><strong>Scoring</strong> — a clean run scores 100 base (40 otherwise) plus a speed bonus of up to 100 based on how early in the window the entry lands.</li>
                <li><strong>Leaderboard</strong> — updates live for the whole group; once the sprint is ended, everyone can read each other's submitted code to compare approaches.</li>
                <li><strong>XP & badges</strong> — 50 XP for a clean submission, 20 otherwise, plus badges such as <em>First finisher</em> and <em>Sprinter</em>. Hub XP leaders appear on the arena page.</li>
                <li><strong>Control</strong> — only group managers can start or end a sprint, and only members of that group can see or enter it.</li>
              </ul>
            </div>
          </section>

        </div>
      </main>
    </HoneycombLayout>
  );
}
