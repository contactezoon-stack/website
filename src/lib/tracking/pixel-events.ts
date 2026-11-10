"use client";

// Global Window types for advertising pixels
declare global {
  interface Window {
    snaptr?: (...args: any[]) => void;
    ttq?: {
      track: (eventName: string, params?: Record<string, any>) => void;
      page: () => void;
      [key: string]: any;
    };
    fbq?: (...args: any[]) => void;
    gtag?: (...args: any[]) => void;
    twq?: (...args: any[]) => void;
  }
}

/**
 * إرسال حدث مشاهدة الصفحة لجميع البكسلات الإعلانية
 */
export function trackPageView() {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.snaptr === "function") {
      window.snaptr("track", "PAGE_VIEW");
    }
    if (window.ttq && typeof window.ttq.page === "function") {
      window.ttq.page();
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "PageView");
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view");
    }
  } catch (err) {
    console.debug("[PixelTracker] Error tracking page view:", err);
  }
}

/**
 * إرسال حدث تسجيل طلب استقدام أو عميل محتمل (Lead / Conversion)
 */
export function trackLeadConversion(data?: {
  name?: string;
  phone?: string;
  nationality?: string;
  profession?: string;
  source?: string;
}) {
  if (typeof window === "undefined") return;

  try {
    // 1. Snapchat Pixel
    if (typeof window.snaptr === "function") {
      window.snaptr("track", "SIGN_UP", {
        description: data?.nationality || "Recruitment Lead",
        client_dedup_id: `lead_${Date.now()}`,
      });
    }

    // 2. TikTok Pixel
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("SubmitForm", {
        content_name: data?.nationality || "Recruitment Lead",
        content_category: data?.profession || "Domestic Worker",
        value: 1,
        currency: "SAR",
      });
      window.ttq.track("GenerateLead");
    }

    // 3. Meta (Facebook / Instagram) Pixel
    if (typeof window.fbq === "function") {
      window.fbq("track", "Lead", {
        content_name: data?.nationality || "Recruitment Lead",
        content_category: data?.profession || "Domestic Worker",
        currency: "SAR",
      });
    }

    // 4. Google Tag / Ads / GA4
    if (typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", {
        event_category: "engagement",
        event_label: data?.source || "website_form",
        currency: "SAR",
      });
    }

    console.debug(
      "[PixelTracker] Lead event tracked across active pixels:",
      data,
    );
  } catch (err) {
    console.debug("[PixelTracker] Error tracking lead event:", err);
  }
}

/**
 * إرسال حدث التواصل المباشر عبر الواتساب أو الاتصال
 */
export function trackContactWhatsApp(source: string = "floating_button") {
  if (typeof window === "undefined") return;

  try {
    // 1. Snapchat Pixel
    if (typeof window.snaptr === "function") {
      window.snaptr("track", "CUSTOM_EVENT_1", {
        event_name: "whatsapp_contact",
        source,
      });
    }

    // 2. TikTok Pixel
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("Contact", {
        content_name: `WhatsApp - ${source}`,
      });
    }

    // 3. Meta Pixel
    if (typeof window.fbq === "function") {
      window.fbq("track", "Contact", {
        content_name: `WhatsApp - ${source}`,
      });
    }

    // 4. Google Tag
    if (typeof window.gtag === "function") {
      window.gtag("event", "contact", {
        event_category: "whatsapp",
        event_label: source,
      });
    }

    console.debug("[PixelTracker] WhatsApp contact event tracked:", source);
  } catch (err) {
    console.debug("[PixelTracker] Error tracking contact event:", err);
  }
}

/**
 * إرسال حدث استعراض سيرة ذاتية أو باقة استقدام
 */
export function trackViewCandidateOrPackage(title: string, id?: string) {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.snaptr === "function") {
      window.snaptr("track", "VIEW_CONTENT", { item_id: id || title });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("ViewContent", {
        content_id: id || title,
        content_name: title,
      });
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "ViewContent", {
        content_name: title,
        content_ids: id ? [id] : undefined,
      });
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", "view_item", {
        items: [{ item_id: id || title, item_name: title }],
      });
    }
  } catch (err) {
    console.debug("[PixelTracker] Error tracking view content:", err);
  }
}
