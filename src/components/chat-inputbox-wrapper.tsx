"use client";

import ChatInputBox from "@/components/chat-input-box";

export function ChatInputBoxWrapper() {
  const handleSend = async (data: { text: string; file?: File }) => {
    console.log("Prompt:", data.text);
    console.log("File type:", data.file?.type ?? "No file");

    const formData = new FormData();
    formData.append("prompt", data.text);

    if (data.file) {
      formData.append("file", data.file);
    }

    const response = await fetch("/api/agent", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("Agent request failed:", result);
      return;
    }

    console.log("Agent response:", result.output);
  };

  return <ChatInputBox onSend={handleSend} />;
}
