"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Phone } from "lucide-react";
import { SiteDialog } from "@/components/ui/site-dialog";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { useSystemSettings } from "@/context/settings-context";
import type { CustomerRep } from "@/data/customer-reps";
import { useTranslation } from "@/i18n/context";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import { whatsAppTarget } from "@/lib/utils/whatsapp-link";

const LinkedContext = createContext(false);

/** The site takes its workers and requests from Saned: the rental page and the special request work only then. */
export const useSanedLinked = () => useContext(LinkedContext);

/**
 * For the public pages. Every link to the office's WhatsApp opens the staff's numbers first, and the customer picks who
 * to write to; the message stays the same. Without staff numbers (/admin/users) the links work as they are. Links inside
 * `data-staff-direct` are already someone's own.
 */
export function SiteExtrasProvider({ linked, staff, children }: { linked: boolean; staff: CustomerRep[]; children: ReactNode }) {
  const { whatsappNumber } = useSystemSettings();
  const { locale } = useTranslation();
  const [message, setMessage] = useState<string | null>(null);
  const isAr = locale === "ar";

  useEffect(() => {
    if (!staff.length) return;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !(e.target instanceof Element)) return;
      const link = e.target.closest("a");
      if (!link || link.closest("[data-staff-direct]")) return;
      const to = whatsAppTarget(link.href);
      if (!to || to.number !== whatsappNumber) return;
      e.preventDefault();
      setMessage(to.message);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [staff, whatsappNumber]);

  return (
    <LinkedContext.Provider value={linked}>
      {children}
      {message !== null && (
        <SiteDialog
          title={isAr ? "مع من تود التواصل؟" : "Who would you like to contact?"}
          description={isAr ? "اختر الموظف لتبدأ محادثة واتساب معه." : "Choose a member of our team to open a WhatsApp chat with them."}
          onClose={() => setMessage(null)}
        >
          <ul data-staff-direct className="space-y-2">
            {staff.map((rep) => {
              const name = isAr ? rep.name : rep.nameEn || rep.name;
              const role = isAr ? rep.role : /[\u0600-\u06FF]/.test(rep.role) ? "Customer care" : rep.role;
              return (
                <li key={rep.id} className="flex items-stretch gap-2">
                  <a
                    href={buildWhatsAppUrl(rep.whatsapp, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMessage(null)}
                    className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4 py-2.5 transition-colors hover:border-[#15803d] hover:bg-emerald-50 dark:border-[#144358] dark:hover:bg-white/5"
                  >
                    <WhatsAppIcon className="size-6 shrink-0 fill-current text-[#15803d] dark:text-emerald-400" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{name}</span>
                      <span className="block truncate text-xs text-slate-600 dark:text-slate-300">{role}</span>
                    </span>
                    <span dir="ltr" className="shrink-0 text-sm font-bold text-slate-700 dark:text-slate-200">
                      {rep.displayPhone}
                    </span>
                  </a>
                  <a
                    href={`tel:${rep.phone.replace(/\s+/g, "")}`}
                    aria-label={isAr ? `اتصال بـ ${name}` : `Call ${name}`}
                    title={isAr ? `اتصال بـ ${name}` : `Call ${name}`}
                    className="flex w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#207281] transition-colors hover:bg-slate-50 dark:border-[#144358] dark:text-teal-300 dark:hover:bg-white/5"
                  >
                    <Phone className="size-5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </SiteDialog>
      )}
    </LinkedContext.Provider>
  );
}
