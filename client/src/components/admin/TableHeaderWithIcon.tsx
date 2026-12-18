import { ArrowUpDown } from "lucide-react";
import type React from "react";
import { Button } from "../ui/button";

interface TableHeaderWithIconProps {
  title: string;
  onClick: React.MouseEventHandler<HTMLButtonElement>;
}

function TableHeaderWithIcon({ title, onClick }: TableHeaderWithIconProps) {
  return (
    <div className="flex w-full items-center justify-end">
      <Button variant="ghost" size="sm" onClick={onClick}>
        <span>{title}</span>
        <ArrowUpDown className="ml-2 size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

export default TableHeaderWithIcon;
