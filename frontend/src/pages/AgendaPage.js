
import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import "../App.css";
import Modal from "../components/Modal";
import { API_BASE_PATH } from "../config/api";

const API_URL = `${API_BASE_PATH}/agenda/`;
const USERS_API_URL = `${API_BASE_PATH}/list/`;

function mapAgendaEvent(ev) {
  return {
    id: ev.id,
    title: ev.title,
    start: ev.start,
    end: ev.end,
    description: ev.description,
    participants: ev.participants || [],
    is_meeting: ev.is_meeting,
    is_task: ev.is_task,
    is_activity: ev.is_activity,
    backgroundColor: ev.is_meeting ? "#1976d2" : ev.is_task ? "#388e3c" : "#ffa000",
    borderColor: ev.is_meeting ? "#1976d2" : ev.is_task ? "#388e3c" : "#ffa000",
  };
}

export default function AgendaPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const calendarRef = useRef();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState({
    id: undefined,
    title: "",
    description: "",
    start: "",
    end: "",
    participants: [],
    is_meeting: false,
    is_task: false,
    is_activity: true,
  });
  const [users, setUsers] = useState([]);
  const [saving, setSaving] = useState(false);

  const meetingsCount = events.filter((eventItem) => eventItem.is_meeting).length;
  const tasksCount = events.filter((eventItem) => eventItem.is_task).length;

  async function refreshEvents() {
    const res = await fetch(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error("Erro ao atualizar agenda");
    }

    const data = await res.json();
    setEvents(data.map(mapAgendaEvent));
  }

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Erro ao buscar agenda");
        const data = await res.json();
        setEvents(data.map(mapAgendaEvent));
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
      }
      setLoading(false);
    }
    if (token) fetchEvents();
  }, [token]);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch(USERS_API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setUsers(await res.json());
      } catch {}
    }
    if (token) fetchUsers();
  }, [token]);

  function handleDateSelect(info) {
    setModalData({
      id: undefined,
      title: "",
      description: "",
      start: info.startStr,
      end: info.endStr,
      participants: [],
      is_meeting: false,
      is_task: false,
      is_activity: true,
    });
    setModalOpen(true);
  }

  function handleQuickCreate() {
    const now = new Date();
    const end = new Date(now.getTime() + 60 * 60 * 1000);
    const formatDateTimeLocal = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

    setModalData({
      id: undefined,
      title: "",
      description: "",
      start: formatDateTimeLocal(now),
      end: formatDateTimeLocal(end),
      participants: [],
      is_meeting: false,
      is_task: false,
      is_activity: true,
    });
    setModalOpen(true);
  }

  function handleEventClick(info) {
    const event = events.find((calendarEvent) => String(calendarEvent.id) === String(info.event.id));
    setModalData({
      ...event,
      start: info.event.startStr,
      end: info.event.endStr,
    });
    setModalOpen(true);
  }

  async function handleModalSave(e) {
    e.preventDefault();
    setSaving(true);
    const data = {
      title: modalData.title,
      description: modalData.description,
      start: modalData.start,
      end: modalData.end,
      participants: modalData.participants,
      is_meeting: modalData.is_meeting,
      is_task: modalData.is_task,
      is_activity: modalData.is_activity,
    };
    try {
      let res;
      if (modalData.id) {
        res = await fetch(`${API_URL}${modalData.id}/`, {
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
      if (!res.ok) throw new Error("Erro ao salvar evento");
      setModalOpen(false);
      await refreshEvents();
      toast.success(modalData.id ? "Evento atualizado com sucesso." : "Evento criado com sucesso.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
    setSaving(false);
  }

  async function handleModalDelete() {
    if (!modalData.id) return;
    if (!window.confirm("Deseja excluir este evento?")) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}${modalData.id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erro ao excluir evento");
      setModalOpen(false);
      await refreshEvents();
      toast.success("Evento excluído com sucesso.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
    setSaving(false);
  }

  return (
    <div className="agenda-page">
      <div className="agenda-hero">
        <div className="agenda-hero-copy">
          <h2>Agenda</h2>
          <p className="agenda-hero-subtitle">Organize compromissos, tarefas e atividades em uma visão ampla, limpa e fácil de operar.</p>
        </div>
        <div className="agenda-hero-actions">
          <div className="agenda-summary-card">
            <strong>{events.length}</strong>
            <span>{events.length === 1 ? "evento cadastrado" : "eventos cadastrados"}</span>
            <small>{meetingsCount} reuniões • {tasksCount} tarefas</small>
          </div>
          <button type="button" className="agenda-add-btn" onClick={handleQuickCreate}>
            Novo evento
          </button>
        </div>
      </div>
      {error && <div className="login-error">{error}</div>}
      {loading ? (
        <div>Carregando agenda...</div>
      ) : (
        <div className="agenda-calendar-shell">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay"
            }}
            events={events}
            select={handleDateSelect}
            eventClick={handleEventClick}
            selectable={true}
            dayMaxEventRows={3}
            expandRows
            height="auto"
          />
        </div>
      )}
      {modalOpen && (
        <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
          <form className="agenda-form" onSubmit={handleModalSave}>
            <h2>{modalData.id ? 'Editar Evento' : 'Novo Evento'}</h2>
            <label>Título
              <input
                type="text"
                value={modalData.title}
                onChange={e => setModalData({ ...modalData, title: e.target.value })}
                required
              />
            </label>
            <label>Participantes
              <select
                multiple
                value={modalData.participants}
                onChange={e => {
                  const options = Array.from(e.target.selectedOptions, o => o.value);
                  setModalData({ ...modalData, participants: options });
                }}
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.username || u.email || u.name}</option>
                ))}
              </select>
            </label>
            <label>Data e Hora de Início
              <input
                type="datetime-local"
                value={modalData.start ? modalData.start.slice(0, 16) : ''}
                onChange={e => setModalData({ ...modalData, start: e.target.value })}
                required
              />
            </label>
            <label>Data e Hora de Término
              <input
                type="datetime-local"
                value={modalData.end ? modalData.end.slice(0, 16) : ''}
                onChange={e => setModalData({ ...modalData, end: e.target.value })}
                required
              />
            </label>
            <label>Observação
              <textarea
                value={modalData.description}
                onChange={e => setModalData({ ...modalData, description: e.target.value })}
                placeholder="Observações do evento"
              />
            </label>
            <div className="agenda-form-actions">
              <button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
              {modalData.id && (
                <button type="button" className="danger" onClick={handleModalDelete} disabled={saving}>
                  Excluir
                </button>
              )}
              <button type="button" onClick={() => setModalOpen(false)} disabled={saving}>Cancelar</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
