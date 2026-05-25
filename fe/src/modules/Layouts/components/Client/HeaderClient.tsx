import { SiteHeader } from "@/components/SiteLayout";

interface HeaderLayoutProps {
  onSearchClick: () => void;
}

/** @deprecated Dùng SiteHeader — giữ export cho LayoutClient */
const HeaderClient = ({ onSearchClick }: HeaderLayoutProps) => (
  <SiteHeader onSearchClick={onSearchClick} />
);

export default HeaderClient;
