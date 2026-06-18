import { runCorsairAgent } from "@/server/corsair/agent";
import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromSession } from "../connect/route";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const prompt = body.prompt;

  const userID = await getUserIdFromSession(request);

  if (userID && prompt) {
    const output = await runCorsairAgent(prompt, userID);

    return NextResponse.json({ output });
  }

  return NextResponse.json(
    {
      Ok: "Failure",
    },
    { status: 401 },
  );
}
