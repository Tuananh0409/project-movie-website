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
  const standardFileInputRef = useRef<HTMLInputElement>(null);
  const vipFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingStandard, setUploadingStandard] = useState(false);
  const [standardUploadProgress, setStandardUploadProgress] = useState(0);
  const [uploadingVip, setUploadingVip] = useState(false);
  const [vipUploadProgress, setVipUploadProgress] = useState(0);

  const getUploadErrorMessage = (err: unknown) => {
    const responseMessage =
      (err as { response?: { data?: { message?: string | string[] } } })?.response
        ?.data?.message;
    const cloudinaryMessage =
      (err as { response?: { data?: { error?: { message?: string } } } })?.response
        ?.data?.error?.message;
    const fallbackMessage =
      (err as { message?: string })?.message || "Upload video thất bại";

    return Array.isArray(responseMessage)
      ? responseMessage.join(", ")
      : responseMessage || cloudinaryMessage || fallbackMessage;
  };

  const handleVideoFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "video_url" | "video_url_vip",
    setUploading: (value: boolean) => void,
    setUploadProgress: (value: number) => void,
    successMessage: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("video/") && !/\.(mp4|webm|mov|mkv)$/i.test(file.name)) {
      toast.error("Chỉ chấp nhận file video (mp4, webm, mov…)");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    try {
      const videoUrl = await uploadVideo(file, setUploadProgress);
      onChange(field, videoUrl);
      toast.success(successMessage);
    } catch (err: unknown) {
      toast.error(getUploadErrorMessage(err));
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const renderVideoUploadSection = ({
    title,
    inputRef,
    uploading,
    uploadProgress,
    value,
    urlField,
    urlLabel,
    successMessage,
  }: {
    title: string;
    inputRef: React.RefObject<HTMLInputElement>;
    uploading: boolean;
    uploadProgress: number;
    value?: string | null;
    urlField: "video_url" | "video_url_vip";
    urlLabel: string;
    successMessage: string;
  }) => (
    <div className="space-y-2 rounded-xl border border-slate-200/80 p-4 dark:border-slate-700/80">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {title}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="video/*,.mp4,.webm,.mov,.mkv"
          className="hidden"
          onChange={(e) =>
            handleVideoFile(
              e,
              urlField,
              urlField === "video_url" ? setUploadingStandard : setUploadingVip,
              urlField === "video_url"
                ? setStandardUploadProgress
                : setVipUploadProgress,
              successMessage
            )
          }
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={14} className="mr-1" />
          {uploading ? "Đang upload…" : "Chọn file & upload"}
        </Button>
        <span className="text-xs text-slate-500">
          Hoặc dán URL bên dưới (mp4 / Cloudinary)
        </span>
      </div>
      {uploading && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Đang upload trực tiếp lên Cloudinary</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
      <Input
        type="url"
        label={urlLabel}
        value={value ?? ""}
        onChange={(e) => onChange(urlField, e.target.value)}
      />
      {value?.startsWith("http") && (
        <video
          src={value}
          controls
          className="mt-2 max-h-40 w-full rounded-lg border border-slate-200 bg-black dark:border-slate-700"
        />
      )}
    </div>
  );

  const isUploading = uploadingStandard || uploadingVip;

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
          label="Tiêu đề tập (tùy chọn)"
          value={formData.title ?? ""}
          onChange={(e) => onChange("title", e.target.value)}
          className="sm:col-span-1"
        />

        <div className="sm:col-span-2 grid gap-4">
          {renderVideoUploadSection({
            title: "Video thường",
            inputRef: standardFileInputRef,
            uploading: uploadingStandard,
            uploadProgress: standardUploadProgress,
            value: formData.video_url,
            urlField: "video_url",
            urlLabel: "Video URL",
            successMessage: "Upload video thường thành công",
          })}
          {renderVideoUploadSection({
            title: "Video VIP",
            inputRef: vipFileInputRef,
            uploading: uploadingVip,
            uploadProgress: vipUploadProgress,
            value: formData.video_url_vip,
            urlField: "video_url_vip",
            urlLabel: "Video VIP URL",
            successMessage: "Upload video VIP thành công",
          })}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={isUploading}>
          Hủy
        </Button>
        <Button variant="primary" onClick={onSave} disabled={isUploading}>
          {isEditing ? "Cập nhật" : "Thêm tập"}
        </Button>
      </div>
    </Modal>
  );
};
