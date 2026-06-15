import { LoginForm } from "@/components/login-form";
import { onUserCreated } from "@/server/corsair/onboarding";
import { auth } from "@/server/utils/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const userID = session?.user.id;

    await onUserCreated(userID);

    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  );
}
