"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Images,
  LogOut,
  Monitor,
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";

import {
  getDevices,
  getContents,
  type Admin,
  type Device,
  type Content,
} from "@/lib/api";

import { socket } from "@/lib/socket";
import DeviceManagement from "@/components/device-management";
import ContentManagement from "@/components/content-management";
import ToastProvider from "@/components/toast-provider";
import { toast } from "sonner";

export default function DashboardPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [contents, setContents] = useState<Content[]>([]);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    socket.disconnect();
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_data");

    toast.success("Berhasil keluar", {
      description: "Sesi administrator telah diakhiri.",
    });

    router.replace("/login");
  };

  const loadDashboardData = useCallback(
    async (token: string) => {
      setLoading(true);
      setError("");

      try {
        const [deviceData, contentData] = await Promise.all([
          getDevices(token),
          getContents(token),
        ]);

        setDevices(deviceData);
        setContents(contentData);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "";

        if (
          message.toLowerCase().includes("token") ||
          message.toLowerCase().includes("unauthorized")
        ) {
          sessionStorage.removeItem("admin_token");
          sessionStorage.removeItem("admin_data");
          router.replace("/login");
          return;
        }

        setError("Gagal memuat data dashboard. Silakan coba kembali.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const token = sessionStorage.getItem("admin_token");
    const adminData = sessionStorage.getItem("admin_data");

    if (!token || !adminData) {
      router.replace("/login");
      return;
    }

    try {
      setAdmin(JSON.parse(adminData) as Admin);
    } catch {
      sessionStorage.removeItem("admin_token");
      sessionStorage.removeItem("admin_data");
      router.replace("/login");
      return;
    }

    setCheckingAuth(false);
    void loadDashboardData(token);
  }, [loadDashboardData, router]);

  useEffect(() => {
    const handleDeviceStatus = (event: {
      deviceId: string;
      status: "online" | "offline";
      last_seen: string | null;
    }) => {
      setDevices((previousDevices) =>
        previousDevices.map((device) =>
          device.id === event.deviceId
            ? {
                ...device,
                status: event.status,
                last_seen: event.last_seen,
              }
            : device
        )
      );
    };

    socket.on("device:status", handleDeviceStatus);
    socket.connect();

    return () => {
      socket.off("device:status", handleDeviceStatus);
      socket.disconnect();
    };
  }, []);

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FC]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#DCE5F1] border-t-[#183B69]" />
          <p className="text-sm font-medium text-[#526780]">
            Memeriksa sesi masuk...
          </p>
        </div>
      </main>
    );
  }

  const onlineCount = devices.filter(
    (device) => device.status === "online"
  ).length;

  const offlineCount = devices.filter(
    (device) => device.status === "offline"
  ).length;

  const handleRefresh = () => {
    const token = sessionStorage.getItem("admin_token");

    if (token) {
      void loadDashboardData(token);
    }
  };

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#F4F7FC]">
        {/* Top Navbar */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#10294B] shadow-lg shadow-[#10294B]/10">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-white/20">
                <Image
                  src="/logoscp.png"
                  alt="Logo Signage Control Panel"
                  width={44}
                  height={44}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>

              <div>
                <h1 className="font-bold tracking-tight text-white">
                  Signage Control Panel
                </h1>
                <p className="text-xs text-blue-200/75">
                  Panel Pengelolaan Signage
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-white">
                  {admin?.full_name}
                </p>
                <p className="text-xs text-blue-200/75">
                  {admin?.email}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/10"
              >
                <LogOut size={16} />
                Keluar
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-6 sm:py-8">
          {/* Page Heading */}
          <section className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[#426A9C]">
                Administrator Dashboard
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-[#142D50]">
                Dashboard
              </h2>

              <p className="mt-2 text-sm text-[#718096]">
                Pantau perangkat signage dan kelola konten yang ditampilkan.
              </p>
            </div>

            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-[#183B69] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#183B69]/15 transition hover:bg-[#214D84] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Muat Ulang
            </button>
          </section>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Perangkat"
              value={loading ? "..." : devices.length}
              description="Perangkat terdaftar"
              icon={<Monitor size={21} />}
              iconClass="bg-[#EAF1FB] text-[#183B69]"
            />

            <StatCard
              title="Perangkat Daring"
              value={loading ? "..." : onlineCount}
              description="Sedang terhubung"
              icon={<Wifi size={21} />}
              iconClass="bg-emerald-50 text-emerald-600"
            />

            <StatCard
              title="Perangkat Luring"
              value={loading ? "..." : offlineCount}
              description="Tidak terhubung"
              icon={<WifiOff size={21} />}
              iconClass="bg-red-50 text-red-600"
            />

            <StatCard
              title="Total Konten"
              value={loading ? "..." : contents.length}
              description="Konten tersimpan"
              icon={<Images size={21} />}
              iconClass="bg-indigo-50 text-indigo-600"
            />
          </section>

          {/* Device Management */}
          <DeviceManagement
            devices={devices}
            setDevices={setDevices}
            contents={contents}
            loading={loading}
            onRefresh={handleRefresh}
          />

          {/* Content Management */}
          <ContentManagement
            contents={contents}
            setContents={setContents}
            loading={loading}
            onRefresh={handleRefresh}
          />
        </main>
      </div>
    </ToastProvider>
  );
}

type StatCardProps = {
  title: string;
  value: string | number;
  description: string;
  icon: ReactNode;
  iconClass: string;
};

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: StatCardProps) {
  return (
    <div className="group rounded-2xl border border-[#E1E8F1] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#C6D5E8] hover:shadow-lg hover:shadow-[#183B69]/5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#526780]">
          {title}
        </p>

        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-[#142D50]">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-[#8A99AC]">
        {description}
      </p>
    </div>
  );
}