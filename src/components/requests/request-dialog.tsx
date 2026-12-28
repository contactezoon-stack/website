"use client";

import { useId, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { SiteDialog } from "@/components/ui/site-dialog";
import { useSanedLinked } from "@/context/site-extras";
import { useTranslation } from "@/i18n/context";
import { submitSanedRequestAction } from "@/lib/actions/saned-requests";
import { trackLeadConversion } from "@/lib/tracking/pixel-events";
import { RENTAL_PERIODS, REQUEST_AGES, REQUEST_EXPERIENCE, REQUEST_NATIONALITIES, REQUEST_PROFESSIONS, REQUEST_RELIGIONS } from "@/lib/validations/saned-request";

const FIELD =
  "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#207281] focus:ring-2 focus:ring-[#207281]/20 dark:border-[#144358] dark:bg-[#071f2d] dark:text-white";
const noSubscribe = () => () => {};
/** The customer's own day, known only in the browser. */
const today = () => new Date().toLocaleDateString("en-CA");

function Field({ label, required, children }: { label: string; required?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
        {label} {required && <span className="text-red-600 dark:text-red-400">*</span>}
      </label>
      {children(id)}
    </div>
  );
}

export interface RequestedWorker {
  code: string;
  name: string;
  about: string;
}

/** «طلب خاص» when no CV suits the customer, or renting `worker`. */
export function RequestDialog({ type, worker, onClose }: { type: "recruitment" | "rental"; worker?: RequestedWorker; onClose: () => void }) {
  const { locale } = useTranslation();
  const isAr = locale === "ar";
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const minDate = useSyncExternalStore(noSubscribe, today, () => undefined);
  const any = isAr ? "لا يهم" : "Any";
  const label = (x: { nameAr: string; nameEn: string }) => (isAr ? x.nameAr : x.nameEn);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const form = new FormData(e.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "");
    setSending(true);
    setError(null);
    try {
      const res = await submitSanedRequestAction({
        type,
        cvCode: worker?.code,
        nationality: get("nationality"),
        profession: get("profession"),
        religion: get("religion"),
        age: get("age"),
        experience: get("experience"),
        rentalStart: get("rentalStart"),
        rentalPeriod: get("rentalPeriod"),
        rentalQuantity: get("rentalQuantity"),
        name: get("name"),
        phone: get("phone"),
        city: get("city"),
        notes: get("notes"),
        consent: (form.get("consent") === "on") as true,
      });
      if (!res.success) return setError(res.error);
      setReference(res.reference);
      trackLeadConversion({ name: get("name"), phone: get("phone"), source: worker ? "rental_request" : "special_request" });
    } catch {
      setError(isAr ? "تعذر إرسال الطلب، يرجى المحاولة لاحقاً أو التواصل معنا عبر واتساب" : "The request couldn't be sent. Please try again or contact us on WhatsApp.");
    } finally {
      setSending(false);
    }
  };

  const title = worker ? (isAr ? "طلب تأجير" : "Rental request") : isAr ? "طلب خاص" : "Special request";
  if (reference)
    return (
      <SiteDialog title={title} onClose={onClose}>
        <div className="py-4 text-center" role="status">
          <CheckCircle2 className="mx-auto size-12 text-[#166534] dark:text-emerald-400" />
          <h3 className="mt-3 text-xl font-bold">{isAr ? "وصلنا طلبك" : "We received your request"}</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{isAr ? "سيتواصل معك موظفنا على جوالك. احتفظ برقم الطلب لمتابعته." : "Our team will contact you on your mobile. Keep the request number to follow it."}</p>
          <p dir="ltr" className="mx-auto mt-4 w-fit rounded-xl border border-slate-200 px-5 py-2.5 text-xl font-bold tracking-wide select-all dark:border-[#144358]">
            {reference}
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/track" onClick={onClose} className="flex min-h-11 items-center rounded-xl border border-slate-300 px-5 text-sm font-bold dark:border-[#144358]">
              {isAr ? "تتبع الطلب" : "Track the request"}
            </Link>
            <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-xl bg-[#207281] px-5 text-sm font-bold text-white hover:bg-[#185864]">
              {isAr ? "تم" : "Done"}
            </button>
          </div>
        </div>
      </SiteDialog>
    );

  return (
    <SiteDialog
      title={title}
      description={worker ? `${worker.name} · ${worker.about}` : isAr ? "اكتب المواصفات التي تبحث عنها، ونبحث لك عنها ونتواصل معك." : "Tell us what you are looking for. We will search and contact you."}
      onClose={onClose}
      wide
    >
      <form onSubmit={submit} className="space-y-4">
        {!worker && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={isAr ? "الجنسية" : "Nationality"}>
              {(id) => (
                <select id={id} name="nationality" className={FIELD}>
                  <option value="">{any}</option>
                  {REQUEST_NATIONALITIES.map((n) => (
                    <option key={n.code} value={n.code}>
                      {label(n)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={isAr ? "المهنة" : "Profession"}>
              {(id) => (
                <select id={id} name="profession" className={FIELD}>
                  <option value="">{any}</option>
                  {REQUEST_PROFESSIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {label(p)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={isAr ? "العمر" : "Age"}>
              {(id) => (
                <select id={id} name="age" className={FIELD}>
                  <option value="">{any}</option>
                  {REQUEST_AGES.map((a) => (
                    <option key={a} value={a}>
                      {a === "40+" ? (isAr ? "40 فأكثر" : "40 and over") : isAr ? `من ${a.replace("-", " إلى ")}` : a}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={isAr ? "الديانة" : "Religion"}>
              {(id) => (
                <select id={id} name="religion" className={FIELD}>
                  <option value="">{any}</option>
                  {REQUEST_RELIGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {label(r)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={isAr ? "الخبرة" : "Experience"}>
              {(id) => (
                <select id={id} name="experience" className={FIELD}>
                  <option value="">{any}</option>
                  {REQUEST_EXPERIENCE.map((x) => (
                    <option key={x.id} value={x.id}>
                      {label(x)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
        )}
        {type === "rental" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={isAr ? "مدة التأجير" : "Rental duration"}>
              {(id) => (
                <div className="grid grid-cols-[1fr_7rem] gap-2">
                  <input id={id} name="rentalQuantity" inputMode="numeric" maxLength={4} placeholder={isAr ? "مثال: 2" : "e.g. 2"} className={`${FIELD} min-w-0`} />
                  <select name="rentalPeriod" aria-label={isAr ? "وحدة المدة" : "Duration unit"} className={FIELD}>
                    {RENTAL_PERIODS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {label(p)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </Field>
            <Field label={isAr ? "تاريخ البداية" : "Start date"}>{(id) => <input id={id} type="date" name="rentalStart" min={minDate} className={FIELD} />}</Field>
          </div>
        )}
        <Field label={worker ? (isAr ? "ملاحظات" : "Notes") : isAr ? "مواصفات أخرى" : "Other requirements"}>
          {(id) => <textarea id={id} name="notes" rows={3} maxLength={700} placeholder={worker ? undefined : isAr ? "مثال: تجيد الطبخ، ولديها خبرة مع الأطفال" : "e.g. cooks well, has worked with children"} className={FIELD} />}
        </Field>
        <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-[#144358]">
          <Field label={isAr ? "الاسم" : "Name"} required>
            {(id) => <input id={id} name="name" required minLength={3} maxLength={80} autoComplete="name" className={FIELD} />}
          </Field>
          <Field label={isAr ? "رقم الجوال" : "Mobile number"} required>
            {(id) => <input id={id} name="phone" type="tel" inputMode="tel" required maxLength={16} autoComplete="tel" dir="ltr" placeholder="05XXXXXXXX" className={`${FIELD} text-start`} />}
          </Field>
          <Field label={isAr ? "المدينة" : "City"}>{(id) => <input id={id} name="city" maxLength={60} className={FIELD} />}</Field>
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0 accent-[#207281]" />
          <span>
            {isAr ? "أوافق على استخدام بياناتي للتواصل معي بخصوص هذا الطلب، حسب " : "I agree to be contacted about this request, under the "}
            <Link href="/privacy" target="_blank" className="font-bold text-[#207281] underline dark:text-teal-300">
              {isAr ? "سياسة الخصوصية" : "privacy policy"}
            </Link>
          </span>
        </label>
        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-[#991b1b] dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={sending} className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#207281] text-sm font-bold text-white transition-colors hover:bg-[#185864] disabled:cursor-wait disabled:opacity-70">
          {sending && <Loader2 className="size-4 animate-spin" />}
          {isAr ? "إرسال الطلب" : "Send the request"}
        </button>
      </form>
    </SiteDialog>
  );
}

/** Opens a special request. Shown only while the site is linked with Saned, which is where it goes. */
export function SpecialRequestButton({ type = "recruitment", className }: { type?: "recruitment" | "rental"; className?: string }) {
  const { locale } = useTranslation();
  const linked = useSanedLinked();
  const [open, setOpen] = useState(false);
  if (!linked) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className ?? "min-h-11 shrink-0 cursor-pointer rounded-xl bg-[#207281] px-5 text-sm font-bold text-white transition-colors hover:bg-[#185864]"}>
        {locale === "en" ? "Make a special request" : "اطلب طلباً خاصاً"}
      </button>
      {open && <RequestDialog type={type} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Under the list of workers: another way when none of them suits. */
export function SpecialRequestStrip({ type = "recruitment" }: { type?: "recruitment" | "rental" }) {
  const { locale } = useTranslation();
  if (!useSanedLinked()) return null;
  return (
    <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#207281]/30 bg-white p-5 sm:flex-row sm:items-center dark:border-[#144358]">
      <div>
        <h3 className="font-bold text-[#0a2c3d] dark:text-white">{locale === "en" ? "Didn't find the right CV?" : "لم تجد السيرة المناسبة؟"}</h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{locale === "en" ? "Send us the requirements and we will search for you." : "أرسل لنا المواصفات التي تريدها، ونبحث لك عنها."}</p>
      </div>
      <SpecialRequestButton type={type} />
    </div>
  );
}
