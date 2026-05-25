export enum VIP_PACKAGES {
  MONTHLY = 30,      // 30 ngày
  QUARTERLY = 90,    // 90 ngày
  YEARLY = 365,      // 365 ngày
}

export const VIP_PACKAGE_INFO = {
  [VIP_PACKAGES.MONTHLY]: {
    name: "Gói 1 tháng",
    days: 30,
    description: "Truy cập VIP trong 30 ngày",
    price: "29,000đ",
  },
  [VIP_PACKAGES.QUARTERLY]: {
    name: "Gói 3 tháng",
    days: 90,
    description: "Truy cập VIP trong 90 ngày",
    price: "79,000đ",
  },
  [VIP_PACKAGES.YEARLY]: {
    name: "Gói 1 năm",
    days: 365,
    description: "Truy cập VIP trong 365 ngày",
    price: "199,000đ",
  },
};
