"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

export default function AdminGate() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/session")
      .then((response) => response.json())
      .then((data: { ok?: boolean }) => setAuthed(Boolean(data.ok)))
      .catch(() => setAuthed(false))
      .finally(() => setReady(true));
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (!response.ok) {
      setError("Contraseña incorrecta.");
      return;
    }
    setPassword("");
    setAuthed(true);
  }

  async function reset() {
    setBusy(true);
    setNotice("");
    setError("");
    const response = await fetch("/api/admin/reset", { method: "POST", cache: "no-store" });
    setBusy(false);
    if (response.status === 401) {
      setError("No pude reiniciar. Entra otra vez.");
      setAuthed(false);
      return;
    }
    if (!response.ok) {
      const failed = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(failed?.error ? `No pude reiniciar las bolas (${failed.error}).` : "No pude reiniciar las bolas. Intenta de nuevo.");
      return;
    }
    const book = (await response.json().catch(() => null)) as { generation?: number } | null;
    if (!book) {
      setError("No pude reiniciar las bolas. Intenta de nuevo.");
      return;
    }
    localStorage.setItem("tree-opened", "[]");
    localStorage.setItem("tree-opened-generation", String(book.generation ?? ""));
    localStorage.setItem("tree-opened-migrated", "1");
    localStorage.removeItem("tree-last");
    setNotice("Listo. Las bolas se pueden abrir otra vez.");
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setNotice("");
  }

  return (
    <div className="sky menu-sky">
      <main className="admin-gate">
        <Link href="/christmas" className="admin-back">
          ← Volver al árbol
        </Link>
        <p className="eyebrow">Superusuario</p>
        <h1>Las bolas</h1>
        {!ready ? <p className="dedication">Un momento.</p> : null}
        {ready && !authed ? (
          <form className="admin-form" onSubmit={login}>
            <p>Desde aquí puedes volver a abrir todas las bolas.</p>
            <label>
              Contraseña
              <input
                type="password"
                value={password}
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error ? <p className="admin-error">{error}</p> : null}
            <button type="submit" disabled={busy || !password}>
              Entrar
            </button>
          </form>
        ) : null}
        {ready && authed ? (
          <div className="admin-form">
            <p>Tú puedes abrir las bolas cuando quieras, reiniciarlas y ver cómo quedan encendidas. Ella no necesita una cuenta: si entra sin esta contraseña, cada bola espera su día.</p>
            {notice ? <p>{notice}</p> : null}
            {error ? <p className="admin-error">{error}</p> : null}
            <button type="button" onClick={reset} disabled={busy}>
              Reiniciar las bolas
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem("tree-as-her", "1");
                window.location.href = "/christmas";
              }}
            >
              Ver como ella
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("tree-as-her");
                window.location.href = "/christmas";
              }}
            >
              Ver como yo
            </button>
            <button type="button" className="admin-quiet" onClick={logout}>
              Salir
            </button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
