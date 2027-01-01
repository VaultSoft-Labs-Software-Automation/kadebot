import React from "react";

export function ChatMessageText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1 text-[14px] leading-relaxed break-words">
      {lines.map((line, lineIdx) => {
        if (!line) return <div key={lineIdx} className="h-1" />;
        const parts = line.split(/(\*[^*]+\*)/g);
        return (
          <p key={lineIdx}>
            {parts.map((part, i) =>
              part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
                <strong key={i} className="font-semibold">
                  {part.slice(1, -1)}
                </strong>
              ) : (
                <React.Fragment key={i}>{part}</React.Fragment>
              ),
            )}
          </p>
        );
      })}
    </div>
  );
}
