import { hasModuleCapability } from "@/lib/auth/roles";
import { redirect } from "next/navigation";

export default function AgencyWorkersPage() {
  redirect("/admin/workers");
}
