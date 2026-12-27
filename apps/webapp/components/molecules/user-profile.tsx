import { getUser } from "@/lib/auth/server";
import ProfileMenu from "./profile-menu";

export default async function UserProfile() {
  const user = await getUser();
  if (!user) return null;

  return <ProfileMenu name={user.name} email={user.email} />;
}
