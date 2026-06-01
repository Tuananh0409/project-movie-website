import apiClient from "@/core/axios";
import axios from "axios";

export type UploadVideoResponse = {
  success: boolean;
  videoUrl: string;
  publicId?: string;
  duration?: number;
  bytes?: number;
};

type UploadVideoSignatureResponse = {
  success: boolean;
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder: string;
  uploadUrl: string;
};

type CloudinaryUploadResponse = {
  secure_url: string;
  public_id: string;
  duration?: number;
  bytes?: number;
};

const DIRECT_UPLOAD_LIMIT_BYTES = 100 * 1024 * 1024;
const CHUNK_SIZE_BYTES = 20 * 1024 * 1024;

async function uploadVideoDirect(
  file: File,
  signatureData: UploadVideoSignatureResponse,
  onProgress?: (progress: number) => void
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signatureData.apiKey);
  formData.append("timestamp", String(signatureData.timestamp));
  formData.append("signature", signatureData.signature);
  formData.append("folder", signatureData.folder);

  const { data } = await axios.post<CloudinaryUploadResponse>(
    signatureData.uploadUrl,
    formData,
    {
      timeout: 3_600_000,
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        onProgress(Math.round((event.loaded / event.total) * 100));
      },
    }
  );

  onProgress?.(100);
  return data.secure_url;
}

async function uploadVideoChunked(
  file: File,
  signatureData: UploadVideoSignatureResponse,
  onProgress?: (progress: number) => void
): Promise<string> {
  const uploadId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `upload-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  let start = 0;
  let lastResponse: CloudinaryUploadResponse | null = null;

  while (start < file.size) {
    const endExclusive = Math.min(start + CHUNK_SIZE_BYTES, file.size);
    const endInclusive = endExclusive - 1;
    const chunk = file.slice(start, endExclusive);

    const formData = new FormData();
    formData.append("file", chunk);
    formData.append("api_key", signatureData.apiKey);
    formData.append("timestamp", String(signatureData.timestamp));
    formData.append("signature", signatureData.signature);
    formData.append("folder", signatureData.folder);

    const { data } = await axios.post<CloudinaryUploadResponse>(
      signatureData.uploadUrl,
      formData,
      {
        timeout: 3_600_000,
        headers: {
          "X-Unique-Upload-Id": uploadId,
          "Content-Range": `bytes ${start}-${endInclusive}/${file.size}`,
        },
        onUploadProgress: (event) => {
          if (!onProgress) return;
          const uploadedSoFar = start + event.loaded;
          onProgress(Math.min(99, Math.round((uploadedSoFar / file.size) * 100)));
        },
      }
    );

    lastResponse = data;
    start = endExclusive;
  }

  if (!lastResponse?.secure_url) {
    throw new Error("Cloudinary không trả về URL video sau khi upload");
  }

  onProgress?.(100);
  return lastResponse.secure_url;
}

export async function uploadVideo(
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> {
  const { data: signatureData } =
    await apiClient.post<UploadVideoSignatureResponse>("/upload/video-signature");
  return file.size > DIRECT_UPLOAD_LIMIT_BYTES
    ? uploadVideoChunked(file, signatureData, onProgress)
    : uploadVideoDirect(file, signatureData, onProgress);
}
