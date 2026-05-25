import { darkThemeColors, themeColor } from "@/configs";
import { pathRoutes } from "@/constants";
import { useConfigAppStore } from "@/hooks";
import { AnyElement } from "@/types";
import { ConfigProvider, Layout } from "antd";
import { FC, useEffect, useMemo } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/modules/Auth/store/store";
import { ThemeProvider } from "styled-components";
import { Sidebar } from "@/components/Sidebar/SidebarAdmin";
import { AdminTopbar } from "@/components/Headers/AdminTopbar";
import { logout } from "@/modules/Auth/store/authSlice";
import { ThemModeEnum, useThemModeStore } from "./hooks/useTheme";
import clsx from "clsx";

const { Content } = Layout;

const MainLayout: FC = () => {
  const { themeMode } = useThemModeStore();
  const { collapsed, setCollapsed } = useConfigAppStore();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    window.addEventListener("vite:preloadError", () => {
      window.location.reload();
    });
    return () => {
      window.removeEventListener("vite:preloadError", () => {
        window.location.reload();
      });
    };
  }, []);

  const themColor = useMemo(() => {
    return themeMode === ThemModeEnum.dark
      ? (darkThemeColors as AnyElement)
      : (themeColor as AnyElement);
  }, [themeMode]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const handleToggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  if (!isAuthenticated) {
    return <Navigate to={pathRoutes.login} replace={true} />;
  }

  return (
    <ThemeProvider theme={themColor}>
      <ConfigProvider theme={themColor}>
        <div
          className={clsx(
            "min-h-screen bg-slate-50 dark:bg-slate-950",
            themeMode === ThemModeEnum.dark && "dark"
          )}
        >
          <Sidebar
            onLogout={handleLogout}
            onToggle={handleToggleSidebar}
            collapsed={collapsed}
          />

          <div
            className={clsx(
              "flex min-h-screen flex-col transition-all duration-300 ease-in-out",
              collapsed ? "pl-[72px]" : "pl-64"
            )}
          >
            <AdminTopbar collapsed={collapsed} />
            <Layout className="flex flex-1 flex-col bg-transparent">
              <Content className="flex-1 overflow-auto">
                <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
                  <Outlet />
                </div>
              </Content>
            </Layout>
          </div>
        </div>
      </ConfigProvider>
    </ThemeProvider>
  );
};

export default MainLayout;
