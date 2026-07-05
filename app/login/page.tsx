"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useUI } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const pushToast = useUI((s) => s.pushToast);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", { ...form, redirect: false });
    setLoading(false);
    if (res?.error) {
      pushToast("Invalid email or password", "error");
      return;
    }
    pushToast("Welcome back! 🚀", "success");
    // route by role via a quick session fetch
    const session = await fetch("/api/auth/session").then((r) => r.json());
    const role = session?.user?.role;
    router.push(role === "ADMIN" || role === "SUPER_ADMIN" ? "/admin" : role === "JUDGE" ? "/judge" : "/dashboard");
    router.refresh();
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-neon-violet/20 blur-[120px]" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass relative w-full max-w-md rounded-3xl p-8">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-neon-violet to-neon-cyan shadow-neon"><Zap className="h-5 w-5 text-white" /></span>
          <span className="font-display text-2xl font-extrabold tracking-wider text-gradient">BYTE</span>
        </Link>
        <h1 className="text-center font-display text-2xl font-bold text-white">Welcome back</h1>
        <p className="mb-6 mt-1 text-center text-sm text-slate-400">Log in to your hacker dashboard</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@college.edu" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in..." : (<>Sign In <ArrowRight className="h-4 w-4" /></>)}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          New here? <Link href="/register" className="font-semibold text-neon-cyan hover:underline">Create an account</Link>
        </p>

        <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-center text-xs text-slate-500">
          <span className="font-semibold text-slate-400">Demo logins</span> (password: <code className="text-neon-cyan">password123</code>)<br />
          admin@byte.dev · judge1@byte.dev · parth@byte.dev
        </div>
      </motion.div>
    </div>
  );
}
