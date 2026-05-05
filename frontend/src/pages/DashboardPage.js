// src/pages/DashboardPage.js
import React from "react";
import SidebarMenu from "../components/SidebarMenu";
import "../App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AgendaPage from "./AgendaPage";
import KanbanPage from "./KanbanPage";
import UsersPage from "./UsersPage";
import SettingsPage from "./SettingsPage";

function AccessDenied() {
  return <div className="agenda-empty">Você não tem permissão para acessar este módulo.</div>;
}

export default function DashboardPage() {
  const { profile } = useAuth();

  if (!profile) {
    return (
      <div className="dashboard">
        <main>
          <div className="loading">Carregando perfil...</div>
        </main>
      </div>
    );
  }

  const defaultRoute = profile.can_access_agenda
    ? "/agenda"
    : profile.can_access_kanban
      ? "/kanban"
      : profile.can_access_users
        ? "/usuarios"
        : "/configuracoes";
  const displayName = profile.display_name || profile.first_name || profile.username || "usuário";
  const welcomeTitle = `Olá, ${displayName}. Bem-vindo ao seu painel.`;

  return (
    <div className="dashboard">
      <SidebarMenu />
      <main>
        <header className="dashboard-header">
          <h1>{welcomeTitle}</h1>
          <p className="dashboard-subtitle">Gerencie sua agenda, tarefas e equipe de forma simples e eficiente.</p>
        </header>
        <div className="dashboard-content">
          <Routes>
            <Route path="/agenda" element={profile.can_access_agenda ? <AgendaPage /> : <AccessDenied />} />
            <Route path="/kanban" element={profile.can_access_kanban ? <KanbanPage /> : <AccessDenied />} />
            <Route path="/usuarios" element={profile.can_access_users ? <UsersPage /> : <AccessDenied />} />
            <Route path="/configuracoes" element={profile.can_access_settings ? <SettingsPage /> : <AccessDenied />} />
            <Route path="*" element={<Navigate to={defaultRoute} />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
