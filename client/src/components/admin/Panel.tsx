import { Outlet } from "react-router";
import SideBar from "./SideBar";

function Panel() {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-3 xl:col-span-2">
        <SideBar />
      </div>
      <div className="min-w-0 lg:col-span-9 xl:col-span-10">
        <Outlet />
      </div>
    </section>
  );
}

export default Panel;
