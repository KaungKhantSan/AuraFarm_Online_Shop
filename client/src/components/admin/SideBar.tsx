import { ChartLine, Package, PenLine, UserCog } from "lucide-react";
import type React from "react";
import { NavLink } from "react-router";

interface Page {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const pages: Page[] = [
  {
    name: "Manage Products",
    path: "/admin/manage-products",
    icon: <Package className="size-12" aria-hidden="true" />,
  },
  {
    name: "Dashboard",
    path: "/admin/dashBoard",
    icon: <ChartLine className="size-12" aria-hidden="true" />,
  },
  {
    name: "User Management",
    path: "/admin/manage-user",
    icon: <UserCog className="size-12" aria-hidden="true" />,
  },
  {
    name: "Order Management",
    path: "/admin/orders-management",
    icon: <PenLine className="size-12" aria-hidden="true" />,
  },
];

function SideBar() {
  return (
    <nav aria-label="Admin" className="h-full">
      <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0 lg:pr-4">
        {pages.map((page) => (
          <NavLink
            to={page.path}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`
            }
            key={page.path}
          >
            {page.icon}
            {page.name}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default SideBar;
