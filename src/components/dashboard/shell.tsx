import Link from "next/link";
import { Suspense } from "react";
import { Calculator, CalendarHeart, Heart, LayoutDashboard, Settings, Store, LogOut, Plus, ShieldCheck } from "lucide-react";
import { Logo } from "../logo";
import { signOut } from "@/app/actions/auth";
import { getCurrentProfile } from "@/lib/auth";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-cream-100 lg:grid lg:grid-cols-[17rem_1fr] print:block print:bg-white">
      <aside className="print:hidden bg-plum-950 text-cream-50 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-7 lg:py-8">
          <Logo />
          <Suspense>
            <MobileSignOut />
          </Suspense>
        </div>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:px-4 lg:pb-0">
          <NavLink href="/dashboard" Icon={CalendarHeart}>My events</NavLink>
          <NavLink href="/dashboard/new" Icon={Plus}>Create your event</NavLink>
          <NavLink href="/dashboard/dates" Icon={Heart}>Date plans</NavLink>
          <NavLink href="/dashboard/budgets" Icon={Calculator}>Budgets</NavLink>
          <NavLink href="/dashboard/vendor" Icon={Store}>Vendor profile</NavLink>
          <Suspense>
            <AdminLink />
          </Suspense>
        </nav>
        <div className="hidden border-t border-gold-500/20 p-5 lg:block">
          <Suspense>
            <UserCard />
          </Suspense>
        </div>
      </aside>

      <main className="min-w-0 print:p-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        {children}
      </main>
    </div>
  );
}

function NavLink({ href, Icon, children }: { href: string; Icon: typeof Plus; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-4 text-sm whitespace-nowrap text-cream-50/85 transition hover:bg-white/5 hover:text-gold-300"
    >
      <Icon className="h-4 w-4 text-gold-400" />
      {children}
    </Link>
  );
}

async function AdminLink() {
  const profile = await getCurrentProfile();
  if (profile?.role !== "admin") return null;
  return (
    <>
      <NavLink href="/admin" Icon={ShieldCheck}>Admin</NavLink>
      <NavLink href="/admin/settings" Icon={Settings}>Admin settings</NavLink>
    </>
  );
}

async function UserCard() {
  const profile = await getCurrentProfile();
  if (!profile) return null;
  return (
    <div>
      <p className="truncate text-sm font-medium text-cream-50">{profile.full_name ?? profile.email}</p>
      <p className="truncate text-xs text-cream-50/65">{profile.email}</p>
      {profile.role === "admin" && (
        <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-gold-400/50 px-2 py-0.5 text-[0.7rem] text-gold-300">
          <LayoutDashboard className="h-3 w-3" /> Admin
        </span>
      )}
      <form action={signOut} className="mt-4">
        <button type="submit" className="inline-flex min-h-11 items-center gap-2 text-sm text-cream-50/80 hover:text-gold-300">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </form>
    </div>
  );
}

async function MobileSignOut() {
  const profile = await getCurrentProfile();
  if (!profile) return null;
  return (
    <form action={signOut} className="lg:hidden">
      <button type="submit" aria-label="Sign out" className="grid h-11 w-11 place-items-center rounded-full text-cream-50/80 hover:text-gold-300">
        <LogOut className="h-5 w-5" />
      </button>
    </form>
  );
}
