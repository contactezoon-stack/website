"use server";

import { db } from "@/db";
import { users, accounts, agencies } from "@/db/schema";
import { eq, desc, asc, inArray } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import type {
  AdminUserItem,
  AdminUsersStats,
  CreateAdminUserInput,
  UpdateAdminUserInput,
} from "@/types/user-admin";
import { DEMO_STAFF_USERS, DEMO_USERS } from "@/lib/auth/session";
import { getDefaultPermissionsForRole, UserCustomPermissions } from "@/lib/auth/roles";
import { REPS, type CustomerRep } from "@/data/customer-reps";
import { cleanDigits, formatWhatsAppNumber, formatDisplayPhone } from "@/lib/utils";

// ==========================================
// 1. Fetch All Users, Team Members & Stats
// ==========================================
export async function getAdminUsersAction(): Promise<{
  users: AdminUserItem[];
  stats: AdminUsersStats;
  agenciesList: { id: string; nameAr: string; nameEn: string; country: string }[];
  currentUserId: string;
  currentUserRole: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      throw new Error("غير مصرح لك بالوصول. صفحة فريق العمل والصلاحيات تتطلب صلاحيات المدير العام (Admin).");
    }

    // Query existing agency IDs to ensure foreign key safety
    const existingAgencies = await db.select({ id: agencies.id }).from(agencies);
    const validAgencyIds = new Set(existingAgencies.map((a) => a.id));
    const defaultAgencyId = existingAgencies.length > 0 ? existingAgencies[0].id : null;

    // Ensure all demo staff & client users exist with credentials
    const allDemoUsers = [...DEMO_STAFF_USERS, DEMO_USERS.client];
    for (const staff of allDemoUsers) {
      const resolvedAgencyId =
        staff.agencyId && validAgencyIds.has(staff.agencyId)
          ? staff.agencyId
          : staff.role === "external_agency" && defaultAgencyId
          ? defaultAgencyId
          : null;

      await db
        .insert(users)
        .values({
          id: staff.id,
          name: staff.name,
          email: staff.email.toLowerCase(),
          role: staff.role as any,
          agencyId: resolvedAgencyId,
          isActive: true,
        })
        .onConflictDoNothing();

      // Ensure credential record exists in accounts
      const existingAccount = await db
        .select({ id: accounts.id })
        .from(accounts)
        .where(eq(accounts.userId, staff.id))
        .limit(1);

      if (existingAccount.length === 0) {
        await db
          .insert(accounts)
          .values({
            id: `acc_${staff.id}`,
            userId: staff.id,
            accountId: staff.id,
            providerId: "credential",
            password: "password123",
          })
          .onConflictDoNothing();
      }
    }

    // Fetch all users ordered by role (admin first, then employee, agency, client) and creation
    const dbUsers = await db
      .select({
        id: users.id,
        name: users.name,
        nameEn: users.nameEn,
        email: users.email,
        role: users.role,
        phone: users.phone,
        whatsapp: users.whatsapp,
        jobTitle: users.jobTitle,
        showInSupport: users.showInSupport,
        nationalId: users.nationalId,
        image: users.image,
        isActive: users.isActive,
        agencyId: users.agencyId,
        permissions: users.permissions,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .orderBy(asc(users.role), asc(users.name));

    // Fetch all accounts for passwords
    const allAccounts = await db
      .select({
        userId: accounts.userId,
        password: accounts.password,
      })
      .from(accounts);

    const accountPasswordMap = new Map<string, string | null>();
    for (const acc of allAccounts) {
      accountPasswordMap.set(acc.userId, acc.password);
    }

    // Fetch agencies list for dropdown selection and name resolution
    const allAgencies = await db
      .select({
        id: agencies.id,
        nameAr: agencies.nameAr,
        nameEn: agencies.nameEn,
        country: agencies.country,
      })
      .from(agencies)
      .orderBy(asc(agencies.nameAr));

    const agencyMap = new Map<string, string>();
    for (const a of allAgencies) {
      agencyMap.set(a.id, `${a.nameAr} (${a.country})`);
    }

    // Map users with full info
    const userItems: AdminUserItem[] = dbUsers.map((u) => {
      const savedPass = accountPasswordMap.get(u.id);
      const role = u.role as any;
      const userPermissions =
        (u.permissions as UserCustomPermissions) || getDefaultPermissionsForRole(role);

      return {
        id: u.id,
        name: u.name,
        nameEn: u.nameEn,
        email: u.email,
        role,
        phone: u.phone,
        whatsapp: u.whatsapp,
        jobTitle: u.jobTitle || "خدمة العملاء والمبيعات",
        showInSupport: u.showInSupport ?? true,
        nationalId: u.nationalId,
        image: u.image,
        isActive: u.isActive,
        agencyId: u.agencyId,
        agencyName: u.agencyId ? agencyMap.get(u.agencyId) || "وكالة خارجية" : null,
        permissions: userPermissions,
        savedPassword: savedPass || null,
        hasPasswordAccount: Boolean(savedPass),
        createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: u.updatedAt ? new Date(u.updatedAt).toISOString() : new Date().toISOString(),
      };
    });

    // Compute stats
    const stats: AdminUsersStats = {
      totalUsers: userItems.length,
      totalAdmins: userItems.filter((u) => u.role === "admin").length,
      totalEmployees: userItems.filter((u) => u.role === "employee").length,
      totalAgencies: userItems.filter((u) => u.role === "external_agency").length,
      totalClients: userItems.filter((u) => u.role === "client").length,
      activeUsers: userItems.filter((u) => u.isActive).length,
      suspendedUsers: userItems.filter((u) => !u.isActive).length,
    };

    return {
      users: userItems,
      stats,
      agenciesList: allAgencies,
      currentUserId: session.id,
      currentUserRole: session.role,
    };
  } catch (error: any) {
    console.error("Failed to fetch admin users:", error);
    throw error;
  }
}

// ==========================================
// 2. Create User / Team Member
// ==========================================
export async function createAdminUserAction(data: CreateAdminUserInput): Promise<{
  success: boolean;
  error?: string;
  user?: AdminUserItem;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط المدير العام يملك صلاحية إضافة مستخدمين جدد." };
    }

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.name.trim();

    if (!cleanName || !cleanEmail) {
      return { success: false, error: "يرجى إدخال اسم المستخدم والبريد الإلكتروني." };
    }

    // Check if email already exists
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    if (existing) {
      return { success: false, error: "البريد الإلكتروني مسجل بالفعل لمستخدم آخر." };
    }

    const newUserId = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;

    await db.insert(users).values({
      id: newUserId,
      name: cleanName,
      nameEn: data.nameEn?.trim() || null,
      email: cleanEmail,
      role: data.role,
      phone: data.phone?.trim() || null,
      whatsapp: data.whatsapp?.trim() || data.phone?.trim() || null,
      jobTitle: data.jobTitle?.trim() || "خدمة العملاء والمبيعات",
      showInSupport: data.showInSupport !== undefined ? data.showInSupport : data.role === "employee",
      agencyId: data.role === "external_agency" && data.agencyId ? data.agencyId : null,
      isActive: data.isActive !== false,
      permissions: data.permissions || getDefaultPermissionsForRole(data.role),
    });

    // Create password if provided
    if (data.password && data.password.trim().length >= 6) {
      await db.insert(accounts).values({
        id: `acc_${newUserId}`,
        userId: newUserId,
        accountId: newUserId,
        providerId: "credential",
        password: data.password.trim(),
      });
    }

    revalidatePath("/");
    revalidatePath("/admin/users");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (err: any) {
    console.error("Failed to create admin user:", err);
    return { success: false, error: err?.message || "حدث خطأ أثناء إضافة المستخدم." };
  }
}

// ==========================================
// 3. Update User / Team Member
// ==========================================
export async function updateAdminUserAction(
  userId: string,
  data: UpdateAdminUserInput
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط المدير العام يملك صلاحية تعديل بيانات المستخدمين." };
    }

    const [targetUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!targetUser) {
      return { success: false, error: "المستخدم غير موجود." };
    }

    // If email is changing, check uniqueness
    if (data.email) {
      const cleanEmail = data.email.trim().toLowerCase();
      if (cleanEmail !== targetUser.email) {
        const [conflict] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.email, cleanEmail))
          .limit(1);

        if (conflict) {
          return { success: false, error: "البريد الإلكتروني مسجل بالفعل لمستخدم آخر." };
        }
      }
    }

    // Update user fields
    const updatePayload: Record<string, any> = {
      updatedAt: new Date(),
    };
    if (data.name) updatePayload.name = data.name.trim();
    if (data.nameEn !== undefined) updatePayload.nameEn = data.nameEn ? data.nameEn.trim() : null;
    if (data.email) updatePayload.email = data.email.trim().toLowerCase();
    if (data.role) updatePayload.role = data.role;
    if (data.phone !== undefined) updatePayload.phone = data.phone ? data.phone.trim() : null;
    if (data.whatsapp !== undefined) updatePayload.whatsapp = data.whatsapp ? data.whatsapp.trim() : null;
    if (data.jobTitle !== undefined) updatePayload.jobTitle = data.jobTitle ? data.jobTitle.trim() : "خدمة العملاء والمبيعات";
    if (data.showInSupport !== undefined) updatePayload.showInSupport = data.showInSupport;
    if (data.agencyId !== undefined) updatePayload.agencyId = data.agencyId || null;
    if (data.permissions !== undefined) updatePayload.permissions = data.permissions;
    if (data.isActive !== undefined) {
      // Don't allow self-deactivation
      if (userId === session.id && !data.isActive) {
        return { success: false, error: "لا يمكنك تعطيل حسابك الحالي المسجل به." };
      }
      updatePayload.isActive = data.isActive;
    }

    await db.update(users).set(updatePayload).where(eq(users.id, userId));

    // Update password if provided
    if (data.password && data.password.trim().length >= 6) {
      const cleanPass = data.password.trim();
      const [existingAccount] = await db
        .select()
        .from(accounts)
        .where(eq(accounts.userId, userId))
        .limit(1);

      if (existingAccount) {
        await db
          .update(accounts)
          .set({ password: cleanPass, updatedAt: new Date() })
          .where(eq(accounts.id, existingAccount.id));
      } else {
        await db.insert(accounts).values({
          id: `acc_${userId}`,
          userId,
          accountId: userId,
          providerId: "credential",
          password: cleanPass,
        });
      }
    }

    revalidatePath("/");
    revalidatePath("/admin/users");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (err: any) {
    console.error("Failed to update user:", err);
    return { success: false, error: err?.message || "حدث خطأ أثناء تحديث المستخدم." };
  }
}

// ==========================================
// 4. Update Specific User Permissions
// ==========================================
export async function updateUserPermissionsAction(
  userId: string,
  permissions: UserCustomPermissions
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "فقط مدير النظام يملك صلاحية تعديل صلاحيات المستخدمين." };
    }

    const [targetUser] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!targetUser) {
      return { success: false, error: "المستخدم غير موجود." };
    }

    // Safety guard: Admin cannot remove access to 'users' or 'settings' for themselves
    if (userId === session.id) {
      permissions.users = { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true };
      permissions.settings = { allowed: true, canView: true, canCreate: true, canEdit: true, canDelete: true, canExport: true };
    }

    await db
      .update(users)
      .set({
        permissions: permissions as any,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { success: true };
  } catch (err: any) {
    console.error("Failed to update user permissions:", err);
    return { success: false, error: err?.message || "حدث خطأ أثناء حفظ الصلاحيات." };
  }
}

// ==========================================
// 5. Toggle User Active / Inactive Status
// ==========================================
export async function toggleUserActiveAction(
  userId: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "غير مصرح لك بتغيير حالة الحساب." };
    }

    if (userId === session.id && !isActive) {
      return { success: false, error: "لا يمكنك تعطيل حسابك الشخصي الذي تستخدمه الآن." };
    }

    await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, userId));

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: any) {
    console.error("Failed to toggle user status:", err);
    return { success: false, error: err?.message || "فشلت عملية تغيير حالة الحساب." };
  }
}

// ==========================================
// 5. Delete User
// ==========================================
export async function deleteAdminUserAction(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "غير مصرح لك بحذف المستخدمين." };
    }

    if (userId === session.id) {
      return { success: false, error: "لا يمكنك حذف حسابك الشخصي الحالي." };
    }

    // Delete accounts then user
    await db.delete(accounts).where(eq(accounts.userId, userId));
    await db.delete(users).where(eq(users.id, userId));

    revalidatePath("/");
    revalidatePath("/admin/users");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (err: any) {
    console.error("Failed to delete user:", err);
    return { success: false, error: err?.message || "حدث خطأ أثناء حذف المستخدم." };
  }
}

// ==========================================
// 6. Get Dynamic Public Support Staff
// ==========================================
export async function getPublicSupportStaffAction(): Promise<CustomerRep[]> {
  try {
    const staffMembers = await db
      .select({
        id: users.id,
        name: users.name,
        nameEn: users.nameEn,
        role: users.role,
        phone: users.phone,
        whatsapp: users.whatsapp,
        jobTitle: users.jobTitle,
        showInSupport: users.showInSupport,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.isActive, true))
      .orderBy(asc(users.createdAt));

    // Valid support staff: employees or explicitly marked, with contact numbers
    const validStaff = staffMembers.filter(
      (u) =>
        (u.role === "employee" || u.showInSupport) &&
        u.showInSupport !== false &&
        (Boolean(u.phone) || Boolean(u.whatsapp))
    );

    if (validStaff.length === 0) {
      return REPS;
    }

    return validStaff.map((u) => {
      const rawPhone = u.phone || u.whatsapp || "";
      const rawWa = u.whatsapp || u.phone || "";
      let resolvedNameEn = u.nameEn;
      if (!resolvedNameEn || /[\u0600-\u06FF]/.test(resolvedNameEn)) {
        if (u.name === "أحمد علي") resolvedNameEn = "Ahmed Ali";
        else if (u.name === "أ. محمد") resolvedNameEn = "Mr. Mohammed";
        else if (u.name === "أ. علا") resolvedNameEn = "Ms. Ola";
        else if (u.name === "أ. خديجة") resolvedNameEn = "Ms. Khadijah";
        else if (u.name === "أ. خالد") resolvedNameEn = "Mr. Khaled";
        else if (u.name === "أ. عويض") resolvedNameEn = "Mr. Owaid";
        else if (u.name === "أ. عبدالله") resolvedNameEn = "Mr. Abdullah";
        else resolvedNameEn = u.name;
      }
      return {
        id: u.id,
        name: u.name,
        nameEn: resolvedNameEn,
        role: u.jobTitle || "خدمة العملاء والمبيعات",
        phone: rawPhone,
        displayPhone: formatDisplayPhone(rawPhone),
        whatsapp: formatWhatsAppNumber(rawWa),
      };
    });
  } catch (error) {
    console.error("Failed to fetch public support staff, returning fallback REPS:", error);
    return REPS;
  }
}
