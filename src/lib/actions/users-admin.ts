"use server";

import { db } from "@/db";
import { users, accounts, agencies, sessions } from "@/db/schema";
import { eq, desc, asc, inArray } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth/session";
import { revalidatePath, revalidateTag } from "next/cache";
import { runPublicCachedQuery } from "@/lib/utils/cache";
import type {
  AdminUserItem,
  AdminUsersStats,
  CreateAdminUserInput,
  UpdateAdminUserInput,
} from "@/types/user-admin";
import {
  getDefaultPermissionsForRole,
  UserCustomPermissions,
} from "@/lib/auth/roles";
import { type CustomerRep } from "@/data/customer-reps";
import {
  cleanDigits,
  formatWhatsAppNumber,
  formatDisplayPhone,
} from "@/lib/utils";
import { transliterateArabicNameToEn } from "@/lib/utils/arabic-transliteration";
import { hashPassword, isStrongPassword } from "@/lib/auth/password";
import { recordSystemAudit } from "@/lib/audit";
import { getErrorMessage } from "@/lib/utils/error";
import { validateUserContactFields } from "@/lib/validations/user-contact";

// ==========================================
// 1. Fetch All Users, Team Members & Stats
// ==========================================
export async function getAdminUsersAction(): Promise<{
  users: AdminUserItem[];
  stats: AdminUsersStats;
  agenciesList: {
    id: string;
    nameAr: string;
    nameEn: string;
    country: string;
  }[];
  currentUserId: string;
  currentUserRole: string;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      throw new Error(
        "غير مصرح لك بالوصول. صفحة فريق العمل والصلاحيات تتطلب صلاحيات المدير العام (Admin).",
      );
    }

    // Query existing agency IDs to map agency details
    const existingAgencies = await db
      .select({ id: agencies.id })
      .from(agencies);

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
      const role = u.role as AdminUserItem["role"];
      const userPermissions =
        (u.permissions as UserCustomPermissions) ||
        getDefaultPermissionsForRole(role);

      return {
        id: u.id,
        name: u.name,
        nameEn: u.nameEn,
        email: u.email,
        role,
        phone: u.phone,
        whatsapp: u.whatsapp,
        jobTitle: u.jobTitle || "خدمة العملاء والمبيعات",
        showInSupport: u.showInSupport ?? false,
        nationalId: u.nationalId,
        image: u.image,
        isActive: u.isActive,
        agencyId: u.agencyId,
        agencyName: u.agencyId
          ? agencyMap.get(u.agencyId) || "وكالة خارجية"
          : null,
        permissions: userPermissions,
        savedPassword: null,
        hasPasswordAccount: Boolean(savedPass),
        createdAt: u.createdAt
          ? new Date(u.createdAt).toISOString()
          : new Date().toISOString(),
        updatedAt: u.updatedAt
          ? new Date(u.updatedAt).toISOString()
          : new Date().toISOString(),
      };
    });

    // Compute stats
    const stats: AdminUsersStats = {
      totalUsers: userItems.length,
      totalAdmins: userItems.filter((u) => u.role === "admin").length,
      totalEmployees: userItems.filter((u) => u.role === "employee").length,
      totalAgencies: userItems.filter((u) => u.role === "external_agency")
        .length,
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
  } catch (error: unknown) {
    console.error("Failed to fetch admin users:", error);
    throw error;
  }
}

// ==========================================
// 2. Create User / Team Member
// ==========================================
export async function createAdminUserAction(
  data: CreateAdminUserInput,
): Promise<{
  success: boolean;
  error?: string;
  user?: AdminUserItem;
}> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return {
        success: false,
        error: "فقط المدير العام يملك صلاحية إضافة مستخدمين جدد.",
      };
    }

    if (data.password && !isStrongPassword(data.password))
      return {
        success: false,
        error: "كلمة المرور يجب أن تتكون من 12 إلى 128 خانة",
      };
    if (data.role === "external_agency" && !data.agencyId)
      return { success: false, error: "يجب ربط الحساب بمكتب" };
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.name.trim();

    if (!cleanName || !cleanEmail) {
      return {
        success: false,
        error: "يرجى إدخال اسم المستخدم والبريد الإلكتروني.",
      };
    }

    const contactCheck = validateUserContactFields({
      phone: data.phone,
      whatsapp: data.whatsapp ?? data.phone,
      jobTitle: data.jobTitle,
      nameEn: data.nameEn,
    });
    if (!contactCheck.ok) {
      return { success: false, error: contactCheck.error };
    }

    // Check if email already exists
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    if (existing) {
      return {
        success: false,
        error: "البريد الإلكتروني مسجل بالفعل لمستخدم آخر.",
      };
    }

    const newUserId = `usr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;

    await db.insert(users).values({
      id: newUserId,
      name: cleanName,
      nameEn: contactCheck.nameEn,
      email: cleanEmail,
      role: data.role,
      phone: contactCheck.phone,
      whatsapp: contactCheck.whatsapp || contactCheck.phone,
      jobTitle: contactCheck.jobTitle || "خدمة العملاء والمبيعات",
      showInSupport:
        data.role === "employee" ? Boolean(data.showInSupport) : false,
      agencyId:
        data.role === "external_agency" && data.agencyId ? data.agencyId : null,
      isActive: data.isActive !== false,
      permissions: data.permissions || getDefaultPermissionsForRole(data.role),
    });

    // Create hashed password if provided
    if (data.password && data.password.trim().length >= 6) {
      await db.insert(accounts).values({
        id: `acc_${newUserId}`,
        userId: newUserId,
        accountId: newUserId,
        providerId: "credential",
        password: hashPassword(data.password.trim()),
      });
    }

    await recordSystemAudit({
      userId: session.id,
      action: "CREATE_USER",
      entityType: "user",
      entityId: newUserId,
      newValues: {
        email: cleanEmail,
        role: data.role,
        showInSupport: Boolean(data.showInSupport),
      },
    });

    revalidateTag("public-support", "max");
    revalidatePath("/");
    revalidatePath("/admin/users");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (err: unknown) {
    console.error("Failed to create admin user:", err);
    return {
      success: false,
      error: getErrorMessage(err, "حدث خطأ أثناء إضافة المستخدم."),
    };
  }
}

// ==========================================
// 3. Update User / Team Member
// ==========================================
export async function updateAdminUserAction(
  userId: string,
  data: UpdateAdminUserInput,
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return {
        success: false,
        error: "فقط المدير العام يملك صلاحية تعديل بيانات المستخدمين.",
      };
    }

    const [targetUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!targetUser) {
      return { success: false, error: "المستخدم غير موجود." };
    }

    if (data.password && !isStrongPassword(data.password))
      return {
        success: false,
        error: "كلمة المرور يجب أن تتكون من 12 إلى 128 خانة",
      };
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
          return {
            success: false,
            error: "البريد الإلكتروني مسجل بالفعل لمستخدم آخر.",
          };
        }
      }
    }

    const contactCheck = validateUserContactFields({
      phone: data.phone,
      whatsapp: data.whatsapp,
      jobTitle: data.jobTitle,
      nameEn: data.nameEn,
    });
    if (!contactCheck.ok) {
      return { success: false, error: contactCheck.error };
    }

    // Update user fields
    const updatePayload: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (data.name) updatePayload.name = data.name.trim();
    if (data.nameEn !== undefined)
      updatePayload.nameEn = contactCheck.nameEn;
    if (data.email) updatePayload.email = data.email.trim().toLowerCase();
    if (data.role) updatePayload.role = data.role;
    if (data.phone !== undefined)
      updatePayload.phone = contactCheck.phone;
    if (data.whatsapp !== undefined)
      updatePayload.whatsapp = contactCheck.whatsapp;
    if (data.jobTitle !== undefined)
      updatePayload.jobTitle = contactCheck.jobTitle || "خدمة العملاء والمبيعات";
    if (data.showInSupport !== undefined)
      updatePayload.showInSupport = data.showInSupport;
    if (data.agencyId !== undefined)
      updatePayload.agencyId = data.agencyId || null;
    if (data.permissions !== undefined)
      updatePayload.permissions = data.permissions;
    if (data.isActive !== undefined) {
      // Don't allow self-deactivation
      if (userId === session.id && !data.isActive) {
        return {
          success: false,
          error: "لا يمكنك تعطيل حسابك الحالي المسجل به.",
        };
      }
      updatePayload.isActive = data.isActive;
    }

    await db.update(users).set(updatePayload).where(eq(users.id, userId));

    // If deactivated, immediately revoke all active DB sessions for that user
    if (data.isActive === false) {
      await db.delete(sessions).where(eq(sessions.userId, userId));
    }

    // Update password if provided (store hashed via scrypt)
    if (data.password && data.password.trim().length >= 6) {
      const hashedPass = hashPassword(data.password.trim());
      const [existingAccount] = await db
        .select()
        .from(accounts)
        .where(eq(accounts.userId, userId))
        .limit(1);

      if (existingAccount) {
        await db
          .update(accounts)
          .set({ password: hashedPass, updatedAt: new Date() })
          .where(eq(accounts.id, existingAccount.id));
      } else {
        await db.insert(accounts).values({
          id: `acc_${userId}`,
          userId,
          accountId: userId,
          providerId: "credential",
          password: hashedPass,
        });
      }
    }

    await recordSystemAudit({
      userId: session.id,
      action: "user.update",
      entityType: "user",
      entityId: userId,
    });
    revalidateTag("public-support", "max");
    revalidatePath("/");
    revalidatePath("/admin/users");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (err: unknown) {
    console.error("Failed to update user:", err);
    return {
      success: false,
      error: getErrorMessage(err, "حدث خطأ أثناء تحديث المستخدم."),
    };
  }
}

// ==========================================
// 4. Update Specific User Permissions
// ==========================================
export async function updateUserPermissionsAction(
  userId: string,
  permissions: UserCustomPermissions,
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return {
        success: false,
        error: "فقط مدير النظام يملك صلاحية تعديل صلاحيات المستخدمين.",
      };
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
      permissions.users = {
        allowed: true,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canExport: true,
      };
      permissions.settings = {
        allowed: true,
        canView: true,
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canExport: true,
      };
    }

    await db
      .update(users)
      .set({
        permissions:
          permissions as unknown as typeof users.$inferInsert["permissions"],
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    await recordSystemAudit({
      userId: session.id,
      action: "user.permissions.update",
      entityType: "user",
      entityId: userId,
    });
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { success: true };
  } catch (err: unknown) {
    console.error("Failed to update user permissions:", err);
    return {
      success: false,
      error: getErrorMessage(err, "حدث خطأ أثناء حفظ الصلاحيات."),
    };
  }
}

// ==========================================
// 5. Toggle User Active / Inactive Status
// ==========================================
export async function toggleUserActiveAction(
  userId: string,
  isActive: boolean,
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return { success: false, error: "غير مصرح لك بتغيير حالة الحساب." };
    }

    if (userId === session.id && !isActive) {
      return {
        success: false,
        error: "لا يمكنك تعطيل حسابك الشخصي الذي تستخدمه الآن.",
      };
    }

    await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, userId));

    if (!isActive) await db.delete(sessions).where(eq(sessions.userId, userId));
    await recordSystemAudit({
      userId: session.id,
      action: "user.active.update",
      entityType: "user",
      entityId: userId,
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    console.error("Failed to toggle user status:", err);
    return {
      success: false,
      error: getErrorMessage(err, "فشلت عملية تغيير حالة الحساب."),
    };
  }
}

// ==========================================
// 5. Delete User
// ==========================================
export async function deleteAdminUserAction(
  userId: string,
): Promise<{ success: boolean; error?: string }> {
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

    await recordSystemAudit({
      userId: session.id,
      action: "user.delete",
      entityType: "user",
      entityId: userId,
    });
    revalidateTag("public-support", "max");
    revalidatePath("/");
    revalidatePath("/admin/users");
    revalidatePath("/admin/operations");
    return { success: true };
  } catch (err: unknown) {
    console.error("Failed to delete user:", err);
    return {
      success: false,
      error: getErrorMessage(err, "حدث خطأ أثناء حذف المستخدم."),
    };
  }
}

// ==========================================
// 6. Get Dynamic Public Support Staff
// ==========================================
export async function getPublicSupportStaffAction(): Promise<CustomerRep[]> {
  try {
    const staffMembers = await runPublicCachedQuery(
      ["public-support-staff"],
      ["public-support"],
      300,
      async () =>
        db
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
          .orderBy(asc(users.createdAt)),
    );

    // Valid support staff: employees or explicitly marked, with contact numbers
    const validStaff = staffMembers.filter(
      (u) =>
        (u.role === "employee" || u.showInSupport) &&
        u.showInSupport !== false &&
        (Boolean(u.phone) || Boolean(u.whatsapp)),
    );

    if (validStaff.length === 0) {
      return [];
    }

    return validStaff.map((u) => {
      const rawPhone = u.phone || u.whatsapp || "";
      const rawWa = u.whatsapp || u.phone || "";
      let resolvedNameEn = u.nameEn;
      if (!resolvedNameEn || /[\u0600-\u06FF]/.test(resolvedNameEn)) {
        resolvedNameEn = transliterateArabicNameToEn(u.name);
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
    console.error("Failed to fetch public support staff:", error);
    return [];
  }
}
