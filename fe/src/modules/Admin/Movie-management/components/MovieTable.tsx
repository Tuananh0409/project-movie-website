import React from 'react';
import { Movie } from '../types';
import { Table } from '@/components/Table/TableAdmin';
import { TableRow } from '@/components/Table/TableRowAdmin';
import { Button } from '@/components/Button/ButtonAdmin';
import { AdminBadge } from '@/components/Admin';
import { Pencil, Trash2 } from 'lucide-react';

interface MovieTableProps {
  movies: Movie[];
  onEdit: (movie: Movie) => void;
  onDelete: (id: number) => void;
}

export const MovieTable: React.FC<MovieTableProps> = ({ movies, onEdit, onDelete }) => {
  return (
    <Table
      headers={['Tiêu đề', 'Loại', 'Trạng thái', 'Đánh giá', 'Ngày phát hành', 'Hành động']}
    >
      {movies.map((movie) => (
        <TableRow key={movie.id}>
          <td className="px-6 py-4">
            <div className="max-w-xs font-medium text-slate-900 dark:text-white">{movie.title}</div>
          </td>
          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{movie.type}</td>
          <td className="px-6 py-4">
            <AdminBadge variant="success">{movie.status}</AdminBadge>
          </td>
          <td className="px-6 py-4">
            <span className="font-medium text-amber-600 dark:text-amber-400">★ {movie.rating}</span>
          </td>
          <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
            {new Date(movie.release_date).toLocaleDateString('vi-VN')}
          </td>
          <td className="px-6 py-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(movie)}>
                <Pencil size={14} className="mr-1" />
                Sửa
              </Button>
              <Button variant="danger" size="sm" onClick={() => onDelete(movie.id!)}>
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
