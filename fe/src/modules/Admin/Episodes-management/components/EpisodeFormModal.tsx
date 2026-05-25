import React, { useRef, useState } from "react";
import { toast } from "react-toastify";
import { Upload } from "lucide-react";
import { Modal } from "@/components/Modal/ModalAdmin";
import { Input } from "@/components/Input/InputAdmin";
import { Button } from "@/components/Button/ButtonAdmin";
import { Episode } from "../services/episodeAdminService";
import { uploadVideo } from "@/services/uploadAPI";

interface EpisodeFormModalProps {
  isOpen: boolean;
  isEditing: boolean;
  movieTitle: string;
  formData: Partial<Episode>;
  onClose: () => void;
  onChange: (field: keyof Episode, value: string | number) => void;
  onSave: () => void;
}

export const EpisodeFormModal: React.FC<EpisodeFormModalProps> = ({
  isOpen,
  isEditing,
  movieTitle,
  formData,
  onClose,
  onChange,
  onSave,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("video/") && !/\.(mp4|webm|mov|mkv)$/i.test(file.name)) {
      toast.error("Chỉ chấp nhận file video (mp4, webm, mov…)");
      return;
    }

    setUploading(true);
    try {
      const videoUrl = await uploadVideo(file);
      onChange("video_url", videoUrl);
      toast.success("Upload video thành công");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response
          ?.data?.message;
      const text = Array.isArray(msg) ? msg.join(", ") : msg || "Upload video thất bại";
      toast.error(text);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Sửa tập — ${movieTitle}` : `Thêm tập — ${movieTitle}`}
      size="lg"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          type="number"
          label="Số tập"
          min={1}
          value={formData.episode_no ?? ""}
          onChange={(e) => onChange("episode_no", Number(e.target.value))}
        />
        <Input
          type="text"
          label="Tiêu đề tập"
          value={formData.title ?? ""}
          onChange={(e) => onChange("title", e.target.value)}
          className="sm:col-span-1"
        />

        <div className="sm:col-span-2 space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Video
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,.mp4,.webm,.mov,.mkv"
              className="hidden"
              onChange={handleVideoFile}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} className="mr-1" />
              {uploading ? "Đang upload…" : "Chọn file & upload"}
            </Button>
            <span className="text-xs text-slate-500">
              Hoặc dán URL bên dưới (mp4 / Cloudinary)
            </span>
          </div>
          <Input
            type="url"
            label="Video URL"
            value={formData.video_url ?? ""}
            onChange={(e) => onChange("video_url", e.target.value)}
          />
          {formData.video_url?.startsWith("http") && (
            <video
              src={formData.video_url}
              controls
              className="mt-2 max-h-40 w-full rounded-lg border border-slate-200 bg-black dark:border-slate-700"
            />
          )}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={uploading}>
          Hủy
        </Button>
        <Button variant="primary" onClick={onSave} disabled={uploading}>
          {isEditing ? "Cập nhật" : "Thêm tập"}
        </Button>
      </div>
    </Modal>
  );
};
