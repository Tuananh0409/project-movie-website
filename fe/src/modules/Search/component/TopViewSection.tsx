import { HorizonCard } from "@/components/Card";
import { SectionHeading } from "@/components/Section";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTopViews } from "../QueryHooks";

type FilterOption = "Ngày" | "Tuần" | "Tháng" | "Năm";

const periodMap: Record<FilterOption, "day" | "week" | "month" | "year"> = {
  Ngày: "day",
  Tuần: "week",
  Tháng: "month",
  Năm: "year",
};

const TopViewSection = () => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("Ngày");
  const { data: movies = [] } = useTopViews(periodMap[activeFilter]);

  return (
    <section className="mb-6">
      <SectionHeading
        title="Lượt xem cao"
        size="small"
        filtersSameRow
        filters={["Ngày", "Tuần", "Tháng", "Năm"]}
        activeFilter={activeFilter}
        onFilterChange={(filter: string) => setActiveFilter(filter as FilterOption)}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35 }}
          className="mb-6 flex flex-col gap-4"
        >
          {movies.map((movie) => (
            <HorizonCard
              key={movie.id}
              slug={movie.slug}
              episode={Number(movie.episodesCount ?? 0)}
              views={movie.viewsCount}
              title={movie.title}
              thumbnail={movie.img_url}
            />
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default TopViewSection;
