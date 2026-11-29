import SiteDocument, { publicMetadata } from "../site-document";

export const metadata = publicMetadata;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument tracking>{children}</SiteDocument>;
}
