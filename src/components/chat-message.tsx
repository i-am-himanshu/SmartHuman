import { FileText } from "lucide-react";

interface ChatMessageAttachment {
  fileName: string;
  sizeBytes: number;
  mimeType: string;
}

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  attachment?: ChatMessageAttachment;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatMessage({
  role,
  content,
  attachment,
}: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
          isUser
            ? "bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900"
            : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
        }`}
      >
        {attachment && (
          <div
            className={`mb-2 flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
              isUser
                ? "border-white/20 bg-white/10"
                : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span className="max-w-[160px] truncate">
              {attachment.fileName}
            </span>
            <span className="shrink-0 opacity-60">
              {formatFileSize(attachment.sizeBytes)}
            </span>
          </div>
        )}
        {content && <p className="whitespace-pre-wrap">{content}</p>}
      </div>
    </div>
  );
}
