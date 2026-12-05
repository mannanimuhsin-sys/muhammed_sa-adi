import { getSiteProfile } from "@/lib/store";
import SiteHeader from "./SiteHeader";

export default async function PublicHeader() {
  const profile = await getSiteProfile();
  return <SiteHeader officialPhotoUrl={profile.official_photo_url} />;
}
