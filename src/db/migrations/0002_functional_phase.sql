-- KAFAA Phase 2 Functional & Data Integrity Migration
-- Safe to apply on top of base schema + 0001_security_phase.sql without deleting business rows.

-- 1. Clients: allow real clients without synthetic 9xxxxxxxxx placeholder IDs while validating format when present
ALTER TABLE clients
  ALTER COLUMN national_id DROP NOT NULL;

ALTER TABLE clients
  DROP CONSTRAINT IF EXISTS client_national_id_check;

ALTER TABLE clients
  ADD CONSTRAINT client_national_id_check
  CHECK (national_id IS NULL OR national_id ~ '^[0-9]{10}$');

-- 2. Booking requests: 24-hour reservation window, expiration metadata, optional worker_cv_id, and concurrency lock
ALTER TABLE booking_requests
  ADD COLUMN IF NOT EXISTS reserved_until timestamptz,
  ADD COLUMN IF NOT EXISTS expired_at timestamptz,
  ADD COLUMN IF NOT EXISTS cancellation_reason varchar(100);

ALTER TABLE booking_requests
  ALTER COLUMN worker_cv_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS booking_requests_reserved_until_idx
  ON booking_requests (reserved_until)
  WHERE reserved_until IS NOT NULL AND status IN ('unassigned_new', 'claimed', 'contacted');

CREATE UNIQUE INDEX IF NOT EXISTS booking_requests_active_worker_uidx
  ON booking_requests (worker_cv_id)
  WHERE worker_cv_id IS NOT NULL
    AND status IN ('unassigned_new', 'claimed', 'contacted')
    AND tracking_code NOT LIKE 'KFR-INQ-%'
    AND tracking_code NOT LIKE 'KFR-CAM-%';

-- 3. Campaign & website inquiries: full inbox lifecycle inside campaign_leads without fake clients or unchosen workers
ALTER TABLE campaign_leads
  ADD COLUMN IF NOT EXISTS tracking_code varchar(50),
  ADD COLUMN IF NOT EXISTS assigned_employee_id text REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz,
  ADD COLUMN IF NOT EXISTS internal_notes text;

CREATE INDEX IF NOT EXISTS campaign_leads_status_idx
  ON campaign_leads (status);

CREATE INDEX IF NOT EXISTS campaign_leads_tracking_code_idx
  ON campaign_leads (tracking_code);

CREATE INDEX IF NOT EXISTS campaign_leads_assigned_emp_idx
  ON campaign_leads (assigned_employee_id);

-- 4. Per-user notification read & dismiss state isolation
CREATE TABLE IF NOT EXISTS notification_user_states (
  notification_id uuid NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  is_dismissed boolean NOT NULL DEFAULT false,
  dismissed_at timestamptz,
  PRIMARY KEY (notification_id, user_id)
);

CREATE INDEX IF NOT EXISTS notification_user_states_user_idx
  ON notification_user_states (user_id, is_dismissed, is_read);

-- 5. Initial official Saudi arrival airports seed (idempotent, removes runtime seeding dependency)
INSERT INTO airports (
  iata_code, icao_code, name_ar, name_en, name_short_ar, name_short_en,
  city_name_ar, city_name_en, country_code, country_name_ar,
  is_international, is_active, display_order, additional_price,
  dot_color, badge_bg, badge_text, badge_border, notes
) VALUES
  ('ELQ', 'OEGS', 'مطار الأمير نايف بن عبدالعزيز الدولي بالقصيم', 'Prince Naif Bin Abdulaziz International Airport (Gassim)', 'مطار القصيم', 'Gassim Airport', 'القصيم / بريدة', 'Al-Qassim / Buraidah', 'SA', 'المملكة العربية السعودية', true, true, 1, 500, 'bg-[#207281]', 'bg-[#f0f8f9]', 'text-[#207281]', 'border-[#207281]/30', 'المقر الرئيسي والمحطة الأساسية لاستقبال عمالة شركة كفاءة بمنطقة القصيم'),
  ('RUH', 'OERK', 'مطار الملك خالد الدولي بالرياض', 'King Khalid International Airport', 'مطار الرياض', 'Riyadh Airport', 'الرياض', 'Riyadh', 'SA', 'المملكة العربية السعودية', true, true, 2, 0, 'bg-blue-600', 'bg-blue-50', 'text-blue-800', 'border-blue-200', 'محطة العاصمة الرياض والرحلات الدولية الواصلة للمنطقة الوسطى'),
  ('JED', 'OEJN', 'مطار الملك عبدالعزيز الدولي بجدة', 'King Abdulaziz International Airport', 'مطار جدة', 'Jeddah Airport', 'جدة / مكة المكرمة', 'Jeddah / Makkah', 'SA', 'المملكة العربية السعودية', true, true, 3, 0, 'bg-indigo-600', 'bg-indigo-50', 'text-indigo-800', 'border-indigo-200', 'بوابة المنطقة الغربية - جدة ومكة المكرمة والساحل الغربي'),
  ('DMM', 'OEDF', 'مطار الملك فهد الدولي بالدمام', 'King Fahd International Airport', 'مطار الدمام', 'Dammam Airport', 'الدمام / المنطقة الشرقية', 'Dammam / Eastern Province', 'SA', 'المملكة العربية السعودية', true, true, 4, 0, 'bg-amber-600', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'المنطقة الشرقية - الدمام، الخبر، والظهران'),
  ('MED', 'OEMA', 'مطار الأمير محمد بن عبدالعزيز الدولي بالمدينة المنورة', 'Prince Mohammad Bin Abdulaziz International Airport', 'مطار المدينة', 'Madinah Airport', 'المدينة المنورة', 'Madinah', 'SA', 'المملكة العربية السعودية', true, true, 5, 0, 'bg-emerald-600', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'المدينة المنورة ومحافظاتها'),
  ('AHB', 'OEAB', 'مطار أبها الدولي', 'Abha International Airport', 'مطار أبها', 'Abha Airport', 'أبها / منطقة عسير', 'Abha / Asir', 'SA', 'المملكة العربية السعودية', true, true, 6, 0, 'bg-teal-600', 'bg-teal-50', 'text-teal-800', 'border-teal-200', 'منطقة عسير وجنوب المملكة'),
  ('TIF', 'OETF', 'مطار الطائف الدولي', 'Taif International Airport', 'مطار الطائف', 'Taif Airport', 'الطائف', 'Taif', 'SA', 'المملكة العربية السعودية', true, true, 7, 0, 'bg-purple-600', 'bg-purple-50', 'text-purple-800', 'border-purple-200', 'محافظة الطائف وضواحيها'),
  ('GIZ', 'OEGN', 'مطار الملك عبدالله بن عبدالعزيز بجازان', 'King Abdullah Bin Abdulaziz Airport (Jizan)', 'مطار جازان', 'Jizan Airport', 'جازان', 'Jizan', 'SA', 'المملكة العربية السعودية', true, true, 8, 0, 'bg-cyan-600', 'bg-cyan-50', 'text-cyan-800', 'border-cyan-200', 'منطقة جازان والسهول الساحلية الجنوبية'),
  ('HAS', 'OEHL', 'مطار حائل الدولي', 'Hail International Airport', 'مطار حائل', 'Hail Airport', 'حائل', 'Hail', 'SA', 'المملكة العربية السعودية', true, true, 9, 0, 'bg-amber-600', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'منطقة حائل وشمال نجد'),
  ('TUU', 'OETB', 'مطار الأمير سلطان بن عبدالعزيز الدولي بتبوك', 'Prince Sultan Bin Abdulaziz International Airport', 'مطار تبوك', 'Tabuk Airport', 'تبوك', 'Tabuk', 'SA', 'المملكة العربية السعودية', true, true, 10, 0, 'bg-blue-600', 'bg-blue-50', 'text-blue-800', 'border-blue-200', 'منطقة تبوك والشمال الغربي'),
  ('YNB', 'OEYN', 'مطار الأمير عبدالمحسن بن عبدالعزيز الدولي بينبع', 'Prince Abdul Mohsin Bin Abdulaziz International Airport', 'مطار ينبع', 'Yanbu Airport', 'ينبع / المدينة المنورة', 'Yanbu', 'SA', 'المملكة العربية السعودية', true, true, 11, 0, 'bg-teal-600', 'bg-teal-50', 'text-teal-800', 'border-teal-200', 'ينبع الصناعية وينبع البحر'),
  ('HOF', 'OEAH', 'مطار الأحساء الدولي', 'Al-Ahsa International Airport', 'مطار الأحساء', 'Al-Ahsa Airport', 'الهفوف / الأحساء', 'Al-Ahsa / Hofuf', 'SA', 'المملكة العربية السعودية', true, true, 12, 0, 'bg-emerald-600', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'واحة الأحساء والهفوف والمبرز'),
  ('AJF', 'OESK', 'مطار الجوف الدولي', 'Al-Jawf International Airport', 'مطار الجوف', 'Al-Jawf Airport', 'سكاكا / الجوف', 'Sakaka / Al-Jawf', 'SA', 'المملكة العربية السعودية', true, true, 13, 0, 'bg-indigo-600', 'bg-indigo-50', 'text-indigo-800', 'border-indigo-200', 'منطقة الجوف وسكاكا ودومة الجندل'),
  ('EAM', 'OENG', 'مطار نجران الإقليمي', 'Najran Regional Airport', 'مطار نجران', 'Najran Airport', 'نجران', 'Najran', 'SA', 'المملكة العربية السعودية', true, true, 14, 0, 'bg-amber-600', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'منطقة نجران والحد الجنوبي'),
  ('ULH', 'OEAO', 'مطار العلا الدولي', 'AlUla International Airport', 'مطار العلا', 'AlUla Airport', 'العلا', 'AlUla', 'SA', 'المملكة العربية السعودية', true, true, 15, 0, 'bg-purple-600', 'bg-purple-50', 'text-purple-800', 'border-purple-200', 'محافظة العلا التاريخية والوجهات السياحية'),
  ('NUM', 'OENN', 'مطار خليج نيوم الدولي', 'Neom Bay International Airport', 'مطار نيوم', 'Neom Airport', 'نيوم / شرما', 'Neom', 'SA', 'المملكة العربية السعودية', true, true, 16, 0, 'bg-[#207281]', 'bg-[#f0f8f9]', 'text-[#207281]', 'border-[#207281]/30', 'منطقة نيوم الاقتصادية العالمية'),
  ('RSI', 'OERS', 'مطار البحر الأحمر الدولي', 'Red Sea International Airport', 'مطار البحر الأحمر', 'Red Sea Airport', 'وجهة البحر الأحمر / أملج', 'Red Sea Destination', 'SA', 'المملكة العربية السعودية', true, true, 17, 0, 'bg-cyan-600', 'bg-cyan-50', 'text-cyan-800', 'border-cyan-200', 'مشروع وجهة البحر الأحمر السياحية الفاخرة'),
  ('ABT', 'OEBA', 'مطار الملك سعود بالباحة', 'King Saud Airport (Al-Baha)', 'مطار الباحة', 'Al-Baha Airport', 'الباحة / العقيق', 'Al-Baha', 'SA', 'المملكة العربية السعودية', false, true, 18, 0, 'bg-emerald-600', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'منطقة الباحة ومرتفعات السروات'),
  ('AQI', 'OEPA', 'مطار حفر الباطن بالقيصومة', 'Al Qaisumah / Hafar Al Batin Airport', 'مطار حفر الباطن', 'Hafar Al-Batin Airport', 'حفر الباطن / القيصومة', 'Hafar Al-Batin', 'SA', 'المملكة العربية السعودية', false, true, 19, 0, 'bg-blue-600', 'bg-blue-50', 'text-blue-800', 'border-blue-200', 'محافظة حفر الباطن والمنطقة الشمالية الشرقية'),
  ('RAE', 'OERR', 'مطار عرعر المحلي', 'Arar Domestic Airport', 'مطار عرعر', 'Arar Airport', 'عرعر / الحدود الشمالية', 'Arar', 'SA', 'المملكة العربية السعودية', false, true, 20, 0, 'bg-teal-600', 'bg-teal-50', 'text-teal-800', 'border-teal-200', 'عاصمة منطقة الحدود الشمالية'),
  ('BHH', 'OEBH', 'مطار بيشة المحلي', 'Bisha Domestic Airport', 'مطار بيشة', 'Bisha Airport', 'بيشة / عسير', 'Bisha', 'SA', 'المملكة العربية السعودية', false, true, 21, 0, 'bg-amber-600', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'محافظة بيشة ومحافظات شمال عسير'),
  ('WAE', 'OEWD', 'مطار وادي الدواسر المحلي', 'Wadi Al Dawasir Domestic Airport', 'مطار وادي الدواسر', 'Wadi Al-Dawasir Airport', 'وادي الدواسر / الرياض', 'Wadi Al-Dawasir', 'SA', 'المملكة العربية السعودية', false, true, 22, 0, 'bg-rose-600', 'bg-rose-50', 'text-rose-800', 'border-rose-200', 'محافظة وادي الدواسر وجنوب الرياض'),
  ('SHW', 'OESH', 'مطار شرورة المحلي', 'Sharurah Domestic Airport', 'مطار شرورة', 'Sharurah Airport', 'شرورة / نجران', 'Sharurah', 'SA', 'المملكة العربية السعودية', false, true, 23, 0, 'bg-indigo-600', 'bg-indigo-50', 'text-indigo-800', 'border-indigo-200', 'محافظة شرورة والربع الخالي'),
  ('URY', 'OEGT', 'مطار القريات المحلي', 'Gurayat Domestic Airport', 'مطار القريات', 'Gurayat Airport', 'القريات / الجوف', 'Gurayat', 'SA', 'المملكة العربية السعودية', false, true, 24, 0, 'bg-purple-600', 'bg-purple-50', 'text-purple-800', 'border-purple-200', 'محافظة القريات ومنفذ الحديثة الحدودي'),
  ('RAH', 'OERF', 'مطار رفحاء المحلي', 'Rafha Domestic Airport', 'مطار رفحاء', 'Rafha Airport', 'رفحاء / الحدود الشمالية', 'Rafha', 'SA', 'المملكة العربية السعودية', false, true, 25, 0, 'bg-cyan-600', 'bg-cyan-50', 'text-cyan-800', 'border-cyan-200', 'محافظة رفحاء وطريق زبيدة التاريخي'),
  ('TUI', 'OETR', 'مطار طريف المحلي', 'Turaif Domestic Airport', 'مطار طريف', 'Turaif Airport', 'طريف / الحدود الشمالية', 'Turaif', 'SA', 'المملكة العربية السعودية', false, true, 26, 0, 'bg-blue-600', 'bg-blue-50', 'text-blue-800', 'border-blue-200', 'أقصى شمال المملكة ومدينة وعد الشمال الصناعية'),
  ('DWD', 'OEDW', 'مطار الأمير سلمان بن عبدالعزيز بالدوادمي', 'Dawadmi Domestic Airport', 'مطار الدوادمي', 'Dawadmi Airport', 'الدوادمي / الرياض', 'Dawadmi', 'SA', 'المملكة العربية السعودية', false, true, 27, 0, 'bg-teal-600', 'bg-teal-50', 'text-teal-800', 'border-teal-200', 'محافظة الدوادمي وعالية نجد'),
  ('EJH', 'OEWJ', 'مطار الوجه المحلي', 'Al Wajh Domestic Airport', 'مطار الوجه', 'Al Wajh Airport', 'الوجه / تبوك', 'Al Wajh', 'SA', 'المملكة العربية السعودية', false, true, 28, 0, 'bg-amber-600', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'محافظة الوجه وساحل البحر الأحمر الشمالي')
ON CONFLICT (iata_code) DO NOTHING;
