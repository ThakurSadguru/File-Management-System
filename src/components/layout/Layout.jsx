import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Modal from "../modal/Modal";
import { useState } from "react";

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`app-shell ${collapsed ? "collapsed" : ""}`}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className="app-main">
        <Outlet />
      </main>
      <Modal />
    </div>
  );
}
