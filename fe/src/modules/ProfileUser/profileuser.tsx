import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Camera,
  ChevronRight,
  Crown,
  Gem,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Receipt,
  Sparkles,
  User,
} from "lucide-react";
import { FaHome } from "react-icons/fa";
import VIPStatus from "@/components/VIPStatus/VIPStatus";
import VIPUpgradeModal, { VipModalMode } from "@/components/VIPUpgradeModal/VIPUpgradeModal";
import ChangePasswordModal from "@/components/ChangePasswordModal/ChangePasswordModal";
import vipAPI, { authAPI } from "@/services/vipAPI";
import { updateCurrentUser, logout } from "../Auth/store/authSlice";
import { RootState } from "../Auth/store/store";
import { getMediaUrl } from "@/helpers/media";
import { uploadAvatar } from "./services/profileService";
import { FollowedMoviesSection } from "./components/FollowedMoviesSection";

interface VIPStatusData {
  userId: number;
  isVip: boolean;
  isVipActive: boolean;
  vipExpiryDate: string | null;
  daysRemaining: number;
}

const ProfileUser = () => {
  const { isAuthenticated, currentUser } = useSelector(
    (state: RootState) => state.auth
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [vipModalMode, setVipModalMode] = useState<VipModalMode>("upgrade");
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [vipStatus, setVipStatus] = useState<VIPStatusData | null>(null);
  const [vipLoading, setVipLoading] = useState(true);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const fetchVipStatus = async () => {
    if (!currentUser?.id) return;
    try {
      setVipLoading(true);
      const response = await vipAPI.checkVipStatus(currentUser.id);
      const vipData = (response as { data?: VIPStatusData })?.data ?? response;
      setVipStatus(vipData as VIPStatusData);
    } catch {
      setVipStatus({
        userId: currentUser.id,
        isVip: false,
        isVipActive: false,
        vipExpiryDate: null,
        daysRemaining: 0,
      });
    } finally {
      setVipLoading(false);
    }
  };

  useEffect(() => {
    fetchVipStatus();
  }, [currentUser?.id]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && currentUser?.id) {
        fetchVipStatus();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [currentUser?.id]);

  const openVipModal = (mode: VipModalMode) => {
    setVipModalMode(mode);
    setVipModalOpen(true);
  };

  const handleAvatarSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser?.id) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh (JPG, PNG, GIF, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh tối đa 5MB");
      return;
    }

    try {
      setAvatarUploading(true);
      const result = await uploadAvatar(currentUser.id, file);
      dispatch(updateCurrentUser({ avatar: result.avatar }));
      toast.success("Cập nhật ảnh đại diện thành công!");
    } catch {
      toast.error("Không thể cập nhật ảnh đại diện");
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChangePassword = async (
    oldPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (newPassword !== confirmPassword) {
      throw new Error("Mật khẩu xác nhận không khớp");
    }
    try {
      setPasswordLoading(true);
      await authAPI.changePassword(oldPassword, newPassword);
      setPasswordModalOpen(false);
      toast.success("Đổi mật khẩu thành công!");
    } catch (error: unknown) {
      const err = error as { message?: string; response?: { data?: { message?: string } } };
      throw new Error(
        err?.response?.data?.message ||
          err?.message ||
          "Đổi mật khẩu thất bại. Kiểm tra mật khẩu cũ."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("persist:user");
    navigate("/");
  };

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="relative min-h-screen w-full bg-[rgb(3,3,43)]">
        <div className="relative z-10 mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
          <Crown className="mb-4 text-violet-400" size={48} />
          <p className="text-lg font-semibold text-white">
            Vui lòng đăng nhập để xem hồ sơ
          </p>
          <Link
            to="/login"
            className="mt-6 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white"
          >
            Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  const avatarUrl =
    getMediaUrl(currentUser.avatar) ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.username)}&background=7c3aed&color=fff&size=200`;

  const showUpgrade = vipStatus && !vipStatus.isVip;
  const showRenew = vipStatus && vipStatus.isVip;

  return (
    <div className="relative min-h-screen w-full bg-[rgb(3,3,43)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-20 top-0 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-40 w-40 rounded-full bg-fuchsia-600/8 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:max-w-5xl xl:max-w-6xl">
        <nav
          className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-slate-300 sm:text-base"
          aria-label="Breadcrumb"
        >
          <Link
            to="/"
            className="flex items-center gap-1.5 text-white transition hover:text-violet-300"
          >
            <FaHome color="#ef4444" size={14} />
            <span>Trang chủ</span>
          </Link>
          <ChevronRight size={16} className="text-slate-500" />
          <span className="font-medium text-white">Hồ sơ cá nhân</span>
        </nav>

        {/* Header + avatar */}
        <section className="overflow-hidden rounded-2xl bg-[#12122a] ring-1 ring-white/10">
          <div className="bg-gradient-to-r from-red-600/20 via-violet-600/15 to-fuchsia-600/10 px-5 py-6 sm:px-8 sm:py-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              <div className="relative shrink-0">
                <div className="h-28 w-28 overflow-hidden rounded-2xl ring-2 ring-violet-400/50 sm:h-32 sm:w-32">
                  <img
                    src={avatarUrl}
                    alt={currentUser.username}
                    className="h-full w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  disabled={avatarUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-violet-600 text-white shadow-lg ring-2 ring-[#12122a] transition hover:scale-105 disabled:opacity-60"
                  title="Đổi ảnh đại diện"
                >
                  {avatarUploading ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Camera size={16} />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={handleAvatarSelect}
                />
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <h1 className="font-oswald text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
                  {currentUser.username}
                </h1>
                <p className="mt-1 text-sm text-slate-400">{currentUser.email}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  <span className="rounded-full bg-violet-600/25 px-3 py-1 text-xs font-semibold text-violet-200 ring-1 ring-violet-500/40">
                    {currentUser.role === "admin" ? "Quản trị viên" : "Thành viên"}
                  </span>
                  {vipStatus?.isVipActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-500/40">
                      <Crown size={12} />
                      VIP
                    </span>
                  )}
                </div>
                {currentUser.role === "admin" && (
                  <button
                    type="button"
                    onClick={() => navigate("/admin")}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-violet-600/20 hover:ring-violet-400/40"
                  >
                    <LayoutDashboard size={16} />
                    Bảng điều khiển
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {/* Thông tin */}
          <div className="space-y-4 lg:col-span-2">
            <h2 className="flex items-center gap-2 font-oswald text-lg font-bold uppercase tracking-wide text-white">
              <User size={20} className="text-violet-400" />
              Thông tin tài khoản
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#12122a] p-4 ring-1 ring-white/10">
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600/20">
                  <Mail size={18} className="text-violet-300" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Email
                </p>
                <p className="mt-1 break-all text-sm font-medium text-white sm:text-base">
                  {currentUser.email}
                </p>
              </div>
              <div className="rounded-xl bg-[#12122a] p-4 ring-1 ring-white/10">
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-red-600/20">
                  <User size={18} className="text-red-300" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tên người dùng
                </p>
                <p className="mt-1 text-sm font-medium text-white sm:text-base">
                  {currentUser.username}
                </p>
              </div>
            </div>
          </div>

          {/* VIP */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 font-oswald text-lg font-bold uppercase tracking-wide text-white">
              <Gem size={20} className="text-amber-400" />
              Gói VIP
            </h2>
            <div className="rounded-2xl bg-[#12122a] p-4 ring-1 ring-amber-500/20 sm:p-5">
              {vipLoading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-16 rounded-lg bg-white/10" />
                  <div className="h-10 rounded-lg bg-white/10" />
                </div>
              ) : vipStatus ? (
                <>
                  <VIPStatus
                    isVip={vipStatus.isVip}
                    isVipActive={vipStatus.isVipActive}
                    vipExpiryDate={vipStatus.vipExpiryDate}
                    daysRemaining={vipStatus.daysRemaining}
                  />
                  <div className="mt-4 space-y-2">
                    {showUpgrade && (
                      <button
                        type="button"
                        onClick={() => openVipModal("upgrade")}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:from-amber-400 hover:to-orange-500"
                      >
                        <Sparkles size={18} />
                        Đăng ký VIP
                      </button>
                    )}
                    {showRenew && (
                      <button
                        type="button"
                        onClick={() => openVipModal("renew")}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:from-violet-500 hover:to-fuchsia-500"
                      >
                        <RefreshCw size={18} />
                        {vipStatus.isVipActive ? "Gia hạn thêm" : "Gia hạn VIP"}
                      </button>
                    )}
                  </div>
                  {showRenew && vipStatus.isVipActive && (
                    <p className="mt-3 text-center text-xs text-slate-500">
                      Ngày mới sẽ được cộng vào hạn VIP hiện tại
                    </p>
                  )}
                  {showRenew && !vipStatus.isVipActive && (
                    <p className="mt-3 text-center text-xs text-slate-500">
                      VIP đã hết hạn — gia hạn để tiếp tục sử dụng
                    </p>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>

        <FollowedMoviesSection userId={currentUser.id} />

        {/* Actions */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/payment-history"
            className="flex items-center justify-center gap-2 rounded-xl bg-white/5 py-3.5 text-sm font-bold uppercase tracking-wider text-white ring-1 ring-white/15 transition hover:bg-violet-600/15 hover:ring-violet-400/30"
          >
            <Receipt size={18} />
            Lịch sử thanh toán
          </Link>
          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-white/5 py-3.5 text-sm font-bold uppercase tracking-wider text-white ring-1 ring-white/15 transition hover:bg-violet-600/15 hover:ring-violet-400/30"
          >
            <Lock size={18} />
            Đổi mật khẩu
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600/15 py-3.5 text-sm font-bold uppercase tracking-wider text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-600/25"
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </div>

      <VIPUpgradeModal
        isOpen={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        mode={vipModalMode}
      />

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        onSubmit={handleChangePassword}
        isLoading={passwordLoading}
      />
    </div>
  );
};

export default ProfileUser;


