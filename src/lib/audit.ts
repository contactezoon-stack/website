import { db } from "@/db";
import { systemAuditLogs, contractStatusHistory } from "@/db/schema";
import { selectAuditFields } from "@/lib/security/audit-fields";

export async function recordSystemAudit(params: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: unknown;
  newValues?: unknown;
}) {
  try {
    await db.insert(systemAuditLogs).values({
      userId: params.userId || null,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      oldValues: selectAuditFields(params.oldValues),
      newValues: selectAuditFields(params.newValues),
    });
  } catch {
    console.warn("Failed to record system audit log");
  }
}

export async function recordContractStatusHistory(params: {
  contractId: string;
  statusCategory: string;
  fromStatus?: string | null;
  toStatus: string;
  changedByUserId?: string | null;
  notes?: string | null;
}) {
  try {
    await db.insert(contractStatusHistory).values({
      contractId: params.contractId,
      statusCategory: params.statusCategory,
      fromStatus: params.fromStatus ?? null,
      toStatus: params.toStatus,
      changedByUserId: params.changedByUserId || null,
      notes: params.notes ?? null,
    });
  } catch {
    console.warn("Failed to record contract status history");
  }
}
