export const MAX_ROWS_PER_COLUMN = 8;
export const MAX_COLUMNS = 4;

export const getCategoryDropdownColumns = (itemCount: number): number => {
  if (itemCount <= 0) return 1;
  return Math.min(MAX_COLUMNS, Math.ceil(itemCount / MAX_ROWS_PER_COLUMN));
};

export const splitIntoColumns = <T>(items: T[], columnCount: number): T[][] => {
  if (columnCount <= 1) return [items];

  const rowsPerColumn = Math.ceil(items.length / columnCount);
  const columns = Array.from({ length: columnCount }, () => [] as T[]);

  items.forEach((item, index) => {
    const columnIndex = Math.min(Math.floor(index / rowsPerColumn), columnCount - 1);
    columns[columnIndex].push(item);
  });

  return columns.filter((column) => column.length > 0);
};
