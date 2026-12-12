import { FiMail, FiPhone, FiGlobe, FiCopy } from "react-icons/fi";
import { toast } from "sonner";
import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";
import { COMPANY, COMPANY_LOCATION_COPY } from "~/lib/constants";
import type { ContactInfo as ContactInfoType } from "~/lib/types";

interface ContactInfoProps {
  contactInfo: ContactInfoType | null;
}

const ContactInfo = ({ contactInfo }: ContactInfoProps) => {
  const [contactInfoRef, isContactInfoVisible] = useBlurAnimation();

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard!`, {
        duration: 3000,
      });
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const email = contactInfo?.email || COMPANY.email;
  const phone = contactInfo?.phone || COMPANY.phone;
  const channels = [
    { icon: FiMail, label: "Email", value: email, href: `mailto:${email}`, copyLabel: "Copy email address" },
    { icon: FiPhone, label: "Phone", value: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}`, copyLabel: "Copy phone number" },
  ];

  return (
    <div
      ref={contactInfoRef}
      className={`bg-[#0c0c0c] border border-white/[0.08] rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-5 hover:border-primary/30 transition-all duration-500 shadow-2xl relative overflow-hidden ${getBlurAnimationClasses(
        isContactInfoVisible
      )}`}
      style={{ transitionDelay: "150ms" }}
    >
      {/* Ambient top light */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

      <h2 className="text-white font-barlow font-bold text-xl sm:text-2xl tracking-tight">
        Contact details
      </h2>

      <ul className="space-y-3">
        {channels.map(({ icon: Icon, label, value, href, copyLabel }) => (
          <li
            key={label}
            className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/60 px-3.5 py-2.5 transition-colors hover:border-primary/30 focus-within:border-primary/40 sm:px-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-mono text-xs uppercase tracking-wider text-gray-400">{label}</span>
              <a href={href} className="block wrap-break-word rounded-sm font-barlow text-sm font-medium text-white transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base">
                {value}
              </a>
            </span>
            <button
              type="button"
              aria-label={copyLabel}
              onClick={() => copyToClipboard(value, label)}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-gray-500 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <FiCopy className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
        <li className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-black/60 px-3.5 py-3.5 sm:px-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <FiGlobe className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-gray-400">Company location</p>
            <p className="mt-1 font-barlow text-sm leading-relaxed text-gray-300">{COMPANY_LOCATION_COPY}</p>
          </div>
        </li>
      </ul>
    </div>
  );
};

export { ContactInfo };
export default ContactInfo;
