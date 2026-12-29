import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import Sidebar from "@/components/dashboard/Sidebar";
import SignOutButton from "@/components/dashboard/SignOutButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) redirect("/admin/login");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">
        <div className="glass max-w-md p-8 text-center">
          <h1 className="text-xl font-semibold text-white">Access denied</h1>
          <p className="mt-3 text-sm text-slate-400">
            This account does not have administrator access. If you believe this is a mistake,
            check the role in the <span className="font-mono text-slate-300">profiles</span> table.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/" className="btn-secondary">
              Back to website
            </Link>
            <SignOutButton className="btn-primary" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <Sidebar email={user.email ?? ""} />
      <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
