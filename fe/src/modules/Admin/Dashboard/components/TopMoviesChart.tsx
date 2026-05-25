import React from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface TopMoviesChartProps {
  data: Array<{ id?: number; name: string; views: number; category: string }>;
}

const TopMoviesChart: React.FC<TopMoviesChartProps> = ({ data }) => {
  const navigate = useNavigate();

  const handleBarClick = (entry: any) => {
    if (entry.id) {
      navigate(`/admin/movie/${entry.id}`);
    }
  };

  return (
    <div className="col-span-full rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/80 lg:col-span-1">
      <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        Top phim xem nhiều
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
          <XAxis dataKey="name" stroke="#6b7280" className="dark:stroke-gray-400 text-xs" />
          <YAxis stroke="#6b7280" className="dark:stroke-gray-400" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #374151",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
            }}
          />
          <Bar dataKey="views" fill="#3b82f6" radius={[8, 8, 0, 0]} onClick={handleBarClick} cursor="pointer" />
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Nhấn vào cột để xem chi tiết phim
      </p>
    </div>
  );
};

export default TopMoviesChart;
