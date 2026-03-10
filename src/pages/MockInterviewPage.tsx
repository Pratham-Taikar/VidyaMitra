import { useState, useRef, useEffect } from "react";
import { Send, Bot, User } from "lucide-react";

interface Message {
  role: "ai" | "user";
  text: string;
}

const aiQuestions = [
  "Tell me about yourself and your career goals.",
  "What is your experience with Python and data analysis?",
  "Describe a challenging project you worked on and how you handled it.",
  "How do you stay updated with the latest technology trends?",
  "Where do you see yourself in 5 years?",
];

const MockInterviewPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "Welcome to your mock interview! I'll be asking you a series of questions to help you prepare. Let's begin." },
    { role: "ai", text: aiQuestions[0] },
  ]);
  const [input, setInput] = useState("");
  const [qIndex, setQIndex] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessages: Message[] = [...messages, { role: "user", text: input }];
    setInput("");

    const nextQ = qIndex + 1;
    if (nextQ < aiQuestions.length) {
      setTimeout(() => {
        setMessages([
          ...newMessages,
          { role: "ai", text: "Good answer! Let's move to the next question." },
          { role: "ai", text: aiQuestions[nextQ] },
        ]);
        setQIndex(nextQ);
      }, 800);
    } else {
      setTimeout(() => {
        setMessages([
          ...newMessages,
          { role: "ai", text: "Great job! You've completed the mock interview. Your interview readiness score is 72/100. Keep practicing!" },
        ]);
      }, 800);
    }
    setMessages(newMessages);
  };

  const progress = ((qIndex + 1) / aiQuestions.length) * 100;

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-foreground">Mock Interview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Practice with AI-powered interview simulation.
        </p>
        {/* Progress */}
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-accent overflow-hidden">
            <div
              className="h-full rounded-full gradient-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {qIndex + 1}/{aiQuestions.length}
          </span>
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-border bg-card p-4 space-y-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                m.role === "ai" ? "bg-primary/10" : "gradient-primary"
              }`}
            >
              {m.role === "ai" ? (
                <Bot className="h-4 w-4 text-primary" />
              ) : (
                <User className="h-4 w-4 text-primary-foreground" />
              )}
            </div>
            <div
              className={`max-w-[75%] rounded-xl px-4 py-3 text-sm ${
                m.role === "ai"
                  ? "bg-accent text-foreground"
                  : "gradient-primary text-primary-foreground"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type your answer..."
          className="flex-1 rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
        />
        <button
          onClick={handleSend}
          className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default MockInterviewPage;
