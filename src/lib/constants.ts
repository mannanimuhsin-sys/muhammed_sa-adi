export const GALLERY_CATEGORIES = [
  "Official Portraits",
  "Personal Photographs",
  "Religious Programmes",
  "Public Lectures",
  "Institutional Events",
  "Educational Activities",
  "Important Moments",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const GALLERY_CATEGORY_LABELS_ML: Record<string, string> = {
  "Official Portraits": "ഔദ്യോഗിക ചിത്രങ്ങൾ",
  "Personal Photographs": "വ്യക്തിഗത ചിത്രങ്ങൾ",
  "Religious Programmes": "മതപരമായ പരിപാടികൾ",
  "Public Lectures": "പൊതുപ്രഭാഷണങ്ങൾ",
  "Institutional Events": "സ്ഥാപന പരിപാടികൾ",
  "Educational Activities": "വിദ്യാഭ്യാസ പ്രവർത്തനങ്ങൾ",
  "Important Moments": "പ്രധാന നിമിഷങ്ങൾ",
};
