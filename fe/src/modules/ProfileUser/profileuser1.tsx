import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../Auth/store/store";
import { logout } from "../Auth/store/authSlice";
import { Link, useNavigate } from "react-router-dom";
import VIPStatus from "@/components/VIPStatus/VIPStatus";
import VIPUpgradeModal, { VipModalMode } from "@/components/VIPUpgradeModal/VIPUpgradeModal";
import ChangePasswordModal from "@/components/ChangePasswordModal/ChangePasswordModal";
import vipAPI from "@/services/vipAPI";
import { authAPI } from "@/services/vipAPI";
import { Mail, User, Lock, Gem, Zap, LogOut, BarChart3, RefreshCw } from "lucide-react";

interface VIPStatusData {
  userId: number;
  isVip: boolean;
  isVipActive: boolean;
  vipExpiryDate: string | null;
  daysRemaining: number;
}

const ProfileUser: React.FC = () => {
  const { isAuthenticated, currentUser } = useSelector(
    (state: RootState) => state.auth
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [vipModalMode, setVipModalMode] = useState<VipModalMode>("upgrade");
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [vipStatus, setVipStatus] = useState<VIPStatusData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  const openVipModal = (mode: VipModalMode) => {
    setVipModalMode(mode);
    setVipModalOpen(true);
  };

  useEffect(() => {
    if (currentUser?.id) {
      console.log("🔍 Fetching VIP status for user:", currentUser.id);
      fetchVipStatus();
    } else {
      console.warn("⚠️ currentUser.id is missing:", currentUser);
    }
  }, [currentUser]);

  const fetchVipStatus = async () => {
    try {
      setIsLoading(true);
      const response = await vipAPI.checkVipStatus(currentUser!.id);
      console.log("VIP Status Response:", response);
      const vipData = response?.data || response;
      setVipStatus(vipData as VIPStatusData);
    } catch (error) {
      console.error("Error fetching VIP status:", error);
      setVipStatus({
        userId: currentUser!.id,
        isVip: false,
        isVipActive: false,
        vipExpiryDate: null,
        daysRemaining: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (
    oldPassword: string,
    newPassword: string
  ) => {
    try {
      setChangePasswordLoading(true);
      console.log("🔐 Gọi API change password...");
      const response = await authAPI.changePassword(oldPassword, newPassword);
      console.log("✅ Change password response:", response);
      setIsChangePasswordModalOpen(false);
      alert("Đổi mật khẩu thành công!");
    } catch (error: any) {
      console.error("❌ Change password error:", error);
      const errorMessage = 
        error?.response?.data?.message || 
        error?.message || 
        "Đổi mật khẩu thất bại. Vui lòng kiểm tra mật khẩu cũ!";
      throw new Error(errorMessage);
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("persist:user");
    navigate("/");
  };

  if (!isAuthenticated || !currentUser) {
    return (
      <div>
        <div className="min-h-screen bg-gradient-to-br from-[#0B0C2A] via-[#1a1b3d] to-[#0B0C2A] flex items-center justify-center text-white px-4">
          <div className="text-center">
            <p className="text-4xl mb-4">🚀</p>
            <p className="text-xl font-semibold">Vui lòng đăng nhập để xem hồ sơ của bạn</p>
          </div>
        </div>
      </div>
    );
  }

  const showUpgrade = vipStatus && !vipStatus.isVip;
  const showRenew = vipStatus && vipStatus.isVip;

  return (
    <div>
      <div className="border-b border-white/10 bg-[rgb(3,3,43)] px-4 py-3">
        <nav className="mx-auto flex max-w-3xl items-center gap-2 text-sm text-slate-400">
          <Link to="/" className="hover:text-white">
            Trang chủ
          </Link>
          <span>/</span>
          <span className="text-white">Hồ sơ</span>
        </nav>
      </div>
      <div className="min-h-screen bg-gradient-to-br from-[#0B0C2A] via-[#1a1b3d] to-[#0B0C2A] py-6 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header Section with Avatar */}
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl"></div>
            <div className="relative bg-[#070720]/80 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 text-white">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-75 blur-lg"></div>
                    <div className="relative w-24 h-24 rounded-full border-3 border-blue-400 overflow-hidden shadow-lg">
                      <img
                        src={`https://ui-avatars.com/api/?name=${currentUser.username}&background=0D8ABC&color=fff&size=96`}
                        alt="User Avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* User Info */}
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-2xl font-bold mb-1">{currentUser.username}</h1>
                  <p className="text-gray-400 text-sm mb-3 flex items-center gap-2 justify-center md:justify-start">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
                    Online
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="px-3 py-1 bg-blue-500/20 border border-blue-500/50 rounded-full text-xs font-semibold">
                      {currentUser.role === 'admin' ? '👑 Admin' : '👤 User'}
                    </span>
                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => navigate("/admin")}
                        className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full text-xs font-semibold hover:shadow-lg transition flex items-center gap-1"
                      >
                        <BarChart3 size={14} />
                        Dashboard
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {/* Account Information */}
            <div className="md:col-span-2 space-y-3">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 size={20} className="text-blue-400" />
                Thông tin tài khoản
              </h2>
              
              {/* Email Card */}
              <div className="bg-[#070720]/80 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4 hover:border-blue-500/50 transition duration-300 hover:shadow-lg hover:shadow-blue-500/10 text-white group">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/30 transition flex-shrink-0">
                    <Mail size={18} className="text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Email</p>
                    <p className="text-sm font-semibold mt-1 break-all">{currentUser.email}</p>
                  </div>
                </div>
              </div>

              {/* Username Card */}
              <div className="bg-[#070720]/80 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4 hover:border-purple-500/50 transition duration-300 hover:shadow-lg hover:shadow-purple-500/10 text-white group">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition flex-shrink-0">
                    <User size={18} className="text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Username</p>
                    <p className="text-sm font-semibold mt-1">{currentUser.username}</p>
                  </div>
                </div>
              </div>

              {/* Role Card */}
              <div className="bg-[#070720]/80 backdrop-blur-sm border border-gray-700/50 rounded-xl p-4 hover:border-amber-500/50 transition duration-300 hover:shadow-lg hover:shadow-amber-500/10 text-white group">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center group-hover:bg-amber-500/30 transition flex-shrink-0">
                    <Lock size={18} className="text-amber-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Vai trò</p>
                    <p className="text-sm font-semibold mt-1 capitalize">{currentUser.role}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VIP Status Card */}
            <div className="md:col-span-1">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Gem size={20} className="text-yellow-400" />
                VIP Status
              </h2>
              <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-sm border border-yellow-500/30 rounded-xl p-4 text-white">
                {vipStatus && !isLoading ? (
                  <VIPStatus
                    isVip={vipStatus.isVip}
                    isVipActive={vipStatus.isVipActive}
                    vipExpiryDate={vipStatus.vipExpiryDate}
                    daysRemaining={vipStatus.daysRemaining}
                  />
                ) : (
                  <div className="animate-pulse space-y-2">
                    <div className="h-3 bg-gray-700 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* VIP Upgrade Button */}
            {showUpgrade && (
              <button
                type="button"
                onClick={() => openVipModal("upgrade")}
                className="group relative overflow-hidden rounded-xl p-4 text-white font-semibold text-sm transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-600 group-hover:from-yellow-600 group-hover:to-orange-700 transition duration-300"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-yellow-500 opacity-0 group-hover:opacity-100 transition duration-300"></div>
                <div className="relative flex items-center justify-center gap-2">
                  <Zap size={18} />
                  <span>Nâng cấp VIP</span>
                </div>
              </button>
            )}

            {showRenew && (
              <button
                type="button"
                onClick={() => openVipModal("renew")}
                className="group relative overflow-hidden rounded-xl p-4 text-white font-semibold text-sm transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-fuchsia-600 group-hover:from-violet-500 group-hover:to-fuchsia-500 transition duration-300" />
                <div className="relative flex items-center justify-center gap-2">
                  <RefreshCw size={18} />
                  <span>{vipStatus?.isVipActive ? "Gia hạn thêm" : "Gia hạn VIP"}</span>
                </div>
              </button>
            )}

            {/* Change Password Button */}
            <button
              onClick={() => setIsChangePasswordModalOpen(true)}
              disabled={changePasswordLoading}
              className="group relative overflow-hidden rounded-xl p-4 text-white font-semibold text-sm transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 group-hover:from-blue-600 group-hover:to-indigo-700 transition duration-300"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-blue-500 opacity-0 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative flex items-center justify-center gap-2">
                <Lock size={18} />
                <span>{changePasswordLoading ? 'Đang xử lý...' : 'Đổi MK'}</span>
              </div>
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="group relative overflow-hidden rounded-xl p-4 text-white font-semibold text-sm transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-pink-600 group-hover:from-red-700 group-hover:to-pink-700 transition duration-300"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-red-600 opacity-0 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative flex items-center justify-center gap-2">
                <LogOut size={18} />
                <span>Đăng xuất</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <VIPUpgradeModal
        isOpen={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        mode={vipModalMode}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
        onSubmit={handleChangePassword}
        isLoading={changePasswordLoading}
      />
    </div>
  );
};

export default ProfileUser;
