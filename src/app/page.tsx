import { KaliDesktop } from "@/components/kali/kali-desktop";
import { getBasePath } from "@/lib/base-path";
import { getProfile, getThm } from "@/lib/data";

export default function Home() {
  const profile = getProfile();
  const thm = getThm();
  const basePath = getBasePath();

  return (
    <KaliDesktop
      profile={profile}
      thm={thm}
      basePath={basePath}
    />
  );
}
