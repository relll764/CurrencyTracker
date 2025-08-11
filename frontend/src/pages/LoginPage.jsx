import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [login, setLogin] = useState("");
  const [parol, setParol] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch("http://localhost:7001/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ login, parol }),
    });

    const data = await response.json();

    if (data.message === "Успешный вход") {
      navigate("/"); // редирект на главную
    } else {
      alert("Неверный логин или пароль");
    }
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit} className="form-box">
        <h2>Вход</h2>
        <input
          type="text"
          placeholder="Логин"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Пароль"
          value={parol}
          onChange={(e) => setParol(e.target.value)}
        />
        <button type="submit">Войти</button>
      </form>
    </div>
  );
}
