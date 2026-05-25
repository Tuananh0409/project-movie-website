import React, { useEffect, useState } from "react";
import { Movie } from "../types";
import { movieTypes, statuses, qualities } from "../constants";
import { Modal } from "@/components/Modal/ModalAdmin";
import { Input } from "@/components/Input/InputAdmin";
import { Select } from "@/components/Select/SelectAdmin";
import { Button } from "@/components/Button/ButtonAdmin";
import { ImagePlus, Film, Info, Settings2 } from "lucide-react";
import clsx from "clsx";
import { getFullImageUrl } from "@/modules/Admin/Dashboard/utils/imageUrl";

interface MovieFormModalProps {
  showModal: boolean;
  selectedMovie: Movie | null;
  formData: Movie;
  onClose: () => void;
  onSave: (file: File | null) => void;
  onInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => void;
  onNumberChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error: string | null;
}

const FormSection: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <section className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-700/80 dark:bg-slate-800/30">
    <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
        {icon}
      </span>
      {title}
    </h4>
    {children}
  </section>
);

export const MovieFormModal: React.FC<MovieFormModalProps> = ({
  showModal,
  selectedMovie,
  formData,
  onClose,
  onSave,
  onInputChange,
  onNumberChange,
  error,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!showModal) {
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  }, [showModal]);

  if (!showModal) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const displayImage = previewUrl || (formData.img_url ? getFullImageUrl(formData.img_url) : null);

  const handleSubmit = () => {
    onSave(selectedFile);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  return (
    <Modal
      isOpen={showModal}
      onClose={onClose}
      title={selectedMovie ? "Chỉnh sửa phim" : "Thêm phim mới"}
      size="xl"
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </div>
        )}

        <FormSection title="Thông tin cơ bản" icon={<Film size={16} />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              type="text"
              name="title"
              label="Tiêu đề"
              placeholder="Nhập tiêu đề phim"
              value={formData.title}
              onChange={onInputChange}
            />
            <Input
              type="text"
              name="original_title"
              label="Tiêu đề gốc"
              placeholder="Original title"
              value={formData.original_title}
              onChange={onInputChange}
            />
          </div>
          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mô tả
            </label>
            <textarea
              name="description"
              placeholder="Mô tả nội dung phim..."
              value={formData.description}
              onChange={onInputChange}
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white"
            />
          </div>
        </FormSection>

        <div className="grid gap-5 lg:grid-cols-2">
          <FormSection title="Chi tiết phát hành" icon={<Info size={16} />}>
            <div className="space-y-4">
              <Input
                type="date"
                name="release_date"
                label="Ngày phát hành"
                value={
                  formData.release_date
                    ? new Date(formData.release_date).toISOString().split("T")[0]
                    : ""
                }
                onChange={onInputChange}
              />
              <Select
                name="type"
                label="Loại phim"
                value={formData.type}
                onChange={onInputChange}
                options={[
                  { value: "", label: "Chọn loại" },
                  ...movieTypes.map((t) => ({ value: t, label: t })),
                ]}
              />
              <Select
                name="status"
                label="Trạng thái"
                value={formData.status}
                onChange={onInputChange}
                options={[
                  { value: "", label: "Chọn trạng thái" },
                  ...statuses.map((s) => ({ value: s, label: s })),
                ]}
              />
              <Input
                type="text"
                name="studio"
                label="Studio"
                placeholder="Tên studio"
                value={formData.studio}
                onChange={onInputChange}
              />
            </div>
          </FormSection>

          <FormSection title="Hình ảnh & chất lượng" icon={<Settings2 size={16} />}>
            <label
              className={clsx(
                "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition",
                "border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-600 dark:hover:border-indigo-500 dark:hover:bg-indigo-500/5"
              )}
            >
              <ImagePlus size={28} className="mb-2 text-slate-400" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {selectedFile ? selectedFile.name : "Chọn ảnh poster"}
              </span>
              <span className="mt-1 text-xs text-slate-400">PNG, JPG tối đa 5MB</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {displayImage && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <img
                  src={displayImage}
                  alt="Preview"
                  className="h-40 w-full object-cover"
                />
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                type="text"
                name="duration"
                label="Thời lượng"
                placeholder="VD: 2h 30m"
                value={formData.duration}
                onChange={onInputChange}
              />
              <Select
                name="quality"
                label="Chất lượng"
                value={formData.quality}
                onChange={onInputChange}
                options={[
                  { value: "", label: "Chọn chất lượng" },
                  ...qualities.map((q) => ({ value: q, label: q })),
                ]}
              />
              <Input
                type="number"
                name="rating"
                label="Đánh giá (0–10)"
                min={0}
                max={10}
                step={0.1}
                value={formData.rating}
                onChange={onNumberChange}
                className="sm:col-span-2"
              />
            </div>
          </FormSection>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <Button variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {selectedMovie ? "Cập nhật phim" : "Tạo phim"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
