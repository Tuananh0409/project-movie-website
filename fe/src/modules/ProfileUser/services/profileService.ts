import { safeApiClient } from "@/services/axiosClient";

export const uploadAvatar = async (userId: number, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await safeApiClient.post<{ success: boolean; avatar: string }>(
    `/user/${userId}/avatar`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};
