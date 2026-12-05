"use client";

import { useEffect, useState } from "react";
import { Phone, Save, Trash2 } from "lucide-react";
import { ImageUploadControl, type ToastMessage } from "./AdminShared";
import VideoManagerPanel from "./VideoManagerPanel";

export default function DarsManagerPanel({
  onToast,
}: {
  onToast: (t: ToastMessage) => void;
}) {
  const [logoUrl, setLogoUrl] = useState("");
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
          setContactName(data.info.contact_name || "");
          setContactRole(data.info.contact_role || "");
          setContactPhone(data.info.contact_phone || "");
        }
      })
      .catch(() => {});
  }, []);

  async function saveDarsSettings(
    nextLogo = logoUrl,
    customMessage?: string
  ) {
    setSaving(true);
    try {
      const res = await fetch("/api/dars", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logo_url: nextLogo,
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
        text: customMessage || "Dars logo & contact information saved!",
      });
    } catch {
      onToast({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveDarsSettings(logoUrl);
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="font-display mb-5 text-xl font-bold text-[#0B1F3A]">
          Dars Logo &amp; Contact Information
        </h2>

        <div className="space-y-5">
          {/* 1. Dars Logo with Crop */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <ImageUploadControl
                label="Dars Logo (Upload & Crop)"
                currentUrl={logoUrl}
                defaultPreset="1:1"
                onUploaded={(url) => {
                  setLogoUrl(url);
                  saveDarsSettings(url, "Dars logo cropped & saved!");
                }}
                onError={(msg) => onToast({ type: "error", text: msg })}
              />

              {logoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setLogoUrl("");
                    saveDarsSettings("", "Dars logo removed.");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Logo
                </button>
              )}
            </div>
          </div>

          {/* 2. Dars Contact Person Fields */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
              <Phone className="h-4 w-4 text-[#0F9D68]" />
              Contact Person Details (WhatsApp &amp; Call buttons appear automatically)
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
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
                  placeholder="e.g., Convener / Mudarris"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8A253]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0B1F3A]">
                  Mobile Number (മൊബൈൽ നമ്പർ)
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
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-[#D4B46A] hover:bg-[#102A43] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Dars Logo & Contact"}</span>
        </button>
      </form>

      <VideoManagerPanel section="dars" heading="Dars" onToast={onToast} />
    </div>
  );
}
