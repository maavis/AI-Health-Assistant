import Link from "next/link";
import { signOutAction } from "@/lib/auth/actions";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function HeaderAuthButton() {
  if (!isSupabaseConfigured()) {
    return (
      <Link
        href="/login"
        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#46613e] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
      >
        Giriş Yap
      </Link>
    );
  }

  let isAuthenticated = false;
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  if (isAuthenticated) {
    return (
      <form action={signOutAction}>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#d6c8b6] bg-[#f9ece8] px-4 py-2 text-sm font-semibold text-[#7d3831] transition-colors hover:bg-[#f3ded8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7d3831]"
        >
          Çıkış Yap
        </button>
      </form>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#46613e] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#385031] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
    >
      Giriş Yap
    </Link>
  );
}
