import { sql } from "drizzle-orm";
import { requireContractDate } from "../validations/contract-date";

export const RESERVATION_HOLD_HOURS = 24;

export function releaseExpiredReservationsQuery(referenceTime?: Date) {
  const cutoffIso = (referenceTime ?? new Date()).toISOString();
  return sql`
    WITH expired_bookings AS (
      UPDATE booking_requests
      SET
        status = 'cancelled',
        expired_at = CAST(${cutoffIso} AS timestamptz),
        cancellation_reason = 'reservation_expired_24h',
        internal_notes = CASE
          WHEN internal_notes IS NULL OR internal_notes = '' THEN '[' || TO_CHAR(CAST(${cutoffIso} AS timestamptz), 'YYYY-MM-DD HH24:MI') || '] انتهت مهلة الحجز المؤقت (24 ساعة) وتم تحرير السيرة الذاتية تلقائياً.'
          ELSE internal_notes || E'\n[' || TO_CHAR(CAST(${cutoffIso} AS timestamptz), 'YYYY-MM-DD HH24:MI') || '] انتهت مهلة الحجز المؤقت (24 ساعة) وتم تحرير السيرة الذاتية تلقائياً.'
        END,
        updated_at = CAST(${cutoffIso} AS timestamptz)
      WHERE reserved_until IS NOT NULL
        AND reserved_until <= CAST(${cutoffIso} AS timestamptz)
        AND status IN ('unassigned_new', 'claimed', 'contacted')
      RETURNING id, worker_cv_id, tracking_code
    ),
    released_workers AS (
      UPDATE worker_cvs w
      SET status = 'published', updated_at = CAST(${cutoffIso} AS timestamptz)
      FROM (
        SELECT DISTINCT worker_cv_id
        FROM expired_bookings
        WHERE worker_cv_id IS NOT NULL
      ) eb
      WHERE w.id = eb.worker_cv_id
        AND w.status = 'reserved'
        AND NOT EXISTS (
          SELECT 1
          FROM booking_requests br
          WHERE br.worker_cv_id = w.id
            AND br.status IN ('unassigned_new', 'claimed', 'contacted', 'converted_to_contract')
            AND br.id NOT IN (SELECT id FROM expired_bookings)
        )
        AND NOT EXISTS (
          SELECT 1
          FROM recruitment_contracts rc
          WHERE rc.worker_cv_id = w.id
            AND rc.is_archived = false
        )
      RETURNING w.id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        NULL,
        'BOOKING_EXPIRED_24H',
        'booking',
        id::text,
        jsonb_build_object('trackingCode', tracking_code, 'workerCvId', worker_cv_id)
      FROM expired_bookings
    )
    SELECT
      (SELECT COUNT(*)::int FROM expired_bookings) AS expired_count,
      (SELECT COUNT(*)::int FROM released_workers) AS released_count
  `;
}

export function createPublicBookingAtomicQuery(params: {
  workerCvId: string;
  existingClientId: string | null;
  clientName: string;
  nationalId: string | null;
  primaryPhone: string;
  secondaryPhone: string | null;
  hijriBirthDate: string | null;
  trackingCode: string;
  visaNumber: string | null;
  notes: string;
  notificationTitle: string;
  notificationMessage: string;
  reservedUntil: Date;
}) {
  const reservedUntilIso = params.reservedUntil.toISOString();

  return sql`
    WITH reserved_worker AS (
      UPDATE worker_cvs
      SET
        status = 'reserved',
        published_at = COALESCE(published_at, now()),
        updated_at = now()
      WHERE id = CAST(${params.workerCvId} AS uuid)
        AND status = 'published'
      RETURNING id, reference_code, full_name_ar, full_name_en
    ),
    existing_client AS (
      SELECT c.id
      FROM clients c
      CROSS JOIN reserved_worker rw
      WHERE CAST(${params.existingClientId} AS uuid) IS NOT NULL
        AND c.id = CAST(${params.existingClientId} AS uuid)
      LIMIT 1
    ),
    inserted_client AS (
      INSERT INTO clients (full_name, national_id, primary_phone, secondary_phone, hijri_birth_date)
      SELECT
        CAST(${params.clientName} AS text),
        CAST(${params.nationalId} AS text),
        CAST(${params.primaryPhone} AS text),
        CAST(${params.secondaryPhone} AS text),
        CAST(${params.hijriBirthDate} AS text)
      FROM reserved_worker rw
      WHERE CAST(${params.existingClientId} AS uuid) IS NULL
      RETURNING id
    ),
    resolved_client AS (
      SELECT id FROM existing_client
      UNION ALL
      SELECT id FROM inserted_client
    ),
    inserted_booking AS (
      INSERT INTO booking_requests (
        client_id,
        worker_cv_id,
        tracking_code,
        status,
        reserved_until,
        visa_number,
        notes
      )
      SELECT
        rc.id,
        rw.id,
        CAST(${params.trackingCode} AS text),
        'unassigned_new'::booking_status,
        CAST(${reservedUntilIso} AS timestamptz),
        CAST(${params.visaNumber} AS text),
        CAST(${params.notes} AS text)
      FROM reserved_worker rw
      JOIN resolved_client rc ON true
      RETURNING id, client_id, worker_cv_id, tracking_code, reserved_until
    ),
    inserted_notification AS (
      INSERT INTO notifications (
        target_role,
        title,
        message,
        type,
        link,
        metadata
      )
      SELECT
        'employee'::user_role,
        CAST(${params.notificationTitle} AS text),
        CAST(${params.notificationMessage} AS text),
        'NEW_BOOKING',
        '/admin/bookings',
        jsonb_build_object('bookingId', ib.id, 'workerId', ib.worker_cv_id)
      FROM inserted_booking ib
      RETURNING id
    )
    SELECT
      ib.id AS booking_id,
      ib.tracking_code,
      ib.client_id,
      ib.worker_cv_id,
      ib.reserved_until,
      rw.reference_code,
      rw.full_name_ar,
      rw.full_name_en
    FROM inserted_booking ib
    JOIN reserved_worker rw ON rw.id = ib.worker_cv_id
    JOIN inserted_notification n ON true
  `;
}

export function cancelBookingAtomicQuery(params: {
  bookingId: string;
  actorId: string;
  restrictToEmployeeId: string | null;
  updatedNotes: string | null;
  reason: string;
}) {
  return sql`
    WITH cancelled AS (
      UPDATE booking_requests
      SET
        status = 'cancelled',
        reserved_until = NULL,
        cancellation_reason = CAST(${params.reason} AS varchar(100)),
        internal_notes = CAST(${params.updatedNotes} AS text),
        updated_at = now()
      WHERE id = CAST(${params.bookingId} AS uuid)
        AND status <> 'converted_to_contract'
        AND (
          CAST(${params.restrictToEmployeeId} AS text) IS NULL
          OR assigned_employee_id = CAST(${params.restrictToEmployeeId} AS text)
        )
      RETURNING id, worker_cv_id, tracking_code
    ),
    released_worker AS (
      UPDATE worker_cvs w
      SET status = 'published', updated_at = now()
      FROM cancelled c
      WHERE c.worker_cv_id IS NOT NULL
        AND w.id = c.worker_cv_id
        AND w.status = 'reserved'
        AND NOT EXISTS (
          SELECT 1 FROM booking_requests br
          WHERE br.worker_cv_id = w.id
            AND br.id <> c.id
            AND br.status IN ('unassigned_new', 'claimed', 'contacted', 'converted_to_contract')
        )
        AND NOT EXISTS (
          SELECT 1 FROM recruitment_contracts rc
          WHERE rc.worker_cv_id = w.id AND rc.is_archived = false
        )
      RETURNING w.id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'CANCEL_BOOKING',
        'booking',
        c.id::text,
        jsonb_build_object('reason', CAST(${params.reason} AS text), 'trackingCode', c.tracking_code)
      FROM cancelled c
    )
    SELECT
      c.id AS booking_id,
      c.worker_cv_id,
      (SELECT id FROM released_worker LIMIT 1) AS released_worker_id
    FROM cancelled c
  `;
}

export function convertBookingToContractAtomicQuery(params: {
  bookingId: string;
  actorId: string;
  restrictToEmployeeId: string | null;
  updatedNotes: string | null;
  visaNumber: string;
  musanedContractNumber: string | null;
  intermediaryNumber: string | null;
  arrivalCity: string;
  contractDate: string;
}) {
  const contractDate = requireContractDate(params.contractDate);
  return sql`
    WITH target_booking AS (
      SELECT
        b.id,
        b.client_id,
        b.worker_cv_id,
        b.tracking_code
      FROM booking_requests b
      WHERE b.id = CAST(${params.bookingId} AS uuid)
        AND b.worker_cv_id IS NOT NULL
        AND b.status <> 'cancelled'
        AND b.tracking_code NOT LIKE 'KFR-INQ-%'
        AND b.tracking_code NOT LIKE 'KFR-CAM-%'
        AND (
          CAST(${params.restrictToEmployeeId} AS text) IS NULL
          OR b.assigned_employee_id = CAST(${params.restrictToEmployeeId} AS text)
        )
      LIMIT 1
    ),
    updated_booking AS (
      UPDATE booking_requests b
      SET
        status = 'converted_to_contract',
        reserved_until = NULL,
        visa_number = CAST(${params.visaNumber} AS text),
        internal_notes = CAST(${params.updatedNotes} AS text),
        updated_at = now()
      FROM target_booking tb
      WHERE b.id = tb.id
        AND NOT EXISTS (
          SELECT 1 FROM recruitment_contracts rc
          WHERE rc.worker_cv_id = tb.worker_cv_id
             OR rc.booking_request_id = tb.id
        )
      RETURNING b.id, b.client_id, b.worker_cv_id, b.tracking_code
    ),
    updated_worker AS (
      UPDATE worker_cvs w
      SET status = 'contracted', updated_at = now()
      FROM updated_booking ub
      WHERE w.id = ub.worker_cv_id
      RETURNING w.id
    ),
    inserted_contract AS (
      INSERT INTO recruitment_contracts (
        client_id,
        worker_cv_id,
        booking_request_id,
        contract_date,
        visa_number,
        musaned_contract_number,
        intermediary_number,
        arrival_city,
        assigned_employee_id,
        medical_status,
        wekala_status,
        visa_stamping_status
      )
      SELECT
        ub.client_id,
        ub.worker_cv_id,
        ub.id,
        CAST(${contractDate} AS date),
        CAST(${params.visaNumber} AS text),
        CAST(${params.musanedContractNumber} AS text),
        CAST(${params.intermediaryNumber} AS text),
        CAST(${params.arrivalCity} AS text),
        CAST(${params.actorId} AS text),
        'unspecified'::medical_status,
        'unspecified'::wekala_status,
        'unspecified'::visa_stamping_status
      FROM updated_booking ub
      JOIN updated_worker uw ON uw.id = ub.worker_cv_id
      RETURNING id, visa_number, worker_cv_id
    ),
    tracking_events AS (
      INSERT INTO order_tracking_events (
        contract_id,
        stage,
        title_ar,
        title_en,
        description_ar,
        description_en,
        is_completed,
        completed_at,
        updated_by_user_id
      )
      SELECT ic.id, e.stage::tracking_stage, e.title_ar, e.title_en, e.desc_ar, e.desc_en, e.completed,
        CASE WHEN e.completed THEN now() ELSE NULL END,
        CASE WHEN e.completed THEN CAST(${params.actorId} AS text) ELSE NULL END
      FROM inserted_contract ic
      CROSS JOIN (
        VALUES
          ('musaned_contract', 'توثيق عقد مساند واعتماد الطلب', 'Musaned Contract Certified', 'تم اعتماد العقد وإدراجه في منصة مساند والبدء الفعلي بالمعاملة', 'Contract certified and registered on Musaned platform', true),
          ('medical_check', 'الفحص الطبي (وافد) والتأهيل', 'Medical (Wafid) & Training', 'إجراء الفحوصات الطبية المعتمدة واستكمال شهادات التأهيل للمهنة', 'Undergoing medical exams and professional qualification', false),
          ('visa_issuance', 'ختم التأشيرة وإصدار الوكالة', 'Visa Issuance & Stamping', 'عمل التفويض وختم التأشيرة بسفارة المملكة بالخارج', 'Embassy delegation and visa stamping', false),
          ('flight_booking', 'حجز التذاكر وتنسيق الرحلة', 'Flight Booking & Itinerary', 'تنسيق موعد وتذاكر الطيران وتأكيد موعد المغادرة', 'Flight ticket issued and departure confirmed', false),
          ('delivery', 'الاستقبال بالمطار والتسليم للعميل', 'Airport Reception & Delivery', 'استقبال العاملة بالمطار وإنهاء إجراءات التسليم', 'Worker reception at airport and handover to client', false)
      ) AS e(stage, title_ar, title_en, desc_ar, desc_en, completed)
      RETURNING id
    ),
    status_history AS (
      INSERT INTO contract_status_history (
        contract_id,
        status_category,
        from_status,
        to_status,
        changed_by_user_id,
        notes
      )
      SELECT
        ic.id,
        'overall',
        NULL,
        'created',
        CAST(${params.actorId} AS text),
        'تم اعتماد وتحويل طلب الحجز إلى عقد مساند'
      FROM inserted_contract ic
      RETURNING id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'CONVERT_BOOKING_TO_CONTRACT',
        'contract',
        ic.id::text,
        jsonb_build_object('bookingId', CAST(${params.bookingId} AS text), 'visaNumber', ic.visa_number)
      FROM inserted_contract ic
      RETURNING id
    )
    SELECT ic.id AS contract_id, ub.id AS booking_id
    FROM inserted_contract ic
    JOIN updated_booking ub ON true
    WHERE (SELECT COUNT(*) FROM tracking_events) = 5
      AND EXISTS (SELECT 1 FROM status_history)
      AND EXISTS (SELECT 1 FROM audit)
  `;
}

export function deleteBookingAtomicQuery(params: {
  bookingId: string;
  actorId: string;
  restrictToEmployeeId: string | null;
}) {
  return sql`
    WITH deleted AS (
      DELETE FROM booking_requests
      WHERE id = CAST(${params.bookingId} AS uuid)
        AND status <> 'converted_to_contract'
        AND (
          CAST(${params.restrictToEmployeeId} AS text) IS NULL
          OR assigned_employee_id = CAST(${params.restrictToEmployeeId} AS text)
        )
      RETURNING id, tracking_code, worker_cv_id
    ),
    released_worker AS (
      UPDATE worker_cvs w
      SET status = 'published', updated_at = now()
      FROM deleted d
      WHERE d.worker_cv_id IS NOT NULL
        AND w.id = d.worker_cv_id
        AND w.status = 'reserved'
        AND NOT EXISTS (
          SELECT 1 FROM booking_requests br
          WHERE br.worker_cv_id = w.id
            AND br.status IN ('unassigned_new', 'claimed', 'contacted', 'converted_to_contract')
        )
        AND NOT EXISTS (
          SELECT 1 FROM recruitment_contracts rc
          WHERE rc.worker_cv_id = w.id AND rc.is_archived = false
        )
      RETURNING w.id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'DELETE_BOOKING',
        'booking',
        d.id::text,
        jsonb_build_object('trackingCode', d.tracking_code)
      FROM deleted d
    )
    SELECT id AS booking_id, tracking_code FROM deleted
  `;
}
