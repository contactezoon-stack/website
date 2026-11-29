import { sql } from "drizzle-orm";

export function getUserNotificationsQuery(userId: string, userRole: string, limit = 15) {
  const isAdmin = userRole === "admin";
  return sql`
    SELECT
      n.id,
      n.title,
      n.message,
      n.type,
      n.link,
      n.metadata,
      n.created_at,
      COALESCE(
        nus.is_read,
        CASE WHEN n.user_id = CAST(${userId} AS text) THEN n.is_read ELSE false END
      ) AS is_read
    FROM notifications n
    LEFT JOIN notification_user_states nus
      ON nus.notification_id = n.id
      AND nus.user_id = CAST(${userId} AS text)
    WHERE COALESCE(nus.is_dismissed, false) = false
      AND (
        ${isAdmin}
        OR n.user_id = CAST(${userId} AS text)
        OR n.target_role = CAST(${userRole} AS user_role)
      )
    ORDER BY n.created_at DESC
    LIMIT ${limit}
  `;
}

export function markNotificationReadForUserQuery(
  notificationId: string,
  userId: string,
  userRole: string,
) {
  const isAdmin = userRole === "admin";
  return sql`
    INSERT INTO notification_user_states (notification_id, user_id, is_read, read_at)
    SELECT
      n.id,
      CAST(${userId} AS text),
      true,
      now()
    FROM notifications n
    WHERE n.id = CAST(${notificationId} AS uuid)
      AND (
        ${isAdmin}
        OR n.user_id = CAST(${userId} AS text)
        OR n.target_role = CAST(${userRole} AS user_role)
      )
    ON CONFLICT (notification_id, user_id)
    DO UPDATE SET
      is_read = true,
      read_at = COALESCE(notification_user_states.read_at, now())
    RETURNING notification_id
  `;
}

export function markAllNotificationsReadForUserQuery(userId: string, userRole: string) {
  const isAdmin = userRole === "admin";
  return sql`
    INSERT INTO notification_user_states (notification_id, user_id, is_read, read_at)
    SELECT
      n.id,
      CAST(${userId} AS text),
      true,
      now()
    FROM notifications n
    LEFT JOIN notification_user_states nus
      ON nus.notification_id = n.id
      AND nus.user_id = CAST(${userId} AS text)
    WHERE COALESCE(nus.is_dismissed, false) = false
      AND (
        ${isAdmin}
        OR n.user_id = CAST(${userId} AS text)
        OR n.target_role = CAST(${userRole} AS user_role)
      )
    ON CONFLICT (notification_id, user_id)
    DO UPDATE SET
      is_read = true,
      read_at = COALESCE(notification_user_states.read_at, now())
    RETURNING notification_id
  `;
}

export function dismissAllNotificationsForUserQuery(userId: string, userRole: string) {
  const isAdmin = userRole === "admin";
  return sql`
    INSERT INTO notification_user_states (
      notification_id, user_id, is_read, read_at, is_dismissed, dismissed_at
    )
    SELECT
      n.id,
      CAST(${userId} AS text),
      true,
      now(),
      true,
      now()
    FROM notifications n
    WHERE (
      ${isAdmin}
      OR n.user_id = CAST(${userId} AS text)
      OR n.target_role = CAST(${userRole} AS user_role)
    )
    ON CONFLICT (notification_id, user_id)
    DO UPDATE SET
      is_dismissed = true,
      dismissed_at = COALESCE(notification_user_states.dismissed_at, now()),
      is_read = true,
      read_at = COALESCE(notification_user_states.read_at, now())
    RETURNING notification_id
  `;
}
