"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useParams } from "next/navigation";
import { getDeviceDisplay } from "@/lib/device-api";
import { socket } from "@/lib/socket";
import type {
  DeviceDisplayResponse,
  DisplayContent,
} from "@/lib/device-api";

type ConnectionStatus = "connecting" | "connected" | "disconnected";

function DeviceClientContent() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;

  const [display, setDisplay] = useState<DeviceDisplayResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>(
      socket.connected ? "connected" : "connecting"
    );

  const [failedMediaKey, setFailedMediaKey] = useState<string | null>(null);

  const displayRef = useRef<DeviceDisplayResponse | null>(null);
  const currentIndexRef = useRef(0);

  useEffect(() => {
    displayRef.current = display;
  }, [display]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Memperbarui playlist dan Signed URL tanpa mengubah posisi konten.
  const refreshDisplay = useCallback(async () => {
    try {
      const previousDisplay = displayRef.current;
      const previousContent =
        previousDisplay?.contents[currentIndexRef.current];

      const result = await getDeviceDisplay(deviceId);

      setDisplay(result);
      setError("");

      if (previousContent) {
        const newIndex = result.contents.findIndex(
          (content) => content.id === previousContent.id
        );

        setCurrentIndex(newIndex >= 0 ? newIndex : 0);
      } else {
        setCurrentIndex(0);
      }
    } catch (err) {
      console.error("Gagal memperbarui tampilan perangkat:", err);
    }
  }, [deviceId]);

  // Memuat data perangkat pertama kali.
  useEffect(() => {
    let isMounted = true;

    async function loadDisplay() {
      try {
        setLoading(true);
        setError("");

        const result = await getDeviceDisplay(deviceId);

        if (isMounted) {
          setDisplay(result);
          setCurrentIndex(0);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat tampilan perangkat"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDisplay();

    return () => {
      isMounted = false;
    };
  }, [deviceId]);

  const contents = display?.contents ?? [];
  const currentContent = contents[currentIndex];

  // Mengatur ulang status kegagalan ketika konten berganti.
  useEffect(() => {
    setFailedMediaKey(null);
  }, [currentContent?.id, currentContent?.url]);

  // Pergantian gambar dan teks setiap 10 detik.
  useEffect(() => {
    if (contents.length <= 1 || currentContent?.tipe === "video") {
      return;
    }

    const interval = setInterval(() => {
      setCurrentIndex(
        (previousIndex) => (previousIndex + 1) % contents.length
      );
    }, 10000);

    return () => clearInterval(interval);
  }, [contents.length, currentContent?.tipe]);

  // Memperbarui Signed URL setiap 50 menit.
  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Memperbarui Signed URL perangkat...");
      refreshDisplay();
    }, 50 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refreshDisplay]);

  // Koneksi realtime dan heartbeat perangkat.
  useEffect(() => {
    let heartbeatInterval: ReturnType<typeof setInterval> | null = null;

    const stopHeartbeat = () => {
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }
    };

    const startHeartbeat = () => {
      stopHeartbeat();

      heartbeatInterval = setInterval(() => {
        socket.emit(
          "device:heartbeat",
          {},
          (response: { success: boolean; message: string }) => {
            if (!response.success) {
              console.error("Heartbeat gagal:", response.message);
            }
          }
        );
      }, 30000);
    };

    // Mendaftarkan perangkat setiap kali socket terhubung.
    const registerDevice = () => {
      setConnectionStatus("connecting");

      socket.emit(
        "device:register",
        { deviceId },
        (response: { success: boolean; message: string }) => {
          if (response.success) {
            console.log("Perangkat berhasil terhubung ke server realtime");
            setConnectionStatus("connected");
            startHeartbeat();
          } else {
            console.error("Pendaftaran perangkat gagal:", response.message);
            setConnectionStatus("disconnected");
            stopHeartbeat();
          }
        }
      );
    };

    // Memperbarui playlist ketika ada perubahan.
    const handlePlaylistUpdated = async (payload: {
      deviceId: string;
    }) => {
      if (payload.deviceId !== deviceId) {
        return;
      }

      console.log("Perubahan playlist diterima");

      await refreshDisplay();

      console.log("Playlist berhasil diperbarui");
    };

    const handleDisconnect = () => {
      stopHeartbeat();
      setConnectionStatus("disconnected");
      console.log("Koneksi perangkat terputus");
    };

    const handleConnectError = (err: Error) => {
      stopHeartbeat();
      setConnectionStatus("disconnected");
      console.error("Koneksi realtime gagal:", err.message);
    };

    socket.on("connect", registerDevice);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("device:playlist:updated", handlePlaylistUpdated);

    if (!socket.connected) {
      setConnectionStatus("connecting");
      socket.connect();
    } else {
      registerDevice();
    }

    return () => {
      stopHeartbeat();

      socket.off("connect", registerDevice);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("device:playlist:updated", handlePlaylistUpdated);

      socket.disconnect();
    };
  }, [deviceId, refreshDisplay]);

  // Tampilan loading.
  if (loading) {
    return (
      <main className="flex h-screen h-[100dvh] w-screen items-center justify-center overflow-hidden bg-black px-6 text-white">
        <p className="text-center text-base font-medium sm:text-lg">
          Memuat tampilan perangkat...
        </p>
      </main>
    );
  }

  // Tampilan error.
  if (error || !display) {
    return (
      <main className="flex h-screen h-[100dvh] w-screen flex-col items-center justify-center gap-4 overflow-hidden bg-black px-6 text-center text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </div>

        <h1 className="text-xl font-semibold sm:text-2xl">
          Tampilan Tidak Tersedia
        </h1>

        <p className="max-w-md text-sm leading-relaxed text-gray-400 sm:text-base">
          {error || "Data perangkat tidak dapat ditemukan."}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
        >
          Coba Lagi
        </button>
      </main>
    );
  }

  // Tampilan ketika belum ada konten aktif.
  if (contents.length === 0 || !currentContent) {
    return (
      <main className="flex h-screen h-[100dvh] w-screen flex-col items-center justify-center gap-3 overflow-hidden bg-black px-6 text-center text-white">
        <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18" />
            <path d="M9 21V9" />
          </svg>
        </div>

        <h1 className="text-xl font-semibold sm:text-2xl">
          {display.device.nama}
        </h1>

        <p className="text-sm text-gray-400 sm:text-base">
          Belum ada konten aktif untuk ditampilkan.
        </p>

        <p className="text-xs text-gray-500 sm:text-sm">
          {display.device.lokasi}
        </p>
      </main>
    );
  }

  // Tampilan ketika gambar atau video gagal dimuat.
  function renderMediaError() {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-black px-6 text-center text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
        </div>

        <h2 className="text-lg font-semibold sm:text-xl">
          Konten Tidak Dapat Ditampilkan
        </h2>

        <p className="max-w-md text-sm leading-relaxed text-gray-400">
          Terjadi masalah saat memuat media. Silakan periksa file konten
          melalui dashboard admin.
        </p>
      </div>
    );
  }

  // Menampilkan konten berdasarkan jenisnya.
  function renderContent(content: DisplayContent) {
    switch (content.tipe) {
      case "image": {
        const mediaKey = `${content.id}-${content.url}`;

        if (!content.url || failedMediaKey === mediaKey) {
          return renderMediaError();
        }

        return (
          <img
            src={content.url}
            alt={content.judul}
            draggable={false}
            onError={() => setFailedMediaKey(mediaKey)}
            className="block h-full w-full select-none object-contain"
          />
        );
      }

      case "video": {
        const mediaKey = `${content.id}-${content.url}`;

        if (!content.url || failedMediaKey === mediaKey) {
          return renderMediaError();
        }

        return (
          <video
            key={mediaKey}
            src={content.url}
            autoPlay
            muted
            loop={contents.length === 1}
            playsInline
            onError={() => setFailedMediaKey(mediaKey)}
            onEnded={() => {
              setCurrentIndex(
                (previousIndex) =>
                  (previousIndex + 1) % contents.length
              );
            }}
            className="block h-full w-full object-contain"
          />
        );
      }

      case "text":
        return (
          <div className="flex h-full w-full items-center justify-center overflow-hidden px-5 py-8 sm:px-10 md:px-16 lg:px-24">
            <p className="max-h-full max-w-6xl overflow-hidden whitespace-pre-wrap break-words text-center text-[clamp(1.5rem,5vw,5rem)] font-semibold leading-[1.3] text-white">
              {content.payload?.text || content.judul}
            </p>
          </div>
        );

      default:
        return (
          <p className="text-center text-sm text-white sm:text-base">
            Jenis konten tidak dikenali.
          </p>
        );
    }
  }

  return (
    <main className="relative h-screen h-[100dvh] w-screen overflow-hidden bg-black text-white">
      {/* Area utama konten fullscreen */}
      <section className="absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden">
        {renderContent(currentContent)}
      </section>

      {/* Header transparan */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/70 via-black/30 to-transparent px-4 pb-10 pt-5 sm:px-6 sm:pt-6 md:px-8 md:pt-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold sm:text-base md:text-lg">
              {display.device.nama}
            </h1>

            <p className="mt-1 truncate text-xs text-gray-300 sm:text-sm">
              {display.device.lokasi}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
              <span
                className={`h-2 w-2 rounded-full ${
                  connectionStatus === "connected"
                    ? "bg-green-400"
                    : connectionStatus === "connecting"
                      ? "animate-pulse bg-yellow-400"
                      : "bg-red-400"
                }`}
              />

              {connectionStatus === "connected"
                ? "Terhubung"
                : connectionStatus === "connecting"
                  ? "Menghubungkan..."
                  : "Koneksi Terputus"}
            </span>

            {contents.length > 1 && (
              <span className="rounded-full bg-black/40 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                {currentIndex + 1} / {contents.length}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Footer transparan */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 pb-5 pt-10 sm:px-6 sm:pb-6 md:px-8 md:pb-7">
        <span className="min-w-0 truncate text-xs text-gray-200 sm:text-sm">
          {currentContent.judul}
        </span>

        <span className="shrink-0 text-[10px] font-medium tracking-wide text-gray-300 sm:text-xs">
          Signage Control Panel
        </span>
      </footer>
    </main>
  );
}

export default function DeviceClientPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-screen h-[100dvh] w-screen items-center justify-center overflow-hidden bg-black px-6 text-white">
          <p className="text-center text-base font-medium sm:text-lg">
            Memuat tampilan perangkat...
          </p>
        </main>
      }
    >
      <DeviceClientContent />
    </Suspense>
  );
}
