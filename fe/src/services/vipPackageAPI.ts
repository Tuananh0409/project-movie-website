import axios from "@/core/axios";
import { safeApiClient } from "@/services/axiosClient";

export interface VipPackage {
  id: number;
  name: string;
  days: number;
  price: number;
  description: string | null;
  savings_label: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateVipPackagePayload {
  name: string;
  days: number;
  price: number;
  description?: string | null;
  savings_label?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateVipPackagePayload = Partial<CreateVipPackagePayload>;

const vipPackageAPI = {
  /** Public — danh sách gói đang phát hành */
  listPublic: async (): Promise<VipPackage[]> => {
    const res = await safeApiClient.get<{
      success: boolean;
      packages: VipPackage[];
    }>("/vip-packages");
    const data = (res as { data?: { packages?: VipPackage[] } })?.data ?? res;
    return (data as { packages?: VipPackage[] }).packages ?? [];
  },

  /** Admin — danh sách tất cả gói */
  adminListAll: async (): Promise<VipPackage[]> => {
    const { data } = await axios.get<{
      success: boolean;
      packages: VipPackage[];
    }>("/vip-packages/admin");
    return data?.packages ?? [];
  },

  adminCreate: async (
    payload: CreateVipPackagePayload
  ): Promise<VipPackage> => {
    const { data } = await axios.post<{
      success: boolean;
      package: VipPackage;
    }>("/vip-packages/admin", payload);
    return data.package;
  },

  adminUpdate: async (
    id: number,
    payload: UpdateVipPackagePayload
  ): Promise<VipPackage> => {
    const { data } = await axios.put<{
      success: boolean;
      package: VipPackage;
    }>(`/vip-packages/admin/${id}`, payload);
    return data.package;
  },

  adminDelete: async (
    id: number
  ): Promise<{ message: string; soft_deleted: boolean }> => {
    const { data } = await axios.delete<{
      success: boolean;
      message: string;
      soft_deleted: boolean;
    }>(`/vip-packages/admin/${id}`);
    return { message: data.message, soft_deleted: data.soft_deleted };
  },
};

export default vipPackageAPI;
