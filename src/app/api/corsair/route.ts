import { corsair } from "@/server/corsair";
import type { NextRequest } from "next/server";
import { getUserIdFromSession } from "../connect/route";

export async function GET(request: NextRequest) {
  const userId = await getUserIdFromSession(request);

  if (userId) {
    const tenant = corsair.withTenant(userId);

    const messages = await tenant.gmail.api.messages.list({ maxResults: 12 });

    console.log(messages);

    const message = await tenant.gmail.api.messages.get({
      id: "19eb9f5af4cbcaeb",
    });

    console.log(message);

    // const messageList = await tenant.gmail.api.drafts.list({ maxResults: 10 });

    // console.log(messageList);

    return Response.json({ Ok: true });
  }
}
