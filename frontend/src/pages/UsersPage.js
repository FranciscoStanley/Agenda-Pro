import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import "../App.css";
import { API_BASE_PATH } from "../config/api";

const LIST_API_URL = `${API_BASE_PATH}/list/`;
const DETAIL_API_URL = `${API_BASE_PATH}/users`;

const ACCESS_MODULES = [
  { key: "can_access_agenda", label: "Agenda" },
  { key: "can_access_kanban", label: "Kanban" },
  { key: "can_access_users", label: "Usuários" },
  { key: "can_access_settings", label: "Configurações" },
];

function getErrorMessage(data, fallbackMessage) {
  if (!data) {
    return fallbackMessage;
  }

  if (typeof data === "string") {
    return data;
  }

  if (Array.isArray(data)) {
    return data.join(" ");
  }

  if (typeof data === "object") {
    return Object.entries(data)
      .map(([key, value]) => {
        const normalizedValue = Array.isArray(value) ? value.join(" ") : value;
        return `${key}: ${normalizedValue}`;
      })
      .join(" | ");
  }

  return fallbackMessage;
}

function UserRow({ user, onSelect, isSelected }) {
  return (
    <tr
      className={`${user.is_active ? "user-active" : "user-inactive"}${isSelected ? " user-selected" : ""}`}
      onClick={() => onSelect(user)}
    >
      <td>{user.id}</td>
      <td>
        <div className="user-identity-cell">
          <strong>{user.display_name || user.first_name || user.username}</strong>
          <span>@{user.username}</span>
        </div>
      </td>
      <td>{user.email}</td>
      <td><span className={`role-badge role-${user.role}`}>{user.role}</span></td>
      <td>
        <span className={user.is_active ? "status-active" : "status-inactive"}>
          {user.is_active ? "Ativo" : "Inativo"}
        </span>
      </td>
      <td>
        <span className={`user-row-action${isSelected ? " is-selected" : ""}`}>
          {user.role === "superuser" ? "Protegido" : isSelected ? "Em edição" : "Selecionar"}
        </span>
      </td>
    </tr>
  );
}

export default function UsersPage() {
  const { token, profile, refreshProfile } = useAuth();
  const usersPerPage = 8;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortKey, setSortKey] = useState("display_name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    first_name: "",
    username: "",
    email: "",
    password: "",
    rbac_role: "user",
    is_active: true,
    can_access_agenda: true,
    can_access_kanban: true,
    can_access_users: false,
    can_access_settings: true,
  });

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(LIST_API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`Erro ao buscar usuários (${res.status})`);
        const data = await res.json();
        setUsers(data);
        const payload = JSON.parse(atob(token.split(".")[1]));
        const me = data.find((user) => user.username === payload.username);
        setIsAdmin(Boolean(me) && (me.role === "admin" || me.role === "superuser"));
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
      }
      setLoading(false);
    }

    if (token) fetchUsers();
  }, [token]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter, statusFilter]);

  useEffect(() => {
    if (!selectedUser) {
      return;
    }

    const updatedSelectedUser = users.find((user) => user.id === selectedUser.id);

    if (!updatedSelectedUser) {
      setSelectedUser(null);
      return;
    }

    setSelectedUser(updatedSelectedUser);
  }, [users, selectedUser]);

  useEffect(() => {
    if (!selectedUser) {
      return;
    }

    setFormData({
      first_name: selectedUser.first_name || selectedUser.display_name || "",
      username: selectedUser.username || "",
      email: selectedUser.email || "",
      password: "",
      rbac_role: selectedUser.role === "superuser" ? "admin" : (selectedUser.rbac_role || selectedUser.role || "user"),
      is_active: selectedUser.is_active,
      can_access_agenda: Boolean(selectedUser.can_access_agenda),
      can_access_kanban: Boolean(selectedUser.can_access_kanban),
      can_access_users: Boolean(selectedUser.can_access_users),
      can_access_settings: Boolean(selectedUser.can_access_settings),
    });
  }, [selectedUser]);

  async function handleSaveUser(event) {
    event.preventDefault();
    if (!selectedUser) return;

    setSaving(true);
    setError("");

    const payload = { ...formData };
    if (!payload.password) delete payload.password;

    try {
      const res = await fetch(`${DETAIL_API_URL}/${selectedUser.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data, `Erro ao atualizar usuário (${res.status})`));
      }

      setUsers((currentUsers) => currentUsers.map((currentUser) => (
        currentUser.id === selectedUser.id ? data : currentUser
      )));
      setSelectedUser(data);
      if (profile && profile.id === selectedUser.id) {
        await refreshProfile();
      }
      toast.success("Usuário atualizado com sucesso.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }

    setSaving(false);
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch = [
      user.display_name,
      user.first_name,
      user.username,
      user.email,
    ]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = roleFilter === "all" ? true : user.role === roleFilter;
    const matchesStatus = statusFilter === "all"
      ? true
      : statusFilter === "active"
        ? user.is_active
        : !user.is_active;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const sortedUsers = [...filteredUsers].sort((leftUser, rightUser) => {
    const leftValue = getSortableValue(leftUser, sortKey);
    const rightValue = getSortableValue(rightUser, sortKey);

    if (leftValue < rightValue) {
      return sortDirection === "asc" ? -1 : 1;
    }

    if (leftValue > rightValue) {
      return sortDirection === "asc" ? 1 : -1;
    }

    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / usersPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedUsers = sortedUsers.slice(
    (safeCurrentPage - 1) * usersPerPage,
    safeCurrentPage * usersPerPage,
  );

  useEffect(() => {
    if (paginatedUsers.length === 0) {
      if (selectedUser) {
        setSelectedUser(null);
      }
      return;
    }

    const hasSelectedUserOnPage = selectedUser && paginatedUsers.some((user) => user.id === selectedUser.id);

    if (!hasSelectedUserOnPage) {
      setSelectedUser(paginatedUsers[0]);
    }
  }, [paginatedUsers, selectedUser]);

  function getSortableValue(user, key) {
    switch (key) {
      case "id":
        return user.id;
      case "email":
        return (user.email || "").toLowerCase();
      case "role":
        return (user.role || user.rbac_role || "").toLowerCase();
      case "status":
        return user.is_active ? "ativo" : "inativo";
      case "display_name":
      default:
        return (user.display_name || user.first_name || user.username || "").toLowerCase();
    }
  }

  function handleSort(nextKey) {
    if (sortKey === nextKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextKey);
    setSortDirection("asc");
  }

  function renderSortLabel(label, key) {
    const isActive = sortKey === key;
    const directionLabel = isActive ? (sortDirection === "asc" ? " ▲" : " ▼") : "";

    return (
      <button
        type="button"
        className={`table-sort-button${isActive ? " is-active" : ""}`}
        onClick={() => handleSort(key)}
      >
        {label}
        {directionLabel}
      </button>
    );
  }

  const selectedModules = selectedUser
    ? ACCESS_MODULES.filter(({ key }) => Boolean(formData[key]))
    : [];

  const activeUsersCount = filteredUsers.filter((user) => user.is_active).length;
  const inactiveUsersCount = filteredUsers.length - activeUsersCount;

  return (
    <div className="users-page">
      <div className="users-header-block">
        <div className="users-header-copy">
          <span className="users-kicker">Gestão de acessos</span>
          <h2>Usuários</h2>
          <p className="users-subtitle">Edite dados cadastrais, status, função e permissões de acesso por módulo.</p>
        </div>
        <div className="users-summary-strip">
          <div className="users-summary-card">
            <strong>{filteredUsers.length}</strong>
            <span>{filteredUsers.length === 1 ? "usuário listado" : "usuários listados"}</span>
          </div>
          <div className="users-summary-card users-summary-card-secondary">
            <strong>{activeUsersCount}</strong>
            <span>ativos</span>
          </div>
          <div className="users-summary-card users-summary-card-secondary users-summary-card-alert">
            <strong>{inactiveUsersCount}</strong>
            <span>inativos</span>
          </div>
        </div>
      </div>
      <div className="users-highlight-band">
        <div className="users-highlight-copy">
          <strong>{selectedUser ? (selectedUser.display_name || selectedUser.first_name || selectedUser.username) : "Nenhum usuário selecionado"}</strong>
          <span>{selectedUser ? `Perfil em foco para edição imediata de dados e permissões.` : "Selecione uma linha para abrir o painel de edição."}</span>
        </div>
        {selectedUser && (
          <div className="users-highlight-tags">
            <span className={`role-badge role-${selectedUser.role}`}>{selectedUser.role}</span>
            <span className={selectedUser.is_active ? "status-pill status-pill-active" : "status-pill status-pill-inactive"}>
              {selectedUser.is_active ? "Ativo" : "Inativo"}
            </span>
          </div>
        )}
      </div>
      <div className="users-toolbar">
        <label className="users-filter-field users-search-field">
          <span>Buscar</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Nome, usuário ou email"
          />
        </label>
        <label className="users-filter-field">
          <span>Função</span>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="all">Todas</option>
            <option value="superuser">Superuser</option>
            <option value="admin">Administrador</option>
            <option value="manager">Gerente</option>
            <option value="user">Usuário</option>
          </select>
        </label>
        <label className="users-filter-field">
          <span>Status</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </select>
        </label>
        {isAdmin && (
          <div className="users-toolbar-actions">
            <span>Ações</span>
            <button
              type="button"
              className="edit-selected-btn"
              onClick={() => {
                const panel = document.querySelector(".user-edit-panel");
                if (panel) {
                  panel.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              disabled={!selectedUser}
            >
              {selectedUser ? `Editar ${selectedUser.display_name || selectedUser.first_name || selectedUser.username}` : "Selecione um usuário para editar"}
            </button>
          </div>
        )}
      </div>
      {error && <div className="login-error">{error}</div>}
      {loading ? (
        <div>Carregando...</div>
      ) : filteredUsers.length === 0 ? (
        <div className="agenda-empty">Nenhum usuário encontrado.</div>
      ) : (
        <div className="users-content-grid">
          <div className="users-table-card">
            <div className="users-card-header">
              <div>
                <h3>Lista de usuários</h3>
                <p>Clique em uma linha para abrir o resumo e editar o cadastro.</p>
              </div>
              <div className="users-card-caption">
                <strong>{paginatedUsers.length}</strong>
                <span>visíveis nesta página</span>
              </div>
            </div>
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>{renderSortLabel("ID", "id")}</th>
                    <th>{renderSortLabel("Nome", "display_name")}</th>
                    <th>{renderSortLabel("Email", "email")}</th>
                    <th>{renderSortLabel("Função", "role")}</th>
                    <th>{renderSortLabel("Status", "status")}</th>
                    <th>Seleção</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      onSelect={setSelectedUser}
                      isSelected={selectedUser?.id === user.id}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="users-pagination">
              <button
                type="button"
                className="pagination-button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safeCurrentPage === 1}
              >
                Anterior
              </button>
              <span className="pagination-status">
                Página {safeCurrentPage} de {totalPages}
              </span>
              <button
                type="button"
                className="pagination-button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={safeCurrentPage === totalPages}
              >
                Próxima
              </button>
            </div>
          </div>

          <aside className="user-detail-panel user-edit-panel">
            {selectedUser && (
              <>
                <div className="user-detail-hero">
                  <div className="user-detail-avatar">
                    {(selectedUser.display_name || selectedUser.first_name || selectedUser.username || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="user-detail-hero-copy">
                    <h3>{selectedUser.display_name || selectedUser.first_name || selectedUser.username}</h3>
                    <p>@{selectedUser.username}</p>
                    <div className="user-detail-hero-badges">
                      <span className={`role-badge role-${selectedUser.role}`}>{selectedUser.role}</span>
                      <span className={selectedUser.is_active ? "status-pill status-pill-active" : "status-pill status-pill-inactive"}>
                        {selectedUser.is_active ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="user-detail-meta-grid">
                  <div className="user-detail-meta-item">
                    <span>Email</span>
                    <strong>{selectedUser.email}</strong>
                  </div>
                  <div className="user-detail-meta-item">
                    <span>Função</span>
                    <strong>{selectedUser.role}</strong>
                  </div>
                  <div className="user-detail-meta-item">
                    <span>Status</span>
                    <strong>{selectedUser.is_active ? "Ativo" : "Inativo"}</strong>
                  </div>
                  <div className="user-detail-meta-item">
                    <span>ID</span>
                    <strong>#{selectedUser.id}</strong>
                  </div>
                </div>

                <div className="user-detail-section">
                  <div className="user-detail-section-header">
                    <h4>Editar usuário</h4>
                    <p>Altere nome, email, função, status, senha e acessos do usuário selecionado.</p>
                  </div>
                  <form className="user-edit-form user-edit-form-inline" onSubmit={handleSaveUser}>
                    <div className="user-edit-grid">
                      <label>
                        Nome
                        <input
                          value={formData.first_name}
                          onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                          placeholder="Nome de exibição"
                          required
                        />
                      </label>
                      <label className="user-edit-grid-full">
                        Nome de usuário
                        <input
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                          required
                        />
                      </label>
                      <label>
                        Email
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                        />
                      </label>
                      <label className="user-edit-grid-full">
                        Função
                        <select
                          value={selectedUser.role === "superuser" ? "superuser" : formData.rbac_role}
                          onChange={(e) => setFormData({ ...formData, rbac_role: e.target.value })}
                          disabled={selectedUser.role === "superuser"}
                        >
                          {selectedUser.role === "superuser" && <option value="superuser">Superuser</option>}
                          <option value="user">Usuário</option>
                          <option value="manager">Gerente</option>
                          <option value="admin">Administrador</option>
                        </select>
                      </label>
                      <label className="user-edit-grid-full">
                        Nova senha
                        <input
                          type="password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="Preencha apenas se quiser alterar"
                        />
                      </label>
                    </div>

                    <div className="user-inline-status-row">
                      <label className="user-checkbox-row">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        />
                        Usuário ativo
                      </label>
                    </div>

                    <div className="user-section-title">Permissões de acesso</div>
                    <div className="user-permissions-grid">
                      <label className="user-checkbox-row">
                        <input
                          type="checkbox"
                          checked={formData.can_access_agenda}
                          onChange={(e) => setFormData({ ...formData, can_access_agenda: e.target.checked })}
                        />
                        Acessar agenda
                      </label>
                      <label className="user-checkbox-row">
                        <input
                          type="checkbox"
                          checked={formData.can_access_kanban}
                          onChange={(e) => setFormData({ ...formData, can_access_kanban: e.target.checked })}
                        />
                        Acessar kanban
                      </label>
                      <label className="user-checkbox-row">
                        <input
                          type="checkbox"
                          checked={formData.can_access_users}
                          onChange={(e) => setFormData({ ...formData, can_access_users: e.target.checked })}
                        />
                        Acessar usuários
                      </label>
                      <label className="user-checkbox-row">
                        <input
                          type="checkbox"
                          checked={formData.can_access_settings}
                          onChange={(e) => setFormData({ ...formData, can_access_settings: e.target.checked })}
                        />
                        Acessar configurações
                      </label>
                    </div>

                    <div className="user-detail-section-header user-access-preview-header">
                      <h4>Acessos ativos</h4>
                      <p>Resumo rápido dos módulos atualmente liberados para este perfil.</p>
                    </div>
                    <div className="user-module-chip-list user-module-chip-list-spaced">
                      {selectedModules.length > 0 ? selectedModules.map((module) => (
                        <span key={module.key} className="user-module-chip">{module.label}</span>
                      )) : <span className="user-module-chip user-module-chip-muted">Sem módulos liberados</span>}
                    </div>

                    <div className="agenda-form-actions user-inline-actions">
                      <button type="submit" className="user-save-button" disabled={saving}>
                        <span className="user-save-button-text">{saving ? "Salvando alterações" : "Salvar alterações"}</span>
                        <span className="user-save-button-meta">{saving ? "Atualizando cadastro e permissões..." : "Aplicar mudanças no perfil selecionado"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
