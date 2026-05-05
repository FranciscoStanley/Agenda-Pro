// src/pages/SettingsPage.js
import React, { useState } from "react";
import { toast } from "react-toastify";
import "../App.css";

export default function SettingsPage() {
  const [theme, setTheme] = useState("light");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [msg, setMsg] = useState("");

  function handleSave(e) {
    e.preventDefault();
    // Aqui você pode integrar com backend futuramente
    setMsg("Preferências salvas com sucesso!");
    toast.success("Preferências salvas com sucesso.");
  }

  return (
    <div className="settings-page">
      <h2 style={{display:'flex',alignItems:'center',gap:10}}>
        <span role="img" aria-label="configurações">⚙️</span> Configurações do Usuário
      </h2>
      <p style={{color:'#6b7a90',marginTop:-10,marginBottom:18,fontSize:'1.08em'}}>Personalize sua experiência, tema e preferências de notificação.</p>
      <form className="settings-form" onSubmit={handleSave}>
        <div className="settings-form-row">
          <label>Tema:</label>
          <select value={theme} onChange={e => setTheme(e.target.value)}>
            <option value="light">Claro</option>
            <option value="dark">Escuro</option>
          </select>
        </div>
        <div className="settings-form-row">
          <label>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={e => setEmailNotifications(e.target.checked)}
            />
            Receber notificações por e-mail
          </label>
        </div>
        <div className="settings-form-actions">
          <button type="submit">Salvar</button>
        </div>
        {msg && <div className="settings-success">{msg}</div>}
      </form>
    </div>
  );
}
