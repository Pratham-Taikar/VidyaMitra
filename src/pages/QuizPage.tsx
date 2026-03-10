import { useState } from "react";
import { CheckCircle, XCircle, Clock, ArrowRight } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  correct: number;
}

const questions: Question[] = [
  {
    question: "Which Python library is primarily used for data manipulation?",
    options: ["NumPy", "Pandas", "Matplotlib", "Scikit-learn"],
    correct: 1,
  },
  {
    question: "What does SQL stand for?",
    options: ["Structured Query Language", "Simple Query Language", "Standard Query Logic", "Sequential Query Language"],
    correct: 0,
  },
  {
    question: "Which cloud provider offers the service 'Lambda'?",
    options: ["Google Cloud", "Microsoft Azure", "Amazon Web Services", "IBM Cloud"],
    correct: 2,
  },
  {
    question: "What is the purpose of Git in software development?",
    options: ["Database management", "Version control", "Testing", "Deployment"],
    correct: 1,
  },
  {
    question: "Which data structure uses FIFO ordering?",
    options: ["Stack", "Queue", "Tree", "Graph"],
    correct: 1,
  },
];

const QuizPage = () => {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft] = useState(30);

  const handleNext = () => {
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);

    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      setShowResult(true);
    }
  };

  const score = answers.filter((a, i) => a === questions[i].correct).length;

  if (showResult) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">Quiz Complete!</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here are your results</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-8 text-center card-shadow">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 mb-4">
            <span className="text-3xl font-bold text-primary">{score}/{questions.length}</span>
          </div>
          <p className="text-lg font-semibold text-foreground">
            {score >= 4 ? "Excellent!" : score >= 3 ? "Good job!" : "Keep practicing!"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            You scored {Math.round((score / questions.length) * 100)}%
          </p>
        </div>

        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
              {answers[i] === q.correct ? (
                <CheckCircle className="h-5 w-5 shrink-0 text-success mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-destructive mt-0.5" />
              )}
              <div>
                <p className="text-sm text-foreground">{q.question}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Correct: {q.options[q.correct]}
                </p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => { setCurrent(0); setAnswers([]); setShowResult(false); setSelected(null); }}
          className="w-full rounded-lg gradient-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
        >
          Retry Quiz
        </button>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Quiz</h1>
        <p className="mt-1 text-sm text-muted-foreground">Test your knowledge</p>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          Question {current + 1} of {questions.length}
        </span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {timeLeft}s
        </div>
      </div>
      <div className="h-2 rounded-full bg-accent overflow-hidden">
        <div
          className="h-full rounded-full gradient-primary transition-all duration-300"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question */}
      <div className="rounded-xl border border-border bg-card p-6 card-shadow">
        <p className="text-base font-medium text-foreground">{q.question}</p>
        <div className="mt-4 space-y-2">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                selected === i
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40"
              }`}
            >
              <span className="mr-2 font-medium text-muted-foreground">
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleNext}
        disabled={selected === null}
        className="w-full flex items-center justify-center gap-2 rounded-lg gradient-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        {current + 1 < questions.length ? "Next Question" : "Finish Quiz"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};

export default QuizPage;
