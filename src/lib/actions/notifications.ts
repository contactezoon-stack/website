"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { getCurrentSession } from "@/lib/auth/session";
import {
  dismissAllNotificationsForUserQuery,
  getUserNotificationsQuery,
  markAllNotificationsReadForUserQuery,
  markNotificationReadForUserQuery,
} from "@/lib/functional/notification-queries";
import { SystemNotificationItem } from "@/types/notifications";

export async function getNotificationsAction(): Promise<{
  notifications: SystemNotificationItem[];
  unreadCount: number;
}> {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return { notifications: [], unreadCount: 0 };
    }

    const result = await db.execute<{
      id: string;
      title: string;
      message: string;
      type: string;
      link: string | null;
      metadata: Record<string, unknown> | null;
      created_at: string | Date;
      is_read: boolean;
    }>(getUserNotificationsQuery(session.id, session.role, 15));

    const mapped: SystemNotificationItem[] = result.rows.map((r) => ({
      id: r.id,
      title: r.title,
      message: r.message,
      type: r.type,
      link: r.link,
      isRead: Boolean(r.is_read),
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      metadata: r.metadata,
    }));

    const unreadCount = mapped.filter((n) => !n.isRead).length;

    return {
      notifications: mapped,
      unreadCount,
    };
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return { notifications: [], unreadCount: 0 };
  }
}

export async function markNotificationAsReadAction(notificationId: string): Promise<boolean> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role === "client") {
      return false;
    }

    await db.execute(markNotificationReadForUserQuery(notificationId, session.id, session.role));

    revalidatePath("/admin");
    return true;
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    return false;
  }
}

export async function markAllNotificationsAsReadAction(): Promise<boolean> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role === "client") return false;

    await db.execute(markAllNotificationsReadForUserQuery(session.id, session.role));

    revalidatePath("/admin");
    return true;
  } catch (error) {
    console.error("Failed to mark all as read:", error);
    return false;
  }
}

export async function clearAllNotificationsAction(): Promise<boolean> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role === "client") return false;

    await db.execute(dismissAllNotificationsForUserQuery(session.id, session.role));

    revalidatePath("/admin");
    return true;
  } catch (error) {
    console.error("Failed to clear notifications:", error);
    return false;
  }
}
