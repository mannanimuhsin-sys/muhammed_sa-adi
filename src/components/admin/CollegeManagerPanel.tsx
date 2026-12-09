"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { ImageUploadControl, type ToastMessage } from "./AdminShared";
import VideoManagerPanel from "./VideoManagerPanel";

interface CollegePhoto {
  id: number;
  title: string;
  description: string;
  image_url: string;
}

interface CollegeContactDetails {
  email?: string;
  secondary_phone?: string;
  organization_name?: string;
}

export default function CollegeManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [collegeName, setCollegeName] = useState("");
  const [location, setLocation] = useState("");
  const [introduction, setIntroduction] = useState("");
  const [features, setFeatures] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [photos, setPhotos] = useState<CollegePhoto[]>([]);
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoDesc, setPhotoDesc] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  async function loadCollege() {
    try {
      const res = await fetch("/api/college?all=1");
      const data = (await res.json()) as {
        info?: Record<string, string>;
        photos?: CollegePhoto[];
      };
      if (data.info) {
        setCollegeName(data.info.college_name || "അൽ നൂർ ഹിഫ്‌ളുൽ ഖുർആൻ കോളേജ്");
        setLocation(data.info.location || "നെല്ലിക്കുന്ന്, കാസർകോട്");
        setIntroduction(data.info.introduction || "ശൈഖുനാ ഉസ്താദ് മുഹമ്മദ് സഅദി വളാഞ്ചേരിയുടെ നേതൃത്വത്തിൽ.");
        setFeatures((data.info.educational_activities || "പ്രഗൽഭരായ ഹാഫിളീങ്ങളുടെ ശിക്ഷണത്തിൽ മൂന്ന് വർഷത്തെ ഹിഫ്‌ള് പഠനം.\nതജ്‌വീദ് പഠനങ്ങൾ.\nഖുർആൻ പാരായണ പരിശീലനത്തിനായി ഡിജിറ്റൽ സംവിധാനങ്ങൾ.\nഹിഫ്‌ള് പഠനം പൂർത്തിയായവർക്ക് ദർസ് പഠനത്തോടൊപ്പം ദൗറ സൗകര്യം.\nഅറബിക്, ഇംഗ്ലീഷ് ഭാഷകളിൽ പരിജ്ഞാനം നൽകുന്നു.\nപ്രസംഗം, കലാ-സാഹിത്യ മേഖലകളിൽ പരിശീലനം.\nവിശാലമായ ലൈബ്രറി, കമ്പ്യൂട്ടർ പഠന സൗകര്യങ്ങൾ.\nഎല്ലാ ക്ലാസുകളിലും സ്കൂൾ വിഷയങ്ങളിൽ പ്രത്യേക പഠന സൗകര്യം.").split(/\\r?\\n/).filter((line) => !/(?:എസി|എ\\.സി\\.?|A\\.?C\\.?)\\s*ബെഡ്.?റൂം/i.test(line)).join("\\n"));
        setContactPhone(data.info.contact_phone || "");
        setContactName(data.info.contact_name || "സയ്യിദ് മുസമ്മിൽ നിസാമി");
        setContactRole(data.info.contact_role || "വൈസ് പ്രിൻസിപ്പാൾ");
        let details: CollegeContactDetails = {};
        try {
          details = JSON.parse(data.info.contact_info || "{}") as CollegeContactDetails;
        } catch {
          details = { organization_name: data.info.contact_info || "" };
        }
        setOrganizationName(details.organization_name || "IRSHADU TWALABA SAHITHYA SAMAJAM");
        setEmail(details.email || "irshadutwalaba@gmail.com");
        setSecondaryPhone("+91 70120 64269");
      }
      setPhotos(data.photos || []);
    } catch {
      onToast({ type: "error", text: "Failed to load college details." });
    }
  }

  useEffect(() => {
    loadCollege();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/college", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        college_name: collegeName,
        location,
        introduction,
        educational_activities: features,
        contact_info: JSON.stringify({
          organization_name: organizationName,
          email,
          secondary_phone: secondaryPhone,
        }),
        contact_name: contactName,
        contact_role: contactRole,
        contact_phone: contactPhone,
      }),
    });
    if (res.ok) {
      onToast({ type: "success", text: "College details saved successfully." });
    } else {
      onToast({ type: "error", text: "Failed to save college details." });
    }
  }

  async function handleAddPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!photoUrl) {
      onToast({ type: "error", text: "Please upload a college photograph first." });
      return;
    }
    const res = await fetch("/api/college", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: photoTitle,
        description: photoDesc,
        image_url: photoUrl,
        is_published: true,
      }),
    });
    if (res.ok) {
      onToast({ type: "success", text: "College photograph added." });
      setPhotoTitle("");
      setPhotoDesc("");
      setPhotoUrl("");
      await loadCollege();
    } else {
      onToast({ type: "error", text: "Failed to add photograph." });
    }
  }

  async function handleDeletePhoto(id: number) {
    if (!confirm("Delete this college photograph?")) return;
    const res = await fetch(`/api/college?photoId=${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast({ type: "success", text: "Photograph deleted." });
      await loadCollege();
    } else {
      onToast({ type: "error", text: "Failed to delete photograph." });
    }
  }

  const fieldClass =
    "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]";

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSaveInfo}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="mb-5 text-xl font-bold text-[#0B1F3A]">
          Al Noor Hifzul Quran College — Profile &amp; Contact
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">College Name (കോളേജിന്റെ പേര്)</label>
            <input value={collegeName} onChange={(e) => setCollegeName(e.target.value)} className={fieldClass} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Location (സ്ഥലം)</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className={fieldClass} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Introduction / ആമുഖം</label>
            <textarea rows={2} value={introduction} onChange={(e) => setIntroduction(e.target.value)} className={fieldClass} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">സവിശേഷതകൾ (ഓരോ കാര്യവും പുതിയ വരിയിൽ നൽകുക)</label>
            <textarea rows={10} value={features} onChange={(e) => setFeatures(e.target.value)} className={fieldClass} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Organization / Samajam Name</label>
            <input value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Contact Number 1</label>
            <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className={fieldClass} placeholder="9562689050" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Contact Number 2</label>
            <input type="tel" value={secondaryPhone} onChange={(e) => setSecondaryPhone(e.target.value)} className={fieldClass} placeholder="9633001713" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} placeholder="name@example.com" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Contact Person (Optional)</label>
            <input value={contactName} onChange={(e) => setContactName(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">Position / Role (Optional)</label>
            <input value={contactRole} onChange={(e) => setContactRole(e.target.value)} className={fieldClass} />
          </div>
        </div>

        <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] hover:bg-[#102A43]">
          <Save className="h-4 w-4" />
          Save College Information
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="mb-2 text-lg font-bold text-[#0B1F3A]">College / Campus Photographs ({photos.length})</h3>
        <p className="mb-4 text-xs text-slate-500">Upload കോളേജ് കെട്ടിടം, ക്ലാസ് മുറികൾ, ലൈബ്രറി തുടങ്ങിയ സ്ഥാപനത്തിന്റെ ചിത്രങ്ങൾ. വ്യക്തികളുടെ ഫോട്ടോകൾ ആവശ്യമില്ല.</p>
        <form onSubmit={handleAddPhoto} className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ImageUploadControl label="Upload College / Campus Photograph" currentUrl={photoUrl} onUploaded={setPhotoUrl} onError={(msg) => onToast({ type: "error", text: msg })} />
          </div>
          <input required value={photoTitle} onChange={(e) => setPhotoTitle(e.target.value)} placeholder="Photo title" className={fieldClass} />
          <input value={photoDesc} onChange={(e) => setPhotoDesc(e.target.value)} placeholder="Description (optional)" className={fieldClass} />
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-[#D4B46A] sm:w-fit">
            <Plus className="h-4 w-4" /> Add College Photo
          </button>
        </form>
        <div className="grid gap-4 sm:grid-cols-3">
          {photos.map((photo) => (
            <div key={photo.id} className="overflow-hidden rounded-xl border border-slate-200">
              <img src={photo.image_url} alt={photo.title} className="h-36 w-full object-cover" />
              <div className="flex items-center justify-between p-3">
                <span className="text-xs font-semibold text-[#0B1F3A]">{photo.title}</span>
                <button type="button" onClick={() => handleDeletePhoto(photo.id)} className="text-red-600 hover:text-red-800" aria-label="Delete photograph">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <VideoManagerPanel section="college" heading="Hifzul Quran College" onToast={onToast} />
    </div>
  );
}
