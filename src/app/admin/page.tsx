import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import AdminApp from "@/components/admin/AdminApp";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/admin/auth";
import { adminPassword } from "@/lib/admin/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const signedIn = await isAdmin();
  return (
    <div className="wrap" style={{ paddingBottom: 96 }}>
      <PageHead label="Admin" title="EDIT SITE" lead={signedIn ? "Changes go live as soon as you save. No redeploy needed." : "Sign in to edit your site."} />
      {signedIn ? <AdminApp /> : <LoginForm configured={Boolean(adminPassword())} />}
    </div>
  );
}
