import { runCorsairAgent } from "@/server/corsair/agent";
import { validateGmailAttachment } from "@/lib/gmail-attachments";
import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromSession } from "../connect/route";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const userID = await getUserIdFromSession(request);

  if (!userID) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const promptValue = formData.get("prompt");
  const fileValue = formData.get("file");

  const prompt = typeof promptValue === "string" ? promptValue.trim() : "";
  const file = fileValue instanceof File ? fileValue : undefined;

  if (!prompt && !file) {
    return NextResponse.json(
      { error: "Prompt or file is required" },
      { status: 400 },
    );
  }

  let attachment:
    | {
        name: string;
        type: string;
        size: number;
        buffer: Buffer;
      }
    | undefined;

  if (file) {
    const validation = validateGmailAttachment(file);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.reason }, { status: 400 });
    }

    attachment = {
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
      buffer: Buffer.from(await file.arrayBuffer()),
    };
  }

  const output = await runCorsairAgent(prompt, userID, attachment);

  return NextResponse.json({ output });
}
