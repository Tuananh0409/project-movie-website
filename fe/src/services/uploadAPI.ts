import axios from "@/core/axios";

export type UploadVideoResponse = {
  success: boolean;
  videoUrl: string;
  publicId?: string;
  duration?: number;
  bytes?: number;
};

export async function uploadVideo(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await axios.post<UploadVideoResponse>(
    "/upload/video",
    formData,
    { timeout: 600_000 }
  );

  return data.videoUrl;
}
