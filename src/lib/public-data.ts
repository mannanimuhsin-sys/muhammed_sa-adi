import { cache } from "react";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import {
  getBiography,
  getCollegeInfo,
  getDarsInfo,
  getSiteProfile,
  listAdvertisements,
  listAlbums,
  listArticles,
  listCollegePhotos,
  listInstitutions,
  listPhotos,
  listSocialLinks,
  listVideos,
} from "./store";

export const PUBLIC_CACHE_SECONDS = 300;

export const CACHE_TAGS = {
  profile: "public-profile",
  advertisements: "public-advertisements",
  socialLinks: "public-social-links",
  institutions: "public-institutions",
  biography: "public-biography",
  articles: "public-articles",
  gallery: "public-gallery",
  videos: "public-videos",
  college: "public-college",
  dars: "public-dars",
} as const;

export type PublicCacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export function invalidatePublicCache(
  tags: PublicCacheTag[],
  paths: string[] = ["/"]
): void {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const p of paths) {
    if (p === "/") {
      revalidatePath("/", "layout");
    } else {
      revalidatePath(p);
    }
  }
}

const cachedSiteProfile = unstable_cache(
  async () => getSiteProfile(),
  ["site-profile"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.profile] }
);
export const getCachedSiteProfile = cache(() => cachedSiteProfile());

const cachedAdvertisements = unstable_cache(
  async () => listAdvertisements(false),
  ["public-advertisements"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.advertisements] }
);
export const getCachedAdvertisements = cache(() => cachedAdvertisements());

const cachedSocialLinks = unstable_cache(
  async () => listSocialLinks(false),
  ["public-social-links"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.socialLinks] }
);
export const getCachedSocialLinks = cache(() => cachedSocialLinks());

const cachedInstitutions = unstable_cache(
  async () => listInstitutions(false),
  ["public-institutions"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.institutions] }
);
export const getCachedInstitutions = cache(() => cachedInstitutions());

const cachedBiography = unstable_cache(
  async () => getBiography(),
  ["public-biography"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.biography] }
);
export const getCachedBiography = cache(() => cachedBiography());

const cachedArticles = unstable_cache(
  async () => listArticles(false),
  ["public-articles"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.articles] }
);
export const getCachedArticles = cache(() => cachedArticles());

const cachedAlbums = unstable_cache(
  async () => listAlbums(),
  ["public-gallery-albums"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.gallery] }
);
export const getCachedAlbums = cache(() => cachedAlbums());

const cachedPhotos = unstable_cache(
  async () => listPhotos(false),
  ["public-gallery-photos"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.gallery] }
);
export const getCachedPhotos = cache(() => cachedPhotos());

const cachedVideos = unstable_cache(
  async (section: "class" | "dars" | "college") => listVideos(section, false),
  ["public-videos"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.videos] }
);
export const getCachedVideos = cache(
  (section: "class" | "dars" | "college") => cachedVideos(section)
);

const cachedCollegeInfo = unstable_cache(
  async () => getCollegeInfo(),
  ["public-college-info"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.college] }
);
export const getCachedCollegeInfo = cache(() => cachedCollegeInfo());

const cachedCollegePhotos = unstable_cache(
  async () => listCollegePhotos(false),
  ["public-college-photos"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.college] }
);
export const getCachedCollegePhotos = cache(() => cachedCollegePhotos());

const cachedDarsInfo = unstable_cache(
  async () => getDarsInfo(),
  ["public-dars-info"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [CACHE_TAGS.dars] }
);
export const getCachedDarsInfo = cache(() => cachedDarsInfo());
