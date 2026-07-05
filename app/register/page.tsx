"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, ArrowLeft, X, Plus, User, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useUI } from "@/lib/store";
import { registerSchema, type RegisterInput, EXPERIENCE_VALUES } from "@/lib/validations";
import { DOMAINS } from "@/lib/event-config";
import { cn } from "@/lib/utils";

const SKILL_SUGGESTIONS = ["React", "Next.js", "TypeScript", "Python", "Node.js", "TensorFlow", "Figma", "Solidity", "Docker", "AWS", "Flutter", "Rust"];
const INTEREST_SUGGESTIONS = ["AI/ML", "Web3", "Design", "Robotics", "FinTech", "HealthTech", "Gaming", "Security", "Social Impact"];

const REG_TYPES = [
  { id: "INDIVIDUAL", label: "Individual", desc: "Register solo — we'll match you", icon: User },
  { id: "DUO", label: "Duo", desc: "You + a partner, we add a 3rd", icon: Users },
  { id: "TEAM", label: "Full Team", desc: "Bring your full squad of 3", icon: UsersRound },
] as const;

function Tags({ value, onChange, suggestions, placeholder }: { value: string[]; onChange: (v: string[]) => void; suggestions: string[]; placeholder: string }) {
  const [input, setInput] = useState("");
  const add = (t: string) => {
    const v = t.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setInput("");
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2">
        {value.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-lg bg-neon-violet/15 px-2.5 py-1 text-xs font-medium text-neon-cyan">
            {t}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== t))}><X className="h-3 w-3" /></button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(input); } }}
          placeholder={placeholder}
          className="min-w-[120px] flex-1 bg-transparent px-1 py-1 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {suggestions.filter((s) => !value.includes(s)).slice(0, 8).map((s) => (
          <button key={s} type="button" onClick={() => add(s)} className="flex items-center gap-1 rounded-md border border-white/10 px-2 py-0.5 text-xs text-slate-400 hover:border-neon-cyan/40 hover:text-neon-cyan">
            <Plus className="h-3 w-3" />{s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const pushToast = useUI((s) => s.pushToast);
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { registrationType: "INDIVIDUAL", experience: "BEGINNER", domain: "WEB", skills: [], interests: [] },
  });

  const regType = watch("registrationType");

  const syncSkills = (v: string[]) => { setSkills(v); setValue("skills", v, { shouldValidate: true }); };
  const syncInterests = (v: string[]) => { setInterests(v); setValue("interests", v); };

  async function onSubmit(data: RegisterInput) {
    setLoading(true);
    const res = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      pushToast(json.error ?? "Registration failed", "error");
      return;
    }
    pushToast(`Registered! You earned ${json.byteCoins} ByteCoins 🪙`, "success");
    router.push("/login");
  }

  const field = "mt-1";
  const err = (m?: string) => m && <p className="mt-1 text-xs text-rose-400">{m}</p>;

  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-12">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-neon-cyan/10 blur-[120px]" />

      <div className="relative mx-auto max-w-2xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-neon-cyan"><ArrowLeft className="h-4 w-4" /> Back home</Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-8">
          <div className="mb-6 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-neon-violet to-neon-cyan shadow-neon"><Zap className="h-5 w-5 text-white" /></span>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">Register for BYTE</h1>
              <p className="text-sm text-slate-400">Join the future of hacking. Earn 100 ByteCoins instantly.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* registration type */}
            <div>
              <Label>How are you registering?</Label>
              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                {REG_TYPES.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setValue("registrationType", t.id)}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-all",
                      regType === t.id ? "border-neon-cyan/60 bg-neon-cyan/5" : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    )}
                  >
                    <t.icon className={cn("mb-1.5 h-5 w-5", regType === t.id ? "text-neon-cyan" : "text-slate-400")} />
                    <div className="text-sm font-semibold text-white">{t.label}</div>
                    <div className="text-[11px] text-slate-400">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* personal */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Full Name *</Label><Input className={field} {...register("name")} placeholder="Parth Sharma" />{err(errors.name?.message)}</div>
              <div><Label>Email *</Label><Input className={field} type="email" {...register("email")} placeholder="you@college.edu" />{err(errors.email?.message)}</div>
              <div><Label>Password *</Label><Input className={field} type="password" {...register("password")} placeholder="Min 8 characters" />{err(errors.password?.message)}</div>
              <div><Label>Phone</Label><Input className={field} {...register("phone")} placeholder="+91 ..." />{err(errors.phone?.message)}</div>
              <div><Label>College *</Label><Input className={field} {...register("college")} placeholder="Your college" />{err(errors.college?.message)}</div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Branch *</Label><Input className={field} {...register("branch")} placeholder="CSE" />{err(errors.branch?.message)}</div>
                <div><Label>Year *</Label><Input className={field} {...register("year")} placeholder="TE" />{err(errors.year?.message)}</div>
              </div>
            </div>

            {partnerField(regType, register, errors)}

            {/* profile */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Experience Level *</Label>
                <select className="mt-1 h-11 w-full rounded-xl border border-white/10 bg-surface px-3 text-sm text-slate-100" {...register("experience")}>
                  {EXPERIENCE_VALUES.map((e) => <option key={e} value={e}>{e.charAt(0) + e.slice(1).toLowerCase()}</option>)}
                </select>
              </div>
              <div>
                <Label>Domain Preference *</Label>
                <select className="mt-1 h-11 w-full rounded-xl border border-white/10 bg-surface px-3 text-sm text-slate-100" {...register("domain")}>
                  {DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
              </div>
            </div>

            <div>
              <Label>Skills * <span className="text-slate-500">(press Enter to add)</span></Label>
              <Tags value={skills} onChange={syncSkills} suggestions={SKILL_SUGGESTIONS} placeholder="Type a skill..." />
              {err(errors.skills?.message as string)}
            </div>
            <div>
              <Label>Interests</Label>
              <Tags value={interests} onChange={syncInterests} suggestions={INTEREST_SUGGESTIONS} placeholder="Type an interest..." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Availability</Label><Input className={field} {...register("availability")} placeholder="Weekends / Full-time" /></div>
            </div>

            <Button type="submit" disabled={loading} size="lg" className="w-full">
              {loading ? "Creating account..." : "Register & Earn 100 ByteCoins 🪙"}
            </Button>
            <p className="text-center text-sm text-slate-400">
              Already registered? <Link href="/login" className="font-semibold text-neon-cyan hover:underline">Log in</Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

function partnerField(regType: string, register: any, errors: any) {
  if (regType !== "DUO") return null;
  return (
    <div className="rounded-xl border border-neon-violet/30 bg-neon-violet/5 p-4">
      <Label>Partner&apos;s Email <span className="text-slate-500">(if they&apos;ve already registered, we&apos;ll link you as a duo)</span></Label>
      <Input className="mt-1" type="email" {...register("partnerEmail")} placeholder="partner@college.edu" />
      {errors.partnerEmail?.message && <p className="mt-1 text-xs text-rose-400">{errors.partnerEmail.message}</p>}
    </div>
  );
}
