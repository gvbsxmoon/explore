"use client";

import { Badge } from "@/components/ui/badge";
import { TOPIC_TAGS, type TopicTag } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TagFilter({
  selected,
  onChange,
}: {
  selected: TopicTag[];
  onChange: (tags: TopicTag[]) => void;
}) {
  const toggle = (tag: TopicTag) => {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else {
      onChange([...selected, tag]);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {TOPIC_TAGS.map((tag) => {
        const active = selected.includes(tag);
        return (
          <button key={tag} onClick={() => toggle(tag)}>
            <Badge
              variant={active ? "default" : "outline"}
              className={cn(
                "text-xs font-medium cursor-pointer transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "border-primary/40 text-primary hover:bg-primary/10"
              )}
            >
              {tag}
            </Badge>
          </button>
        );
      })}
    </div>
  );
}
