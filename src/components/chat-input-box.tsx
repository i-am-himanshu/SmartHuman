"use client";

import { useState, useEffect } from "react";
import { Plus, Mic, ArrowUp } from "lucide-react";

export default function ChatInputBox() {
  const [prompt, setPrompt] = useState<string>("");
  const [greeting, setGreeting] = useState<string>("Hello");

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
          <textarea
            value={prompt}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setPrompt(e.target.value)
            }
            placeholder="Ask to check unread emails, draft a reply, or schedule a meeting and notify the attendees..."
            rows={3}
            className="w-full resize-none bg-transparent px-4 pt-4 pb-12 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Attach"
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
                disabled={!prompt.trim()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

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
