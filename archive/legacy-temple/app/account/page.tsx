import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";

export const metadata = { title: "Account" };

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_50%_30%,#3a0a12,#140a05_70%)] px-6 pt-24">
      <div className="w-full max-w-md rounded-[2rem] border border-zari/25 bg-ink/50 p-10 text-center backdrop-blur">
        <LogoMark className="mx-auto h-20 w-auto" />
        <h1 className="font-display mt-6 text-4xl font-light">Welcome back</h1>
        <p className="mt-3 text-sm text-ivory/60">Sign in with your phone number. We will send a one-time code.</p>
        <input disabled placeholder="+91  Phone number" className="mt-8 w-full rounded-full border border-ivory/15 bg-transparent px-6 py-3 text-sm outline-none" />
        <button disabled className="mt-4 w-full rounded-full bg-zari py-3 text-[0.65rem] font-semibold uppercase tracking-[0.4em] text-ink opacity-50">Send code</button>
        <p className="mt-6 text-[0.6rem] uppercase tracking-[0.3em] text-ivory/35">Accounts, orders &amp; saved blouse measurements arrive in phase 2</p>
        <Link href="/" className="mt-6 inline-block text-[0.65rem] uppercase tracking-[0.35em] text-zari hover:text-zari-light">← Back to the weaves</Link>
      </div>
    </main>
  );
}
