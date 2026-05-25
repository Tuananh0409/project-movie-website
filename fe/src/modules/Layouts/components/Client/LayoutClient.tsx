import OverlaySearch from "@/components/Search/OverlaySearch";
import { useEffect, useState } from "react";
import HeaderClient from "./HeaderClient";
import FooterClient from "./FooterClient";
import { Outlet } from "react-router-dom";
import ScrollToTop from "@/components/Scroll/ScrollToTop";




const UserLayout = () => {
  const [showSearch, setShowSearch] = useState(false)
  useEffect(() => {
    if (showSearch) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [showSearch]);
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[rgb(3,3,43)]">
      <ScrollToTop />
      <OverlaySearch
        isActive={showSearch}
        OnClose={() => setShowSearch(false)}
      />
      <HeaderClient onSearchClick={() => setShowSearch(true)} />
      <main className="flex-1">
        <Outlet />
      </main>
      <FooterClient />
    </div>
  );
};

export default UserLayout;