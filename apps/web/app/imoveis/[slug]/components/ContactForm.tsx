// apps/web/app/imoveis/[slug]/components/ContactForm.tsx
// ⛔ NÃO ALTERE ESTE ARQUIVO — testes dependem dele como está.
"use client";

import { useState } from "react";

interface ContactFormProps {
  propertyId: string;
  propertyTitle: string;
}

export function ContactForm({ propertyId, propertyTitle }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(`Olá, tenho interesse no imóvel "${propertyTitle}".`);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId, name, email, phone, message }),
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="luxury-card" style={{ padding: 40, textAlign: "center", justifyContent: "center", border: "1px solid #f3f4f6", borderRadius: 16 }}>
        <p style={{ fontSize: 20, fontWeight: 500, color: "#111827", marginBottom: 8 }}>Mensagem enviada!</p>
        <p style={{ color: "#4b5563", fontSize: 15 }}>Entraremos em contato em até 24h.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="luxury-card" style={{ padding: 32, border: "1px solid #f3f4f6", borderRadius: 16 }}>
      <h3 style={{ fontSize: 20, fontWeight: 500, marginBottom: 24, color: "#111827", letterSpacing: "-0.01em" }}>
        Agendar visita
      </h3>
      <input className="luxury-input" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="luxury-input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input className="luxury-input" placeholder="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <textarea className="luxury-input" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} style={{ resize: "vertical" }} />
      <button className="luxury-btn-primary" type="submit" style={{ marginTop: 8 }}>Enviar</button>
    </form>
  );
}
