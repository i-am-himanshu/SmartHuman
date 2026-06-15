import { setupCorsair } from "corsair";
import { corsair } from "@/server/corsair";

export async function onUserCreated(userId: string) {
  await setupCorsair(corsair, { tenantId: userId });
}
