# Kafaa Domestic Recruitment Platform — Implementation Phases & Roadmap (خطة ومراحل التنفيذ)

> **Document Version:** 1.0.0  
> **Target Production Stack:** Next.js Full Stack (App Router) • Drizzle ORM • Neon Serverless PostgreSQL • Better-Auth • Cloudflare R2 • Anti-AI Slop Design System  
> **Strict Business Scope:** Domestic Recruitment Only (استقدام فقط)  
> **Excluded Services:** No rentals (لا إيجارات), no installments/Tabby/Tamara (لا تقسيط), no transfer of service (لا تنازل).

---

## 1. Architectural Principles & Directory Structure

To fulfill the requirement of **Clean Architecture** and strict separation between `'use server'` and `'use client'`, all business modules are structured as self-contained, colocated feature directories.

### Project Layout
```
src/
├── app/                                 # Next.js App Router
│   ├── [locale]/                        # Multilingual route group (ar / en)
│   │   ├── (public)/                    # Public guest routes
│   │   │   ├── page.tsx                 # Homepage (Hero, Catalog, Google Reviews, Maps)
│   │   │   ├── workers/                 # Public CV catalog
│   │   │   │   ├── page.tsx             # Filterable list of maids
│   │   │   │   └── [id]/page.tsx        # Worker profile & booking form
│   │   │   ├── track/page.tsx           # Order Live Tracker (National ID / Code)
│   │   │   └── ads/[slug]/page.tsx      # Marketing landing pages (Snap/TikTok ads)
│   │   ├── (auth)/                      # Better-Auth login & register pages
│   │   ├── agency/                      # External recruitment agency portal
│   │   │   ├── dashboard/page.tsx
│   │   │   └── upload-cv/page.tsx       # Agency CV upload interface
│   │   ├── employee/                    # Staff & customer service portal
│   │   │   ├── bookings/page.tsx
│   │   │   └── tracking/page.tsx
│   │   └── admin/                       # Admin management center
│   │       ├── review-cvs/page.tsx      # Pricing, approval & publishing
│   │       ├── bookings/page.tsx
│   │       ├── campaigns/page.tsx       # Ads & tracking pixels
│   │       └── settings/page.tsx        # Google Maps & Reviews config
│   └── api/
│       ├── auth/[...all]/route.ts       # Better-Auth API handler
│       └── upload/presigned/route.ts    # Cloudflare R2 presigned URL generator
│
├── features/                            # Self-contained feature modules
│   ├── upload-cv/                       # << Feature: External Agency CV Upload
│   │   ├── components/                  # Client components ('use client')
│   │   │   ├── cv-upload-form.tsx
│   │   │   ├── media-dropzones.tsx      # Personal photo, standing, passport, video
│   │   │   ├── skills-selector.tsx
│   │   │   └── cv-preview-card.tsx
│   │   ├── actions/                     # Server Actions ('use server')
│   │   │   └── submit-cv.action.ts
│   │   ├── lib/                         # Feature logic & helpers
│   │   │   ├── cv-validator.ts          # Zod validation schema
│   │   │   └── r2-uploader.ts           # Cloudflare R2 direct client upload helper
│   │   └── types/
│   │       └── upload-cv.types.ts
│   │
│   ├── admin-cv-review/                 # << Feature: Admin Pricing & Approval
│   │   ├── components/
│   │   │   ├── review-table.tsx
│   │   │   └── pricing-modal.tsx        # Set profession, price, nationality, religion
│   │   ├── actions/
│   │   │   ├── approve-and-price.action.ts
│   │   │   └── reject-cv.action.ts
│   │   └── lib/
│   │       └── pricing-calculator.ts
│   │
│   ├── booking-flow/                    # << Feature: Client Booking & Verification
│   │   ├── components/
│   │   │   ├── booking-form.tsx         # Name, Phone, National ID, Email, Notes
│   │   │   └── worker-summary-card.tsx
│   │   ├── actions/
│   │   │   └── create-booking.action.ts
│   │   └── lib/
│   │       └── booking-validator.ts
│   │
│   ├── order-tracker/                   # << Feature: Live Order Tracking
│   │   ├── components/
│   │   │   ├── timeline-stepper.tsx     # Musaned -> Visa -> Medical -> Flight -> Delivery
│   │   │   └── tracking-search-box.tsx
│   │   └── actions/
│   │       └── query-order.action.ts
│   │
│   └── cv-template-engine/              # << Feature: Branded Official CV Generator
│       ├── components/
│       │   └── branded-cv-sheet.tsx     # Matches visual identity (Mustagel style)
│       └── lib/
│           └── generate-cv-pdf.ts       # Generates downloadable PDF for sponsors
│
├── db/                                  # Database layer
│   ├── schema.ts                        # Drizzle ORM tables & relations
│   ├── index.ts                         # Neon DB connection pooling
│   └── migrations/                      # Drizzle migration files
│
├── lib/                                 # Global shared utilities
│   ├── auth.ts                          # Better-Auth client & server configuration
│   ├── r2.ts                            # Cloudflare S3/R2 client
│   └── utils.ts
│
└── styles/
    └── globals.css                      # Design tokens (Anti-AI Slop compliant)
```

---

## 2. Detailed Implementation Phases

```mermaid
gantt
    title Recruitment Platform Implementation Roadmap (18-20 Days)
    dateFormat  YYYY-MM-DD
    section Phase 0
    Architecture & Foundation       :p0, 2026-09-23, 2d
    section Phase 1
    Agency Portal & CV Upload Engine:p1, after p0, 3d
    section Phase 2
    Admin Review & Pricing Engine   :p2, after p1, 3d
    section Phase 3
    Public Catalog & Branded CV     :p3, after p2, 3d
    section Phase 4
    Booking Flow & Order Tracking   :p4, after p3, 3d
    section Phase 5
    Ads, Google Maps/Reviews & Audit:p5, after p4, 3d
    section Phase 6
    Final Testing, Training & Launch:p6, after p5, 2d
```

---

### المرحلة صفر (Phase 0): البنية التحتية، قواعد البيانات، والأساسات المعمارية
**المدة المقدرة:** يومان (Days 1 – 2)  
**الأهداف والمخرجات:**
1. **تهيئة المشروع:** إنشاء هيكل Next.js 14+ / 15 مع App Router وتفعيل TypeScript.
2. **قاعدة البيانات:**
   - ربط Neon Serverless PostgreSQL.
   - تطبيق جداول Drizzle ORM الشاملة (`users`, `sessions`, `agencies`, `worker_cvs`, `booking_requests`, `order_tracking_events`, `campaign_landing_pages`, `google_reviews_cache`, `system_audit_logs`).
3. **نظام المصادقة (Better-Auth):**
   - إعداد المصادقة متعددة الأدوار (RBAC) لـ 4 أدوار: `client`, `employee`, `external_agency`, `admin`.
   - حماية المسارات (Middleware) حسب الدور.
4. **تخزين السحابي (Cloudflare R2):**
   - إعداد Cloudflare R2 لتخزين الصور (شخصية + واقفة + جواز)، الفيديوهات، وملفات الـ PDF المولدة.
   - تفعيل التوليد المباشر لروابط الرفع المسبقة التوقيع (Presigned URLs) لتفريغ الحمل عن السيرفر.
5. **نظام التصميم (Anti-AI Slop مع هوية الشعار المعتمدة):**
   - اعتماد ألوان الشعار الرسمي حصراً:
     - **اللون الرئيسي (Primary Accent):** البترولي / الفيروزي العميق `#248895` (مشتق من مخطوطة "كفاءة" وأيقونات الشعار).
     - **اللون الثانوي (Secondary Tone):** البرونزي / الذهبي المعتّق `#6c5633` (مشتق من خط اسم المكتب وأرقام التواصل).
     - **الألوان المحايدة (Neutrals):** رماديات دافئة متناسقة (`#fcfbfa` و `#111618`)، حظر تام لأي تدرجات بنفسجية أو زرقاء أو ظلال عشوائية، حدود 1px، وأيقونات Lucide أحادية متناسقة.
   - دعم الوضع الداكن والنهاري (Dark / Light mode) بكامل توكنز الشعار.
   - تهيئة تعدد اللغات (العربية RTL والإنجليزية LTR).

---

### المرحلة الأولى (Phase 1): بوابة مكاتب التعاقد الخارجي ومحرك رفع السير الذاتية
**المدة المقدرة:** 3 أيام عمل (Days 3 – 5)  
**الأهداف والمخرجات:**
1. **لوحة تحكم المكتب الخارجي (`/agency/`):**
   - واجهة تسجيل دخول خاصة بمكاتب التعاقد الخارجية (الفلبين، إثيوبيا، كينيا، أوغندا، بنغلاديش، سيرلانكا...).
   - جدول السير الذاتية المرفوعة من قبلهم وحالاتها (`pending_admin_review`, `approved_ready`, `published`, `reserved`, `rejected`).
2. **محرك رفع السيرة الذاتية (`features/upload-cv/`):**
   - رفع الوسائط الأربعة المطلوبة بدقة:
     - 📸 **صورة شخصية** للعاملة (Headshot / Portrait).
     - 🧍‍♀️ **صورة وهي واقفة بالكامل** (Full-body Standing Photo).
     - 🛂 **صورة واضحة لجواز السفر** (Passport Scan/Photo).
     - 🎥 **فيديو تعريفي واستعراض مهارات العاملة** (Video clip).
   - تعبئة البيانات الشخصية:
     - الاسم الكامل باللغة الإنجليزية والعربية.
     - تاريخ الميلاد والعمر الدقيق.
     - الطول (سم) والوزن (كجم).
     - الحالة الاجتماعية (أعزب، متزوجة، مطلقة، أرملة) وعدد الأطفال.
     - المدينة / بلد المنشأ والمستوى التعليمي.
     - مستويات اللغات: العربية (None, Basic, Good, Fluent)، الإنجليزية.
     - مصفوفة المهارات العملية (العناية بالأطفال، كبار السن، الطبخ، تنظيف المنزل، غسيل وكي الملابس، العناية بالرضع، ذوي الاحتياجات، الرغبة في تعلم الطبخ).
     - سجل الخبرات العملية السابقة (الدولة، المهنة، المدة بالسنوات).
3. **التوليد الآلي للسيرة الذاتية بالهوية البصرية (CV Template Engine):**
   - دمج البيانات والصور مع القالب الرسمي المعتمد لشركة كفاءة (مشابه لنموذج شركة مستعجل المرفق)، متضمناً شعار مساند ووزارة الموارد البشرية وشارات الجودة والالتزام والسرعة.
4. **الإرسال للمراجعة:**
   - حفظ السيرة بحالة `pending_admin_review` وتوليد إشعار للأدمن.

---

### المرحلة الثانية (Phase 2): مركز تحكم الإدارة، التسعير، والمراجعة
**المدة المقدرة:** 3 أيام عمل (Days 6 – 8)  
**الأهداف والمخرجات:**
1. **صندوق مراجعة السير الذاتية للأدمن (`/admin/review-cvs/`):**
   - عرض قائمة السير القادمة من المكاتب الخارجية مع المعاينة الفورية للصور وجواز السفر وفيديو العاملة.
2. **نافذة تحديد المهنة والتسعير والبيانات الإدارية:**
   - تعيين **المهنة** (عاملة منزلية، طباخة منزلية، مربية أطفال، راعية كبار سن...).
   - تحديد **سعر الاستقدام** (بالريال السعودي شامل القيمة المضافة أو حسب التسعيرة المعتمدة).
   - ضبط **الراتب الشهري** (مثلاً 1500 ريال).
   - التحقق من **الجنسية والديانة**.
   - خيار الموافقة والنشر المباشر (`published`) أو حفظ كمسودة جاهزة (`approved_ready`)، أو الرفض مع ذكر الأسباب للمكتب الخارجي.
3. **سجل التدقيق والمراقبة (Audit Logs):**
   - تسجيل أي تغيير في الأسعار أو الحالات باسم المستخدم والوقت والـ IP.

---

### المرحلة الثالثة (Phase 3): الكتالوج العام، الفالتر، واستعراض العاملة
**المدة المقدرة:** 3 أيام عمل (Days 9 – 11)  
**الأهداف والمخرجات:**
1. **صفحة الكتالوج العام (`/workers`):**
   - بطاقات عرض عامالت احترافية ومريحة للعين وفق معايير Anti-AI Slop (بدون شادوز عشوائية، خطوط واضحة، حدود دقيقة).
   - محرك بحث متقدم وفالتر سريعة وفورية:
     - حسب الجنسية (الفلبين، إثيوبيا، كينيا، أوغندا، سيرلانكا...).
     - حسب الديانة (مسلم، غير مسلم).
     - حسب المهنة، العمر، والخبرة السابقة.
     - حسب المهارات المطلوبة (طبخ، أطفال، رعاية كبار سن...).
2. **صفحة ملف العاملة التفصيلي (`/workers/[id]`):**
   - عرض السيرة الذاتية الرسمية المصممة بهوية كفاءة.
   - مشغل فيديو العاملة (Video Player) مدمج وسلس بدون بطء.
   - معرض الصور: صورة الوجه المقربة، وصورة الوقوف الكاملة.
   - جدول المهارات وسنوات الخبرة السابقة.
   - زر تحميل السيرة الذاتية بصيغة PDF بضغطة زر.
   - زر التقديم والحجز الفوري (فتح نموذج الحجز المباشر).

---

### المرحلة الرابعة (Phase 4): نموذج حجز العميل وتتبع الطلبات المباشر
**المدة المقدرة:** 3 أيام عمل (Days 12 – 14)  
**الأهداف والمخرجات:**
1. **نموذج حجز العاملة للعميل (Client Booking Form):**
   - مطابق للشاشة المطلوبة في صورة المرجع:
     - الاسم الكامل (Full Name).
     - رقم الجوال (Mobile Number e.g. 9665xxxxxxxx).
     - الرقم الوطني / الإقامة (National ID).
     - البريد الإلكتروني (Email).
     - ملاحظة (Notes).
   - بطاقة ملخص العاملة في الجانب الأيمن (الصورة، الاسم، المهنة، الجنسية، العمر، الراتب الشهري، زر عرض السيرة، زر رجوع للسير).
2. **توليد رمز التتبع الفريد:**
   - إصدار كود تتبع رسمي لكل طلب (مثل `KFR-ORD-2026-8821`).
3. **نظام التتبع المباشر للطلب (Live Tracker بالهوية أو برقم الطلب):**
   - صفحة عامة للعميل يدخل فيها رقم الهوية أو رقم الطلب ليرى مراحل رحلة استقدام خادمته:
     1. عقد مساند (Musaned Contract).
     2. صدور التأشيرة (Visa Issuance).
     3. الفحص الطبي المعتمد (Medical Fitness).
     4. حجز تذكرة الطيران برقم الرحلة وتاريخ الوصول (Flight Booking).
     5. الوصول والتسليم للعميل (Delivery).
4. **بوابة الموظف ونظام استلام الطلبات الفوري (First-to-Claim Queue):**
   - طابور مركزي مشترك لكافة الموظفين يستقبل إشعارات الطلبات الجديدة لحظياً.
   - زر استلام الطلب الذري (**Atomic Claim Button**) مع منع التضارب البرمجي (Concurrency Lock): أول موظف يضغط يستلم الطلب فوراً ويُقفل على البقية، مع إظهار اسم الموظف المستلم للجميع وتحديث الشاشات لحظياً (Real-time).
   - تحديث مراحل التتبع وتدوين الملاحظات والتواصل مع العميل عبر الواتساب برابط مباشر ومجهز.

---

### المرحلة الخامسة (Phase 5): صفحات الإعلانات، ربط خرائط وتقييمات جوجل، والبكسلات
**المدة المقدرة:** 3 أيام عمل (Days 15 – 17)  
**الأهداف والمخرجات:**
1. **صفحة الحملات الإعلانية المخصصة (`/ads/[slug]`):**
   - صفحات هبوط خفيفة وسريعة جداً لإعلانات سناب شات، تيك توك، وإنستغرام.
   - مؤقت تنازلي (Countdown Timer) للعروض الحصرية.
   - إمكانية إنشاء وتخصيص صفحات الحملات من لوحة الأدمن وتحديد جنسيات مستهدفة.
2. **ربط البكسلات الإعلانية (Pixel Integration):**
   - إمكانية وضع معرفات: Snapchat Pixel, TikTok Pixel, Meta Pixel, Google Analytics 4 لكل صفحة حملة لتتبع التحويلات وإعادة الاستهداف (Retargeting).
3. **ربط خرائط جوجل وتقييمات Google Reviews الموثقة:**
   - تضمين موقع المكتب وفروعه (الرياض، عنيزة...) عبر Google Maps.
   - مزامنة وتخزين تقييمات Google Reviews الموثقة في جدول `google_reviews_cache` لضمان أقصى سرعة تحميل (SSR) بدون استهلاك كوتا الـ API وعرض تقييم 4.9 نجوم وتجارب العملاء الحقيقيين.

---

### المرحلة السادسة (Phase 6): الفحص الشامل، الأمان، والتدريب والإطلاق
**المدة المقدرة:** يومان (Days 18 – 20)  
**الأهداف والمخرجات:**
1. **الفحص الأمني واختبار الصلاحيات (Security & RBAC Audit):**
   - التأكد من عدم قدرة مكاتب التعاقد الخارجية على تعديل الأسعار أو المهن.
   - التأكد من عدم وصول العميل إلا لبيانات طلبه فقط.
2. **تدقيق معايير واجهات المستخدم (Anti-AI Slop Compliance Check):**
   - مراجعة جميع النصوص (حذف أي مصطلحات تسويقية مبالغ فيها).
   - التأكد من عدم وجود أي ظلال غير مبررة أو أيقونات Sparkles أو إيموجي في الواجهات.
   - مراجعة التوافق التام مع الشاشات (الجوال، الآيباد، الشاشات الكبيرة).
3. **نشر المنظومة على Cloudflare / Production:**
   - ربط النطاق وتفعيل شهادات الأمان وحماية Cloudflare ضد الهجمات.
4. **جلسة تدريب فريق العمل:**
   - تسليم دليل الاستخدام وتدريب الأدمن والموظفين على إدارة المنظومة بالكامل.
