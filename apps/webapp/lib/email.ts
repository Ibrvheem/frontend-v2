import "server-only";

type Email = { to: string; subject: string; text: string };

// sends through Resend. without a key, development prints the email in the terminal
export async function sendEmail({ to, subject, text }: Email) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!key || !from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not set up: add RESEND_API_KEY and EMAIL_FROM");
    }
    console.log(`\n--- Email to ${to} ---\n${subject}\n\n${text}\n---\n`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!res.ok) throw new Error(`Resend returned ${res.status}: ${await res.text()}`);
}
