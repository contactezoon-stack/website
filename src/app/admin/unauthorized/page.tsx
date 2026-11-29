import { getCurrentSession } from "@/lib/auth/session";
import { ROLE_ROUTE_PERMISSIONS } from "@/lib/auth/roles";
import { UnauthorizedView } from "@/components/admin/unauthorized/unauthorized-view";

interface UnauthorizedPageProps {
  searchParams: Promise<{
    role?: string;
    deniedPath?: string;
  }>;
}

export default async function UnauthorizedPage({ searchParams }: UnauthorizedPageProps) {
  const { role, deniedPath } = await searchParams;
  const session = await getCurrentSession();

  const userRole = session?.role || role || "user";
  const defaultRedirect =
    ROLE_ROUTE_PERMISSIONS[userRole as keyof typeof ROLE_ROUTE_PERMISSIONS]?.defaultRedirect ||
    "/admin";

  return (
    <UnauthorizedView
      userRole={userRole}
      deniedPath={deniedPath}
      defaultRedirect={defaultRedirect}
    />
  );
}
