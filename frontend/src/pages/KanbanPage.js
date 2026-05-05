// src/pages/KanbanPage.js
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import "../App.css";
import { API_BASE_PATH } from "../config/api";

const API_URL = `${API_BASE_PATH}/kanban/`;
const REORDER_API_URL = `${API_BASE_PATH}/kanban/reorder/`;
const STATUS = [
  { key: "todo", label: "A Fazer", icon: "📝", description: "Pendências priorizadas" },
  { key: "doing", label: "Fazendo", icon: "🚧", description: "Itens em andamento" },
  { key: "done", label: "Concluído", icon: "✅", description: "Entregas finalizadas" },
];

function KanbanTaskForm({ onSave, task, onCancel }) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [status, setStatus] = useState(task?.status || "todo");

  function handleSubmit(e) {
    e.preventDefault();
    onSave({ title, description, status });
  }

  return (
    <form className="kanban-form" onSubmit={handleSubmit}>
      <div className="kanban-form-header">
        <h3>{task ? "Editar cartão" : "Novo cartão"}</h3>
        <p>Defina um título claro e mova o item para a etapa correta do fluxo.</p>
      </div>
      <label>
        Título
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Revisar pauta semanal" required />
      </label>
      <label>
        Descrição
        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Contexto, observações ou próximos passos" />
      </label>
      <div className="kanban-form-row">
        {STATUS.map(s => (
          <label key={s.key} className="kanban-radio-option">
            <input type="radio" checked={status === s.key} onChange={() => setStatus(s.key)} /> {s.label}
          </label>
        ))}
      </div>
      <div className="kanban-form-actions">
        <button type="submit">Salvar</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}

function KanbanTask({ task, onEdit, onDelete, onMove, onDragStart, onDragEnd, onDragOverTask, onDropOnTask, isDragging }) {
  const availableMoves = STATUS.filter((statusItem) => statusItem.key !== task.status);

  return (
    <div
      className={`kanban-task${isDragging ? " is-dragging" : ""}`}
      draggable
      onDragStart={() => onDragStart(task)}
      onDragEnd={onDragEnd}
      onDragOver={(event) => onDragOverTask(event, task)}
      onDrop={(event) => onDropOnTask(event, task)}
    >
      <div className="kanban-task-header">
        <div className="kanban-task-title-block">
          <span className="kanban-task-id">#{task.id}</span>
          <span className="kanban-task-title">{task.title}</span>
        </div>
        <div className="kanban-task-actions">
          <button type="button" onClick={() => onEdit(task)}>Editar</button>
          <button type="button" onClick={() => onDelete(task)}>Excluir</button>
        </div>
      </div>
      {task.description && <div className="kanban-task-desc">{task.description}</div>}
      <div className="kanban-task-meta">
        <span className={`kanban-task-status status-${task.status}`}>{STATUS.find((item) => item.key === task.status)?.label || task.status}</span>
      </div>
      <div className="kanban-task-footer">
        {availableMoves.map((statusItem) => (
          <button key={statusItem.key} type="button" className="kanban-move-btn" onClick={() => onMove(task, statusItem.key)}>
            {statusItem.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const todoCount = tasks.filter((task) => task.status === "todo").length;
  const doingCount = tasks.filter((task) => task.status === "doing").length;
  const doneCount = tasks.filter((task) => task.status === "done").length;

  async function refreshTasks() {
    const updated = await fetch(API_URL, { headers: { Authorization: `Bearer ${token}` } });

    if (!updated.ok) {
      throw new Error("Erro ao atualizar tarefas");
    }

    setTasks(await updated.json());
  }

  function normalizeTasks(taskList) {
    return STATUS.flatMap((statusItem) => taskList
      .filter((task) => task.status === statusItem.key)
      .sort((leftTask, rightTask) => {
        const leftPosition = Number.isFinite(leftTask.position) ? leftTask.position : 0;
        const rightPosition = Number.isFinite(rightTask.position) ? rightTask.position : 0;
        if (leftPosition !== rightPosition) {
          return leftPosition - rightPosition;
        }
        return leftTask.id - rightTask.id;
      })
      .map((task, index) => ({ ...task, position: index })));
  }

  async function persistTaskOrder(nextTasks, successMessage) {
    const previousTasks = tasks;
    setTasks(nextTasks);

    try {
      const res = await fetch(REORDER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ordered_tasks: nextTasks.map((task) => ({ id: task.id, status: task.status, position: task.position })),
        }),
      });

      if (!res.ok) {
        throw new Error("Erro ao reordenar tarefas");
      }

      setTasks(normalizeTasks(await res.json()));
      if (successMessage) {
        toast.success(successMessage);
      }
    } catch (err) {
      setTasks(previousTasks);
      setError(err.message);
      toast.error(err.message);
    }
  }

  function buildReorderedTasks(taskList, sourceTaskId, targetStatus, targetTaskId = null) {
    const sourceTask = taskList.find((task) => task.id === sourceTaskId);

    if (!sourceTask) {
      return taskList;
    }

    const remainingTasks = taskList.filter((task) => task.id !== sourceTaskId);
    const updatedSourceTask = { ...sourceTask, status: targetStatus };

    if (!targetTaskId) {
      const normalized = [...remainingTasks, updatedSourceTask];
      return normalizeTasks(normalized);
    }

    const insertionIndex = remainingTasks.findIndex((task) => task.id === targetTaskId);
    const normalizedTasks = [...remainingTasks];
    normalizedTasks.splice(insertionIndex === -1 ? normalizedTasks.length : insertionIndex, 0, updatedSourceTask);
    return normalizeTasks(normalizedTasks);
  }

  useEffect(() => {
    async function fetchTasks() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Erro ao buscar tarefas");
        setTasks(normalizeTasks(await res.json()));
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
      }
      setLoading(false);
    }
    if (token) fetchTasks();
  }, [token]);

  async function handleSave(data) {
    try {
      let res;
      if (editing) {
        res = await fetch(`${API_URL}${editing.id}/`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(data),
        });
      } else {
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(data),
        });
      }
      if (!res.ok) throw new Error("Erro ao salvar tarefa");
      setShowForm(false);
      setEditing(null);
      await refreshTasks();
      toast.success(editing ? "Tarefa atualizada com sucesso." : "Tarefa criada com sucesso.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm("Deseja realmente excluir esta tarefa?")) return;
    try {
      const res = await fetch(`${API_URL}${task.id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao excluir tarefa");
      setTasks(tasks => tasks.filter(t => t.id !== task.id));
      toast.success("Tarefa excluída com sucesso.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
  }

  async function handleMove(task, newStatus) {
    const nextTasks = buildReorderedTasks(tasks, task.id, newStatus);
    await persistTaskOrder(nextTasks, "Tarefa movida com sucesso.");
  }

  function handleDragStart(task) {
    setDraggedTaskId(task.id);
    setDragOverColumn(task.status);
  }

  function handleDragEnd() {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  }

  function handleColumnDragOver(event, statusKey) {
    event.preventDefault();
    setDragOverColumn(statusKey);
  }

  function handleDropOnColumn(event, statusKey) {
    event.preventDefault();

    if (!draggedTaskId) {
      return;
    }

    const nextTasks = buildReorderedTasks(tasks, draggedTaskId, statusKey);
    handleDragEnd();
    void persistTaskOrder(nextTasks, "Cartão reorganizado com sucesso.");
  }

  function handleDragOverTask(event, targetTask) {
    event.preventDefault();
    setDragOverColumn(targetTask.status);
  }

  function handleDropOnTask(event, targetTask) {
    event.preventDefault();

    if (!draggedTaskId || draggedTaskId === targetTask.id) {
      return;
    }

    const nextTasks = buildReorderedTasks(tasks, draggedTaskId, targetTask.status, targetTask.id);
    handleDragEnd();
    void persistTaskOrder(nextTasks, "Cartão reorganizado com sucesso.");
  }

  return (
    <div className="kanban-page">
      <div className="kanban-hero">
        <div className="kanban-hero-copy">
          <h2>
            <span role="img" aria-label="kanban">🗂️</span> Quadro Kanban
          </h2>
          <p className="kanban-subtitle">Acompanhe o progresso da equipe em um board mais limpo, legível e orientado a prioridade.</p>
        </div>
        <div className="kanban-hero-metrics">
          <div className="kanban-metric-card is-primary">
            <strong>{tasks.length}</strong>
            <span>Total de cartões</span>
          </div>
          <div className="kanban-metric-card">
            <strong>{todoCount}</strong>
            <span>A Fazer</span>
          </div>
          <div className="kanban-metric-card">
            <strong>{doingCount}</strong>
            <span>Em andamento</span>
          </div>
          <div className="kanban-metric-card">
            <strong>{doneCount}</strong>
            <span>Concluídos</span>
          </div>
          <button className="kanban-add-btn" type="button" onClick={() => { setShowForm(true); setEditing(null); }}>
            + Novo cartão
          </button>
        </div>
      </div>
      {error && <div className="login-error">{error}</div>}
      {showForm && (
        <KanbanTaskForm
          task={editing}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
      {loading ? (
        <div className="loading">Carregando tarefas...</div>
      ) : (
        <div className="kanban-board">
          {STATUS.map((statusItem) => {
            const columnTasks = tasks.filter((task) => task.status === statusItem.key);

            return (
            <div
              className={`kanban-column kanban-column-${statusItem.key}${dragOverColumn === statusItem.key ? " is-drop-target" : ""}`}
              key={statusItem.key}
              onDragOver={(event) => handleColumnDragOver(event, statusItem.key)}
              onDrop={(event) => handleDropOnColumn(event, statusItem.key)}
            >
              <div className="kanban-column-header">
                <div className="kanban-column-heading">
                  <span className="kanban-column-icon">{statusItem.icon}</span>
                  <div>
                    <strong>{statusItem.label}</strong>
                    <p>{statusItem.description}</p>
                  </div>
                </div>
                <span className="kanban-column-count">{columnTasks.length}</span>
              </div>
              <div className="kanban-tasks-list">
                {columnTasks.length === 0 ? (
                  <div className="kanban-empty">
                    <span className="kanban-empty-icon">📭</span>
                    Nenhum cartão nesta etapa.
                    <br />Use <b>+ Novo cartão</b> para começar.
                  </div>
                ) : (
                  columnTasks.map((task) => (
                    <KanbanTask
                      key={task.id}
                      task={task}
                      onEdit={t => { setEditing(t); setShowForm(true); }}
                      onDelete={handleDelete}
                      onMove={handleMove}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      onDragOverTask={handleDragOverTask}
                      onDropOnTask={handleDropOnTask}
                      isDragging={draggedTaskId === task.id}
                    />
                  ))
                )}
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
