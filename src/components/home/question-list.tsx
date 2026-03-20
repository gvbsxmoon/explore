import type { Question } from "@/lib/types";
import { Separator } from "@/components/ui/separator";

export function QuestionList({ questions }: { questions: Question[] }) {
  if (questions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No questions yet.</p>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map((q, i) => (
        <div key={q.questionId}>
          {i > 0 && <Separator className="mb-3" />}
          <p className="text-sm">{q.question}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {q.name}
            {q.position && ` · ${q.position}`}
            {q.department && ` · ${q.department}`}
          </p>
        </div>
      ))}
    </div>
  );
}
