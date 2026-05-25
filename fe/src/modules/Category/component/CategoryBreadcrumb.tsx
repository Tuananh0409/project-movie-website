import { ChevronRight } from "lucide-react";
import { FaHome } from "react-icons/fa";
import { Link } from "react-router-dom"
import { useParams } from "react-router-dom";
import { useCategories } from "../QueryHooks";

const specialTitleMap: Record<string, string> = {
  anime: "Phim thịnh hành",
  "china-3d": "Phim phổ biến",
  "add-recently": "Phim mới thêm",
  trending: "Phim thịnh hành",
  popular: "Phim phổ biến",
};

const CategoryBreadcrum = () => {
    const { slug } = useParams();
    const { data: categories = [] } = useCategories();

    const categoryName =
        specialTitleMap[slug || ""] ||
        categories.find((category) => category.slug === slug)?.name ||
        slug;

    return (
        <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-300" aria-label="Breadcrumb">
            <Link to="/" className="flex items-center gap-1.5 text-white transition hover:text-violet-300">
                <FaHome color="#ef4444" className="shrink-0" size={12} />
                <span>Trang chủ</span>
            </Link>
            <ChevronRight size={13} className="shrink-0 text-slate-500" />
            <span className="text-slate-400">Thể loại</span>
            <ChevronRight size={13} className="shrink-0 text-slate-500" />
            <span className="font-medium text-white">{categoryName}</span>
        </nav>
    );
}

export default CategoryBreadcrum