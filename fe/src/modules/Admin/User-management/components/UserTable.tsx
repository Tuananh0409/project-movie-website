import { User } from '../types';
import { Table } from '@/components/Table/TableAdmin';
import { TableRow } from '@/components/Table/TableRowAdmin';
import { Button } from '@/components/Button/ButtonAdmin';
import { AdminBadge } from '@/components/Admin';
import { Pencil, Trash2 } from 'lucide-react';

interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
  title: string;
}

export const UserTable: React.FC<UserTableProps> = ({ users, onEdit, onDelete, title }) => {
  if (users.length === 0) return null;

  return (
    <Table headers={['Username', 'Email', 'Vai trò', 'Thao tác']} title={title}>
      {users.map((u) => (
        <TableRow key={u.id}>
          <td className="whitespace-nowrap px-6 py-4">
            <span className="font-medium text-slate-900 dark:text-white">{u.username}</span>
          </td>
          <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
            {u.email}
          </td>
          <td className="whitespace-nowrap px-6 py-4">
            <AdminBadge variant={u.role.toLowerCase() === 'admin' ? 'purple' : 'info'}>
              {u.role}
            </AdminBadge>
          </td>
          <td className="whitespace-nowrap px-6 py-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(u)}>
                <Pencil size={14} className="mr-1" />
                Sửa
              </Button>
              <Button variant="danger" size="sm" onClick={() => onDelete(u.id)}>
                <Trash2 size={14} className="mr-1" />
                Xóa
              </Button>
            </div>
          </td>
        </TableRow>
      ))}
    </Table>
  );
};
