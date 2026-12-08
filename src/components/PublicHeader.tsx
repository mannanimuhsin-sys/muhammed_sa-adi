import { getCachedSiteProfile } from "@/lib/public-data";
import SiteHeader from "./SiteHeader";

export default async function PublicHeader() {
  const profile = await getCachedSiteProfile();
  return <SiteHeader officialPhotoUrl={profile.official_photo_url} />;
}
