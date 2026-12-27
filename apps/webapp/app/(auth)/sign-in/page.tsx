import { VisualPanel } from "../_components/visual-panel";
import { SignInForm } from "./_components/sign-in-form";

export default function SignInPage() {
  return (
    <div className="grid flex-1 md:grid-cols-2">
      <VisualPanel />
      <SignInForm />
    </div>
  );
}
