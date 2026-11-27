"use client";

import { useEffect, useState } from "react";
import {
  X,
  Plus,
  Trash2,
  RefreshCw,
  Monitor,
  Image as ImageIcon,
  Video,
  Type,
  Save,
  Power,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import {
  getDeviceContents,
  assignContentToDevice,
  updateDeviceContent,
  removeContentFromDevice,
  type Device,
  type Content,
  type DeviceContent,
} from "@/lib/api";

type DeviceContentManagementProps = {
  device: Device;
  contents: Content[];
  onClose: () => void;
};

export default function DeviceContentManagement({
  device,
  contents,
  onClose,
}: DeviceContentManagementProps) {
  const [assignments, setAssignments] = useState<DeviceContent[]>([]);
  const [selectedContentId, setSelectedContentId] = useState("");
  const [positions, setPositions] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<DeviceContent | null>(
    null
  );

  const loadAssignments = async () => {
    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi telah berakhir. Silakan masuk kembali.");
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await getDeviceContents(token, device.id);

      setAssignments(data);

      const positionData: Record<string, string> = {};

      data.forEach((assignment) => {
        positionData[assignment.content_id] = String(
          assignment.position
        );
      });

      setPositions(positionData);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal mengambil data konten perangkat."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [device.id]);

  const assignedContentIds = assignments.map(
    (assignment) => assignment.content_id
  );

  const availableContents = contents.filter(
    (content) => !assignedContentIds.includes(content.id)
  );

  const handleAssign = async () => {
    if (!selectedContentId) return;

    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi telah berakhir. Silakan masuk kembali.");
      return;
    }

    setSaving(true);

    try {
      await assignContentToDevice(token, device.id, {
        content_id: selectedContentId,
        is_active: true,
      });

      setSelectedContentId("");
      await loadAssignments();

      toast.success("Konten berhasil dihubungkan ke perangkat.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal menghubungkan konten."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePosition = async (assignment: DeviceContent) => {
    const token = sessionStorage.getItem("admin_token");
    const position = Number(positions[assignment.content_id]);

    if (!token) {
      toast.error("Sesi telah berakhir. Silakan masuk kembali.");
      return;
    }

    if (!Number.isInteger(position) || position < 1) {
      toast.error("Urutan penayangan harus berupa angka minimal 1.");
      return;
    }

    setProcessingId(assignment.content_id);

    try {
      await updateDeviceContent(
        token,
        device.id,
        assignment.content_id,
        { position }
      );

      await loadAssignments();

      toast.success("Urutan penayangan berhasil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui urutan penayangan."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggleActive = async (assignment: DeviceContent) => {
    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi telah berakhir. Silakan masuk kembali.");
      return;
    }

    setProcessingId(assignment.content_id);

    try {
      await updateDeviceContent(
        token,
        device.id,
        assignment.content_id,
        { is_active: !assignment.is_active }
      );

      await loadAssignments();

      toast.success(
        assignment.is_active
          ? "Konten berhasil dinonaktifkan."
          : "Konten berhasil diaktifkan."
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal mengubah status konten."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemove = async () => {
    if (!confirmRemove) return;

    const assignment = confirmRemove;
    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi telah berakhir. Silakan masuk kembali.");
      setConfirmRemove(null);
      return;
    }

    setProcessingId(assignment.content_id);

    try {
      await removeContentFromDevice(
        token,
        device.id,
        assignment.content_id
      );

      setConfirmRemove(null);
      await loadAssignments();

      toast.success("Konten berhasil dilepaskan dari perangkat.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal melepaskan konten."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getContentIcon = (type: Content["tipe"] | undefined) => {
    switch (type) {
      case "image":
        return <ImageIcon size={18} />;
      case "video":
        return <Video size={18} />;
      default:
        return <Type size={18} />;
    }
  };

  const getContentTypeLabel = (
    type: Content["tipe"] | undefined
  ) => {
    switch (type) {
      case "image":
        return "Gambar";
      case "video":
        return "Video";
      case "text":
        return "Teks";
      default:
        return "Tidak diketahui";
    }
  };

  return (
    <>
      {/* Modal pengelolaan konten perangkat */}
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10294B]/50 px-4 py-6 backdrop-blur-sm">
        <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
            <div>
              <div className="flex items-center gap-2">
                <Monitor size={19} className="text-[#183B69]" />
                <h3 className="text-lg font-semibold text-[#10294B]">
                  Kelola Konten Perangkat
                </h3>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {device.nama} · {device.lokasi}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup"
            >
              <X size={19} />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-6 overflow-y-auto p-6">
            {/* Assign content */}
            <section>
              <h4 className="font-semibold text-[#10294B]">
                Hubungkan Konten
              </h4>

              <p className="mt-1 text-sm text-slate-500">
                Pilih konten yang ingin ditampilkan pada perangkat ini.
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <select
                  value={selectedContentId}
                  onChange={(event) =>
                    setSelectedContentId(event.target.value)
                  }
                  disabled={saving || availableContents.length === 0}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#183B69] focus:ring-2 focus:ring-[#183B69]/10 disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  <option value="">
                    {availableContents.length === 0
                      ? "Tidak ada konten tersedia"
                      : "Pilih konten"}
                  </option>

                  {availableContents.map((content) => (
                    <option key={content.id} value={content.id}>
                      {content.judul} (
                      {getContentTypeLabel(content.tipe)})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => void handleAssign()}
                  disabled={!selectedContentId || saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#183B69] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#10294B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Plus size={17} />
                  )}
                  Hubungkan
                </button>
              </div>
            </section>

            <div className="border-t border-slate-200" />

            {/* Assigned contents */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-[#10294B]">
                    Konten Terhubung
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    {assignments.length} konten terhubung ke perangkat ini.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void loadAssignments()}
                  disabled={loading}
                  title="Muat ulang daftar konten"
                  className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <RefreshCw
                    size={22}
                    className="animate-spin text-[#183B69]"
                  />
                  <p className="mt-3 text-sm text-slate-500">
                    Memuat daftar konten...
                  </p>
                </div>
              ) : assignments.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
                  <Monitor
                    size={30}
                    className="mx-auto text-slate-300"
                  />
                  <p className="mt-3 text-sm font-medium text-[#10294B]">
                    Belum ada konten terhubung
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Hubungkan konten menggunakan pilihan di atas.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {assignments.map((assignment) => (
                    <div
                      key={assignment.content_id}
                      className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#183B69]">
                            {getContentIcon(
                              assignment.contents?.tipe
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#10294B]">
                              {assignment.contents?.judul ??
                                "Konten tidak ditemukan"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {getContentTypeLabel(
                                assignment.contents?.tipe
                              )}
                              {" · "}
                              Urutan {assignment.position}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleToggleActive(assignment)
                            }
                            disabled={
                              processingId === assignment.content_id
                            }
                            title={
                              assignment.is_active
                                ? "Nonaktifkan konten"
                                : "Aktifkan konten"
                            }
                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              assignment.is_active
                                ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            <Power size={14} />
                            {assignment.is_active ? "Aktif" : "Nonaktif"}
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmRemove(assignment)}
                            disabled={
                              processingId === assignment.content_id
                            }
                            title="Lepaskan konten"
                            className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-3">
                        <div className="flex-1 sm:max-w-40">
                          <label
                            htmlFor={`position-${assignment.content_id}`}
                            className="mb-1.5 block text-xs font-medium text-slate-600"
                          >
                            Urutan penayangan
                          </label>

                          <input
                            id={`position-${assignment.content_id}`}
                            type="number"
                            min="1"
                            step="1"
                            value={
                              positions[assignment.content_id] ??
                              String(assignment.position)
                            }
                            onChange={(event) =>
                              setPositions((previous) => ({
                                ...previous,
                                [assignment.content_id]:
                                  event.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-[#183B69] focus:ring-2 focus:ring-[#183B69]/10"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdatePosition(assignment)
                          }
                          disabled={
                            processingId === assignment.content_id ||
                            Number(positions[assignment.content_id]) ===
                              assignment.position
                          }
                          className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {processingId === assignment.content_id ? (
                            <RefreshCw
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <Save size={14} />
                          )}
                          Simpan Urutan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Footer */}
          <div className="flex justify-end border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>

      {/* Modal konfirmasi melepaskan konten */}
      {confirmRemove && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#10294B]/50 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="remove-content-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle size={23} />
              </div>

              <div className="min-w-0">
                <h3
                  id="remove-content-title"
                  className="text-lg font-semibold text-[#10294B]"
                >
                  Lepaskan Konten?
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Lepaskan konten{" "}
                  <span className="font-semibold text-slate-800">
                    &quot;
                    {confirmRemove.contents?.judul ?? "konten ini"}
                    &quot;
                  </span>{" "}
                  dari perangkat ini? Konten aslinya tidak akan dihapus.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemove(null)}
                disabled={processingId !== null}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => void handleRemove()}
                disabled={processingId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={15} />
                {processingId !== null ? "Memproses..." : "Ya, Lepaskan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}