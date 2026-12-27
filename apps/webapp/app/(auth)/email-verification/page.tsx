import { redirect } from "next/navigation";
import { EmailVerificationForm } from "./_components/email-verification-form";

export default async function EmailVerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email } = await searchParams;
  if (typeof email !== "string" || !email) redirect("/sign-in");

  return <EmailVerificationForm email={email} />;
}
