import { redirect } from "next/navigation";
import { ResetPasswordForm } from "./_components/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email } = await searchParams;
  if (typeof email !== "string" || !email) redirect("/sign-in");

  return <ResetPasswordForm email={email} />;
}
