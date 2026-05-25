import React from "react";

interface TableRowProps {
  children: React.ReactNode;
}

export const TableRow: React.FC<TableRowProps> = ({ children }) => (
  <tr className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50">{children}</tr>
);
