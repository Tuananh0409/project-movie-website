import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  AdminBadge,
  AdminCard,
  AdminEmptyState,
  AdminLoading,
  AdminPageHeader,
} from "@/components/Admin";
import { Button } from "@/components/Button/ButtonAdmin";
import { Table } from "@/components/Table/TableAdmin";
import { TableRow } from "@/components/Table/TableRowAdmin";
import vipPackageAPI, {
  type CreateVipPackagePayload,
  type VipPackage,
} from "@/services/vipPackageAPI";

type FormState = {
  name: string;
  days: string;
  price: string;
  description: string;
  savings_label: string;
  is_active: boolean;
  sort_order: string;
};

const emptyForm: FormState = {
  name: "",
  days: "30",
  price: "29000",
  description: "",
  savings_label: "",
  is_active: true,
  sort_order: "0",
};

function formatPrice(value: number): string {
  return `${Number(value).toLocaleString("vi-VN")}đ`;
}

const AdminVipPackages = () => {
  const [packages, setPackages] = useState<VipPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      const list = await vipPackageAPI.adminListAll();
      setPackages(list);
    } catch {
      toast.error("Không tải được danh sách gói VIP");
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (pkg: VipPackage) => {
    setEditingId(pkg.id);
    setForm({
      name: pkg.name,
      days: String(pkg.days),
      price: String(pkg.price),
      description: pkg.description ?? "",
      savings_label: pkg.savings_label ?? "",
      is_active: pkg.is_active,
      sort_order: String(pkg.sort_order ?? 0),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
  };

  const buildPayload = (): CreateVipPackagePayload | null => {
    const days = Number.parseInt(form.days, 10);
    const price = Number.parseFloat(form.price);
    const sortOrder = Number.parseInt(form.sort_order || "0", 10);

    if (!form.name.trim()) {
      toast.error("Vui lòng nhập tên gói");
      return null;
    }
    if (!Number.isInteger(days) || days < 1) {
      toast.error("Số ngày phải là số nguyên >= 1");
      return null;
    }
    if (Number.isNaN(price) || price < 0) {
      toast.error("Giá phải là số >= 0");
      return null;
    }

    return {
      name: form.name.trim(),
      days,
      price,
      description: form.description.trim() || null,
      savings_label: form.savings_label.trim() || null,
      is_active: form.is_active,
      sort_order: Number.isNaN(sortOrder) ? 0 : sortOrder,
    };
  };

  const handleSubmit = async () => {
    const payload = buildPayload();
    if (!payload) return;

    try {
      setSaving(true);
      if (editingId) {
        await vipPackageAPI.adminUpdate(editingId, payload);
        toast.success("Cập nhật gói VIP thành công");
      } else {
        await vipPackageAPI.adminCreate(payload);
        toast.success("Thêm gói VIP thành công");
      }
      setModalOpen(false);
      setEditingId(null);
      await fetchPackages();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? (err as { message?: string })?.message;
      toast.error(message || "Lưu gói thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (pkg: VipPackage) => {
    try {
      setActingId(pkg.id);
      await vipPackageAPI.adminUpdate(pkg.id, { is_active: !pkg.is_active });
      toast.success(
        pkg.is_active ? "Đã ngưng phát hành gói" : "Đã kích hoạt lại gói"
      );
      await fetchPackages();
    } catch {
      toast.error("Cập nhật trạng thái thất bại");
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async (pkg: VipPackage) => {
    if (
      !window.confirm(
        `Xoá gói "${pkg.name}"?\nNếu đã có đơn, gói sẽ chỉ bị ngưng phát hành (không xoá hẳn).`
      )
    ) {
      return;
    }
    try {
      setActingId(pkg.id);
      const result = await vipPackageAPI.adminDelete(pkg.id);
      toast.success(result.message);
      await fetchPackages();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? (err as { message?: string })?.message;
      toast.error(message || "Xoá thất bại");
    } finally {
      setActingId(null);
    }
  };

  const moveSort = async (pkg: VipPackage, delta: number) => {
    try {
      setActingId(pkg.id);
      await vipPackageAPI.adminUpdate(pkg.id, {
        sort_order: (pkg.sort_order ?? 0) + delta,
      });
      await fetchPackages();
    } catch {
      toast.error("Đổi thứ tự thất bại");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý gói VIP"
        description="Thêm / sửa / ngưng phát hành các gói VIP. Đơn đã tạo vẫn giữ snapshot giá và tên cũ."
        action={
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} className="mr-2 inline" />
            Thêm gói
          </Button>
        }
      />

      {loading ? (
        <AdminLoading message="Đang tải gói VIP..." />
      ) : packages.length === 0 ? (
        <AdminEmptyState
          icon={<Sparkles size={48} strokeWidth={1.5} />}
          title="Chưa có gói VIP"
          description='Bấm "Thêm gói" để tạo gói đầu tiên.'
        />
      ) : (
        <AdminCard className="overflow-hidden p-0">
          <Table
            headers={[
              "#",
              "Tên gói",
              "Số ngày",
              "Giá",
              "Nhãn ưu đãi",
              "Trạng thái",
              "Thao tác",
            ]}
          >
            {packages.map((pkg) => (
              <TableRow key={pkg.id}>
                <td className="px-6 py-3 text-sm text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <span className="font-mono">{pkg.sort_order ?? 0}</span>
                    <div className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => moveSort(pkg, -1)}
                        disabled={actingId === pkg.id}
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                        aria-label="Lên"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSort(pkg, 1)}
                        disabled={actingId === pkg.id}
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                        aria-label="Xuống"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {pkg.name}
                  </p>
                  {pkg.description && (
                    <p className="mt-0.5 line-clamp-1 max-w-[260px] text-xs text-slate-500">
                      {pkg.description}
                    </p>
                  )}
                </td>
                <td className="px-6 py-3 font-mono text-slate-700 dark:text-slate-300">
                  {pkg.days} ngày
                </td>
                <td className="px-6 py-3 font-semibold text-amber-700 dark:text-amber-400">
                  {formatPrice(pkg.price)}
                </td>
                <td className="px-6 py-3">
                  {pkg.savings_label ? (
                    <AdminBadge variant="danger">{pkg.savings_label}</AdminBadge>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
                <td className="px-6 py-3">
                  {pkg.is_active ? (
                    <AdminBadge variant="success">Đang phát hành</AdminBadge>
                  ) : (
                    <AdminBadge variant="default">Đã ngưng</AdminBadge>
                  )}
                </td>
                <td className="px-6 py-3">
                  <div className="flex flex-wrap gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(pkg)}
                      disabled={actingId === pkg.id}
                      aria-label="Sửa"
                    >
                      <Pencil size={12} />
                    </Button>
                    <Button
                      variant={pkg.is_active ? "secondary" : "primary"}
                      size="sm"
                      onClick={() => handleToggleActive(pkg)}
                      disabled={actingId === pkg.id}
                      aria-label={pkg.is_active ? "Ngưng" : "Kích hoạt"}
                      title={pkg.is_active ? "Ngưng phát hành" : "Kích hoạt lại"}
                    >
                      {pkg.is_active ? <EyeOff size={12} /> : <Eye size={12} />}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(pkg)}
                      disabled={actingId === pkg.id}
                      aria-label="Xoá"
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                </td>
              </TableRow>
            ))}
          </Table>
        </AdminCard>
      )}

      {modalOpen && (
        <VipPackageFormModal
          isEditing={editingId !== null}
          form={form}
          saving={saving}
          onChange={setForm}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};

interface FormModalProps {
  isEditing: boolean;
  form: FormState;
  saving: boolean;
  onChange: (next: FormState) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const VipPackageFormModal = ({
  isEditing,
  form,
  saving,
  onChange,
  onClose,
  onSubmit,
}: FormModalProps) => {
  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    onChange({ ...form, [key]: value });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {isEditing ? "Sửa gói VIP" : "Thêm gói VIP"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <Field label="Tên gói *">
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Gói 1 tháng"
              maxLength={100}
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Số ngày *">
              <input
                type="number"
                min={1}
                value={form.days}
                onChange={(e) => update("days", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Giá (VNĐ) *">
              <input
                type="number"
                min={0}
                step={1000}
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Mô tả">
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Truy cập VIP trong 30 ngày"
              rows={2}
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Nhãn ưu đãi">
              <input
                type="text"
                value={form.savings_label}
                onChange={(e) => update("savings_label", e.target.value)}
                placeholder="Tiết kiệm 8%"
                maxLength={100}
                className={inputClass}
              />
            </Field>
            <Field label="Thứ tự hiển thị">
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => update("sort_order", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => update("is_active", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Đang phát hành (user mua được)
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/60">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Hủy
          </Button>
          <Button variant="primary" onClick={onSubmit} disabled={saving}>
            {saving ? "Đang lưu..." : isEditing ? "Cập nhật" : "Tạo gói"}
          </Button>
        </div>
      </div>
    </div>
  );
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500";

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </span>
    {children}
  </label>
);

export default AdminVipPackages;
