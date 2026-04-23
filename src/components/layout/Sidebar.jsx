import { NavLink, useNavigate } from "react-router-dom";

import {
  BarChart3,
  FolderOpen,
  Share2,
  User2,
  Star,
  ChevronLeft,
  ChevronRight,
  Images, // ← Gallery icon
} from "lucide-react";

import { useFileContext } from "../../context/useFileContext";
import logo from "../../assets/logo.png";

const linkClass = ({ isActive }) =>
  `sb-link ${isActive ? "active" : ""}`.trim();

export default function Sidebar({ collapsed, setCollapsed }) {
  const { openModal } = useFileContext();
  const navigate = useNavigate();

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* BRAND + TOGGLE */}
      <div className="sb-top">
        <div className="sb-brand" onClick={() => navigate("/dashboard")}>
          <img className="sb-logo" src={logo} alt="FileOrbit" />
        </div>

        <button
          className="sb-collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* NAV */}
      <nav className="sb-nav">
        <NavLink to="/dashboard" className={linkClass} end>
          <BarChart3 size={18} />
          {!collapsed && "Dashboard"}
        </NavLink>

        <NavLink to="/dashboard/files" className={linkClass}>
          <FolderOpen size={18} />
          {!collapsed && "My Files / Folders"}
        </NavLink>

        <NavLink to="/dashboard/gallery" className={linkClass}>
          <Images size={18} />
          {!collapsed && "Gallery"}
        </NavLink>

        <NavLink to="/dashboard/favorites" className={linkClass}>
          <Star size={18} />
          {!collapsed && "Favorites"}
        </NavLink>

        <NavLink to="/dashboard/shareable" className={linkClass}>
          <Share2 size={18} />
          {!collapsed && "Shareable"}
        </NavLink>

        <NavLink to="/dashboard/account" className={linkClass}>
          <User2 size={18} />
          {!collapsed && "Account"}
        </NavLink>
      </nav>
    </aside>
  );
}

{
  /*import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
  BarChart3,
  FolderPlus,
  FolderOpen,
  Share2,
  User2,
  Star,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useFileContext } from "../../context/useFileContext";
import logo from "../../assets/logo.png";

const linkClass = ({ isActive }) =>
  `sb-link ${isActive ? "active" : ""}`.trim();

export default function Sidebar({ collapsed, setCollapsed }) {
  const { openModal } = useFileContext();
  const navigate = useNavigate();

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* BRAND + TOGGLE *}
      <div className="sb-top">
        <div className="sb-brand" onClick={() => navigate("/dashboard")}>
          <img className="sb-logo" src={logo} alt="FileOrbit" />
        </div>

        <button
          className="sb-collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <NavLink to="/dashboard" className={linkClass} end>
        <BarChart3 size={18} />
        {!collapsed && "Dashboard"}
      </NavLink>
      <NavLink to="/dashboard/files" className={linkClass}>
        <FolderOpen size={18} />
        {!collapsed && "My Files / Folders"}
      </NavLink>
      <NavLink to="/dashboard/favorites" className={linkClass}>
        <Star size={18} />
        {!collapsed && "Favorites"}
      </NavLink>
      <NavLink to="/dashboard/shareable" className={linkClass}>
        <Share2 size={18} />
        {!collapsed && "Shareable"}
      </NavLink>
      <NavLink to="/dashboard/account" className={linkClass}>
        <User2 size={18} />
        {!collapsed && "Account"}
      </NavLink>
    </aside>
  );
}*/
}
