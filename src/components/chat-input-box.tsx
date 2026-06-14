"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Mic, ArrowUp, Paperclip, X } from "lucide-react";
import { validateGmailAttachment } from "@/lib/gmail-attachments";

interface AssistantPromptProps {
  onSend?: (data: { text: string; file?: File }) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatInputBox({ onSend }: AssistantPromptProps) {
  const [prompt, setPrompt] = useState<string>("");
  const [greeting, setGreeting] = useState<string>("Hello");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 18) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  const suggestions: string[] = [
    "What emails came in today?",
    "Schedule a meeting with Sarah tomorrow at 3 PM",
    "Find unread emails from my manager",
  ];

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (!selected) return;

    const result = validateGmailAttachment(selected);
    if (!result.ok) {
      setFileError(result.reason);
      setFile(null);
      return;
    }
    setFileError(null);
    setFile(selected);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFileError(null);
  };

  const handleSend = () => {
    if (!prompt.trim() && !file) return;
    onSend?.({ text: prompt.trim(), file: file ?? undefined });
    setPrompt("");
    setFile(null);
    setFileError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex w-full flex-col items-center px-4 py-12">
      <h1 className="text-center text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
        {greeting}, Alex
      </h1>
      <p className="mt-3 max-w-xl text-center text-base text-zinc-500 sm:text-lg dark:text-zinc-400">
        Your inbox and calendar, one message away.
      </p>

      <div className="mt-8 w-full max-w-2xl">
        <div className="relative rounded-2xl border border-zinc-200 bg-white shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:focus-within:ring-zinc-700">
          {file && (
            <div className="flex items-center gap-2 px-4 pt-4">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Paperclip className="h-3.5 w-3.5 shrink-0" />
                <span className="max-w-[200px] truncate">{file.name}</span>
                <span className="shrink-0 text-zinc-400 dark:text-zinc-500">
                  {formatFileSize(file.size)}
                </span>
                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={handleRemoveFile}
                  className="ml-1 shrink-0 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            </div>
          )}

          <textarea
            value={prompt}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setPrompt(e.target.value)
            }
            onKeyDown={handleKeyDown}
            placeholder="Ask to check unread emails, draft a reply, or schedule a meeting and notify the attendees..."
            rows={3}
            className="w-full resize-none bg-transparent px-4 pt-4 pb-12 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between">
            <button
              type="button"
              title="Add attachments"
              aria-label="Add attachments"
              onClick={handleAttachClick}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Voice input"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <Mic className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Send"
                onClick={handleSend}
                disabled={!prompt.trim() && !file}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {fileError && (
          <p className="mt-2 px-1 text-xs text-red-500 dark:text-red-400">
            {fileError}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setPrompt(s)}
              className="rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
