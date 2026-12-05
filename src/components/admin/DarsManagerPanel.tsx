"use client";

import { useEffect, useState } from "react";
import { BookOpen, Phone, Save, Trash2 } from "lucide-react";
import { ImageUploadControl, type ToastMessage } from "./AdminShared";
import VideoManagerPanel from "./VideoManagerPanel";

export default function DarsManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [logoUrl, setLogoUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [darsName, setDarsName] = useState("");
  const [location, setLocation] = useState("");
  const [admissionStatus, setAdmissionStatus] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/dars")
      .then((r) => r.json())
      .then((data: { info?: Record<string, string> }) => {
        if (data.info) {
          setLogoUrl(data.info.logo_url || "");
          setBannerUrl(data.info.banner_url || "");
          setDarsName(data.info.dars_name || "");
          setLocation(data.info.location || "");
          setAdmissionStatus(data.info.admission_status || "");
          setOrganizationName(data.info.organization_name || "");
          setFeaturesText(data.info.features_text || "");
          setContactName(data.info.contact_name || "");
          setContactRole(data.info.contact_role || "");
          setContactPhone(data.info.contact_phone || "");
        }
      })
      .catch(() => {});
  }, []);

  async function saveDarsSettings(
    overrides?: { logo_url?: string; banner_url?: string },
    customMessage?: string
  ) {
    setSaving(true);
    const nextLogo = overrides?.logo_url ?? logoUrl;
    const nextBanner = overrides?.banner_url ?? bannerUrl;

    try {
      const res = await fetch("/api/dars", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logo_url: nextLogo,
          banner_url: nextBanner,
          dars_name: darsName,
          location,
          admission_status: admissionStatus,
          organization_name: organizationName,
          features_text: featuresText,
          contact_name: contactName,
          contact_role: contactRole,
          contact_phone: contactPhone,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast({
          type: "error",
          text: data.error || "Failed to save Dars settings.",
        });
        return;
      }
      onToast({
        type: "success",
        text: customMessage || "Dars details, logo & contact saved!",
      });
    } catch {
      onToast({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveDarsSettings();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="mb-5 flex items-center gap-2 text-xl font-bold text-[#0F2A78]">
          <BookOpen className="h-5 w-5 text-[#0B5ED7]" />
          Dars Profile, Features, Logo &amp; Contact
        </h2>

        <div className="space-y-6">
          {/* 1. Dars Logo & Featured Banner Image (Both with Crop) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <ImageUploadControl
                label="Dars Logo (Upload & Crop)"
                currentUrl={logoUrl}
                defaultPreset="1:1"
                onUploaded={(url) => {
                  setLogoUrl(url);
                  saveDarsSettings({ logo_url: url }, "Dars logo cropped & saved!");
                }}
                onError={(msg) => onToast({ type: "error", text: msg })}
              />
              {logoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setLogoUrl("");
                    saveDarsSettings({ logo_url: "" }, "Dars logo removed.");
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Logo
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <ImageUploadControl
                label="Dars Poster / Featured Image (Upload & Crop)"
                currentUrl={bannerUrl}
                defaultPreset="16:9"
                onUploaded={(url) => {
                  setBannerUrl(url);
                  saveDarsSettings(
                    { banner_url: url },
                    "Dars poster image cropped & saved!"
                  );
                }}
                onError={(msg) => onToast({ type: "error", text: msg })}
              />
              {bannerUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setBannerUrl("");
                    saveDarsSettings({ banner_url: "" }, "Dars image removed.");
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Image
                </button>
              )}
            </div>
          </div>

          {/* 2. Dars Title, Location, Admission Status & Features */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                Dars Name (ദർസിന്റെ പേര്)
              </label>
              <input
                type="text"
                value={darsName}
                onChange={(e) => setDarsName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                Location (സ്ഥലം)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                Admission Status Badge
              </label>
              <input
                type="text"
                value={admissionStatus}
                onChange={(e) => setAdmissionStatus(e.target.value)}
                placeholder="e.g., അഡ്മിഷൻ ആരംഭിച്ചു"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                Organization / Samajam Name
              </label>
              <input
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                സവിശേഷതകൾ / Features (One point per line)
              </label>
              <textarea
                rows={8}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-relaxed outline-none focus:border-[#0B5ED7]"
              />
            </div>
          </div>

          {/* 3. Dars Contact Person Fields */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0F2A78]">
              <Phone className="h-4 w-4 text-[#0B5ED7]" />
              Contact Person Details (WhatsApp &amp; Call buttons appear automatically)
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                  Contact Person Name (പേര്)
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Enter person name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                  Position / Role (സ്ഥാനം / പദവി)
                </label>
                <input
                  type="text"
                  value={contactRole}
                  onChange={(e) => setContactRole(e.target.value)}
                  placeholder="e.g., Convener / Mudarris"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F2A78]">
                  Mobile Number (മൊബൈൽ നമ്പർ)
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="e.g., +91 9876543210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B5ED7]"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B5ED7] px-6 py-3 text-sm font-bold text-white shadow hover:bg-[#094DB1] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Dars Details"}</span>
        </button>
      </form>

      <VideoManagerPanel section="dars" heading="Dars" onToast={onToast} />
    </div>
  );
}
