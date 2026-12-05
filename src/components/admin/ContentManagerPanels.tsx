"use client";

import { useEffect, useState } from "react";
import { KeyRound, Plus, Save, Trash2 } from "lucide-react";
import { ImageUploadControl, type ToastMessage } from "./AdminShared";

/* -------------------------------------------------------------------------- */
/* 5. BIOGRAPHY & HOMEPAGE PROFILE MANAGEMENT                                 */
/* -------------------------------------------------------------------------- */
export function BiographyManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [profile, setProfile] = useState({
    full_name_en: "",
    full_name_ml: "",
    designation_en: "",
    designation_ml: "",
    short_intro: "",
    official_photo_url: "",
  });

  const [bio, setBio] = useState({
    full_name: "",
    date_of_birth: "",
    birthplace: "",
    native_place: "",
    family_background: "",
    general_education: "",
    islamic_education: "",
    teachers_mentors: "",
    qualifications: "",
    teaching_career: "",
    religious_activities: "",
    organizational_responsibilities: "",
    achievements: "",
    additional_notes: "",
  });

  useEffect(() => {
    Promise.all([fetch("/api/profile"), fetch("/api/biography")])
      .then(async ([pRes, bRes]) => {
        const pData = (await pRes.json()) as { profile?: typeof profile };
        const bData = (await bRes.json()) as { biography?: typeof bio };
        if (pData.profile) setProfile(pData.profile);
        if (bData.biography) setBio(bData.biography);
      })
      .catch(() => onToast({ type: "error", text: "Failed to load profile/biography." }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    onToast(
      res.ok
        ? { type: "success", text: "Homepage profile & official photo updated!" }
        : { type: "error", text: "Failed to update homepage profile." }
    );
  }

  async function saveBiography(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/biography", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bio),
    });
    onToast(
      res.ok
        ? { type: "success", text: "Biography updated successfully!" }
        : { type: "error", text: "Failed to update biography." }
    );
  }

  const bioFields: Array<{ key: keyof typeof bio; label: string; multiline?: boolean }> = [
    { key: "full_name", label: "Full Name" },
    { key: "date_of_birth", label: "Date of Birth" },
    { key: "birthplace", label: "Birthplace" },
    { key: "native_place", label: "Native Place" },
    { key: "family_background", label: "Family Background", multiline: true },
    { key: "general_education", label: "General Education", multiline: true },
    { key: "islamic_education", label: "Islamic Education", multiline: true },
    { key: "teachers_mentors", label: "Teachers and Mentors", multiline: true },
    { key: "qualifications", label: "Educational Qualifications", multiline: true },
    { key: "teaching_career", label: "Teaching Career", multiline: true },
    { key: "religious_activities", label: "Religious Activities", multiline: true },
    {
      key: "organizational_responsibilities",
      label: "Organizational Responsibilities",
      multiline: true,
    },
    { key: "achievements", label: "Achievements", multiline: true },
    { key: "additional_notes", label: "Additional Notes", multiline: true },
  ];

  return (
    <div className="space-y-8">
      <form
        onSubmit={saveProfile}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-4 text-xl font-bold text-[#0B1F3A]">
          Homepage Hero &amp; Official Photograph
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <ImageUploadControl
              label="Usthad's Official Photograph"
              currentUrl={profile.official_photo_url}
              defaultPreset="1:1"
              circleGuide={true}
              onUploaded={(url) =>
                setProfile((p) => ({ ...p, official_photo_url: url }))
              }
              onError={(msg) => onToast({ type: "error", text: msg })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Full Name (English)
            </label>
            <input
              type="text"
              value={profile.full_name_en}
              onChange={(e) =>
                setProfile((p) => ({ ...p, full_name_en: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Full Name (Malayalam)
            </label>
            <input
              type="text"
              value={profile.full_name_ml}
              onChange={(e) =>
                setProfile((p) => ({ ...p, full_name_ml: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Primary Designation (English)
            </label>
            <input
              type="text"
              value={profile.designation_en}
              onChange={(e) =>
                setProfile((p) => ({ ...p, designation_en: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Organizational Designation (Malayalam)
            </label>
            <input
              type="text"
              value={profile.designation_ml}
              onChange={(e) =>
                setProfile((p) => ({ ...p, designation_ml: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
              Short Professional Introduction (Homepage)
            </label>
            <textarea
              rows={3}
              value={profile.short_intro}
              onChange={(e) =>
                setProfile((p) => ({ ...p, short_intro: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-[#D4B46A] hover:bg-[#102A43]"
        >
          <Save className="h-4 w-4" /> Save Homepage Profile
        </button>
      </form>

      <form
        onSubmit={saveBiography}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-4 text-xl font-bold text-[#0B1F3A]">
          Detailed Biography Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {bioFields.map((field) => (
            <div
              key={field.key}
              className={field.multiline ? "sm:col-span-2" : ""}
            >
              <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
                {field.label}
              </label>
              {field.multiline ? (
                <textarea
                  rows={3}
                  value={bio[field.key]}
                  onChange={(e) =>
                    setBio((b) => ({ ...b, [field.key]: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
                />
              ) : (
                <input
                  type="text"
                  value={bio[field.key]}
                  onChange={(e) =>
                    setBio((b) => ({ ...b, [field.key]: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#C8A253]"
                />
              )}
            </div>
          ))}
        </div>
        <button
          type="submit"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] hover:bg-[#102A43]"
        >
          <Save className="h-4 w-4" /> Save Biography
        </button>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. INSTITUTIONAL INFORMATION MANAGEMENT                                    */
/* -------------------------------------------------------------------------- */
interface Institution {
  id: number;
  organization_name: string;
  role_title: string;
  period: string;
  description: string;
}

export function InstitutionsManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [items, setItems] = useState<Institution[]>([]);
  const [orgName, setOrgName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [period, setPeriod] = useState("");
  const [description, setDescription] = useState("");

  async function load() {
    const res = await fetch("/api/institutions?all=1");
    const data = (await res.json()) as { institutions?: Institution[] };
    setItems(data.institutions || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/institutions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organization_name: orgName,
        role_title: roleTitle,
        period,
        description,
        is_published: true,
      }),
    });
    if (res.ok) {
      onToast({ type: "success", text: "Institutional responsibility added." });
      setOrgName("");
      setRoleTitle("");
      setPeriod("");
      setDescription("");
      await load();
    } else {
      onToast({ type: "error", text: "Failed to save." });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this entry?")) return;
    const res = await fetch(`/api/institutions?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast({ type: "success", text: "Deleted." });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-4 text-xl font-bold text-[#0B1F3A]">
          Add Institutional / Organizational Responsibility
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="Organization / Institution Name *"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="text"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="Role / Position (e.g., Vice President)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="text"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="Period / Year (Optional)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-[#D4B46A]"
        >
          <Plus className="h-4 w-4" /> Add Responsibility
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <h4 className="text-sm font-bold text-[#0B1F3A]">
                {item.organization_name}
              </h4>
              <p className="text-xs text-slate-600">
                {item.role_title} {item.period ? `• ${item.period}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. ARTICLES MANAGEMENT                                                     */
/* -------------------------------------------------------------------------- */
interface Article {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  published_date: string;
}

export function ArticlesManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Article");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [publishedDate, setPublishedDate] = useState("");

  async function load() {
    const res = await fetch("/api/articles?all=1");
    const data = (await res.json()) as { articles?: Article[] };
    setArticles(data.articles || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        category,
        summary,
        content,
        published_date: publishedDate,
        is_published: true,
      }),
    });
    if (res.ok) {
      onToast({ type: "success", text: "Article published!" });
      setTitle("");
      setSummary("");
      setContent("");
      setPublishedDate("");
      await load();
    } else {
      onToast({ type: "error", text: "Failed to save article." });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this article?")) return;
    const res = await fetch(`/api/articles?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast({ type: "success", text: "Article deleted." });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-4 text-xl font-bold text-[#0B1F3A]">
          Publish New Article / Writing
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article Title *"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253] sm:col-span-2"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g., Fiqh, Editorial)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="date"
            value={publishedDate}
            onChange={(e) => setPublishedDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short summary"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253] sm:col-span-2"
          />
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Full article content..."
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253] sm:col-span-2"
          />
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-[#D4B46A]"
        >
          <Plus className="h-4 w-4" /> Publish Article
        </button>
      </form>

      <div className="space-y-3">
        {articles.map((art) => (
          <div
            key={art.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <span className="text-[10px] font-semibold uppercase text-[#B38B3A]">
                {art.category}
              </span>
              <h4 className="text-sm font-bold text-[#0B1F3A]">{art.title}</h4>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(art.id)}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. SOCIAL MEDIA MANAGEMENT                                                 */
/* -------------------------------------------------------------------------- */
interface SocialLink {
  id: number;
  platform: string;
  label: string;
  url: string;
}

export function SocialManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [platform, setPlatform] = useState("");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");

  async function load() {
    const res = await fetch("/api/social-links?all=1");
    const data = (await res.json()) as { links?: SocialLink[] };
    setLinks(data.links || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/social-links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform, label, url, is_published: true }),
    });
    if (res.ok) {
      onToast({ type: "success", text: "Social link added." });
      setPlatform("");
      setLabel("");
      setUrl("");
      await load();
    } else {
      onToast({ type: "error", text: "Failed to add link." });
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/social-links?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast({ type: "success", text: "Link deleted." });
      await load();
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-4 text-xl font-bold text-[#0B1F3A]">
          Social Media &amp; Official Links
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            placeholder="Platform (e.g., Facebook, Instagram)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Display Label"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
        </div>
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-[#D4B46A]"
        >
          <Plus className="h-4 w-4" /> Add Link
        </button>
      </form>

      <div className="space-y-3">
        {links.map((l) => (
          <div
            key={l.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <h4 className="text-sm font-bold text-[#0B1F3A]">
                {l.label || l.platform}
              </h4>
              <p className="text-xs text-slate-500">{l.url}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(l.id)}
              className="text-red-600 hover:text-red-800"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. ADMIN PASSWORD MANAGEMENT                                               */
/* -------------------------------------------------------------------------- */
export function PasswordManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onToast({ type: "error", text: "New passwords do not match." });
      return;
    }

    const res = await fetch("/api/auth/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json()) as { error?: string; message?: string };
    if (!res.ok) {
      onToast({ type: "error", text: data.error || "Failed to update password." });
      return;
    }
    onToast({
      type: "success",
      text: data.message || "Admin password changed successfully.",
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold text-[#0B1F3A]">
        <KeyRound className="h-5 w-5 text-[#C8A253]" />
        Change Admin Password
      </h2>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
            Current Password
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
            New Password
          </label>
          <input
            type="password"
            required
            minLength={4}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            minLength={4}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
          />
        </div>
      </div>
      <button
        type="submit"
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] hover:bg-[#102A43]"
      >
        <Save className="h-4 w-4" /> Update Password
      </button>
    </form>
  );
}
