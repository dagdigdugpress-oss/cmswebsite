import { isAuthenticated } from "@/lib/auth";
import CmsApp from "@/components/CmsApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const authed = await isAuthenticated();
  return <CmsApp initialAuthed={authed} />;
}
