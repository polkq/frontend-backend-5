import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3002";

export default function LandingPage() {
  const [status, setStatus] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const body = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message")
    };

    const response = await fetch(`${API_URL}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (response.ok) {
      setStatus("Заявка отправлена. Мы свяжемся с вами.");
      event.currentTarget.reset();
    } else {
      setStatus("Ошибка отправки. Попробуйте позже.");
    }
  }

  return (
    <article className="landing">
      <section className="hero">
        <p className="badge">Lighthouse-focused PWA</p>
        <h2>IT Launch Course</h2>
        <p>
          Адаптивный лендинг с офлайн-режимом, SEO-оптимизацией и API для заявок.
        </p>
        <a href="#contact" className="cta">
          Оставить заявку
        </a>
      </section>

      <section className="grid3">
        <div className="card">
          <h3>Mobile-first</h3>
          <p>Интерфейс оптимизирован для смартфонов, планшетов и десктопа.</p>
        </div>
        <div className="card">
          <h3>PWA</h3>
          <p>Service Worker кэширует ресурсы, сайт доступен без интернета.</p>
        </div>
        <div className="card">
          <h3>SEO</h3>
          <p>Meta, Open Graph и canonical настроены для индексации.</p>
        </div>
      </section>

      <section id="contact" className="card">
        <h3>Получить программу курса</h3>
        <form onSubmit={onSubmit} className="leadForm">
          <input name="name" placeholder="Имя" required />
          <input name="email" type="email" placeholder="Email" required />
          <textarea name="message" placeholder="Сообщение" rows="4" />
          <button type="submit">Отправить</button>
        </form>
        {status ? <p>{status}</p> : null}
      </section>
    </article>
  );
}
