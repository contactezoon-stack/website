import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { hashPassword, verifyPassword } from "../../src/lib/auth/password";
import { restoreArchivedContractQuery } from "../../src/lib/security/archive-query";
import { csvCell } from "../../src/lib/security/csv";
import {
  cancelBookingAtomicQuery,
  convertBookingToContractAtomicQuery,
  createPublicBookingAtomicQuery,
  releaseExpiredReservationsQuery,
} from "../../src/lib/functional/booking-queries";
import { resolvePublicClientOwnership } from "../../src/lib/functional/client-protection";
import {
  archiveContractAtomicQuery,
  computeContractStageTransitions,
  createContractAtomicQuery,
  updateContractClientAtomicQuery,
  updateContractOperationsAtomicQuery,
} from "../../src/lib/functional/contract-queries";
import {
  dismissAllNotificationsForUserQuery,
  getUserNotificationsQuery,
  markNotificationReadForUserQuery,
} from "../../src/lib/functional/notification-queries";
import {
  consumePasswordResetToken,
  hashPasswordResetToken,
  issuePasswordResetToken,
} from "../../src/lib/functional/password-reset";
import { cleanupExpiredSecurityRecordsQuery } from "../../src/lib/functional/security-maintenance";
import { getEmailConfig, resolveAppBaseUrl } from "../../src/lib/email/config";
import { sendTransactionalEmail } from "../../src/lib/email/resend";
import { buildPasswordResetEmailTemplate } from "../../src/lib/email/templates";
import {
  mapDatabaseContractToPublicSummary,
  mapDatabaseContractToTrackOrder,
  verifyContractOwnerFactor,
} from "../../src/lib/functional/track-mapper";
import { validateUserContactFields } from "../../src/lib/validations/user-contact";
import { findBookingTrackingStatus } from "../../src/lib/functional/booking-tracking";
import { isPublicWorker } from "../../src/lib/workers/visibility";
import { extractDigits, normalizeDigits } from "../../src/lib/utils/digits";
import { buildWhatsAppUrl, normalizeWhatsAppDigits } from "../../src/lib/utils/whatsapp";
import { publicBookingSchema } from "../../src/lib/validations/booking";

const BASE_SCHEMA_SQL = `
  CREATE TYPE user_role AS ENUM ('client', 'employee', 'external_agency', 'admin');
  CREATE TYPE marital_status AS ENUM ('single', 'married', 'divorced', 'widowed');
  CREATE TYPE language_level AS ENUM ('none', 'basic', 'good', 'fluent');
  CREATE TYPE cv_status AS ENUM (
    'draft', 'pending_admin_review', 'approved_ready', 'published',
    'reserved', 'contracted', 'archived', 'rejected'
  );
  CREATE TYPE booking_status AS ENUM (
    'unassigned_new', 'claimed', 'contacted', 'converted_to_contract', 'cancelled'
  );
  CREATE TYPE tracking_stage AS ENUM (
    'musaned_contract', 'visa_issuance', 'medical_check', 'flight_booking', 'delivery'
  );
  CREATE TYPE medical_status AS ENUM (
    'unspecified', 'no_gcc', 'need_payment', 'new', 'under_view', 'fit', 'unfit'
  );
  CREATE TYPE wekala_status AS ENUM ('unspecified', 'need_wekala', 'wekala_done');
  CREATE TYPE visa_stamping_status AS ENUM ('unspecified', 'pending', 'visa_stamped', 'visa_rejected');

  CREATE TABLE agencies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name_ar varchar(255) NOT NULL,
    name_en varchar(255) NOT NULL,
    country varchar(100) NOT NULL,
    country_code varchar(10) NOT NULL,
    contact_person varchar(255) NOT NULL,
    phone varchar(50) NOT NULL,
    email varchar(255) NOT NULL UNIQUE,
    license_number varchar(100),
    is_verified boolean NOT NULL DEFAULT false,
    is_blocked boolean NOT NULL DEFAULT false,
    block_reason text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE users (
    id text PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL UNIQUE,
    email_verified boolean NOT NULL DEFAULT false,
    image text,
    role user_role NOT NULL DEFAULT 'client',
    phone varchar(50),
    whatsapp varchar(50),
    name_en varchar(100),
    job_title varchar(100) DEFAULT 'خدمة العملاء والمبيعات',
    show_in_support boolean NOT NULL DEFAULT false,
    national_id varchar(20),
    agency_id uuid REFERENCES agencies(id) ON DELETE SET NULL,
    is_active boolean NOT NULL DEFAULT true,
    permissions jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE sessions (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token text NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    ip_address text,
    user_agent text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE accounts (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id text NOT NULL,
    provider_id text NOT NULL,
    access_token text,
    refresh_token text,
    id_token text,
    expires_at timestamptz,
    password text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE verifications (
    id text PRIMARY KEY,
    identifier text NOT NULL,
    value text NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE clients (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text REFERENCES users(id) ON DELETE SET NULL,
    full_name varchar(255) NOT NULL,
    national_id varchar(10) NOT NULL UNIQUE,
    hijri_birth_date varchar(30),
    primary_phone varchar(20) NOT NULL UNIQUE,
    secondary_phone varchar(20),
    email varchar(255),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT client_national_id_check CHECK (national_id ~ '^[0-9]{10}$')
  );

  CREATE TABLE worker_cvs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id uuid REFERENCES agencies(id) ON DELETE RESTRICT NOT NULL,
    uploaded_by_user_id text REFERENCES users(id) ON DELETE SET NULL,
    reviewed_by_user_id text REFERENCES users(id) ON DELETE SET NULL,
    reference_code varchar(50) NOT NULL UNIQUE,
    status cv_status NOT NULL DEFAULT 'pending_admin_review',
    rejection_reason text,
    full_name_ar varchar(255),
    full_name_en varchar(255) NOT NULL,
    passport_number varchar(50) NOT NULL UNIQUE,
    passport_issue_date varchar(20),
    passport_expiry_date varchar(20),
    passport_issue_place varchar(100),
    worker_national_id varchar(50),
    date_of_birth varchar(20),
    age integer NOT NULL,
    city_of_origin varchar(100),
    nationality varchar(100) NOT NULL,
    gender varchar(20) NOT NULL DEFAULT 'female',
    religion varchar(20) NOT NULL,
    marital_status marital_status NOT NULL,
    number_of_kids integer DEFAULT 0,
    height_cm integer,
    weight_kg integer,
    education_level varchar(100),
    phone varchar(30),
    emergency_contact_name varchar(255),
    emergency_contact_relation varchar(100),
    emergency_contact_phone varchar(50),
    emergency_contact_address text,
    personal_photo_url text NOT NULL,
    standing_photo_url text,
    passport_photo_url text,
    video_url text,
    generated_cv_pdf_url text,
    arabic_level language_level NOT NULL DEFAULT 'none',
    english_level language_level NOT NULL DEFAULT 'none',
    skill_child_care boolean NOT NULL DEFAULT false,
    skill_elderly_care boolean NOT NULL DEFAULT false,
    skill_cooking boolean NOT NULL DEFAULT false,
    skill_desire_to_learn_cooking boolean NOT NULL DEFAULT true,
    skill_cleaning boolean NOT NULL DEFAULT true,
    skill_washing_ironing boolean NOT NULL DEFAULT true,
    skill_infants_care boolean NOT NULL DEFAULT false,
    skill_special_needs_care boolean NOT NULL DEFAULT false,
    work_experience jsonb DEFAULT '[]'::jsonb,
    profession varchar(100) DEFAULT 'عاملة منزلية',
    recruitment_price numeric(10, 2) NOT NULL DEFAULT '13500.00',
    monthly_salary numeric(10, 2) NOT NULL DEFAULT '1500.00',
    is_featured boolean NOT NULL DEFAULT false,
    published_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE booking_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id uuid REFERENCES clients(id) ON DELETE RESTRICT NOT NULL,
    worker_cv_id uuid REFERENCES worker_cvs(id) ON DELETE RESTRICT NOT NULL,
    tracking_code varchar(50) NOT NULL UNIQUE,
    status booking_status NOT NULL DEFAULT 'unassigned_new',
    assigned_employee_id text REFERENCES users(id) ON DELETE SET NULL,
    claimed_at timestamptz,
    visa_number varchar(10),
    notes text,
    internal_notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE dynamic_training_statuses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id uuid REFERENCES agencies(id) ON DELETE CASCADE,
    country_code varchar(10),
    name_ar varchar(255) NOT NULL,
    name_en varchar(255) NOT NULL,
    order_index integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE recruitment_contracts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_number serial NOT NULL UNIQUE,
    client_id uuid REFERENCES clients(id) ON DELETE RESTRICT NOT NULL,
    worker_cv_id uuid REFERENCES worker_cvs(id) ON DELETE RESTRICT NOT NULL,
    booking_request_id uuid REFERENCES booking_requests(id) ON DELETE SET NULL UNIQUE,
    contract_date date NOT NULL,
    arrival_city varchar(100) NOT NULL,
    assigned_employee_id text REFERENCES users(id) ON DELETE SET NULL,
    visa_number varchar(10) NOT NULL UNIQUE,
    intermediary_number varchar(50),
    musaned_contract_number varchar(50) UNIQUE,
    medical_status medical_status NOT NULL DEFAULT 'unspecified',
    training_status_id uuid REFERENCES dynamic_training_statuses(id) ON DELETE SET NULL,
    wekala_status wekala_status NOT NULL DEFAULT 'unspecified',
    wekala_number varchar(50),
    visa_stamping_status visa_stamping_status NOT NULL DEFAULT 'unspecified',
    travel_date date,
    arrival_date date,
    arrival_time varchar(20),
    arrival_airport varchar(100),
    is_archived boolean NOT NULL DEFAULT false,
    archived_at timestamptz,
    archive_reason varchar(255) DEFAULT 'worker_arrived',
    arrival_confirmed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT recruitment_contracts_worker_cv_id_unique UNIQUE (worker_cv_id) DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT visa_number_digits_check CHECK (visa_number ~ '^[0-9]{10}$')
  );

  CREATE TABLE order_tracking_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id uuid REFERENCES recruitment_contracts(id) ON DELETE CASCADE NOT NULL,
    stage tracking_stage NOT NULL,
    title_ar varchar(255) NOT NULL,
    title_en varchar(255) NOT NULL,
    description_ar text,
    description_en text,
    is_completed boolean NOT NULL DEFAULT false,
    completed_at timestamptz,
    updated_by_user_id text REFERENCES users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE contract_status_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id uuid REFERENCES recruitment_contracts(id) ON DELETE CASCADE NOT NULL,
    status_category varchar(50) NOT NULL,
    from_status varchar(50),
    to_status varchar(50) NOT NULL,
    changed_by_user_id text REFERENCES users(id) ON DELETE SET NULL,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE system_audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text REFERENCES users(id) ON DELETE SET NULL,
    action varchar(100) NOT NULL,
    entity_type varchar(50) NOT NULL,
    entity_id varchar(100) NOT NULL,
    old_values jsonb,
    new_values jsonb,
    ip_address varchar(45),
    user_agent text,
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text REFERENCES users(id) ON DELETE CASCADE,
    target_role user_role,
    title varchar(255) NOT NULL,
    message text NOT NULL,
    type varchar(50) NOT NULL,
    link varchar(500),
    metadata jsonb,
    is_read boolean NOT NULL DEFAULT false,
    read_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE system_settings (
    id varchar(50) PRIMARY KEY DEFAULT 'default',
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE recruitment_countries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code varchar(10) NOT NULL UNIQUE
  );

  CREATE TABLE airports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    iata_code varchar(10) NOT NULL UNIQUE,
    icao_code varchar(10),
    name_ar varchar(255) NOT NULL,
    name_en varchar(255) NOT NULL,
    name_short_ar varchar(100),
    name_short_en varchar(100),
    city_name_ar varchar(100) NOT NULL,
    city_name_en varchar(100) NOT NULL,
    country_code varchar(10) NOT NULL DEFAULT 'SA',
    country_name_ar varchar(100) NOT NULL DEFAULT 'المملكة العربية السعودية',
    is_international boolean NOT NULL DEFAULT true,
    is_active boolean NOT NULL DEFAULT true,
    display_order integer NOT NULL DEFAULT 0,
    additional_price integer NOT NULL DEFAULT 0,
    dot_color varchar(50),
    badge_bg varchar(50),
    badge_text varchar(50),
    badge_border varchar(50),
    notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

  CREATE TABLE campaign_leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name varchar(255) NOT NULL,
    phone varchar(25) NOT NULL,
    target_nationality varchar(100),
    profession varchar(100),
    city varchar(100),
    notes text,
    campaign_slug varchar(100) DEFAULT 'offer',
    status varchar(50) NOT NULL DEFAULT 'new',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
`;

async function createMigratedPg() {
  const pg = await PGlite.create();
  const snapshotFile = process.env.KAFAA_TEST_DATABASE_SNAPSHOT;
  await pg.exec(snapshotFile ? await readFile(snapshotFile, "utf8") : BASE_SCHEMA_SQL);

  const agencyId = randomUUID();
  await pg.query(
    `INSERT INTO agencies (id, name_ar, name_en, country, country_code, contact_person, phone, email)
     VALUES ($1, 'مكتب النخبة', 'Elite Agency', 'الفلبين', 'PH', 'Maria', '966500000001', 'agency@example.test')`,
    [agencyId],
  );
  await pg.query(
    `INSERT INTO users (id, name, email, role, is_active) VALUES
      ('emp-1', 'Employee One', 'emp1@example.test', 'employee', true),
      ('emp-2', 'Employee Two', 'emp2@example.test', 'employee', true),
      ('admin-1', 'System Admin', 'admin@example.test', 'admin', true),
      ('suspended-1', 'Suspended User', 'suspended@example.test', 'employee', false)`,
  );
  const pw = hashPassword(randomBytes(20).toString("hex"));
  await pg.query(
    `INSERT INTO accounts (id, user_id, account_id, provider_id, password) VALUES
      ('acc-emp-1', 'emp-1', 'emp-1', 'credential', $1),
      ('acc-suspended-1', 'suspended-1', 'suspended-1', 'credential', $1)`,
    [pw],
  );
  await pg.query(
    `INSERT INTO sessions (id, user_id, token, expires_at) VALUES
      ('sess-emp-1', 'emp-1', 'tok-emp-1', now() + interval '1 day')`,
  );

  const existingClientId = randomUUID();
  await pg.query(
    `INSERT INTO clients (id, full_name, national_id, primary_phone)
     VALUES ($1, 'Original Verified Client', '1099887766', '+966551112233')`,
    [existingClientId],
  );

  const mig1 = await readFile("src/db/migrations/0001_security_phase.sql", "utf8");
  const mig2 = await readFile("src/db/migrations/0002_functional_phase.sql", "utf8");

  await pg.exec(mig1);
  await pg.exec(mig1);
  await pg.exec(mig2);
  await pg.exec(mig2);

  const db = drizzle(pg);
  return { pg, db, agencyId, existingClientId };
}

test("migrations 0001 and 0002 are idempotent, preserve business data, and seed 28 airports", async () => {
  const { pg, existingClientId } = await createMigratedPg();
  try {
    const clientRow = await pg.query<{ id: string; national_id: string }>(
      "SELECT id, national_id FROM clients WHERE id = $1",
      [existingClientId],
    );
    assert.equal(clientRow.rows.length, 1);
    assert.equal(clientRow.rows[0].national_id, "1099887766");

    const airportCount = await pg.query<{ c: number }>("SELECT COUNT(*)::int AS c FROM airports");
    assert.equal(airportCount.rows[0].c, 28);

    // Null national_id allowed without synthetic 9xxxxxxxxx, while invalid non-null format still rejected
    await pg.query(
      "INSERT INTO clients (full_name, national_id, primary_phone) VALUES ('Real Guest Without ID', NULL, '0559998877')",
    );
    await assert.rejects(
      pg.query("INSERT INTO clients (full_name, national_id, primary_phone) VALUES ('Bad ID', '1234', '0559998866')"),
    );
  } finally {
    await pg.close();
  }
});

test("booking an available worker succeeds atomically, prevents concurrent double booking, supports 24h expiry, cancel, and atomic rollback", async () => {
  const { pg, db, agencyId } = await createMigratedPg();
  try {
    const w1 = randomUUID();
    const w2 = randomUUID();
    await pg.query(
      `INSERT INTO worker_cvs (id, agency_id, reference_code, status, full_name_en, full_name_ar, passport_number, age, nationality, religion, marital_status, personal_photo_url)
       VALUES
         ($1, $3, 'KFR-PH-1001', 'published', 'Worker One', 'عاملة أولى', 'P100001', 27, 'philippines', 'non_muslim', 'single', '/api/worker-media/1'),
         ($2, $3, 'KFR-PH-1002', 'published', 'Worker Two', 'عاملة ثانية', 'P100002', 29, 'philippines', 'muslim', 'single', '/api/worker-media/2')`,
      [w1, w2, agencyId],
    );

    const holdDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // 1 & 2. Concurrent booking race on worker w1 from two clients
    const [r1, r2] = await Promise.all([
      db.execute(
        createPublicBookingAtomicQuery({
          workerCvId: w1,
          existingClientId: null,
          clientName: "عميل أول",
          nationalId: null,
          primaryPhone: "0551110001",
          secondaryPhone: null,
          hijriBirthDate: null,
          trackingCode: "KFR-ORD-2026-1001",
          visaNumber: null,
          notes: "حجز أول",
          notificationTitle: "حجز جديد",
          notificationMessage: "طلب أول",
          reservedUntil: holdDeadline,
        }),
      ),
      db.execute(
        createPublicBookingAtomicQuery({
          workerCvId: w1,
          existingClientId: null,
          clientName: "عميل منافس",
          nationalId: null,
          primaryPhone: "0551110002",
          secondaryPhone: null,
          hijriBirthDate: null,
          trackingCode: "KFR-ORD-2026-1002",
          visaNumber: null,
          notes: "حجز متزامن",
          notificationTitle: "حجز جديد",
          notificationMessage: "طلب ثاني",
          reservedUntil: holdDeadline,
        }),
      ),
    ]);

    const totalSucceeded = (r1.rows.length ? 1 : 0) + (r2.rows.length ? 1 : 0);
    assert.equal(totalSucceeded, 1);

    const w1State = await pg.query<{ status: string }>("SELECT status FROM worker_cvs WHERE id = $1", [w1]);
    assert.equal(w1State.rows[0].status, "reserved");

    // Winner stored without fake 9xxxxxxxxx client ID and loser created NO stray client row
    const createdClients = await pg.query<{ national_id: string | null }>(
      "SELECT national_id FROM clients WHERE primary_phone IN ('0551110001', '0551110002')",
    );
    assert.equal(createdClients.rows.length, 1);
    assert.equal(createdClients.rows[0].national_id, null);

    // 3. 24-hour reservation expiry releases worker back to published
    const bookingRow = await pg.query<{ id: string }>(
      "SELECT id FROM booking_requests WHERE worker_cv_id = $1",
      [w1],
    );
    await pg.query(
      "UPDATE booking_requests SET reserved_until = now() - interval '5 minutes' WHERE id = $1",
      [bookingRow.rows[0].id],
    );

    const expired = await db.execute<{ expired_count: number; released_count: number }>(
      releaseExpiredReservationsQuery(),
    );
    assert.equal(expired.rows[0].expired_count, 1);
    assert.equal(expired.rows[0].released_count, 1);

    const afterExpiryWorker = await pg.query<{ status: string }>("SELECT status FROM worker_cvs WHERE id = $1", [w1]);
    assert.equal(afterExpiryWorker.rows[0].status, "published");
    const afterExpiryBooking = await pg.query<{ status: string; cancellation_reason: string }>(
      "SELECT status, cancellation_reason FROM booking_requests WHERE id = $1",
      [bookingRow.rows[0].id],
    );
    assert.equal(afterExpiryBooking.rows[0].status, "cancelled");
    assert.equal(afterExpiryBooking.rows[0].cancellation_reason, "reservation_expired_24h");

    // 5A. Simulated DB error during booking step (visa_number too long -> varchar(10)) rolls back worker + client + notification
    await assert.rejects(
      db.execute(
        createPublicBookingAtomicQuery({
          workerCvId: w2,
          existingClientId: null,
          clientName: "عميل فشل",
          nationalId: null,
          primaryPhone: "0552220001",
          secondaryPhone: null,
          hijriBirthDate: null,
          trackingCode: "KFR-ORD-2026-FAIL",
          visaNumber: "TOO-LONG-INVALID-VISA",
          notes: "اختبار تراجع",
          notificationTitle: "حجز",
          notificationMessage: "رسالة",
          reservedUntil: holdDeadline,
        }),
      ),
    );
    assert.equal((await pg.query<{ status: string }>("SELECT status FROM worker_cvs WHERE id = $1", [w2])).rows[0].status, "published");
    assert.equal((await pg.query("SELECT id FROM clients WHERE primary_phone = '0552220001'")).rows.length, 0);

    // 4. Booking & explicit cancellation releases worker cleanly
    const b2 = await db.execute<{ booking_id: string }>(
      createPublicBookingAtomicQuery({
        workerCvId: w2,
        existingClientId: null,
        clientName: "عميل إلغاء",
        nationalId: "1022334455",
        primaryPhone: "0553330001",
        secondaryPhone: null,
        hijriBirthDate: null,
        trackingCode: "KFR-ORD-2026-1006",
        visaNumber: "1901234567",
        notes: "سيتم إلغاؤه",
        notificationTitle: "حجز",
        notificationMessage: "طلب قابل للإلغاء",
        reservedUntil: holdDeadline,
      }),
    );
    assert.equal(b2.rows.length, 1);

    const cancelRes = await db.execute<{ booking_id: string; released_worker_id: string }>(
      cancelBookingAtomicQuery({
        bookingId: b2.rows[0].booking_id,
        actorId: "emp-1",
        restrictToEmployeeId: null,
        updatedNotes: "ملغي بطلب العميل",
        reason: "staff_cancelled",
      }),
    );
    assert.equal(cancelRes.rows.length, 1);
    assert.equal(cancelRes.rows[0].released_worker_id, w2);
    assert.deepEqual(await findBookingTrackingStatus(db, "KFR-ORD-2026-1006"), {
      trackingCode: "KFR-ORD-2026-1006", status: "cancelled",
    });
    assert.equal((await pg.query<{ status: string }>("SELECT status FROM worker_cvs WHERE id = $1", [w2])).rows[0].status, "published");

    // 5B. Booking conversion rollback when visa_number fails CHECK constraint
    const trackingCode = "KFR-ORD-2026-1007";
    const b3 = await db.execute<{ booking_id: string }>(
      createPublicBookingAtomicQuery({
        workerCvId: w2,
        existingClientId: null,
        clientName: "عميل عقد",
        nationalId: "1099881122",
        primaryPhone: "0554440001",
        secondaryPhone: null,
        hijriBirthDate: null,
        trackingCode,
        visaNumber: "1909998888",
        notes: "للتحويل",
        notificationTitle: "حجز",
        notificationMessage: "للتحويل",
        reservedUntil: holdDeadline,
      }),
    );
    assert.deepEqual(await findBookingTrackingStatus(db, trackingCode), { trackingCode, status: "pending" });
    await assert.rejects(
      db.execute(
        convertBookingToContractAtomicQuery({
          bookingId: b3.rows[0].booking_id,
          actorId: "emp-1",
          restrictToEmployeeId: null,
          updatedNotes: null,
          visaNumber: "BADVISA",
          musanedContractNumber: null,
          intermediaryNumber: null,
          arrivalCity: "عنيزة",
          contractDate: "2026-11-29",
        }),
      ),
    );
    assert.equal(
      (await pg.query<{ status: string }>("SELECT status FROM booking_requests WHERE id = $1", [b3.rows[0].booking_id])).rows[0].status,
      "unassigned_new",
    );
    assert.equal((await pg.query<{ status: string }>("SELECT status FROM worker_cvs WHERE id = $1", [w2])).rows[0].status, "reserved");
    assert.equal((await pg.query("SELECT id FROM recruitment_contracts")).rows.length, 0);

    // Valid conversion inserts contract, 5 tracking events, history, and updates booking & worker atomically
    const convOk = await db.execute<{ contract_id: string }>(
      convertBookingToContractAtomicQuery({
        bookingId: b3.rows[0].booking_id,
        actorId: "emp-1",
        restrictToEmployeeId: null,
        updatedNotes: "تم التحويل",
        visaNumber: "1909998888",
        musanedContractNumber: "MSN-2026-99",
        intermediaryNumber: null,
        arrivalCity: "عنيزة",
        contractDate: "2026-11-29",
      }),
    );
    assert.equal(convOk.rows.length, 1);
    assert.deepEqual(await findBookingTrackingStatus(db, trackingCode), { trackingCode, status: "converted" });
    assert.equal(await findBookingTrackingStatus(db, "KFR-ORD-2026-9999"), null);
    const unrelatedTrackingCode = "KFR-ORD-2026-1008";
    await pg.query(
      `INSERT INTO booking_requests (client_id, worker_cv_id, tracking_code, status)
       SELECT client_id, worker_cv_id, $2, 'converted_to_contract' FROM booking_requests WHERE id = $1`,
      [b3.rows[0].booking_id, unrelatedTrackingCode],
    );
    assert.deepEqual(await findBookingTrackingStatus(db, unrelatedTrackingCode), {
      trackingCode: unrelatedTrackingCode, status: "contract_unavailable",
    });
    const converted = await pg.query<{ contract_date: string }>(
      "SELECT contract_date::text AS contract_date FROM recruitment_contracts WHERE id = $1",
      [convOk.rows[0].contract_id],
    );
    assert.equal(converted.rows[0].contract_date, "2026-11-29");
    assert.equal((await pg.query<{ status: string }>("SELECT status FROM worker_cvs WHERE id = $1", [w2])).rows[0].status, "contracted");
    assert.equal(
      (await pg.query("SELECT id FROM order_tracking_events WHERE contract_id = $1", [convOk.rows[0].contract_id])).rows.length,
      5,
    );
    assert.equal(
      (await pg.query("SELECT id FROM contract_status_history WHERE contract_id = $1", [convOk.rows[0].contract_id])).rows.length,
      1,
    );
    await db.execute(archiveContractAtomicQuery({ contractId: convOk.rows[0].contract_id, actorId: "admin-1", reason: "cancelled" }));
    assert.deepEqual(await findBookingTrackingStatus(db, trackingCode), { trackingCode, status: "cancelled" });
  } finally {
    await pg.close();
  }
});

test("contract writes preserve PostgreSQL dates and identifiers and enforce worker uniqueness", async () => {
  const { pg, db, agencyId, existingClientId } = await createMigratedPg();
  try {
    const workerId = randomUUID();
    await pg.query(
      `INSERT INTO worker_cvs (id, agency_id, reference_code, status, full_name_en, passport_number, age,
                              nationality, religion, marital_status, personal_photo_url)
       VALUES ($1, $2, 'QA-CONTRACT-DATE', 'published', 'QA Worker', 'QADATE0001', 27,
               'philippines', 'non_muslim', 'single', '/placeholder-avatar.png')`,
      [workerId, agencyId],
    );
    const input = {
      clientId: existingClientId,
      workerCvId: workerId,
      contractDate: "2024-02-29",
      visaNumber: "0123456789",
      arrivalCity: "Fixture City",
      musanedContractNumber: "0000765",
      intermediaryNumber: "0000008",
      assignedEmployeeId: "emp-1",
      actorId: "admin-1",
    };
    for (const contractDate of ["2025-02-29", "2024-04-31", "2024-2-29", "0000-01-01", "today", "2024-02-29T00:00:00Z"]) {
      assert.throws(() => createContractAtomicQuery({ ...input, contractDate }), /YYYY-MM-DD/);
    }
    await assert.rejects(db.execute(createContractAtomicQuery({ ...input, visaNumber: "01234567890" })));

    const { rows: [created] } = await db.execute<{ contract_id: string }>(createContractAtomicQuery(input));
    const contractId = created.contract_id;
    const { rows: [stored] } = await pg.query<Record<string, unknown>>(
      `SELECT contract_date::text AS contract_date, visa_number, musaned_contract_number, intermediary_number,
              serial_number, assigned_employee_id, client_id, worker_cv_id
       FROM recruitment_contracts WHERE id = $1`,
      [contractId],
    );
    assert.deepEqual(stored, {
      contract_date: input.contractDate,
      visa_number: input.visaNumber,
      musaned_contract_number: input.musanedContractNumber,
      intermediary_number: input.intermediaryNumber,
      serial_number: stored.serial_number,
      assigned_employee_id: input.assignedEmployeeId,
      client_id: input.clientId,
      worker_cv_id: input.workerCvId,
    });
    assert(Number.isInteger(stored.serial_number));
    const duplicate = { ...input, visaNumber: "0123456790", musanedContractNumber: null };
    assert.equal((await db.execute(createContractAtomicQuery(duplicate))).rows.length, 0);
    await assert.rejects(
      pg.transaction(async tx => {
        await tx.query(
          `INSERT INTO recruitment_contracts (client_id, worker_cv_id, contract_date, visa_number, arrival_city)
           VALUES ($1, $2, DATE '2024-02-29', $3, 'Fixture City')`,
          [existingClientId, workerId, duplicate.visaNumber],
        );
      }),
      { code: "23505", constraint: "recruitment_contracts_worker_cv_id_unique" },
    );

    const update = {
      contractId,
      actorId: "admin-1",
      auditAction: "UPDATE_CONTRACT_STATUS",
      oldValues: {},
      newValues: {},
      transitions: [],
    };
    assert.throws(() => updateContractOperationsAtomicQuery({ ...update, fields: { travelDate: "2024-02-30" } }), /YYYY-MM-DD/);
    assert.throws(() => updateContractOperationsAtomicQuery({ ...update, fields: { arrivalDate: "2024-02-30" } }), /YYYY-MM-DD/);
    await db.execute(updateContractOperationsAtomicQuery({
      ...update,
      fields: { travelDate: "2024-03-01", arrivalDate: "2024-03-02", wekalaNumber: "0000123" },
    }));
    await db.execute(updateContractOperationsAtomicQuery({ ...update, fields: { travelDate: null } }));
    await db.execute(updateContractClientAtomicQuery({
      contractId,
      clientId: existingClientId,
      fullName: "QA Client",
      nationalId: "1099887766",
      primaryPhone: "+966551112233",
      secondaryPhone: null,
      hijriBirthDate: "1400-01-01",
      visaNumber: "0123456791",
      arrivalCity: "Updated City",
      actorId: "admin-1",
      oldVisaNumber: input.visaNumber,
    }));
    const { rows: [edited] } = await pg.query(
      `SELECT travel_date::text AS travel_date, arrival_date::text AS arrival_date, wekala_number,
              visa_number, arrival_city, contract_date::text AS contract_date
       FROM recruitment_contracts WHERE id = $1`,
      [contractId],
    );
    assert.deepEqual(edited, {
      travel_date: null, arrival_date: "2024-03-02", wekala_number: "0000123",
      visa_number: "0123456791", arrival_city: "Updated City", contract_date: "2024-02-29",
    });

    await db.execute(archiveContractAtomicQuery({ contractId, actorId: "admin-1", reason: "worker_arrived" }));
    const { rows: [state] } = await pg.query(
      `SELECT is_archived, archived_at IS NOT NULL AS has_archive_timestamp, archive_reason
       FROM recruitment_contracts WHERE id = $1`,
      [contractId],
    );
    assert.deepEqual(state, { is_archived: true, has_archive_timestamp: true, archive_reason: "worker_arrived" });
    assert.equal((await db.execute(createContractAtomicQuery(duplicate))).rows.length, 0);
  } finally {
    await pg.close();
  }
});

test("contract stage history, archive/restore preservation, and archived arrived tracking accuracy", async () => {
  const { pg, db, agencyId, existingClientId } = await createMigratedPg();
  try {
    const workerId = randomUUID();
    const trainingId = randomUUID();
    await pg.query(
      `INSERT INTO worker_cvs (id, agency_id, reference_code, status, full_name_en, full_name_ar, passport_number, age, nationality, religion, marital_status, personal_photo_url)
       VALUES ($1, $2, 'KFR-PH-2001', 'published', 'Contract Worker', 'عاملة عقد', 'P200001', 26, 'philippines', 'non_muslim', 'single', '/api/worker-media/3')`,
      [workerId, agencyId],
    );
    await pg.query(
      `INSERT INTO dynamic_training_statuses (id, name_ar, name_en, agency_id) VALUES ($1, 'فحص وتدريب', 'Training Ready', $2)`,
      [trainingId, agencyId],
    );

    const created = await db.execute<{ contract_id: string }>(
      createContractAtomicQuery({
        clientId: existingClientId,
        workerCvId: workerId,
        contractDate: "2026-10-01",
        visaNumber: "1901122334",
        arrivalCity: "القصيم",
        musanedContractNumber: "MSN-5001",
        intermediaryNumber: null,
        assignedEmployeeId: "emp-1",
        actorId: "emp-1",
      }),
    );
    const contractId = created.rows[0].contract_id;

    // Simulate external agency update recording training, medical, wekala, visa_stamping, and flight transitions
    const prevSnapshot = {
      medicalStatus: "unspecified",
      trainingStatusId: null,
      trainingStatusName: null,
      wekalaStatus: "unspecified",
      wekalaNumber: null,
      visaStampingStatus: "unspecified",
      travelDate: null,
      arrivalDate: null,
      arrivalTime: null,
      arrivalAirport: null,
    };
    const nextFields = {
      medicalStatus: "fit",
      trainingStatusId: trainingId,
      trainingStatusName: "فحص وتدريب",
      wekalaStatus: "wekala_done",
      wekalaNumber: "WK-777",
      visaStampingStatus: "visa_stamped",
      travelDate: "2026-11-28",
      arrivalDate: "2026-11-29",
      arrivalAirport: "ELQ",
    };
    const transitions = computeContractStageTransitions(prevSnapshot, nextFields, "تحديث من المكتب");
    assert.equal(transitions.length, 5); // medical, training, wekala, visa_stamping, flight_booking

    await db.execute(
      updateContractOperationsAtomicQuery({
        contractId,
        actorId: "emp-1",
        auditAction: "agency.contract.update",
        agencyScopeId: agencyId,
        oldValues: prevSnapshot,
        newValues: nextFields,
        transitions,
        fields: nextFields,
      }),
    );

    // Archive as arrived -> Restore -> Check history log keeps EVERY milestone
    await db.execute(
      archiveContractAtomicQuery({
        contractId,
        actorId: "admin-1",
        reason: "worker_arrived",
      }),
    );

    // Verify tracking mapper sees archived arrived contract with all 5 steps completed & 0 remaining days
    const archivedContractRow = await pg.query<Record<string, unknown>>(
      "SELECT * FROM recruitment_contracts WHERE id = $1",
      [contractId],
    );
    const r = archivedContractRow.rows[0];
    const mappedTrack = mapDatabaseContractToTrackOrder(
      {
        id: String(r.id),
        serialNumber: Number(r.serial_number),
        clientId: String(r.client_id),
        workerCvId: String(r.worker_cv_id),
        bookingRequestId: r.booking_request_id ? String(r.booking_request_id) : null,
        contractDate: String(r.contract_date),
        arrivalCity: String(r.arrival_city ?? "عنيزة - القصيم"),
        assignedEmployeeId: r.assigned_employee_id ? String(r.assigned_employee_id) : null,
        visaNumber: String(r.visa_number),
        intermediaryNumber: r.intermediary_number ? String(r.intermediary_number) : null,
        musanedContractNumber: r.musaned_contract_number ? String(r.musaned_contract_number) : null,
        medicalStatus: r.medical_status as typeof r.medical_status & ("unspecified" | "no_gcc" | "need_payment" | "new" | "under_view" | "fit" | "unfit"),
        trainingStatusId: r.training_status_id ? String(r.training_status_id) : null,
        wekalaStatus: r.wekala_status as "unspecified" | "need_wekala" | "wekala_done",
        wekalaNumber: r.wekala_number ? String(r.wekala_number) : null,
        visaStampingStatus: r.visa_stamping_status as "unspecified" | "pending" | "visa_stamped" | "visa_rejected",
        travelDate: r.travel_date ? String(r.travel_date) : null,
        arrivalDate: r.arrival_date ? String(r.arrival_date) : null,
        arrivalTime: r.arrival_time ? String(r.arrival_time) : null,
        arrivalAirport: r.arrival_airport ? String(r.arrival_airport) : null,
        isArchived: Boolean(r.is_archived),
        archivedAt: new Date(String(r.archived_at)),
        archiveReason: r.archive_reason ? String(r.archive_reason) : null,
        arrivalConfirmedAt: new Date(String(r.arrival_confirmed_at)),
        createdAt: new Date(String(r.created_at)),
        updatedAt: new Date(String(r.updated_at)),
      },
      null,
      null,
      null,
    );
    assert.equal(mappedTrack.daysRemaining, 0);
    assert.equal(mappedTrack.currentStage, "delivery");
    assert.ok(mappedTrack.steps.every((s) => s.status === "completed"));

    await db.execute(restoreArchivedContractQuery(contractId, "admin-1"));
    const history = await pg.query<{ status_category: string; to_status: string }>(
      "SELECT status_category, to_status FROM contract_status_history WHERE contract_id = $1 ORDER BY created_at ASC",
      [contractId],
    );
    const categories = history.rows.map((h) => `${h.status_category}:${h.to_status}`);
    assert.ok(categories.includes("overall:created"));
    assert.ok(categories.includes("medical:fit"));
    assert.ok(categories.includes("training:فحص وتدريب"));
    assert.ok(categories.includes("wekala:wekala_done"));
    assert.ok(categories.includes("visa_stamping:visa_stamped"));
    assert.ok(categories.includes("flight_booking:2026-11-29"));
    assert.ok(categories.includes("overall:worker_arrived"));
    assert.ok(categories.includes("overall:restored"));
  } finally {
    await pg.close();
  }
});

test("existing client profile is protected from public form overwrites and hijacking", async () => {
  const existing = {
    id: "c1",
    nationalId: "1099887766",
    primaryPhone: "+966551112233",
  };

  // Someone else enters existing client's national ID with a different phone -> rejected
  const byIdHijack = resolvePublicClientOwnership({
    providedNationalId: "١٠٩٩٨٨٧٧٦٦",
    clientByPhone: null,
    clientById: existing,
  });
  assert.equal(byIdHijack.allowed, false);

  // Visitor enters existing phone with mismatched national ID -> rejected
  const mismatchedId = resolvePublicClientOwnership({
    providedNationalId: "1011223344",
    clientByPhone: existing,
    clientById: null,
  });
  assert.equal(mismatchedId.allowed, false);

  // Existing phone without conflicting ID links read-only without mutating client
  const safeRepeat = resolvePublicClientOwnership({
    providedNationalId: null,
    clientByPhone: existing,
    clientById: null,
  });
  assert.deepEqual(safeRepeat, { allowed: true, existingClientId: "c1" });
});

test("shared notifications read and dismiss states are strictly isolated per employee", async () => {
  const { pg, db } = await createMigratedPg();
  try {
    const n1 = randomUUID();
    await pg.query(
      `INSERT INTO notifications (id, target_role, title, message, type)
       VALUES ($1, 'employee', 'New Booking Alert', 'Client booked worker', 'NEW_BOOKING')`,
      [n1],
    );

    // Initially both employees see it unread
    const e1Before = await db.execute<{ id: string; is_read: boolean }>(getUserNotificationsQuery("emp-1", "employee", 15));
    const e2Before = await db.execute<{ id: string; is_read: boolean }>(getUserNotificationsQuery("emp-2", "employee", 15));
    assert.equal(e1Before.rows[0].is_read, false);
    assert.equal(e2Before.rows[0].is_read, false);

    // Emp-1 marks as read -> Emp-2 remains unread!
    await db.execute(markNotificationReadForUserQuery(n1, "emp-1", "employee"));
    const e1Read = await db.execute<{ is_read: boolean }>(getUserNotificationsQuery("emp-1", "employee", 15));
    const e2Read = await db.execute<{ is_read: boolean }>(getUserNotificationsQuery("emp-2", "employee", 15));
    assert.equal(e1Read.rows[0].is_read, true);
    assert.equal(e2Read.rows[0].is_read, false);

    // Emp-1 clears/dismisses all notifications -> Emp-1 sees 0, Emp-2 still sees the notification & table row survives!
    await db.execute(dismissAllNotificationsForUserQuery("emp-1", "employee"));
    const e1Cleared = await db.execute(getUserNotificationsQuery("emp-1", "employee", 15));
    const e2After = await db.execute<{ is_read: boolean }>(getUserNotificationsQuery("emp-2", "employee", 15));
    assert.equal(e1Cleared.rows.length, 0);
    assert.equal(e2After.rows.length, 1);
    assert.equal(e2After.rows[0].is_read, false);
    assert.equal((await pg.query("SELECT id FROM notifications WHERE id = $1", [n1])).rows.length, 1);
  } finally {
    await pg.close();
  }
});

test("Arabic/Persian digits, Saudi WhatsApp normalization, and CSV escaping work consistently", () => {
  assert.equal(normalizeDigits("٠٥٥١٢٣٤٥٦٧"), "0551234567");
  assert.equal(normalizeDigits("۱۹۰۱۲۳۴۵۶۷"), "1901234567");
  assert.equal(extractDigits("  ٠٥٣-٢٩٨-٦٦٦٦ "), "0532986666");

  const parsed = publicBookingSchema.safeParse({
    clientName: "محمد العتيبي",
    clientPhone: "٠٥٥١٢٣٤٥٦٧",
    clientIdNumber: "١٠١٢٣٤٥٦٧٨",
    visaNumber: "۱۹۰۱۲۳۴۵۶۷",
    workerCvId: randomUUID(),
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.clientPhone, "0551234567");
    assert.equal(parsed.data.clientIdNumber, "1012345678");
    assert.equal(parsed.data.visaNumber, "1901234567");
  }

  assert.equal(normalizeWhatsAppDigits("٠٥٣٢٩٨٦٦٦٦"), "966532986666");
  assert.equal(normalizeWhatsAppDigits("+966 53 298 6666"), "966532986666");
  assert.equal(buildWhatsAppUrl("0551234567"), "https://wa.me/966551234567");
  assert.equal(csvCell("=SUM(A1:A2)"), `"'=SUM(A1:A2)"`);
});

test("password recovery hashes tokens, prevents replay/expiry/weak passwords/suspended accounts, and revokes sessions", async () => {
  const { pg, db } = await createMigratedPg();
  try {
    const newSecret = "StrongPass#2026_Secure";
    const now = new Date();

    // 1. Issue token -> DB stores SHA-256 hash, never plaintext token
    const issued = await issuePasswordResetToken(db, "emp-1", now);
    const stored = await pg.query<{ value: string }>(
      "SELECT value FROM verifications WHERE identifier = 'password_reset:emp-1'",
    );
    assert.equal(stored.rows.length, 1);
    assert.notEqual(stored.rows[0].value, issued.rawToken);
    assert.equal(stored.rows[0].value, hashPasswordResetToken(issued.rawToken));

    // 2. Weak password rejected without consuming token
    const weakAttempt = await consumePasswordResetToken(db, issued.rawToken, "short", now);
    assert.equal(weakAttempt.success, false);
    assert.equal((await pg.query("SELECT id FROM verifications WHERE identifier = 'password_reset:emp-1'")).rows.length, 1);

    // 3. Valid single-use consume succeeds, updates hash, revokes sessions, logs audit
    const ok = await consumePasswordResetToken(db, issued.rawToken, newSecret, now);
    assert.equal(ok.success, true);
    const updatedAcc = await pg.query<{ password: string }>(
      "SELECT password FROM accounts WHERE user_id = 'emp-1'",
    );
    assert.equal(verifyPassword(newSecret, updatedAcc.rows[0].password), true);
    assert.equal((await pg.query("SELECT id FROM sessions WHERE user_id = 'emp-1'")).rows.length, 0);
    assert.equal(
      (await pg.query("SELECT action FROM system_audit_logs WHERE user_id = 'emp-1' AND action = 'PASSWORD_RESET_COMPLETED'")).rows.length,
      1,
    );

    // 4. Replay of same token rejected
    const replay = await consumePasswordResetToken(db, issued.rawToken, "AnotherStrong#2026!", now);
    assert.equal(replay.success, false);

    // 5. Expired token rejected
    const issued2 = await issuePasswordResetToken(db, "emp-1", now);
    const expired = await consumePasswordResetToken(
      db,
      issued2.rawToken,
      "AnotherStrong#2026!",
      new Date(now.getTime() + 31 * 60 * 1000),
    );
    assert.equal(expired.success, false);

    // 6. Suspended user cannot complete reset even with valid token
    const suspendedToken = await issuePasswordResetToken(db, "suspended-1", now);
    const suspendedAttempt = await consumePasswordResetToken(db, suspendedToken.rawToken, "AnotherStrong#2026!", now);
    assert.equal(suspendedAttempt.success, false);
  } finally {
    await pg.close();
  }
});

test("mocked Resend reset flow and cron security maintenance cleanup run cleanly in isolated DB", async () => {
  const { pg, db } = await createMigratedPg();
  try {
    const now = new Date("2026-11-29T12:00:00.000Z");
    const expiredAt = new Date(now.getTime() - 60_000).toISOString();
    const activeAt = new Date(now.getTime() + 3600_000).toISOString();

    // Seed security_rate_limits table for isolated PGlite maintenance cleanup test
    await pg.exec(`
      CREATE TABLE IF NOT EXISTS security_rate_limits (
        key text PRIMARY KEY,
        count integer NOT NULL,
        expires_at timestamptz NOT NULL
      );
    `);

    await pg.query(
      `INSERT INTO verifications (id, identifier, value, expires_at) VALUES
       ('ver-expired', 'password_reset:expired-u', 'hash-old', $1),
       ('ver-active', 'password_reset:active-u', 'hash-active', $2)`,
      [expiredAt, activeAt],
    );
    await pg.query(
      `INSERT INTO sessions (id, user_id, token, expires_at) VALUES
       ('sess-expired', 'emp-1', 'tok-expired', $1),
       ('sess-active', 'emp-1', 'tok-active', $2)`,
      [expiredAt, activeAt],
    );
    await pg.query(
      `INSERT INTO security_rate_limits (key, count, expires_at) VALUES
       ('rl-expired', 5, $1),
       ('rl-active', 2, $2)`,
      [expiredAt, activeAt],
    );

    const cleanupRes = await db.execute<{
      cleaned_verifications: number;
      cleaned_sessions: number;
      cleaned_rate_limits: number;
    }>(cleanupExpiredSecurityRecordsQuery(now));
    assert.equal(cleanupRes.rows[0].cleaned_verifications, 1);
    assert.equal(cleanupRes.rows[0].cleaned_sessions, 1);
    assert.equal(cleanupRes.rows[0].cleaned_rate_limits, 1);
    assert.equal((await pg.query("SELECT id FROM verifications")).rows.length, 1);
    assert.equal((await pg.query("SELECT id FROM sessions WHERE id = 'sess-active'")).rows.length, 1);
    assert.equal((await pg.query("SELECT key FROM security_rate_limits")).rows.length, 1);

    // End-to-end password reset + mocked Resend dispatch in isolated DB without a purchased domain
    const issued = await issuePasswordResetToken(db, "emp-1", now);
    const appBaseUrl = resolveAppBaseUrl({});
    const resetUrl = `${appBaseUrl}/admin/reset-password?token=${encodeURIComponent(issued.rawToken)}`;
    const template = buildPasswordResetEmailTemplate({
      recipientName: "Employee One",
      resetUrl,
      expiresInMinutes: 30,
      appBaseUrl,
    });

    let dispatchedUrl = "";
    const dispatch = await sendTransactionalEmail(
      { to: "emp-1@example.test", subject: template.subject, html: template.html, text: template.text },
      {
        config: getEmailConfig({
          EMAIL_MODE: "resend",
          RESEND_API_KEY: "re_mock_functional_key",
          EMAIL_FROM: "Kafaa <no-reply@example.test>",
        }),
        fetchImpl: async (_url, init) => {
          const parsed = JSON.parse(String(init?.body || "{}"));
          const match = /token=([^\s"<]+)/.exec(String(parsed.text || ""));
          if (match?.[1]) dispatchedUrl = decodeURIComponent(match[1]);
          return new Response(JSON.stringify({ id: "re_func_1" }), { status: 200 });
        },
      },
    );

    assert.equal(dispatch.ok, true);
    assert.equal(dispatchedUrl, issued.rawToken);

    const resetDone = await consumePasswordResetToken(db, dispatchedUrl, "KafaaNewStrong#2026", now);
    assert.equal(resetDone.success, true);
  } finally {
    await pg.close();
  }
});

test("legacy tracking strips PII before owner verification, preserves KFR-ORD tracking, and enforces phone max length", async () => {
  const { pg, db, agencyId, existingClientId } = await createMigratedPg();
  try {
    const workerId = randomUUID();
    const privatePortraitUrl = `/api/worker-media/${randomUUID()}`;
    await pg.query(
      `INSERT INTO worker_cvs (id, agency_id, reference_code, status, full_name_en, full_name_ar, passport_number, age, nationality, religion, marital_status, personal_photo_url)
       VALUES ($1, $2, 'KFR-SY-9001', 'contracted', 'Synthetic Worker Name', 'عاملة اختبارية خاصة', 'PSYN9001', 27, 'philippines', 'non_muslim', 'single', $3)`,
      [workerId, agencyId, privatePortraitUrl],
    );

    const created = await db.execute<{ contract_id: string }>(
      createContractAtomicQuery({
        clientId: existingClientId,
        workerCvId: workerId,
        contractDate: "2026-10-15",
        visaNumber: "2901122334",
        arrivalCity: "القصيم",
        musanedContractNumber: "MSN-9001",
        intermediaryNumber: null,
        assignedEmployeeId: "emp-1",
        actorId: "emp-1",
      }),
    );
    const contractId = created.rows[0].contract_id;

    // Seed synthetic client profile without relying on real customer records
    await pg.query(
      "UPDATE clients SET full_name = 'عميل اختباري معزول', national_id = '1099887766', primary_phone = '0550099887' WHERE id = $1",
      [existingClientId],
    );
    await pg.query(
      "UPDATE recruitment_contracts SET arrival_date = '2026-12-10', arrival_airport = 'RUH', arrival_time = '14:30' WHERE id = $1",
      [contractId],
    );

    const contractRow = (
      await pg.query<Record<string, unknown>>("SELECT * FROM recruitment_contracts WHERE id = $1", [contractId])
    ).rows[0];
    const clientRow = (await pg.query<Record<string, unknown>>("SELECT * FROM clients WHERE id = $1", [existingClientId])).rows[0];
    const workerRow = (await pg.query<Record<string, unknown>>("SELECT * FROM worker_cvs WHERE id = $1", [workerId])).rows[0];

    const contractDateIso =
      contractRow.contract_date instanceof Date
        ? contractRow.contract_date.toISOString().slice(0, 10)
        : String(contractRow.contract_date);

    const summary = mapDatabaseContractToPublicSummary(
      {
        id: String(contractRow.id),
        serialNumber: Number(contractRow.serial_number),
        clientId: String(contractRow.client_id),
        workerCvId: String(contractRow.worker_cv_id),
        bookingRequestId: null,
        contractDate: contractDateIso,
        arrivalCity: String(contractRow.arrival_city),
        assignedEmployeeId: "emp-1",
        visaNumber: String(contractRow.visa_number),
        intermediaryNumber: null,
        musanedContractNumber: String(contractRow.musaned_contract_number),
        medicalStatus: "unspecified",
        trainingStatusId: null,
        wekalaStatus: "unspecified",
        wekalaNumber: null,
        visaStampingStatus: "unspecified",
        travelDate: null,
        arrivalDate: "2026-12-10",
        arrivalTime: "14:30",
        arrivalAirport: "RUH",
        isArchived: false,
        archivedAt: null,
        archiveReason: null,
        arrivalConfirmedAt: null,
        createdAt: new Date(String(contractRow.created_at)),
        updatedAt: new Date(String(contractRow.updated_at)),
      },
      "MSN-9001",
    );

    const serializedSummary = JSON.stringify(summary);
    assert.equal(summary.requiresVerification, true);
    assert.equal(summary.contractMonthYear, "2026-10");
    assert.equal(serializedSummary.includes("عميل اختباري"), false);
    assert.equal(serializedSummary.includes("Synthetic Worker"), false);
    assert.equal(serializedSummary.includes("عاملة اختبارية"), false);
    assert.equal(serializedSummary.includes(privatePortraitUrl), false);
    assert.equal(serializedSummary.includes("2026-12-10"), false);
    assert.equal(serializedSummary.includes("RUH"), false);
    assert.equal(serializedSummary.includes("14:30"), false);
    assert.equal(serializedSummary.includes("2901122334"), false);
    assert.equal(serializedSummary.includes("0550099887"), false);

    // Wrong verification rejected
    assert.equal(
      verifyContractOwnerFactor({
        searchQuery: "MSN-9001",
        verificationInput: "0559999999",
        clientNationalId: String(clientRow.national_id),
        clientPrimaryPhone: String(clientRow.primary_phone),
        contractVisaNumber: String(contractRow.visa_number),
      }),
      false,
    );

    // Valid secondary factor unlocks full contract TrackOrder
    assert.equal(
      verifyContractOwnerFactor({
        searchQuery: "MSN-9001",
        verificationInput: "0550099887",
        clientNationalId: String(clientRow.national_id),
        clientPrimaryPhone: String(clientRow.primary_phone),
        contractVisaNumber: String(contractRow.visa_number),
      }),
      true,
    );

    const fullTrack = mapDatabaseContractToTrackOrder(
      {
        id: String(contractRow.id),
        serialNumber: Number(contractRow.serial_number),
        clientId: String(contractRow.client_id),
        workerCvId: String(contractRow.worker_cv_id),
        bookingRequestId: null,
        contractDate: String(contractRow.contract_date),
        arrivalCity: String(contractRow.arrival_city),
        assignedEmployeeId: "emp-1",
        visaNumber: String(contractRow.visa_number),
        intermediaryNumber: null,
        musanedContractNumber: String(contractRow.musaned_contract_number),
        medicalStatus: "unspecified",
        trainingStatusId: null,
        wekalaStatus: "unspecified",
        wekalaNumber: null,
        visaStampingStatus: "unspecified",
        travelDate: null,
        arrivalDate: "2026-12-10",
        arrivalTime: "14:30",
        arrivalAirport: "RUH",
        isArchived: false,
        archivedAt: null,
        archiveReason: null,
        arrivalConfirmedAt: null,
        createdAt: new Date(String(contractRow.created_at)),
        updatedAt: new Date(String(contractRow.updated_at)),
      },
      {
        id: String(clientRow.id),
        fullName: String(clientRow.full_name),
        nationalId: String(clientRow.national_id),
        primaryPhone: String(clientRow.primary_phone),
        secondaryPhone: null,
        hijriBirthDate: null,
        email: null,
        userId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: String(workerRow.id),
        agencyId: agencyId,
        uploadedByUserId: null,
        referenceCode: String(workerRow.reference_code),
        status: "contracted",
        fullNameAr: String(workerRow.full_name_ar),
        fullNameEn: String(workerRow.full_name_en),
        passportNumber: String(workerRow.passport_number),
        workerNationalId: null,
        dateOfBirth: null,
        age: 27,
        cityOfOrigin: null,
        nationality: "philippines",
        gender: "female",
        religion: "non_muslim",
        maritalStatus: "single",
        numberOfKids: 0,
        heightCm: null,
        weightKg: null,
        educationLevel: null,
        personalPhotoUrl: privatePortraitUrl,
        standingPhotoUrl: null,
        passportPhotoUrl: null,
        videoUrl: null,
        generatedCvPdfUrl: null,
        arabicLevel: "none",
        englishLevel: "good",
        skillChildCare: false,
        skillElderlyCare: false,
        skillCooking: false,
        skillDesireToLearnCooking: true,
        skillCleaning: true,
        skillWashingIroning: true,
        skillInfantsCare: false,
        skillSpecialNeedsCare: false,
        workExperience: [],
        profession: "عاملة منزلية",
        recruitmentPrice: "13500.00",
        monthlySalary: "1500.00",
        adminNotes: null,
        reviewedByUserId: null,
        reviewedAt: null,
        publishedAt: null,
        isFeatured: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      null,
    );
    assert.equal(fullTrack.clientNameAr, "عميل اختباري معزول");
    assert.equal(fullTrack.arrivalAirportAr, "RUH");

    // KFR-ORD booking tracking still returns safe BookingTrackingResult
    await pg.query(
      `INSERT INTO booking_requests (client_id, worker_cv_id, tracking_code, status)
       VALUES ($1, $2, 'KFR-ORD-2026-8888', 'unassigned_new')`,
      [existingClientId, workerId],
    );
    assert.deepEqual(await findBookingTrackingStatus(db, "KFR-ORD-2026-8888"), {
      trackingCode: "KFR-ORD-2026-8888",
      status: "pending",
    });

    // Enforce Neon's varchar(20) phone constraint before DB write
    await pg.exec("ALTER TABLE users ALTER COLUMN phone TYPE varchar(20)");
    const invalidUserPhone = validateUserContactFields({ phone: "009665001122334455667" });
    assert.equal(invalidUserPhone.ok, false);
    const validUserPhone = validateUserContactFields({ phone: "٠٥٥٠٠١١٢٢٣" });
    assert.equal(validUserPhone.ok, true);
    if (validUserPhone.ok) {
      await pg.query("UPDATE users SET phone = $1 WHERE id = 'emp-1'", [validUserPhone.phone]);
    }
  } finally {
    await pg.close();
  }
});

test("booking a published worker with null published_at populates published_at atomically, keeps public visibility, preserves existing published_at, and rejects double booking", async () => {
  const { pg, db, agencyId } = await createMigratedPg();
  try {
    const wNullPublishedAt = randomUUID();
    const wExistingPublishedAt = randomUUID();
    const wPrivate = randomUUID();
    const existingPublishedAt = "2026-10-01T10:00:00.000Z";

    await pg.query(
      `INSERT INTO worker_cvs (
        id, agency_id, reference_code, status, published_at,
        full_name_en, full_name_ar, passport_number, age, nationality, religion, marital_status, personal_photo_url
      ) VALUES
        ($1, $4, 'KFR-PH-9101', 'published', NULL, 'Worker Null Pub', 'عاملة بدون تاريخ نشر', 'P910001', 28, 'philippines', 'non_muslim', 'single', '/api/worker-media/9101'),
        ($2, $4, 'KFR-PH-9102', 'published', $5::timestamptz, 'Worker With Pub', 'عاملة بتاريخ نشر', 'P910002', 29, 'philippines', 'muslim', 'single', '/api/worker-media/9102'),
        ($3, $4, 'KFR-PH-9103', 'pending_admin_review', NULL, 'Private Worker', 'عاملة قيد المراجعة', 'P910003', 30, 'philippines', 'non_muslim', 'single', '/api/worker-media/9103')`,
      [wNullPublishedAt, wExistingPublishedAt, wPrivate, agencyId, existingPublishedAt],
    );

    assert.equal(isPublicWorker("published", null), true);
    assert.equal(isPublicWorker("pending_admin_review", null), false);
    assert.equal(isPublicWorker("reserved", null), false);

    const holdDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const trackingCode = "KFR-ORD-2026-9101";

    // 1. Booking published worker with null published_at creates 1 record and keeps public visibility
    const firstBooking = await db.execute<{ booking_id: string; tracking_code: string }>(
      createPublicBookingAtomicQuery({
        workerCvId: wNullPublishedAt,
        existingClientId: null,
        clientName: "عميل اختبار التتبع",
        nationalId: null,
        primaryPhone: "0559101001",
        secondaryPhone: null,
        hijriBirthDate: null,
        trackingCode,
        visaNumber: null,
        notes: "اختبار عدم ظهور 404 بعد الحجز",
        notificationTitle: "حجز جديد",
        notificationMessage: "طلب اختباري",
        reservedUntil: holdDeadline,
      }),
    );
    assert.equal(firstBooking.rows.length, 1);
    assert.equal(firstBooking.rows[0].tracking_code, trackingCode);

    const bookingCountAfterFirst = await pg.query<{ cnt: number }>(
      "SELECT COUNT(*)::int AS cnt FROM booking_requests WHERE worker_cv_id = $1",
      [wNullPublishedAt],
    );
    assert.equal(bookingCountAfterFirst.rows[0].cnt, 1);

    const workerAfterFirst = await pg.query<{ status: string; published_at: Date | null }>(
      "SELECT status, published_at FROM worker_cvs WHERE id = $1",
      [wNullPublishedAt],
    );
    assert.equal(workerAfterFirst.rows[0].status, "reserved");
    assert.ok(workerAfterFirst.rows[0].published_at !== null);
    assert.equal(
      isPublicWorker(workerAfterFirst.rows[0].status, workerAfterFirst.rows[0].published_at),
      true,
    );

    // Confirmation KFR-ORD tracking link / lookup works
    const trackUrl = `/track?query=${encodeURIComponent(firstBooking.rows[0].tracking_code)}`;
    const parsedQueryCode = new URLSearchParams(trackUrl.split("?")[1]).get("query");
    assert.equal(parsedQueryCode, trackingCode);
    assert.deepEqual(await findBookingTrackingStatus(db, parsedQueryCode!), {
      trackingCode,
      status: "pending",
    });

    // 2. Second booking attempt on the same reserved worker must be rejected
    const secondBooking = await db.execute(
      createPublicBookingAtomicQuery({
        workerCvId: wNullPublishedAt,
        existingClientId: null,
        clientName: "عميل ثان",
        nationalId: null,
        primaryPhone: "0559101002",
        secondaryPhone: null,
        hijriBirthDate: null,
        trackingCode: "KFR-ORD-2026-9102",
        visaNumber: null,
        notes: "محاولة ثانية",
        notificationTitle: "حجز مكرر",
        notificationMessage: "يجب أن يرفض",
        reservedUntil: holdDeadline,
      }),
    );
    assert.equal(secondBooking.rows.length, 0);

    const bookingCountAfterSecond = await pg.query<{ cnt: number }>(
      "SELECT COUNT(*)::int AS cnt FROM booking_requests WHERE worker_cv_id = $1",
      [wNullPublishedAt],
    );
    assert.equal(bookingCountAfterSecond.rows[0].cnt, 1);

    // 3. Existing published_at timestamp is preserved on booking
    const thirdBooking = await db.execute(
      createPublicBookingAtomicQuery({
        workerCvId: wExistingPublishedAt,
        existingClientId: null,
        clientName: "عميل ثالث",
        nationalId: null,
        primaryPhone: "0559101003",
        secondaryPhone: null,
        hijriBirthDate: null,
        trackingCode: "KFR-ORD-2026-9103",
        visaNumber: null,
        notes: "حفظ تاريخ النشر الأصلي",
        notificationTitle: "حجز جديد",
        notificationMessage: "حفظ التاريخ",
        reservedUntil: holdDeadline,
      }),
    );
    assert.equal(thirdBooking.rows.length, 1);

    const workerWithExistingAfter = await pg.query<{ status: string; published_at: Date }>(
      "SELECT status, published_at FROM worker_cvs WHERE id = $1",
      [wExistingPublishedAt],
    );
    assert.equal(workerWithExistingAfter.rows[0].status, "reserved");
    assert.equal(new Date(workerWithExistingAfter.rows[0].published_at).toISOString(), existingPublishedAt);
    assert.equal(
      isPublicWorker(workerWithExistingAfter.rows[0].status, workerWithExistingAfter.rows[0].published_at),
      true,
    );

    // 4. Private/unapproved worker remains unbookable and hidden
    const privateBooking = await db.execute(
      createPublicBookingAtomicQuery({
        workerCvId: wPrivate,
        existingClientId: null,
        clientName: "عميل رابع",
        nationalId: null,
        primaryPhone: "0559101004",
        secondaryPhone: null,
        hijriBirthDate: null,
        trackingCode: "KFR-ORD-2026-9104",
        visaNumber: null,
        notes: "محاولة حجز سيرة خاصة",
        notificationTitle: "غير مسموح",
        notificationMessage: "غير مسموح",
        reservedUntil: holdDeadline,
      }),
    );
    assert.equal(privateBooking.rows.length, 0);

    const privateAfter = await pg.query<{ status: string; published_at: Date | null }>(
      "SELECT status, published_at FROM worker_cvs WHERE id = $1",
      [wPrivate],
    );
    assert.equal(privateAfter.rows[0].status, "pending_admin_review");
    assert.equal(privateAfter.rows[0].published_at, null);
    assert.equal(isPublicWorker(privateAfter.rows[0].status, privateAfter.rows[0].published_at), false);
  } finally {
    await pg.close();
  }
});
