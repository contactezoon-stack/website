import { hasModuleCapability } from "@/lib/auth/roles";
import { redirect } from "next/navigation";

export default function AgencyContractsPage() {
  redirect("/admin/operations");
}
