import { sql } from "drizzle-orm";

export function restoreArchivedContractQuery(contractId: string, userId: string) {
  return sql`
    WITH restored AS (
      UPDATE recruitment_contracts
      SET is_archived = false, archived_at = NULL, archive_reason = NULL,
          arrival_confirmed_at = NULL, updated_at = now()
      WHERE id = ${contractId} AND is_archived = true
      RETURNING id, worker_cv_id
    ), worker_update AS (
      UPDATE worker_cvs SET status = 'contracted', updated_at = now()
      WHERE id IN (SELECT worker_cv_id FROM restored)
    ), audit AS (
      INSERT INTO system_audit_logs (user_id, action, entity_type, entity_id)
      SELECT ${userId}, 'contract.restore', 'contract', id::text FROM restored
    ), history AS (
      INSERT INTO contract_status_history (contract_id, status_category, from_status, to_status, changed_by_user_id)
      SELECT id, 'overall', 'archived', 'restored', ${userId} FROM restored
    )
    SELECT id FROM restored
  `;
}
