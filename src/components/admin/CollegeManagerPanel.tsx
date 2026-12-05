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

export default function CollegeManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [collegeName, setCollegeName] = useState("");
  const [location, setLocation] = useState("");
  const [introduction, setIntroduction] = useState("");
  const [history, setHistory] = useState("");
  const [objectives, setObjectives] = useState("");
  const [educationalActivities, setEducationalActivities] = useState("");
  const [academicProgrammes, setAcademicProgrammes] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [photos, setPhotos] = useState<CollegePhoto[]>([]);

  const [photoTitle, setPhotoTitle] = useState("");
  const [photoDesc, setPhotoDesc] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  async function loadCollege() {
    const res = await fetch("/api/college?all=1");
    const data = (await res.json()) as {
      info?: Record<string, string>;
      photos?: CollegePhoto[];
    };
    if (data.info) {
      setCollegeName(data.info.college_name || "");
      setLocation(data.info.location || "");
      setIntroduction(data.info.introduction || "");
      setHistory(data.info.history || "");
      setObjectives(data.info.objectives || "");
      setEducationalActivities(data.info.educational_activities || "");
      setAcademicProgrammes(data.info.academic_programmes || "");
      setContactInfo(data.info.contact_info || "");
      setContactName(data.info.contact_name || "");
      setContactRole(data.info.contact_role || "");
      setContactPhone(data.info.contact_phone || "");
    }
    setPhotos(data.photos || []);
  }

  useEffect(() => {
    loadCollege();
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
        history,
        objectives,
        educational_activities: educationalActivities,
        academic_programmes: academicProgrammes,
        contact_info: contactInfo,
        contact_name: contactName,
        contact_role: contactRole,
        contact_phone: contactPhone,
      }),
    });
    if (res.ok) {
      onToast({ type: "success", text: "Hifzul Quran College details saved." });
    } else {
      onToast({ type: "error", text: "Failed to save college details." });
    }
  }

  async function handleAddPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!photoUrl) {
      onToast({ type: "error", text: "Please upload a photograph first." });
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
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSaveInfo}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-5 text-xl font-bold text-[#0B1F3A]">
          Hifzul Quran College Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              College Name
            </label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          {[
            ["Introduction (ആമുഖം)", introduction, setIntroduction],
            ["Institutional History (ചരിത്രം)", history, setHistory],
            ["Objectives (ലക്ഷ്യങ്ങൾ)", objectives, setObjectives],
            [
              "Educational Activities (വിദ്യാഭ്യാസ പ്രവർത്തനങ്ങൾ)",
              educationalActivities,
              setEducationalActivities,
            ],
            [
              "Academic Programmes (അക്കാദമിക് പ്രോഗ്രാമുകൾ)",
              academicProgrammes,
              setAcademicProgrammes,
            ],
            ["Contact Information (ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ)", contactInfo, setContactInfo],
          ].map(([label, val, setter]) => (
            <div key={label as string} className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
                {label as string}
              </label>
              <textarea
                rows={3}
                value={val as string}
                onChange={(e) =>
                  (setter as React.Dispatch<React.SetStateAction<string>>)(
                    e.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
              />
            </div>
          ))}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Contact Person Name (പേര്)
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Enter person name"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Position / Role (സ്ഥാനം / പദവി)
            </label>
            <input
              type="text"
              value={contactRole}
              onChange={(e) => setContactRole(e.target.value)}
              placeholder="e.g., Principal / Coordinator"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Mobile Number (WhatsApp &amp; Call buttons appear automatically)
            </label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="e.g., +91 9876543210"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] hover:bg-[#102A43]"
        >
          <Save className="h-4 w-4" />
          Save College Information
        </button>
      </form>

      {/* College Photos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-display mb-4 text-lg font-bold text-[#0B1F3A]">
          College Photographs ({photos.length})
        </h3>
        <form onSubmit={handleAddPhoto} className="mb-6 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ImageUploadControl
              label="Upload College Photograph"
              currentUrl={photoUrl}
              onUploaded={(url) => setPhotoUrl(url)}
              onError={(msg) => onToast({ type: "error", text: msg })}
            />
          </div>
          <input
            type="text"
            required
            value={photoTitle}
            onChange={(e) => setPhotoTitle(e.target.value)}
            placeholder="Photo title"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="text"
            value={photoDesc}
            onChange={(e) => setPhotoDesc(e.target.value)}
            placeholder="Description (optional)"
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-[#D4B46A] sm:w-fit"
          >
            <Plus className="h-4 w-4" />
            Add College Photo
          </button>
        </form>

        <div className="grid gap-4 sm:grid-cols-3">
          {photos.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-xl border border-slate-200">
              <img src={p.image_url} alt={p.title} className="h-36 w-full object-cover" />
              <div className="flex items-center justify-between p-3">
                <span className="text-xs font-semibold text-[#0B1F3A]">{p.title}</span>
                <button
                  type="button"
                  onClick={() => handleDeletePhoto(p.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* College Videos */}
      <VideoManagerPanel
        section="college"
        heading="Hifzul Quran College"
        onToast={onToast}
      />
    </div>
  );
}
