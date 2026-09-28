"use server";

import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq, desc, or, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth/session";

export interface SystemNotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
  metadata?: any;
}

export async function getNotificationsAction(): Promise<{
  notifications: SystemNotificationItem[];
  unreadCount: number;
}> {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return { notifications: [], unreadCount: 0 };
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

    // If database has 0 notifications, seed initial demo notifications
    if (rows.length === 0) {
      await seedInitialNotifications();
      return getNotificationsAction();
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

async function seedInitialNotifications() {
  try {
    await db.insert(notifications).values([
      {
        targetRole: "employee",
        title: "طلب حجز جديد 🎯",
        message: "العميل (جاسم الحربي) طلب حجز العاملة [ماريا سانتوس ديل كروز - KFR-PH-7185] من الموقع العام",
        type: "NEW_BOOKING",
        link: "/admin/bookings",
        isRead: false,
      },
      {
        targetRole: "employee",
        title: "طلب حجز جديد 🎯",
        message: "العميل (فهد بن ناصر السبيعي) طلب حجز عاملة منزلية (إندونيسيا) - كود [KFR-ID-6631]",
        type: "NEW_BOOKING",
        link: "/admin/bookings",
        isRead: false,
      },
      {
        targetRole: "admin",
        title: "سيرة ذاتية جديدة للمراجعة 📋",
        message: "وكالة مانيلا رفعت سيرة ذاتية جديدة بانتظار الاعتماد والتسعير من الإدارة",
        type: "CV_UPLOADED",
        link: "/admin/workers",
        isRead: false,
      },
      {
        targetRole: "employee",
        title: "تحديث مسار مساند ✈️",
        message: "تم إصدار تذكرة الطيران وحجز الاستقبال للعاملة [أليمو ديميسي - KFR-ET-4091] - مطار القصيم",
        type: "FLIGHT_BOOKED",
        link: "/admin/bookings",
        isRead: true,
      },
    ]);
  } catch (err) {
    console.error("Failed to seed initial notifications:", err);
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
