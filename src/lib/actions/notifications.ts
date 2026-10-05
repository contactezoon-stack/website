"use server";

import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq, desc, or, and, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";

import { SystemNotificationItem } from "@/types/notifications";

let hasCleanedUpLegacyNotifications = false;

export async function getNotificationsAction(): Promise<{
  notifications: SystemNotificationItem[];
  unreadCount: number;
}> {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return { notifications: [], unreadCount: 0 };
    }

    // Clean up any legacy seeded demo notifications once on startup, not on every 10s poll
    if (!hasCleanedUpLegacyNotifications) {
      hasCleanedUpLegacyNotifications = true;
      try {
        await db
          .delete(notifications)
          .where(
            or(
              sql`${notifications.message} LIKE '%جاسم الحربي%'`,
              sql`${notifications.message} LIKE '%فهد بن ناصر السبيعي%'`,
              sql`${notifications.message} LIKE '%وكالة مانيلا رفعت سيرة ذاتية%'`,
              sql`${notifications.message} LIKE '%أليمو ديميسي%'`
            )
          );
      } catch (cleanupErr) {
        console.error("Seeded notifications cleanup notice:", cleanupErr);
      }
    }

    // Admin sees all operational, bookings, and team notifications
    let rows;
    if (session.role === "admin") {
      rows = await db
        .select()
        .from(notifications)
        .orderBy(desc(notifications.createdAt))
        .limit(15);
    } else {
      rows = await db
        .select()
        .from(notifications)
        .where(
          or(
            eq(notifications.userId, session.id),
            eq(notifications.targetRole, session.role as any)
          )
        )
        .orderBy(desc(notifications.createdAt))
        .limit(15);
    }

    const mapped: SystemNotificationItem[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      message: r.message,
      type: r.type,
      link: r.link,
      isRead: r.isRead,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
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
    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, notificationId));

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
    if (!session) return false;

    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(
        or(
          eq(notifications.userId, session.id),
          eq(notifications.targetRole, session.role as any)
        )
      );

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
    if (!session) return false;

    if (session.role === "admin") {
      await db.delete(notifications);
    } else {
      await db
        .delete(notifications)
        .where(
          or(
            eq(notifications.userId, session.id),
            eq(notifications.targetRole, session.role as any)
          )
        );
    }

    revalidatePath("/admin");
    return true;
  } catch (error) {
    console.error("Failed to clear notifications:", error);
    return false;
  }
}
