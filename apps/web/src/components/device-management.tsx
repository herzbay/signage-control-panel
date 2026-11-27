"use client";

import {
  useState,
  type ComponentProps,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Monitor,
  X,
  RefreshCw,
  Images,
  MapPin,
  AlertTriangle,
} from "lucide-react";

import { toast } from "sonner";

import {
  createDevice,
  updateDevice,
  deleteDevice,
  type Device,
  type Content,
} from "@/lib/api";

import DeviceContentManagement from "@/components/device-content-management";

type DeviceManagementProps = {
  devices: Device[];
  setDevices: Dispatch<SetStateAction<Device[]>>;
  contents: Content[];
  loading: boolean;
  onRefresh: () => void;
};

export default function DeviceManagement({
  devices,
  setDevices,
  contents,
  loading,
  onRefresh,
}: DeviceManagementProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [managingDevice, setManagingDevice] = useState<Device | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Device | null>(null);

  const [nama, setNama] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const openCreateModal = () => {
    setEditingDevice(null);
    setNama("");
    setLokasi("");
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (device: Device) => {
    setEditingDevice(device);
    setNama(device.nama);
    setLokasi(device.lokasi);
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingDevice(null);
    setNama("");
    setLokasi("");
    setError("");
  };

  const handleSubmit: NonNullable<
    ComponentProps<"form">["onSubmit"]
  > = async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi telah berakhir", {
        description: "Silakan masuk kembali ke akun administrator.",
      });
      return;
    }

    if (!nama.trim() || !lokasi.trim()) {
      toast.error("Data belum lengkap", {
        description: "Nama dan lokasi perangkat wajib diisi.",
      });
      return;
    }

    setSaving(true);
    setError("");

    try {
      const formData = {
        nama: nama.trim(),
        lokasi: lokasi.trim(),
      };

      if (editingDevice) {
        const updatedDevice = await updateDevice(
          token,
          editingDevice.id,
          formData
        );

        setDevices((previous) =>
          previous.map((device) =>
            device.id === updatedDevice.id ? updatedDevice : device
          )
        );

        toast.success("Perangkat berhasil diperbarui", {
          description: `Informasi ${updatedDevice.nama} telah diperbarui.`,
        });
      } else {
        const newDevice = await createDevice(token, formData);

        setDevices((previous) => [newDevice, ...previous]);

        toast.success("Perangkat berhasil ditambahkan", {
          description: `${newDevice.nama} berhasil didaftarkan.`,
        });
      }

      setModalOpen(false);
      setEditingDevice(null);
      setNama("");
      setLokasi("");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal menyimpan data perangkat.";

      setError(message);

      toast.error("Gagal menyimpan perangkat", {
        description: message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;

    const device = confirmDelete;
    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi telah berakhir", {
        description: "Silakan masuk kembali ke akun administrator.",
      });
      setConfirmDelete(null);
      return;
    }

    setDeletingId(device.id);

    try {
      await deleteDevice(token, device.id);

      setDevices((previous) =>
        previous.filter((item) => item.id !== device.id)
      );

      setConfirmDelete(null);

      toast.success("Perangkat berhasil dihapus", {
        description: `${device.nama} telah dihapus dari daftar perangkat.`,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal menghapus perangkat.";

      toast.error("Gagal menghapus perangkat", {
        description: message,
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E8F1] bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E8EDF4] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF1FB] text-[#183B69]">
              <Monitor size={19} />
            </span>

            <h2 className="text-lg font-bold text-[#142D50]">
              Pengelolaan Perangkat
            </h2>
          </div>

          <p className="mt-2 text-sm text-[#718096]">
            Kelola dan pantau perangkat penampil digital.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE4EF] bg-white px-3 py-2.5 text-sm font-semibold text-[#526780] transition hover:border-[#B8C9DE] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#183B69] px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#214D84] focus:outline-none focus:ring-4 focus:ring-[#183B69]/15"
          >
            <Plus size={17} />
            Tambah Perangkat
          </button>
        </div>
      </div>

      {/* Daftar Perangkat */}
      <div className="p-5 sm:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-14">
            <RefreshCw size={25} className="animate-spin text-[#426A9C]" />
            <p className="mt-3 text-sm text-[#718096]">
              Memuat daftar perangkat...
            </p>
          </div>
        ) : devices.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE4EF] bg-[#F9FBFE] py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF1FB] text-[#426A9C]">
              <Monitor size={27} />
            </span>

            <p className="mt-4 font-semibold text-[#263F60]">
              Belum ada perangkat
            </p>

            <p className="mt-1 text-sm text-[#8A99AC]">
              Tambahkan perangkat pertama untuk memulai.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#183B69] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#214D84]"
            >
              <Plus size={16} />
              Tambah Perangkat
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E8EDF4]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-[#526780]">
                <tr>
                  <th className="px-5 py-4 font-bold">Perangkat</th>
                  <th className="px-5 py-4 font-bold">Lokasi</th>
                  <th className="px-5 py-4 font-bold">Status</th>
                  <th className="px-5 py-4 font-bold">
                    Terakhir Terhubung
                  </th>
                  <th className="px-5 py-4 text-right font-bold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E8EDF4]">
                {devices.map((device) => (
                  <tr
                    key={device.id}
                    className="transition hover:bg-[#F9FBFE]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#263F60]">
                        {device.nama}
                      </p>

                      <p className="mt-1 text-xs text-[#9AA8BA]">
                        {device.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#526780]">
                      <div className="flex items-center gap-2">
                        <MapPin size={15} className="shrink-0 text-[#8494AA]" />
                        {device.lokasi}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          device.status === "online"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            device.status === "online"
                              ? "bg-emerald-500"
                              : "bg-red-500"
                          }`}
                        />

                        {device.status === "online" ? "Online" : "Offline"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-[#718096]">
                      {device.last_seen
                        ? new Date(device.last_seen).toLocaleString("id-ID")
                        : "Belum pernah terhubung"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setManagingDevice(device)}
                          title="Kelola konten perangkat"
                          aria-label={`Kelola konten ${device.nama}`}
                          className="rounded-lg border border-[#DCE4EF] p-2 text-[#426A9C] transition hover:border-[#B8C9DE] hover:bg-[#EAF1FB] hover:text-[#183B69]"
                        >
                          <Images size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(device)}
                          title="Ubah perangkat"
                          aria-label={`Ubah ${device.nama}`}
                          className="rounded-lg border border-[#DCE4EF] p-2 text-[#526780] transition hover:border-[#B8C9DE] hover:bg-[#F4F7FC] hover:text-[#183B69]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmDelete(device)}
                          disabled={deletingId === device.id}
                          title="Hapus perangkat"
                          aria-label={`Hapus ${device.nama}`}
                          className="rounded-lg border border-red-100 p-2 text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === device.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah dan Ubah Perangkat */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10294B]/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[#E1E8F1] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8EDF4] px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-[#142D50]">
                  {editingDevice ? "Ubah Perangkat" : "Tambah Perangkat"}
                </h3>

                <p className="mt-1 text-sm text-[#718096]">
                  {editingDevice
                    ? "Perbarui informasi perangkat."
                    : "Daftarkan perangkat penampil digital baru."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-[#8494AA] transition hover:bg-[#F4F7FC] hover:text-[#183B69] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="device-name"
                  className="mb-2 block text-sm font-semibold text-[#263F60]"
                >
                  Nama Perangkat
                </label>

                <input
                  id="device-name"
                  type="text"
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Contoh: Smart TV Lobby"
                  required
                  maxLength={100}
                  disabled={saving}
                  className="w-full rounded-xl border border-[#DCE4EF] bg-[#F9FBFE] px-4 py-3 text-sm text-[#203A5C] outline-none transition placeholder:text-[#9AA8BA] focus:border-[#315F99] focus:bg-white focus:ring-4 focus:ring-[#315F99]/10 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="device-location"
                  className="mb-2 block text-sm font-semibold text-[#263F60]"
                >
                  Lokasi Perangkat
                </label>

                <input
                  id="device-location"
                  type="text"
                  value={lokasi}
                  onChange={(event) => setLokasi(event.target.value)}
                  placeholder="Contoh: Lantai 1 - Lobi"
                  required
                  maxLength={150}
                  disabled={saving}
                  className="w-full rounded-xl border border-[#DCE4EF] bg-[#F9FBFE] px-4 py-3 text-sm text-[#203A5C] outline-none transition placeholder:text-[#9AA8BA] focus:border-[#315F99] focus:bg-white focus:ring-4 focus:ring-[#315F99]/10 disabled:opacity-60"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-[#E8EDF4] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#DCE4EF] px-4 py-2.5 text-sm font-semibold text-[#526780] transition hover:bg-[#F4F7FC] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving || !nama.trim() || !lokasi.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#183B69] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#214D84] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : editingDevice ? (
                    "Simpan Perubahan"
                  ) : (
                    "Tambah Perangkat"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10294B]/50 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-device-title"
            className="w-full max-w-md rounded-2xl border border-[#E1E8F1] bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={24} />
            </div>

            <h3
              id="delete-device-title"
              className="mt-4 text-lg font-bold text-[#142D50]"
            >
              Hapus Perangkat?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[#718096]">
              Apakah Anda yakin ingin menghapus perangkat{" "}
              <span className="font-semibold text-[#263F60]">
                {confirmDelete.nama}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={deletingId !== null}
                className="rounded-xl border border-[#DCE4EF] px-4 py-2.5 text-sm font-semibold text-[#526780] transition hover:bg-[#F4F7FC] disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deletingId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingId !== null ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    Hapus Perangkat
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pengelolaan Konten Perangkat */}
      {managingDevice && (
        <DeviceContentManagement
          device={managingDevice}
          contents={contents}
          onClose={() => setManagingDevice(null)}
        />
      )}
    </section>
  );
}
