"use client";

import { useState } from "react";
import type { ComponentProps } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { loginAdmin } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin: NonNullable<
    ComponentProps<"form">["onSubmit"]
  > = async (event) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Data login belum lengkap", {
        description: "Silakan isi alamat email dan kata sandi.",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      toast.error("Format email tidak valid", {
        description: "Periksa kembali alamat email yang dimasukkan.",
      });
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const result = await loginAdmin(email.trim(), password);

      sessionStorage.setItem("admin_token", result.data.token);
      sessionStorage.setItem(
        "admin_data",
        JSON.stringify(result.data.admin)
      );

      toast.success("Login berhasil", {
        description: "Anda berhasil masuk ke dashboard administrator.",
      });

      router.push("/dashboard");
    } catch (err) {
      toast.error("Login gagal", {
        description:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan yang tidak terduga.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#F4F7FC] px-4 py-4 sm:px-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="relative flex w-full max-w-5xl flex-col">
        {/* Login card */}
        <div className="grid overflow-hidden rounded-3xl border border-[#E1E8F1] bg-white shadow-[0_25px_80px_rgba(20,45,80,0.10)] lg:grid-cols-[1fr_0.9fr]">
          {/* Login form */}
          <section className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10">
            <div className="mb-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1FB] text-[#183B69]">
                <LockKeyhole size={21} />
              </div>

              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#426A9C]">
                Administrator Access
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-[#142D50] sm:text-3xl">
                Administrator Login
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#718096]">
                Masuk menggunakan akun administrator untuk
                mengelola perangkat dan konten digital signage.
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              noValidate
              className="space-y-4"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#263F60]"
                >
                  Alamat Email
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8494AA]"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Masukkan alamat email"
                    autoComplete="username"
                    disabled={loading}
                    className="w-full rounded-xl border border-[#DCE4EF] bg-[#F9FBFE] py-3.5 pl-11 pr-4 text-sm text-[#203A5C] outline-none transition placeholder:text-[#9AA8BA] hover:border-[#AABBD1] focus:border-[#315F99] focus:bg-white focus:ring-4 focus:ring-[#315F99]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#263F60]"
                >
                  Kata Sandi
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8494AA]"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    disabled={loading}
                    className="w-full rounded-xl border border-[#DCE4EF] bg-[#F9FBFE] py-3.5 pl-11 pr-12 text-sm text-[#203A5C] outline-none transition placeholder:text-[#9AA8BA] hover:border-[#AABBD1] focus:border-[#315F99] focus:bg-white focus:ring-4 focus:ring-[#315F99]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    aria-label={
                      showPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8494AA] transition hover:text-[#183B69] disabled:cursor-not-allowed"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#183B69] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#183B69]/15 transition hover:bg-[#214D84] hover:shadow-xl hover:shadow-[#183B69]/20 focus:outline-none focus:ring-4 focus:ring-[#183B69]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sedang Masuk...
                  </>
                ) : (
                  <>
                    Masuk ke Dashboard
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Right visual panel */}
          <aside className="relative hidden flex-col justify-center overflow-hidden bg-[#10294B] px-10 py-10 text-white lg:flex xl:px-12">
            {/* Decoration */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[40px] border-white/[0.035]" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full border-[40px] border-white/[0.035]" />

            <div className="relative">
              <div className="relative mb-7 h-20 w-20 overflow-hidden rounded-2xl border border-white/10 bg-white shadow-xl">
                <Image
                  src="/logoscp.png"
                  alt="Signage Control Panel"
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>

              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                Digital Signage Platform
              </p>

              <h3 className="max-w-sm text-3xl font-bold leading-tight tracking-tight">
                Manage Your Displays.
                <span className="mt-1 block text-blue-300">
                  Control Your Content.
                </span>
              </h3>

              <p className="mt-5 max-w-sm text-sm leading-relaxed text-blue-100/70">
                Platform terintegrasi untuk mengelola perangkat
                digital signage, memantau status perangkat,
                dan mengatur distribusi konten secara terpusat.
              </p>

              <div className="mt-8 h-1 w-14 rounded-full bg-blue-400" />
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-5 text-center">
          <p className="text-xs font-medium text-[#8493A7]">
            Signage Control Panel &copy; 2026
          </p>
        </footer>
      </div>
    </main>
  );
}