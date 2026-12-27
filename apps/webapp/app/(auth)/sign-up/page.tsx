import { VisualPanel } from "../_components/visual-panel";
import { SignUpForm } from "./_components/sign-up-form";

export default function SignUpPage() {
  return (
    <div className="grid flex-1 md:grid-cols-2">
      <VisualPanel />
      <SignUpForm />
    </div>
  );
}
