// src/components/SidebarMenu.js
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

const menuItems = [
  { label: "Agenda", icon: "📅", path: "/agenda" },
  { label: "Kanban", icon: "🗂️", path: "/kanban" },
  { label: "Usuários", icon: "👥", path: "/usuarios" },
  { label: "Configurações", icon: "⚙️", path: "/configuracoes" },
  { label: "Logout", icon: "🚪" },
];

export default function SidebarMenu() {
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkmode");
    return saved === "true";
  });
  const { logout, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const visibleItems = menuItems.filter((item) => {
    if (item.label === "Logout") return true;
    if (!profile) return false;
    if (item.path === "/agenda") return profile.can_access_agenda;
    if (item.path === "/kanban") return profile.can_access_kanban;
    if (item.path === "/usuarios") return profile.can_access_users;
    if (item.path === "/configuracoes") return profile.can_access_settings;
    return true;
  });

  useEffect(() => {
    localStorage.setItem("darkmode", darkMode);
    const dashboard = document.querySelector('.dashboard');
    if (dashboard) {
      if (darkMode) dashboard.classList.add("dark");
      else dashboard.classList.remove("dark");
    }
    if (darkMode) document.body.classList.add("darkmode");
    else document.body.classList.remove("darkmode");
    return () => document.body.classList.remove("darkmode");
  }, [darkMode]);

  return (
    <aside className={`sidebar${collapsed ? " collapsed" : ""}${darkMode ? " dark" : ""}`}>
      <div className="sidebar-header">
        <span className="logo">{collapsed ? "🌀" : "Agenda"}</span>
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "➡️" : "⬅️"}
        </button>
      </div>
      <nav>
        {visibleItems.map((item) => (
          <a
            href={item.path || "#"}
            className={`menu-item${location.pathname === item.path ? " active" : ""}`}
            key={item.label}
            onClick={e => {
              e.preventDefault();
              if (item.label === "Logout") logout();
              else if (item.path) navigate(item.path);
            }}
          >
            <span className="icon">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </a>
        ))}
      </nav>
      <button className="darkmode-btn" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "🌞" : "🌙"}
      </button>
    </aside>
  );
}
