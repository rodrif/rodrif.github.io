"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";

const STORAGE_KEY = "daily-race-team-v1";
const EXAMPLE_NAMES = ["Ana", "Marcos", "Sofi", "Diego", "Vale"];
const CARS = ["🏎️", "🚙", "🚕", "🚓", "🚗", "🏁", "🚘", "🚔", "🚕", "🚙"];
type RaceStatus = "ready" | "racing" | "finished";

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const j = Math.floor((random[0] / 0x1_0000_0000) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function readNames(value: string) {
  return [...new Set(value.split(/[\n,;]+/).map((name) => name.trim()).filter(Boolean))];
}

export default function DailyRace() {
  const [text, setText] = useState(EXAMPLE_NAMES.join("\n"));
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<RaceStatus>("ready");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [order, setOrder] = useState<string[]>([]);
  const names = useMemo(() => readNames(text), [text]);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setText(stored);
      setSaved(true);
    }
  }, []);

  useEffect(() => {
    if (status !== "racing") return;
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 150);
    return () => window.clearInterval(interval);
  }, [status]);

  function startRace() {
    if (names.length < 2) return;
    setOrder(shuffle(names));
    setElapsedSeconds(0);
    setStatus("racing");
  }

  function resetRace() {
    setStatus("ready");
    setOrder([]);
    setElapsedSeconds(0);
  }

  function saveTeam() {
    window.localStorage.setItem(STORAGE_KEY, text);
    setSaved(true);
  }

  function clearTeam() {
    window.localStorage.removeItem(STORAGE_KEY);
    setSaved(false);
  }

  const sortedOrder = order;
  return (
    <main className="race-page">
      <div className="race-shell">
        <header className="race-topbar">
          <a className="race-back" href="/" aria-label="Volver al inicio">← <span>Inicio</span></a>
          <span className="race-brand"><span className="brand-dot" /> DAILY PIT STOP</span>
          <span className="race-duration">⏱ CARRERA CORTA</span>
        </header>

        <section className="race-intro">
          <div className="race-eyebrow"><span /> CEREMONIA DE ORDEN</div>
          <h1>¿Quién toma<br /><em>la primera curva?</em></h1>
          <p>Una carrera corta para definir quién comparte primero en la daily de hoy.</p>
        </section>

        <section className="race-board" aria-label="Carrera de autos">
          <div className="board-heading">
            <div>
              <span className="board-label">GRAN PREMIO · DAILY</span>
              <h2>{status === "ready" ? "La grilla de salida" : status === "racing" ? "¡A toda velocidad!" : "Bandera a cuadros"}</h2>
            </div>
            <div className={`race-clock ${status === "racing" ? "clock-live" : ""}`} aria-live="polite">
              <span>{String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}</span>
              <b>:</b>
              <span>{String(elapsedSeconds % 60).padStart(2, "0")}</span>
            </div>
          </div>

          {status === "ready" ? (
            <div className="starting-grid">
              {names.slice(0, 6).map((name, index) => (
                <div className="grid-driver" key={`${name}-${index}`}>
                  <span className="grid-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="grid-car">{CARS[index % CARS.length]}</span>
                  <span className="grid-name">{name}</span>
                </div>
              ))}
              {names.length > 6 && <div className="grid-extra">+{names.length - 6} en boxes</div>}
              {names.length === 0 && <div className="grid-empty">Agregá participantes para armar la grilla.</div>}
            </div>
          ) : (
            <div className={`track ${status === "finished" ? "track-finished" : ""}`}>
              <div className="track-labels"><span>BOXES</span><span>META</span></div>
              <div className="finish-line" aria-hidden="true" />
              {sortedOrder.map((name, index) => {
                const duration = sortedOrder.length === 1 ? 12 : 7 + (index / (sortedOrder.length - 1)) * 7;
                const finishPosition = 73 + Math.min(index, 13) * 1.45;
                return (
                  <div className="track-lane" key={`${name}-${index}`}>
                    <span className="lane-name" title={name}>{name}</span>
                    <span
                      className={`racer ${status === "racing" ? "racer-moving" : ""}`}
                      onAnimationEnd={() => {
                        if (index === sortedOrder.length - 1) setStatus("finished");
                      }}
                      style={{
                        "--finish": `${finishPosition}%`,
                        "--duration": `${duration}s`,
                        "--lane": "0s",
                      } as CSSProperties}
                    >{CARS[index % CARS.length]}</span>
                    <span className="lane-stripe" />
                    {status === "finished" && <span className="finish-rank">{String(index + 1).padStart(2, "0")}</span>}
                  </div>
                );
              })}
            </div>
          )}

          <div className="board-footer">
            <span>{status === "ready" ? `${names.length} ${names.length === 1 ? "PILOTO" : "PILOTOS"} EN PISTA` : status === "finished" ? "CLASIFICACIÓN OFICIAL" : "MOTORES ENCENDIDOS"}</span>
            <span className="live-indicator">● <b>{status === "racing" ? "EN VIVO" : status === "finished" ? "FINALIZADA" : "LISTOS"}</b></span>
          </div>
        </section>

        {status === "ready" ? (
          <section className="race-controls">
            <label htmlFor="team-names">La escudería <span>Nombres separados por salto de línea</span></label>
            <textarea id="team-names" value={text} onChange={(event) => { setText(event.target.value); setSaved(false); }} placeholder="Ana&#10;Marcos&#10;Sofi" rows={4} />
            <div className="team-actions">
              <span>{names.length} {names.length === 1 ? "participante" : "participantes"}</span>
              <div>
                {saved ? <button className="text-button" onClick={clearTeam}>Borrar equipo guardado</button> : <button className="text-button" onClick={saveTeam}>Guardar equipo</button>}
              </div>
            </div>
            <button className="start-button" onClick={startRace} disabled={names.length < 2}>
              <span>🏁</span> LARGAR CARRERA <span className="button-arrow">↗</span>
            </button>
            {names.length < 2 && <p className="validation-note">Agregá al menos 2 nombres para largar.</p>}
          </section>
        ) : status === "racing" ? (
          <div className="race-status-copy"><span className="pulse-dot" /> La clasificación se revela al cruzar la meta.</div>
        ) : (
          <section className="results-panel">
            <div className="results-heading"><div><span className="board-label">ORDEN DE LA DAILY</span><h2>Así queda la grilla</h2></div><span className="trophy">🏆</span></div>
            <ol className="results-list">
              {sortedOrder.map((name, index) => <li key={`${name}-${index}`}><span className="result-place">{String(index + 1).padStart(2, "0")}</span><span className="result-car">{CARS[index % CARS.length]}</span><span className="result-name">{name}</span>{index === 0 && <span className="pole-label">POLE</span>}</li>)}
            </ol>
            <button className="start-button replay-button" onClick={resetRace}>↻ <span>OTRA CARRERA</span> <span className="button-arrow">↗</span></button>
          </section>
        )}

        <footer className="race-footnote"><span>HECHO PARA DAILIES MÁS LIVIANAS</span><span>BUENA SUERTE, EQUIPO <b>✳</b></span></footer>
      </div>
    </main>
  );
}
