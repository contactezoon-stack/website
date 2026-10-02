import { UserRole, UserCustomPermissions } from "@/lib/auth/roles";

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  nationalId?: string | null;
  image?: string | null;
  isActive: boolean;
  agencyId?: string | null;
  agencyName?: string | null;
  permissions?: UserCustomPermissions | null;
  savedPassword?: string | null;
  hasPasswordAccount: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUsersStats {
  totalUsers: number;
  totalAdmins: number;
  totalEmployees: number;
  totalAgencies: number;
  totalClients: number;
  activeUsers: number;
  suspendedUsers: number;
}

export interface CreateAdminUserInput {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  agencyId?: string;
  isActive?: boolean;
  permissions?: UserCustomPermissions | null;
}

export interface UpdateAdminUserInput {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  phone?: string;
  agencyId?: string | null;
  isActive?: boolean;
  permissions?: UserCustomPermissions | null;
}
