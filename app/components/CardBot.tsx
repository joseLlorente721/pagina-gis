"use client";

import { useState, type FormEvent } from "react";

export default function CardBot({ onCreated }: { onCreated: (id: string) => void }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message || pending) return;
    setPending(true);
    setStatus("");
    try {
      const response = await fetch("/api/bot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: message }),
      });
      const body = (await response.json().catch(() => ({}))) as { id?: string; error?: string; label?: string };
      if (!response.ok || !body.id) {
        setStatus(body.error || "No pude colgar la bola.");
        return;
      }
      setText("");
      setStatus(`Colgué ${body.label || "la bola"}.`);
      onCreated(body.id);
    } catch {
      setStatus("El bot no responde.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <p className="kicker">Bot</p>
      <h2>Nueva bola</h2>
      <p>La primera línea es el nombre. Lo que sigue queda dentro de la bola.</p>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={"Una nota\n\nEl texto que quiero que lea."}
        rows={5}
      />
      <div className="row">
        <button className="solid" type="submit" disabled={pending || !text.trim()}>
          {pending ? "Colgando…" : "Colgarla"}
        </button>
        {status ? <span className="saved">{status}</span> : null}
      </div>
    </form>
  );
}
