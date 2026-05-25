import React from "react";
import { Modal } from "@/components/Modal/ModalAdmin";
import { Button } from "@/components/Button/ButtonAdmin";
import { AdminLoading } from "@/components/Admin";
import type { Category } from "../services/categoryAdminService";

interface MovieCategoryModalProps {
  isOpen: boolean;
  movieTitle: string;
  categories: Category[];
  selectedIds: number[];
  loading: boolean;
  saving: boolean;
  onClose: () => void;
  onToggle: (categoryId: number) => void;
  onSave: () => void;
}

export const MovieCategoryModal: React.FC<MovieCategoryModalProps> = ({
  isOpen,
  movieTitle,
  categories,
  selectedIds,
  loading,
  saving,
  onClose,
  onToggle,
  onSave,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={`Gán thể loại: ${movieTitle}`}
    size="md"
  >
    {loading ? (
      <AdminLoading message="Đang tải thể loại của phim..." />
    ) : (
      <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
        {categories.map((cat) => (
          <label
            key={cat.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(cat.id)}
              onChange={() => onToggle(cat.id)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {cat.name}
            </span>
          </label>
        ))}
        {categories.length === 0 && (
          <p className="py-4 text-center text-sm text-slate-500">
            Chưa có thể loại nào. Hãy thêm thể loại trước.
          </p>
        )}
      </div>
    )}
    <div className="mt-4 flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
      <Button variant="secondary" onClick={onClose} disabled={saving}>
        Hủy
      </Button>
      <Button variant="primary" onClick={onSave} disabled={saving || loading}>
        {saving ? "Đang lưu..." : "Cập nhật"}
      </Button>
    </div>
  </Modal>
);
