"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Image as ImageIcon,
  Video,
  FileText,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import {
  createTextContent,
  deleteContent,
  getContentUrl,
  updateContent,
  uploadContent,
  type Content,
} from "@/lib/api";

type ContentManagementProps = {
  contents: Content[];
  setContents: React.Dispatch<React.SetStateAction<Content[]>>;
  loading: boolean;
  onRefresh: () => void;
};

type ContentType = "image" | "video" | "text";

export default function ContentManagement({
  contents,
  setContents,
  loading,
  onRefresh,
}: ContentManagementProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Content | null>(null);

  const [judul, setJudul] = useState("");
  const [tipe, setTipe] = useState<ContentType>("image");
  const [textContent, setTextContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Mengambil URL sementara untuk pratinjau media.
  useEffect(() => {
    let active = true;

    async function loadPreviewUrls() {
      const token = sessionStorage.getItem("admin_token");

      if (!token) return;

      const mediaContents = contents.filter(
        (content) =>
          (content.tipe === "image" || content.tipe === "video") &&
          content.storage_path
      );

      const entries = await Promise.all(
        mediaContents.map(async (content) => {
          try {
            const result = await getContentUrl(token, content.id);
            return [content.id, result.url] as const;
          } catch {
            return null;
          }
        })
      );

      if (!active) return;

      const urls: Record<string, string> = {};

      entries.forEach((entry) => {
        if (entry) {
          urls[entry[0]] = entry[1];
        }
      });

      setPreviewUrls(urls);
    }

    void loadPreviewUrls();

    return () => {
      active = false;
    };
  }, [contents]);

  function resetForm() {
    setJudul("");
    setTipe("image");
    setTextContent("");
    setSelectedFile(null);
    setEditingContent(null);
  }

  function openCreateModal() {
    resetForm();
    setModalOpen(true);
  }

  function openEditModal(content: Content) {
    resetForm();

    setEditingContent(content);
    setJudul(content.judul);
    setTipe(content.tipe);

    if (content.tipe === "text") {
      setTextContent(
        typeof content.payload?.text === "string"
          ? content.payload.text
          : ""
      );
    }

    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    resetForm();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi masuk tidak ditemukan. Silakan masuk kembali.");
      return;
    }

    if (!judul.trim()) {
      toast.error("Judul konten wajib diisi.");
      return;
    }

    if (!editingContent && tipe !== "text" && !selectedFile) {
      toast.error("Silakan pilih berkas yang akan diunggah.");
      return;
    }

    if (tipe === "text" && !textContent.trim()) {
      toast.error("Isi konten teks wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      if (editingContent) {
        const updatedContent = await updateContent(
          token,
          editingContent.id,
          tipe === "text"
            ? {
                judul: judul.trim(),
                payload: {
                  text: textContent.trim(),
                },
              }
            : {
                judul: judul.trim(),
              }
        );

        setContents((current) =>
          current.map((item) =>
            item.id === updatedContent.id ? updatedContent : item
          )
        );

        toast.success("Konten berhasil diperbarui.");
      } else if (tipe === "text") {
        const newContent = await createTextContent(token, {
          judul: judul.trim(),
          tipe: "text",
          payload: {
            text: textContent.trim(),
          },
        });

        setContents((current) => [newContent, ...current]);

        toast.success("Konten teks berhasil ditambahkan.");
      } else if (selectedFile) {
        const newContent = await uploadContent(
          token,
          judul.trim(),
          selectedFile
        );

        setContents((current) => [newContent, ...current]);

        toast.success(
          tipe === "image"
            ? "Gambar berhasil diunggah."
            : "Video berhasil diunggah."
        );
      }

      setModalOpen(false);
      resetForm();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal menyimpan konten. Silakan periksa kembali data dan koneksi Anda.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;

    const content = confirmDelete;
    const token = sessionStorage.getItem("admin_token");

    if (!token) {
      toast.error("Sesi masuk tidak ditemukan. Silakan masuk kembali.");
      setConfirmDelete(null);
      return;
    }

    setDeletingId(content.id);

    try {
      await deleteContent(token, content.id);

      setContents((current) =>
        current.filter((item) => item.id !== content.id)
      );

      setPreviewUrls((current) => {
        const updated = { ...current };
        delete updated[content.id];
        return updated;
      });

      setConfirmDelete(null);
      toast.success("Konten berhasil dihapus.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal menghapus konten. Silakan coba kembali.";

      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  }

  function getContentIcon(contentType: ContentType) {
    if (contentType === "image") return <ImageIcon size={18} />;
    if (contentType === "video") return <Video size={18} />;
    return <FileText size={18} />;
  }

  function getContentTypeLabel(contentType: ContentType) {
    if (contentType === "image") return "Gambar";
    if (contentType === "video") return "Video";
    return "Teks";
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#10294B]">
              Pengelolaan Konten
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Kelola gambar, video, dan teks untuk ditampilkan pada perangkat
              signage.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#183B69] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#10294B]"
            >
              <Plus size={17} />
              Tambah Konten
            </button>
          </div>
        </div>

        {/* Content list */}
        <div className="p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <RefreshCw size={25} className="animate-spin text-[#183B69]" />
              <p className="mt-3 text-sm text-slate-500">
                Memuat data konten...
              </p>
            </div>
          ) : contents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FileText size={30} />
              </div>
              <p className="font-medium text-[#10294B]">Belum ada konten</p>
              <p className="mt-1 text-sm text-slate-500">
                Tambahkan gambar, video, atau teks untuk memulai.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {contents.map((content) => (
                <article
                  key={content.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-300 hover:shadow-sm"
                >
                  {/* Preview */}
                  <div className="flex aspect-video items-center justify-center overflow-hidden bg-slate-100">
                    {content.tipe === "image" && previewUrls[content.id] ? (
                      <img
                        src={previewUrls[content.id]}
                        alt={content.judul}
                        className="h-full w-full object-contain"
                      />
                    ) : content.tipe === "video" &&
                      previewUrls[content.id] ? (
                      <video
                        src={previewUrls[content.id]}
                        controls
                        className="h-full w-full object-contain"
                      />
                    ) : content.tipe === "text" ? (
                      <div className="max-h-full w-full overflow-hidden p-5 text-center">
                        <FileText
                          size={28}
                          className="mx-auto mb-2 text-slate-400"
                        />
                        <p className="line-clamp-4 whitespace-pre-wrap break-words text-sm text-slate-700">
                          {typeof content.payload?.text === "string"
                            ? content.payload.text
                            : "Tidak ada isi teks."}
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        {getContentIcon(content.tipe)}
                        <span className="text-xs">
                          Pratinjau tidak tersedia
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content information */}
                  <div className="p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#10294B]">
                          {content.judul}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(content.created_at)}
                        </p>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {getContentIcon(content.tipe)}
                        {getContentTypeLabel(content.tipe)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(content)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <Pencil size={15} />
                        Ubah
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDelete(content)}
                        disabled={deletingId === content.id}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        {deletingId === content.id
                          ? "Menghapus..."
                          : "Hapus"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal tambah dan ubah konten */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10294B]/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#10294B]">
                  {editingContent ? "Ubah Konten" : "Tambah Konten"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {editingContent
                    ? "Perbarui informasi konten."
                    : "Tambahkan konten baru ke sistem signage."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="content-title"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Judul Konten
                </label>

                <input
                  id="content-title"
                  type="text"
                  value={judul}
                  onChange={(event) => setJudul(event.target.value)}
                  maxLength={200}
                  required
                  placeholder="Masukkan judul konten"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#183B69] focus:ring-2 focus:ring-[#183B69]/10"
                />
              </div>

              {!editingContent && (
                <div>
                  <label
                    htmlFor="content-type"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Jenis Konten
                  </label>

                  <select
                    id="content-type"
                    value={tipe}
                    onChange={(event) => {
                      setTipe(event.target.value as ContentType);
                      setSelectedFile(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#183B69] focus:ring-2 focus:ring-[#183B69]/10"
                  >
                    <option value="image">Gambar</option>
                    <option value="video">Video</option>
                    <option value="text">Teks</option>
                  </select>
                </div>
              )}

              {tipe === "text" ? (
                <div>
                  <label
                    htmlFor="content-text"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Isi Konten
                  </label>

                  <textarea
                    id="content-text"
                    value={textContent}
                    onChange={(event) => setTextContent(event.target.value)}
                    rows={5}
                    required
                    placeholder="Masukkan teks yang akan ditampilkan pada perangkat signage..."
                    className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#183B69] focus:ring-2 focus:ring-[#183B69]/10"
                  />
                </div>
              ) : !editingContent ? (
                <div>
                  <label
                    htmlFor="content-file"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Berkas {tipe === "image" ? "Gambar" : "Video"}
                  </label>

                  <label
                    htmlFor="content-file"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-center transition hover:border-[#183B69] hover:bg-slate-50"
                  >
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#183B69]">
                      <Upload size={24} />
                    </div>

                    <span className="text-sm font-medium text-slate-700">
                      {selectedFile
                        ? selectedFile.name
                        : "Klik untuk memilih berkas"}
                    </span>

                    <span className="mt-1 text-xs text-slate-500">
                      {tipe === "image"
                        ? "JPEG, PNG, WEBP, atau GIF"
                        : "MP4, WEBM, atau MOV"}
                    </span>
                  </label>

                  <input
                    id="content-file"
                    type="file"
                    accept={
                      tipe === "image"
                        ? "image/jpeg,image/png,image/webp,image/gif"
                        : "video/mp4,video/webm,video/quicktime"
                    }
                    onChange={(event) =>
                      setSelectedFile(event.target.files?.[0] ?? null)
                    }
                    className="sr-only"
                  />
                </div>
              ) : (
                <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                  Berkas media tidak diganti. Hanya judul konten yang dapat
                  diperbarui.
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#183B69] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#10294B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingContent
                      ? "Simpan Perubahan"
                      : "Tambah Konten"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal konfirmasi hapus */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10294B]/50 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-content-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle size={23} />
              </div>

              <div className="min-w-0">
                <h3
                  id="delete-content-title"
                  className="text-lg font-semibold text-[#10294B]"
                >
                  Hapus Konten?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Apakah Anda yakin ingin menghapus konten{" "}
                  <span className="font-semibold text-slate-800">
                    &quot;{confirmDelete.judul}&quot;
                  </span>
                  ? Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={deletingId !== null}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deletingId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={15} />
                {deletingId !== null ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
