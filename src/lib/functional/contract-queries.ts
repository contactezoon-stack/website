import { sql } from "drizzle-orm";
import { requireContractDate } from "../validations/contract-date";

export function createContractAtomicQuery(params: {
  clientId: string;
  workerCvId: string;
  contractDate: string;
  visaNumber: string;
  arrivalCity: string;
  musanedContractNumber: string | null;
  intermediaryNumber: string | null;
  assignedEmployeeId: string;
  actorId: string;
}) {
  const contractDate = requireContractDate(params.contractDate);
  return sql`
    WITH valid_worker AS (
      SELECT w.id
      FROM worker_cvs w
      WHERE w.id = CAST(${params.workerCvId} AS uuid)
        AND NOT EXISTS (
          SELECT 1 FROM recruitment_contracts rc
          WHERE rc.worker_cv_id = w.id
        )
      LIMIT 1
    ),
    updated_worker AS (
      UPDATE worker_cvs w
      SET status = 'contracted', updated_at = now()
      FROM valid_worker vw
      WHERE w.id = vw.id
      RETURNING w.id
    ),
    inserted_contract AS (
      INSERT INTO recruitment_contracts (
        client_id,
        worker_cv_id,
        contract_date,
        visa_number,
        arrival_city,
        musaned_contract_number,
        intermediary_number,
        assigned_employee_id,
        medical_status,
        wekala_status,
        visa_stamping_status
      )
      SELECT
        CAST(${params.clientId} AS uuid),
        uw.id,
        CAST(${contractDate} AS date),
        CAST(${params.visaNumber} AS text),
        CAST(${params.arrivalCity} AS text),
        CAST(${params.musanedContractNumber} AS text),
        CAST(${params.intermediaryNumber} AS text),
        CAST(${params.assignedEmployeeId} AS text),
        'unspecified'::medical_status,
        'unspecified'::wekala_status,
        'unspecified'::visa_stamping_status
      FROM updated_worker uw
      RETURNING id, visa_number, worker_cv_id, client_id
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
    history AS (
      INSERT INTO contract_status_history (
        contract_id, status_category, from_status, to_status, changed_by_user_id, notes
      )
      SELECT
        ic.id, 'overall', NULL, 'created', CAST(${params.actorId} AS text), 'تم إنشاء العقد وإسناد العاملة'
      FROM inserted_contract ic
      RETURNING id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'CREATE_CONTRACT',
        'contract',
        ic.id::text,
        jsonb_build_object('visaNumber', ic.visa_number, 'workerCvId', ic.worker_cv_id, 'clientId', ic.client_id)
      FROM inserted_contract ic
      RETURNING id
    )
    SELECT ic.id AS contract_id
    FROM inserted_contract ic
    WHERE (SELECT COUNT(*) FROM tracking_events) = 5
      AND EXISTS (SELECT 1 FROM history)
      AND EXISTS (SELECT 1 FROM audit)
  `;
}

export function archiveContractAtomicQuery(params: {
  contractId: string;
  actorId: string;
  reason: string;
  now?: Date;
}) {
  const nowIso = (params.now ?? new Date()).toISOString();
  const isCancelled = params.reason.toLowerCase().includes("cancel");

  return sql`
    WITH archived AS (
      UPDATE recruitment_contracts
      SET
        is_archived = true,
        archived_at = CAST(${nowIso} AS timestamptz),
        arrival_confirmed_at = CASE WHEN ${isCancelled} THEN NULL ELSE CAST(${nowIso} AS timestamptz) END,
        archive_reason = CAST(${params.reason} AS text),
        updated_at = CAST(${nowIso} AS timestamptz)
      WHERE id = CAST(${params.contractId} AS uuid)
        AND is_archived = false
      RETURNING id, worker_cv_id, serial_number
    ),
    worker_update AS (
      UPDATE worker_cvs w
      SET status = 'archived', updated_at = CAST(${nowIso} AS timestamptz)
      FROM archived a
      WHERE a.worker_cv_id IS NOT NULL
        AND w.id = a.worker_cv_id
      RETURNING w.id
    ),
    tracking_update AS (
      UPDATE order_tracking_events ote
      SET
        is_completed = CASE WHEN ${isCancelled} THEN ote.is_completed ELSE true END,
        completed_at = CASE WHEN ${isCancelled} THEN ote.completed_at ELSE COALESCE(ote.completed_at, CAST(${nowIso} AS timestamptz)) END,
        updated_by_user_id = CAST(${params.actorId} AS text)
      FROM archived a
      WHERE ote.contract_id = a.id
        AND ote.stage IN ('flight_booking', 'delivery')
      RETURNING ote.id
    ),
    history AS (
      INSERT INTO contract_status_history (
        contract_id, status_category, from_status, to_status, changed_by_user_id, notes
      )
      SELECT
        a.id,
        'overall',
        'active',
        CAST(${params.reason} AS varchar(50)),
        CAST(${params.actorId} AS text),
        CASE WHEN ${isCancelled} THEN 'أرشفة وإلغاء العقد' ELSE 'تأكيد وصول العاملة وأرشفة العقد' END
      FROM archived a
      RETURNING id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'ARCHIVE_CONTRACT',
        'contract',
        a.id::text,
        jsonb_build_object('reason', CAST(${params.reason} AS text), 'isArchived', true)
      FROM archived a
      RETURNING id
    )
    SELECT id AS contract_id FROM archived
  `;
}

export function deleteContractAtomicQuery(params: {
  contractId: string;
  actorId: string;
}) {
  return sql`
    WITH deleted AS (
      DELETE FROM recruitment_contracts
      WHERE id = CAST(${params.contractId} AS uuid)
      RETURNING id, worker_cv_id, visa_number, serial_number
    ),
    released_worker AS (
      UPDATE worker_cvs w
      SET status = 'published', updated_at = now()
      FROM deleted d
      WHERE d.worker_cv_id IS NOT NULL
        AND w.id = d.worker_cv_id
        AND NOT EXISTS (
          SELECT 1 FROM booking_requests br
          WHERE br.worker_cv_id = w.id
            AND br.status IN ('unassigned_new', 'claimed', 'contacted', 'converted_to_contract')
        )
      RETURNING w.id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, old_values)
      SELECT
        CAST(${params.actorId} AS text),
        'DELETE_CONTRACT',
        'contract',
        d.id::text,
        jsonb_build_object('visaNumber', d.visa_number, 'serialNumber', d.serial_number, 'workerCvId', d.worker_cv_id)
      FROM deleted d
    )
    SELECT id AS contract_id FROM deleted
  `;
}

export function reassignContractWorkerAtomicQuery(params: {
  contractId: string;
  oldWorkerCvId: string;
  newWorkerCvId: string;
  newWorkerNameEn: string;
  newWorkerRef: string;
  actorId: string;
  reason: string;
}) {
  return sql`
    WITH target_check AS (
      SELECT rc.id, rc.worker_cv_id
      FROM recruitment_contracts rc
      WHERE rc.id = CAST(${params.contractId} AS uuid)
        AND rc.worker_cv_id <> CAST(${params.newWorkerCvId} AS uuid)
        AND NOT EXISTS (
          SELECT 1 FROM recruitment_contracts other_rc
          WHERE other_rc.worker_cv_id = CAST(${params.newWorkerCvId} AS uuid)
            AND other_rc.id <> rc.id
        )
      LIMIT 1
    ),
    new_worker_check AS (
      SELECT w.id
      FROM worker_cvs w
      CROSS JOIN target_check tc
      WHERE w.id = CAST(${params.newWorkerCvId} AS uuid)
      LIMIT 1
    ),
    updated_contract AS (
      UPDATE recruitment_contracts rc
      SET worker_cv_id = nwc.id, updated_at = now()
      FROM new_worker_check nwc
      WHERE rc.id = CAST(${params.contractId} AS uuid)
      RETURNING rc.id, rc.worker_cv_id
    ),
    released_old_worker AS (
      UPDATE worker_cvs w
      SET status = 'published', updated_at = now()
      FROM updated_contract uc
      WHERE w.id = CAST(${params.oldWorkerCvId} AS uuid)
        AND NOT EXISTS (
          SELECT 1 FROM booking_requests br
          WHERE br.worker_cv_id = w.id
            AND br.status IN ('unassigned_new', 'claimed', 'contacted', 'converted_to_contract')
        )
      RETURNING w.id
    ),
    locked_new_worker AS (
      UPDATE worker_cvs w
      SET status = 'contracted', updated_at = now()
      FROM updated_contract uc
      WHERE w.id = uc.worker_cv_id
      RETURNING w.id
    ),
    tracking_event AS (
      INSERT INTO order_tracking_events (
        contract_id, stage, title_ar, title_en, description_ar, description_en, updated_by_user_id
      )
      SELECT
        uc.id,
        'musaned_contract'::tracking_stage,
        'تم تغيير واستبدال العاملة في العقد',
        'Worker Reassigned',
        'تم استبدال العاملة بنجاح بالعاملة: ' || CAST(${params.newWorkerNameEn} AS text) || ' [' || CAST(${params.newWorkerRef} AS text) || '] | السبب: ' || CAST(${params.reason} AS text),
        'Worker changed to ' || CAST(${params.newWorkerNameEn} AS text) || ' [' || CAST(${params.newWorkerRef} AS text) || ']',
        CAST(${params.actorId} AS text)
      FROM updated_contract uc
      RETURNING id
    ),
    history AS (
      INSERT INTO contract_status_history (
        contract_id, status_category, from_status, to_status, changed_by_user_id, notes
      )
      SELECT
        uc.id,
        'overall',
        CAST(${params.oldWorkerCvId} AS varchar(50)),
        'worker_reassigned',
        CAST(${params.actorId} AS text),
        CAST(${params.reason} AS text)
      FROM updated_contract uc
      RETURNING id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'REASSIGN_CONTRACT_WORKER',
        'contract',
        uc.id::text,
        jsonb_build_object('workerCvId', CAST(${params.oldWorkerCvId} AS text)),
        jsonb_build_object('workerCvId', CAST(${params.newWorkerCvId} AS text), 'reason', CAST(${params.reason} AS text))
      FROM updated_contract uc
      RETURNING id
    )
    SELECT uc.id AS contract_id FROM updated_contract uc
    WHERE EXISTS (SELECT 1 FROM locked_new_worker)
      AND EXISTS (SELECT 1 FROM history)
      AND EXISTS (SELECT 1 FROM audit)
  `;
}

export function updateContractClientAtomicQuery(params: {
  contractId: string;
  clientId: string;
  fullName: string;
  nationalId: string;
  primaryPhone: string;
  secondaryPhone: string | null;
  hijriBirthDate: string | null;
  visaNumber: string;
  arrivalCity: string;
  actorId: string;
  oldVisaNumber: string | null;
}) {
  return sql`
    WITH updated_client AS (
      UPDATE clients
      SET
        full_name = CAST(${params.fullName} AS text),
        national_id = CAST(${params.nationalId} AS text),
        primary_phone = CAST(${params.primaryPhone} AS text),
        secondary_phone = CAST(${params.secondaryPhone} AS text),
        hijri_birth_date = CAST(${params.hijriBirthDate} AS text),
        updated_at = now()
      WHERE id = CAST(${params.clientId} AS uuid)
      RETURNING id
    ),
    updated_contract AS (
      UPDATE recruitment_contracts rc
      SET
        visa_number = CAST(${params.visaNumber} AS text),
        arrival_city = CAST(${params.arrivalCity} AS text),
        updated_at = now()
      FROM updated_client uc
      WHERE rc.id = CAST(${params.contractId} AS uuid)
        AND rc.client_id = uc.id
      RETURNING rc.id
    ),
    history AS (
      INSERT INTO contract_status_history (
        contract_id, status_category, from_status, to_status, changed_by_user_id, notes
      )
      SELECT
        ucon.id,
        'overall',
        CAST(${params.oldVisaNumber} AS varchar(50)),
        'client_visa_updated',
        CAST(${params.actorId} AS text),
        'تحديث بيانات العميل ورقم التأشيرة (' || CAST(${params.visaNumber} AS text) || ')'
      FROM updated_contract ucon
      RETURNING id
    ),
    audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        'UPDATE_CONTRACT_CLIENT',
        'contract',
        ucon.id::text,
        jsonb_build_object('clientId', CAST(${params.clientId} AS text), 'visaNumber', CAST(${params.visaNumber} AS text))
      FROM updated_contract ucon
      RETURNING id
    )
    SELECT id AS contract_id FROM updated_contract
  `;
}

export interface ContractStageTransition {
  statusCategory: string;
  fromStatus: string | null;
  toStatus: string;
  notes?: string | null;
}

export interface ContractOperationalSnapshot {
  medicalStatus: string;
  trainingStatusId: string | null;
  trainingStatusName?: string | null;
  wekalaStatus: string;
  wekalaNumber: string | null;
  visaStampingStatus: string;
  travelDate: string | null;
  arrivalDate: string | null;
  arrivalTime: string | null;
  arrivalAirport: string | null;
  arrivalCity?: string | null;
  musanedContractNumber?: string | null;
  intermediaryNumber?: string | null;
}

export interface ContractOperationalUpdateFields {
  medicalStatus?: string;
  trainingStatusId?: string | null;
  trainingStatusName?: string | null;
  wekalaStatus?: string;
  wekalaNumber?: string | null;
  visaStampingStatus?: string;
  travelDate?: string | null;
  arrivalDate?: string | null;
  arrivalTime?: string | null;
  arrivalAirport?: string | null;
  arrivalCity?: string | null;
  musanedContractNumber?: string | null;
  intermediaryNumber?: string | null;
}

export function computeContractStageTransitions(
  prev: ContractOperationalSnapshot,
  next: ContractOperationalUpdateFields,
  note?: string | null,
): ContractStageTransition[] {
  const transitions: ContractStageTransition[] = [];

  if (next.medicalStatus !== undefined && next.medicalStatus !== prev.medicalStatus) {
    transitions.push({
      statusCategory: "medical",
      fromStatus: prev.medicalStatus,
      toStatus: next.medicalStatus,
      notes: note ?? null,
    });
  }

  if (next.trainingStatusId !== undefined && next.trainingStatusId !== prev.trainingStatusId) {
    transitions.push({
      statusCategory: "training",
      fromStatus: prev.trainingStatusName ?? prev.trainingStatusId ?? null,
      toStatus: next.trainingStatusName || "unspecified",
      notes: note ?? null,
    });
  }

  if (next.wekalaStatus !== undefined && next.wekalaStatus !== prev.wekalaStatus) {
    transitions.push({
      statusCategory: "wekala",
      fromStatus: prev.wekalaStatus,
      toStatus: next.wekalaStatus,
      notes: next.wekalaNumber ? `رقم الوكالة: ${next.wekalaNumber}` : (note ?? null),
    });
  } else if (
    next.wekalaNumber !== undefined &&
    (next.wekalaNumber || null) !== (prev.wekalaNumber || null)
  ) {
    transitions.push({
      statusCategory: "wekala",
      fromStatus: prev.wekalaNumber || null,
      toStatus: next.wekalaNumber || "cleared",
      notes: "تحديث رقم الوكالة",
    });
  }

  if (next.visaStampingStatus !== undefined && next.visaStampingStatus !== prev.visaStampingStatus) {
    transitions.push({
      statusCategory: "visa_stamping",
      fromStatus: prev.visaStampingStatus,
      toStatus: next.visaStampingStatus,
      notes: note ?? null,
    });
  }

  const flightChanged =
    (next.travelDate !== undefined && (next.travelDate || null) !== (prev.travelDate || null)) ||
    (next.arrivalDate !== undefined && (next.arrivalDate || null) !== (prev.arrivalDate || null)) ||
    (next.arrivalTime !== undefined && (next.arrivalTime || null) !== (prev.arrivalTime || null)) ||
    (next.arrivalAirport !== undefined && (next.arrivalAirport || null) !== (prev.arrivalAirport || null));

  if (flightChanged) {
    const flightParts = [
      next.travelDate ?? prev.travelDate,
      next.arrivalDate ?? prev.arrivalDate,
      next.arrivalAirport ?? prev.arrivalAirport,
    ].filter(Boolean);
    transitions.push({
      statusCategory: "flight_booking",
      fromStatus: prev.arrivalDate || prev.travelDate || null,
      toStatus: next.arrivalDate || next.travelDate || "updated",
      notes: flightParts.length > 0 ? flightParts.join(" | ") : "تحديث بيانات الرحلة والوصول",
    });
  }

  if (
    (next.musanedContractNumber !== undefined &&
      (next.musanedContractNumber || null) !== (prev.musanedContractNumber || null)) ||
    (next.intermediaryNumber !== undefined &&
      (next.intermediaryNumber || null) !== (prev.intermediaryNumber || null))
  ) {
    transitions.push({
      statusCategory: "musaned_contract",
      fromStatus: prev.musanedContractNumber || null,
      toStatus: next.musanedContractNumber || next.intermediaryNumber || "updated",
      notes: "تحديث أرقام مساند أو التوسط",
    });
  }

  return transitions;
}

export function updateContractOperationsAtomicQuery(params: {
  contractId: string;
  actorId: string;
  auditAction: string;
  agencyScopeId?: string | null;
  oldValues: Record<string, unknown>;
  newValues: Record<string, unknown>;
  transitions: ContractStageTransition[];
  fields: ContractOperationalUpdateFields;
}) {
  const f = params.fields;
  const setMedical = f.medicalStatus !== undefined;
  const setTraining = f.trainingStatusId !== undefined;
  const setWekalaStatus = f.wekalaStatus !== undefined;
  const setWekalaNum = f.wekalaNumber !== undefined;
  const setVisa = f.visaStampingStatus !== undefined;
  const setTravelDate = f.travelDate !== undefined;
  const setArrivalDate = f.arrivalDate !== undefined;
  const travelDate = f.travelDate == null ? null : requireContractDate(f.travelDate);
  const arrivalDate = f.arrivalDate == null ? null : requireContractDate(f.arrivalDate);
  const setArrivalTime = f.arrivalTime !== undefined;
  const setArrivalAirport = f.arrivalAirport !== undefined;
  const setArrivalCity = f.arrivalCity !== undefined;
  const setMusanedNum = f.musanedContractNumber !== undefined;
  const setIntermediaryNum = f.intermediaryNumber !== undefined;

  const syncMedicalCompleted = f.medicalStatus === "fit";
  const syncVisaIssuedCompleted = f.wekalaStatus === "wekala_done" || f.visaStampingStatus === "visa_stamped";
  const syncFlightBookedCompleted = Boolean(f.travelDate || f.arrivalDate);

  const transitionsJson = JSON.stringify(
    params.transitions.map((t) => ({
      status_category: t.statusCategory,
      from_status: t.fromStatus ?? null,
      to_status: t.toStatus,
      notes: t.notes ?? null,
    })),
  );
  const oldJson = JSON.stringify(params.oldValues ?? {});
  const newJson = JSON.stringify(params.newValues ?? {});

  return sql`
    WITH updated_contract AS (
      UPDATE recruitment_contracts rc
      SET
        medical_status = CASE WHEN ${setMedical} THEN CAST(${f.medicalStatus ?? null} AS medical_status) ELSE rc.medical_status END,
        training_status_id = CASE WHEN ${setTraining} THEN CAST(${f.trainingStatusId ?? null} AS uuid) ELSE rc.training_status_id END,
        wekala_status = CASE WHEN ${setWekalaStatus} THEN CAST(${f.wekalaStatus ?? null} AS wekala_status) ELSE rc.wekala_status END,
        wekala_number = CASE WHEN ${setWekalaNum} THEN CAST(${f.wekalaNumber ?? null} AS text) ELSE rc.wekala_number END,
        visa_stamping_status = CASE WHEN ${setVisa} THEN CAST(${f.visaStampingStatus ?? null} AS visa_stamping_status) ELSE rc.visa_stamping_status END,
        travel_date = CASE WHEN ${setTravelDate} THEN CAST(${travelDate} AS date) ELSE rc.travel_date END,
        arrival_date = CASE WHEN ${setArrivalDate} THEN CAST(${arrivalDate} AS date) ELSE rc.arrival_date END,
        arrival_time = CASE WHEN ${setArrivalTime} THEN CAST(${f.arrivalTime ?? null} AS text) ELSE rc.arrival_time END,
        arrival_airport = CASE WHEN ${setArrivalAirport} THEN CAST(${f.arrivalAirport ?? null} AS text) ELSE rc.arrival_airport END,
        arrival_city = CASE WHEN ${setArrivalCity} THEN CAST(${f.arrivalCity ?? null} AS text) ELSE rc.arrival_city END,
        musaned_contract_number = CASE WHEN ${setMusanedNum} THEN CAST(${f.musanedContractNumber ?? null} AS text) ELSE rc.musaned_contract_number END,
        intermediary_number = CASE WHEN ${setIntermediaryNum} THEN CAST(${f.intermediaryNumber ?? null} AS text) ELSE rc.intermediary_number END,
        updated_at = now()
      WHERE rc.id = CAST(${params.contractId} AS uuid)
        AND rc.is_archived = false
        AND (
          CAST(${params.agencyScopeId ?? null} AS uuid) IS NULL
          OR EXISTS (
            SELECT 1 FROM worker_cvs w
            WHERE w.id = rc.worker_cv_id
              AND w.agency_id = CAST(${params.agencyScopeId ?? null} AS uuid)
          )
        )
      RETURNING rc.id
    ),
    sync_medical AS (
      UPDATE order_tracking_events ote
      SET is_completed = true, completed_at = COALESCE(ote.completed_at, now()), updated_by_user_id = CAST(${params.actorId} AS text)
      FROM updated_contract uc
      WHERE ${syncMedicalCompleted}
        AND ote.contract_id = uc.id
        AND ote.stage = 'medical_check'
      RETURNING ote.id
    ),
    sync_visa AS (
      UPDATE order_tracking_events ote
      SET is_completed = true, completed_at = COALESCE(ote.completed_at, now()), updated_by_user_id = CAST(${params.actorId} AS text)
      FROM updated_contract uc
      WHERE ${syncVisaIssuedCompleted}
        AND ote.contract_id = uc.id
        AND ote.stage = 'visa_issuance'
      RETURNING ote.id
    ),
    sync_flight AS (
      UPDATE order_tracking_events ote
      SET is_completed = true, completed_at = COALESCE(ote.completed_at, now()), updated_by_user_id = CAST(${params.actorId} AS text)
      FROM updated_contract uc
      WHERE ${syncFlightBookedCompleted}
        AND ote.contract_id = uc.id
        AND ote.stage = 'flight_booking'
      RETURNING ote.id
    ),
    inserted_history AS (
      INSERT INTO contract_status_history (
        contract_id, status_category, from_status, to_status, changed_by_user_id, notes
      )
      SELECT
        uc.id,
        item.status_category,
        item.from_status,
        item.to_status,
        CAST(${params.actorId} AS text),
        item.notes
      FROM updated_contract uc
      CROSS JOIN jsonb_to_recordset(CAST(${transitionsJson} AS jsonb)) AS item(
        status_category varchar(50),
        from_status varchar(50),
        to_status varchar(50),
        notes text
      )
      RETURNING id
    ),
    inserted_audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
      SELECT
        CAST(${params.actorId} AS text),
        CAST(${params.auditAction} AS varchar(100)),
        'contract',
        uc.id::text,
        CAST(${oldJson} AS jsonb),
        CAST(${newJson} AS jsonb)
      FROM updated_contract uc
      RETURNING id
    )
    SELECT
      uc.id AS contract_id,
      (SELECT COUNT(*)::int FROM inserted_history) AS history_count
    FROM updated_contract uc
    WHERE EXISTS (SELECT 1 FROM inserted_audit)
  `;
}
