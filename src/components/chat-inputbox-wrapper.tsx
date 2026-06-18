"use client";

import ChatInputBox from "@/components/chat-input-box";

export function ChatInputBoxWrapper() {
  const handleSend = async (data: { text: string; file?: File }) => {
    console.log("Prompt:", data.text);
    console.log("File type:", data.file?.type ?? "No file");

    const response = await fetch("/api/agent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: data.text,
        fileType: data.file?.type || null,
      }),
    });

    const result = await response.json();

    console.log("Agent response:", result.output);
  };

  return <ChatInputBox onSend={handleSend} />;
}
