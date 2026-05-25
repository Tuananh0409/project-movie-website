import React from "react";
import { Modal } from "@/components/Modal/ModalAdmin";
import { Input } from "@/components/Input/InputAdmin";
import { Button } from "@/components/Button/ButtonAdmin";

interface CategoryFormModalProps {
  isOpen: boolean;
  isEditing: boolean;
  name: string;
  onClose: () => void;
  onChange: (name: string) => void;
  onSave: () => void;
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  isOpen,
  isEditing,
  name,
  onClose,
  onChange,
  onSave,
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={isEditing ? "Sửa thể loại" : "Thêm thể loại mới"}
  >
    <Input
      type="text"
      label="Tên thể loại"
      placeholder="VD: Hành động, Tình cảm..."
      value={name}
      onChange={(e) => onChange(e.target.value)}
      className="mb-4"
    />
    <div className="flex justify-end gap-2">
      <Button variant="secondary" onClick={onClose}>
        Hủy
      </Button>
      <Button variant="primary" onClick={onSave}>
        {isEditing ? "Cập nhật" : "Thêm"}
      </Button>
    </div>
  </Modal>
);
