import { MessageCircle, Phone, UserCheck } from "lucide-react";

function formatWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

function formatTelNumber(phone: string): string {
  return phone.replace(/[^+\d]/g, "");
}

export default function ContactPersonCard({
  heading,
  name,
  role,
  phone,
}: {
  heading: string;
  name?: string;
  role?: string;
  phone?: string;
}) {
  const hasAny =
    Boolean(name?.trim()) || Boolean(role?.trim()) || Boolean(phone?.trim());
  if (!hasAny) return null;

  const waDigits = phone ? formatWhatsAppNumber(phone) : "";
  const telNumber = phone ? formatTelNumber(phone) : "";

  return (
    <div className="white-ui-card rounded-3xl p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#0B5ED7]">
            <UserCheck className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0B5ED7]">
              {heading}
            </span>
            {name && (
              <h2 className="mt-1 text-lg font-extrabold text-[#0F2A78] sm:text-xl">
                {name}
              </h2>
            )}
            {role && (
              <p className="mt-0.5 text-sm font-semibold text-[#0B5ED7]">
                {role}
              </p>
            )}
            {phone && (
              <p className="mt-1 text-xs font-semibold text-slate-500">{phone}</p>
            )}
          </div>
        </div>

        {telNumber && (
          <div className="grid grid-cols-2 gap-3 sm:flex sm:shrink-0">
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#22C55E] px-5 py-3 text-xs font-bold text-white shadow-[0_6px_18px_rgba(34,197,94,0.3)] transition hover:bg-[#16A34A] active:scale-95 sm:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`tel:${telNumber}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-3 text-xs font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.35)] transition hover:bg-[#1D4ED8] active:scale-95 sm:text-sm"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>Call Now</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
