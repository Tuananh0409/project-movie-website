import { useUsers, useDeleteUser, useCreateUser, useUpdateUser } from '../queryHooks/useUserQueries';
import { useUserStore } from '../store/userStore';
import { UserTable } from '../components/UserTable';
import { UserFormModal } from '../components/UserFormModal';
import { USERS_PER_PAGE_OPTIONS } from '../constants';
import { Button } from '@/components/Button/ButtonAdmin';
import { Select } from '@/components/Select/SelectAdmin';
import { Pagination } from '@/components/Pagination/Pagination';
import {
  AdminPageHeader,
  AdminCard,
  AdminSearchInput,
  AdminLoading,
  AdminEmptyState,
} from '@/components/Admin';
import { User } from '../types';
import { UserPlus, Users } from 'lucide-react';

export default function UserListPage() {
  const { data: users = [], isLoading, error } = useUsers();
  const deleteUser = useDeleteUser();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const {
    searchTerm,
    currentPage,
    usersPerPage,
    setSearchTerm,
    setCurrentPage,
    setUsersPerPage,
    formData,
    editingUser,
    setShowForm,
    setEditingUser,
    setFormData,
  } = useUserStore();

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      role: user.role,
    });
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;
    deleteUser.mutate(id, { onError: () => alert('Xóa thất bại') });
  };

  const handleSave = () => {
    if (editingUser) {
      updateUser.mutate(
        { id: editingUser.id, data: { username: formData.username, email: formData.email, role: formData.role } },
        {
          onError: () => alert('Cập nhật thất bại'),
          onSuccess: () => {
            setShowForm(false);
            setEditingUser(null);
            setFormData({ username: '', email: '', password: '', role: '' });
          },
        }
      );
    } else {
      createUser.mutate(formData, {
        onError: () => alert('Thêm thất bại'),
        onSuccess: () => {
          setShowForm(false);
          setFormData({ username: '', email: '', password: '', role: '' });
        },
      });
    }
  };

  if (isLoading) return <AdminLoading message="Đang tải danh sách người dùng..." />;
  if (error) {
    return (
      <AdminCard>
        <p className="text-red-600 dark:text-red-400">{String(error)}</p>
      </AdminCard>
    );
  }

  const filteredUsers = users.filter((u: User) =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage) || 1;

  const normalUsers = currentUsers.filter((u: User) => u.role.toLowerCase() === 'user');
  const adminUsers = currentUsers.filter((u: User) => u.role.toLowerCase() === 'admin');

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý người dùng"
        description="Thêm, sửa, xóa tài khoản người dùng và quản trị viên."
        action={
          <Button
            variant="primary"
            onClick={() => {
              setShowForm(true);
              setEditingUser(null);
              setFormData({ username: '', email: '', password: '', role: '' });
            }}
          >
            <UserPlus size={18} className="mr-1.5" />
            Thêm người dùng
          </Button>
        }
      />

      <AdminCard>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <AdminSearchInput
            placeholder="Tìm theo username..."
            wrapperClassName="w-full sm:max-w-xs"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select
            options={USERS_PER_PAGE_OPTIONS.map((option) => ({
              value: option,
              label: `${option} / trang`,
            }))}
            value={usersPerPage}
            onChange={(e) => setUsersPerPage(Number(e.target.value))}
            className="w-full sm:w-36"
          />
        </div>

        {filteredUsers.length === 0 ? (
          <AdminEmptyState
            title="Không tìm thấy người dùng"
            description="Thử từ khóa tìm kiếm khác hoặc thêm người dùng mới."
            icon={<Users size={48} strokeWidth={1.5} />}
          />
        ) : (
          <>
            <UserTable users={normalUsers} onEdit={handleEdit} onDelete={handleDelete} title="Người dùng" />
            <UserTable users={adminUsers} onEdit={handleEdit} onDelete={handleDelete} title="Quản trị viên" />
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </>
        )}
      </AdminCard>

      <UserFormModal onSave={handleSave} />
    </div>
  );
}
