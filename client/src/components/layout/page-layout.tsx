import { useLocation } from "wouter";
import { buildGlassSiteLd } from "@shared/glass-seo";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { JsonLd } from "@/components/shared/json-ld";

export function PageLayout({ children }: { children: React.ReactNode }) {
  const [path] = useLocation();
  return (
    <div className="min-h-screen flex flex-col">
      <JsonLd schemas={buildGlassSiteLd(path === "/")} />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
