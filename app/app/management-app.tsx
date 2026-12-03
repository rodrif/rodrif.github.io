"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import styles from "./app.module.css";

type Section = "dashboard" | "reservations" | "people" | "events" | "services";
type ReservationStatus = "Confirmada" | "Pendiente" | "Cancelada";
type ModalKind = "reservation" | "person" | "event";

type Reservation = {
  id: number;
  name: string;
  initials: string;
  detail: string;
  date: string;
  time: string;
  status: ReservationStatus;
  color: string;
};

type Person = {
  id: number;
  name: string;
  initials: string;
  type: string;
  contact: string;
  lastVisit: string;
  status: "Activa" | "Nueva";
  color: string;
};

type EventItem = {
  id: number;
  title: string;
  category: string;
  date: string;
  time: string;
  enrolled: number;
  capacity: number;
  color: string;
};

const navItems: { id: Section; label: string; icon: IconName }[] = [
  { id: "dashboard", label: "Inicio", icon: "grid" },
  { id: "reservations", label: "Reservas", icon: "calendar" },
  { id: "people", label: "Personas", icon: "users" },
  { id: "events", label: "Eventos", icon: "spark" },
  { id: "services", label: "Servicios", icon: "layers" },
];

const initialReservations: Reservation[] = [
  { id: 1, name: "Lucía Fernández", initials: "LF", detail: "Consulta inicial", date: "Hoy", time: "09:00", status: "Confirmada", color: "lavender" },
  { id: 2, name: "Mateo Sosa", initials: "MS", detail: "Sesión individual", date: "Hoy", time: "10:30", status: "Confirmada", color: "peach" },
  { id: 3, name: "Camila Torres", initials: "CT", detail: "Evaluación", date: "Hoy", time: "12:00", status: "Pendiente", color: "mint" },
  { id: 4, name: "Julián Castro", initials: "JC", detail: "Actividad grupal", date: "Hoy", time: "14:00", status: "Confirmada", color: "blue" },
  { id: 5, name: "Sofía Romero", initials: "SR", detail: "Seguimiento", date: "Hoy", time: "15:30", status: "Pendiente", color: "rose" },
];

const initialPeople: Person[] = [
  { id: 1, name: "Lucía Fernández", initials: "LF", type: "Paciente", contact: "lucia.f@email.com", lastVisit: "Hoy, 09:00", status: "Activa", color: "lavender" },
  { id: 2, name: "Mateo Sosa", initials: "MS", type: "Cliente", contact: "mateo.s@email.com", lastVisit: "Hoy, 10:30", status: "Activa", color: "peach" },
  { id: 3, name: "Camila Torres", initials: "CT", type: "Paciente", contact: "camila.t@email.com", lastVisit: "Hoy, 12:00", status: "Nueva", color: "mint" },
  { id: 4, name: "Julián Castro", initials: "JC", type: "Socio", contact: "julian.c@email.com", lastVisit: "Ayer, 16:15", status: "Activa", color: "blue" },
  { id: 5, name: "Sofía Romero", initials: "SR", type: "Cliente", contact: "sofia.r@email.com", lastVisit: "Ayer, 11:00", status: "Activa", color: "rose" },
];

const initialEvents: EventItem[] = [
  { id: 1, title: "Taller de bienestar", category: "Taller", date: "Sáb, 05 dic", time: "10:00", enrolled: 18, capacity: 24, color: "lavender" },
  { id: 2, title: "Encuentro de comunidad", category: "Comunidad", date: "Mar, 08 dic", time: "18:30", enrolled: 32, capacity: 40, color: "mint" },
  { id: 3, title: "Jornada abierta", category: "Jornada", date: "Vie, 11 dic", time: "09:30", enrolled: 12, capacity: 20, color: "peach" },
];

const serviceItems = [
  { title: "Consulta individual", category: "Atención", duration: "45 min", price: "$ 18.000", color: "lavender" },
  { title: "Sesión de seguimiento", category: "Atención", duration: "30 min", price: "$ 14.000", color: "mint" },
  { title: "Actividad grupal", category: "Grupal", duration: "90 min", price: "$ 9.500", color: "peach" },
  { title: "Evaluación inicial", category: "Atención", duration: "60 min", price: "$ 22.000", color: "blue" },
];

type IconName = "grid" | "calendar" | "users" | "spark" | "layers" | "search" | "bell" | "plus" | "arrow" | "clock" | "dots" | "filter" | "close" | "chevron" | "check" | "chart" | "menu";

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<IconName, ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M16 3v4M8 3v4M4 9.5h16" /><path d="m9 15 2 2 4-4" /></>,
    users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20" /><circle cx="9.5" cy="7.5" r="3.5" /><path d="M17 11a3.5 3.5 0 1 0-.5-6.9M17 14.5h.5a4 4 0 0 1 4 4V20" /></>,
    spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    chart: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function initialsFor(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function formatDate(date: string) {
  if (!date) return "Fecha a definir";
  return format(new Date(`${date}T12:00:00`), "EEE, dd MMM", { locale: es }).replace(/\./g, "");
}

const weeklyReservations = [
  { day: "Lun", value: 48 }, { day: "Mar", value: 72 }, { day: "Mié", value: 59 },
  { day: "Jue", value: 88 }, { day: "Vie", value: 66 }, { day: "Sáb", value: 39 }, { day: "Dom", value: 22 },
];

function Status({ children }: { children: ReservationStatus | "Activa" | "Nueva" }) {
  const className = children === "Confirmada" || children === "Activa" ? styles.statusPositive : children === "Pendiente" || children === "Nueva" ? styles.statusPending : styles.statusMuted;
  return <span className={`${styles.status} ${className}`}><span />{children}</span>;
}

export default function ManagementApp() {
  const [section, setSection] = useState<Section>("dashboard");
  const [reservations, setReservations] = useState(initialReservations);
  const [people, setPeople] = useState(initialPeople);
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState("");
  const [chartReady, setChartReady] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"Todas" | ReservationStatus>("Todas");
  const [modal, setModal] = useState<ModalKind | null>(null);
  const [formName, setFormName] = useState("");
  const [formDetail, setFormDetail] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const visibleReservations = useMemo(() => reservations.filter((item) => {
    const query = search.toLowerCase();
    return (statusFilter === "Todas" || item.status === statusFilter) && `${item.name} ${item.detail} ${item.status}`.toLowerCase().includes(query);
  }), [reservations, search, statusFilter]);
  const visiblePeople = useMemo(() => people.filter((item) => `${item.name} ${item.type} ${item.contact}`.toLowerCase().includes(search.toLowerCase())), [people, search]);
  const visibleEvents = useMemo(() => events.filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase())), [events, search]);

  const title = navItems.find((item) => item.id === section)?.label ?? "Inicio";

  useEffect(() => setChartReady(true), []);

  function openModal(kind: ModalKind) {
    setModal(kind);
    setFormName("");
    setFormDetail("");
    setFormDate("");
    setFormTime("");
  }

  function notify(message: string) {
    toast(message);
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const initials = initialsFor(formName);
    const nextId = Date.now();
    if (modal === "reservation") {
      setReservations((current) => [{ id: nextId, name: formName, initials, detail: formDetail || "Reserva general", date: formatDate(formDate), time: formTime || "—", status: "Pendiente", color: "lavender" }, ...current]);
      setSection("reservations");
      notify("La reserva quedó agregada a la agenda.");
    } else if (modal === "person") {
      setPeople((current) => [{ id: nextId, name: formName, initials, type: formDetail || "Persona", contact: "Contacto pendiente", lastVisit: "Sin reservas", status: "Nueva", color: "lavender" }, ...current]);
      setSection("people");
      notify("La persona quedó agregada.");
    } else if (modal === "event") {
      setEvents((current) => [{ id: nextId, title: formName, category: formDetail || "Actividad", date: formatDate(formDate), time: formTime || "—", enrolled: 0, capacity: 20, color: "lavender" }, ...current]);
      setSection("events");
      notify("El evento quedó creado.");
    }
    setModal(null);
  }

  function toggleStatus(id: number) {
    setReservations((current) => current.map((item) => item.id === id ? { ...item, status: item.status === "Confirmada" ? "Pendiente" : "Confirmada" } : item));
    notify("Estado de la reserva actualizado.");
  }

  function selectSection(next: Section) {
    setSection(next);
    setSearch("");
    setMobileNavOpen(false);
  }

  return (
    <div className={styles.appFrame}>
      <aside className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandRow}>
          <div className={styles.brandMark}><span /><span /><span /></div>
          <div><div className={styles.brandName}>nexo</div><div className={styles.brandCaption}>GESTIÓN SIMPLE</div></div>
          <button className={styles.mobileClose} onClick={() => setMobileNavOpen(false)} aria-label="Cerrar menú"><Icon name="close" /></button>
        </div>
        <button className={styles.workspace} onClick={() => notify("Espacio de trabajo de demostración")}>
          <span className={styles.workspaceAvatar}>N</span>
          <span className={styles.workspaceText}><strong>Mi organización</strong><small>Plan profesional</small></span>
          <span className={styles.workspaceChevron}><Icon name="chevron" size={15} /></span>
        </button>
        <div className={styles.navLabel}>MENÚ PRINCIPAL</div>
        <nav className={styles.navList} aria-label="Navegación principal">
          {navItems.map((item) => <button key={item.id} onClick={() => selectSection(item.id)} className={`${styles.navItem} ${section === item.id ? styles.navActive : ""}`} aria-current={section === item.id ? "page" : undefined}>
            <Icon name={item.icon} size={18} /><span>{item.label}</span>{item.id === "reservations" && <span className={styles.navCount}>{reservations.length}</span>}
          </button>)}
        </nav>
        <div className={styles.navDivider} />
        <button className={styles.navItem} onClick={() => notify("La configuración estará disponible en la siguiente etapa.")}><Icon name="layers" size={18} /><span>Configuración</span></button>
        <div className={styles.sidebarBottom}>
          <div className={styles.helpCard}><div className={styles.helpIcon}>✦</div><strong>Un espacio para todo</strong><p>Organizá tus turnos, personas y actividades desde un solo lugar.</p><button onClick={() => notify("Esta es una vista de demostración interactiva.")}>Conocer más <Icon name="arrow" size={14} /></button></div>
          <button className={styles.accountRow} onClick={() => notify("Perfil de demostración")}><span className={`${styles.avatar} ${styles.avatarBlue}`}>AR</span><span className={styles.accountText}><strong>Alex Rivera</strong><small>Administrador</small></span><Icon name="dots" size={17} /></button>
        </div>
      </aside>

      {mobileNavOpen && <button className={styles.mobileScrim} onClick={() => setMobileNavOpen(false)} aria-label="Cerrar navegación" />}

      <main className={styles.mainArea}>
        <header className={styles.topbar}>
          <button className={styles.mobileMenu} onClick={() => setMobileNavOpen(true)} aria-label="Abrir menú"><Icon name="menu" /></button>
          <div className={styles.breadcrumb}><span>Mi organización</span><Icon name="chevron" size={14} /><strong>{title}</strong></div>
          <div className={styles.topbarActions}>
            <label className={styles.searchBox}>
              <Icon name="search" size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar en tu espacio..." aria-label="Buscar" />
              <kbd>⌘ K</kbd>
            </label>
            <button className={styles.iconButton} onClick={() => notify("No tenés notificaciones nuevas.")} aria-label="Notificaciones"><Icon name="bell" size={18} /><i /></button>
            <span className={`${styles.avatar} ${styles.avatarBlue} ${styles.topAvatar}`}>AR</span>
          </div>
        </header>

        <div className={styles.content}>
          {section === "dashboard" ? <>
            <div className={styles.welcomeRow}>
              <div><div className={styles.eyebrow}><span className={styles.liveDot} /> HOY · AGENDA DIARIA</div><h1>Todo en orden, <em>Alex.</em></h1><p>Este es el resumen de lo que pasa en tu espacio.</p></div>
              <button className={styles.primaryButton} onClick={() => openModal("reservation")}><Icon name="plus" size={17} /> Nueva reserva</button>
            </div>

            <section className={styles.metricsGrid} aria-label="Resumen">
              <Metric label="Reservas hoy" value={reservations.length + 7} hint="3 pendientes de confirmar" icon="calendar" color="violet" />
              <Metric label="Personas activas" value={248 + people.length - initialPeople.length} hint="12 se sumaron este mes" icon="users" color="blue" />
              <Metric label="Eventos próximos" value={events.length + 1} hint="El próximo es este sábado" icon="spark" color="amber" />
              <Metric label="Ocupación promedio" value="86%" hint="+8% respecto al mes pasado" icon="chart" color="green" />
            </section>

            <div className={styles.dashboardGrid}>
              <Card className={`${styles.panel} ${styles.agendaPanel}`}>
                <div className={styles.panelHeader}><div><div className={styles.panelEyebrow}>MIÉRCOLES · 12 JUN</div><h2>Agenda de hoy</h2></div><button className={styles.textLink} onClick={() => selectSection("reservations")}>Ver agenda <Icon name="arrow" size={15} /></button></div>
                <div className={styles.tableWrap}><table className={styles.dataTable}><thead><tr><th>PERSONA</th><th>SERVICIO</th><th>HORARIO</th><th>ESTADO</th><th /></tr></thead><tbody>{reservations.slice(0, 4).map((item) => <tr key={item.id}><td><div className={styles.personCell}><span className={`${styles.avatar} ${styles[`avatar_${item.color}`]}`}>{item.initials}</span><strong>{item.name}</strong></div></td><td className={styles.detailCell}>{item.detail}</td><td><span className={styles.timeCell}><Icon name="clock" size={14} />{item.time}</span></td><td><button className={styles.statusButton} onClick={() => toggleStatus(item.id)} aria-label={`Cambiar estado de ${item.name}`}><Status>{item.status}</Status></button></td><td><button className={styles.rowMenu} onClick={() => notify(`Reserva de ${item.name}`)} aria-label={`Más opciones para ${item.name}`}><Icon name="dots" size={17} /></button></td></tr>)}</tbody></table></div>
                <button className={styles.panelFooter} onClick={() => selectSection("reservations")}>Ver todas las reservas <Icon name="arrow" size={15} /></button>
              </Card>

              <section className={`${styles.panel} ${styles.eventsPanel}`}>
                <div className={styles.panelHeader}><div><div className={styles.panelEyebrow}>AGENDA</div><h2>Próximos eventos</h2></div><button className={styles.roundButton} onClick={() => openModal("event")} aria-label="Crear evento"><Icon name="plus" size={17} /></button></div>
                <div className={styles.eventStack}>{events.slice(0, 3).map((event) => <EventCard key={event.id} event={event} />)}</div>
                <button className={styles.panelFooter} onClick={() => selectSection("events")}>Ir al calendario <Icon name="arrow" size={15} /></button>
              </section>

              <Card className={`${styles.panel} ${styles.chartPanel}`}>
                <div className={styles.panelHeader}><div><div className={styles.panelEyebrow}>ACTIVIDAD</div><h2>Reservas esta semana</h2></div><button className={styles.periodButton} onClick={() => notify("Mostrando los últimos 7 días.")}>Últimos 7 días <Icon name="chevron" size={14} /></button></div>
                <div className={styles.chartArea} aria-label="Gráfico de reservas por día">
                  {chartReady && <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={126} initialDimension={{ width: 500, height: 126 }}>
                    <BarChart data={weeklyReservations} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#f0f1f4" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#9298a3" }} />
                      <YAxis hide />
                      <Tooltip cursor={{ fill: "#f7f6fb" }} contentStyle={{ borderRadius: 9, borderColor: "#ececf1", fontSize: 12 }} />
                      <Bar dataKey="value" name="Reservas" fill="#b9addf" activeBar={{ fill: "#7056d2" }} radius={[5, 5, 1, 1]} maxBarSize={25} />
                    </BarChart>
                  </ResponsiveContainer>}
                </div>
              </Card>

              <section className={`${styles.panel} ${styles.quickPanel}`}>
                <div className={styles.panelHeader}><div><div className={styles.panelEyebrow}>ACCESO RÁPIDO</div><h2>¿Qué necesitás hacer?</h2></div></div>
                <div className={styles.quickActions}>
                  <QuickAction icon="calendar" title="Agendar reserva" text="Sumá un turno a la agenda" onClick={() => openModal("reservation")} />
                  <QuickAction icon="users" title="Agregar persona" text="Paciente, cliente o socio" onClick={() => openModal("person")} />
                  <QuickAction icon="spark" title="Crear evento" text="Organizá una actividad" onClick={() => openModal("event")} />
                </div>
              </section>
            </div>
            <div className={styles.demoNote}><span>i</span> Vista de demostración · Los cambios se mantienen solo mientras esta página esté abierta.</div>
          </> : <SectionView
            section={section}
            reservations={visibleReservations}
            people={visiblePeople}
            events={visibleEvents}
            statusFilter={statusFilter}
            onStatusFilter={setStatusFilter}
            onCreate={openModal}
            onToggleStatus={toggleStatus}
            onNotify={notify}
          />}
        </div>
      </main>

      <Dialog open={Boolean(modal)} onOpenChange={(open) => { if (!open) setModal(null); }}>
        {modal && <DialogContent className={styles.modal} showCloseButton={false}>
          <div className={styles.modalHead}><div><div className={styles.panelEyebrow}>MI ORGANIZACIÓN</div><DialogTitle id="modal-title">{modal === "reservation" ? "Nueva reserva" : modal === "person" ? "Agregar persona" : "Crear evento"}</DialogTitle></div><button className={styles.iconButton} onClick={() => setModal(null)} aria-label="Cerrar"><Icon name="close" /></button></div>
          <form onSubmit={submitForm} className={styles.modalForm}>
            <label>{modal === "event" ? "Nombre del evento" : "Nombre completo"}<input required autoFocus value={formName} onChange={(event) => setFormName(event.target.value)} placeholder={modal === "event" ? "Ej. Taller de bienestar" : "Ej. Alex González"} /></label>
            <label>{modal === "reservation" ? "Servicio o actividad" : modal === "person" ? "Tipo de persona" : "Categoría"}
              {modal === "person" ? <Select value={formDetail} onValueChange={setFormDetail}><SelectTrigger className={styles.formSelect}><SelectValue placeholder="Seleccionar tipo" /></SelectTrigger><SelectContent><SelectItem value="Paciente">Paciente</SelectItem><SelectItem value="Cliente">Cliente</SelectItem><SelectItem value="Socio">Socio</SelectItem><SelectItem value="Otro">Otro</SelectItem></SelectContent></Select> : <input value={formDetail} onChange={(event) => setFormDetail(event.target.value)} placeholder={modal === "reservation" ? "Ej. Consulta individual" : "Ej. Taller"} />}
            </label>
            {modal !== "person" && <div className={styles.formRow}><label>Fecha<input type="date" required value={formDate} onChange={(event) => setFormDate(event.target.value)} /></label><label>Horario<input type="time" value={formTime} onChange={(event) => setFormTime(event.target.value)} /></label></div>}
            <div className={styles.modalActions}><button type="button" className={styles.secondaryButton} onClick={() => setModal(null)}>Cancelar</button><button type="submit" className={styles.primaryButton}><Icon name="plus" size={16} />{modal === "reservation" ? "Crear reserva" : modal === "person" ? "Agregar persona" : "Crear evento"}</button></div>
          </form>
        </DialogContent>}
      </Dialog>
      <Toaster position="bottom-right" />
    </div>
  );
}

function Metric({ label, value, hint, icon, color }: { label: string; value: string | number; hint: string; icon: IconName; color: string }) {
  return <article className={styles.metricCard}><div className={`${styles.metricIcon} ${styles[`metric_${color}`]}`}><Icon name={icon} size={19} /></div><div className={styles.metricLabel}>{label}</div><div className={styles.metricValue}>{value}</div><div className={styles.metricHint}><span>↗</span> {hint}</div></article>;
}

function EventCard({ event }: { event: EventItem }) {
  return <article className={styles.eventCard}><div className={`${styles.eventDate} ${styles[`event_${event.color}`]}`}><strong>{event.date.split(" ")[1]?.replace(",", "")}</strong><span>{event.date.split(",")[0]}</span></div><div className={styles.eventInfo}><strong>{event.title}</strong><span>{event.time} · {event.category}</span><div className={styles.eventCapacity}><div><i style={{ width: `${Math.min(100, event.enrolled / event.capacity * 100)}%` }} /></div><small>{event.enrolled}/{event.capacity} lugares</small></div></div><button className={styles.rowMenu} aria-label={`Opciones de ${event.title}`}><Icon name="dots" size={17} /></button></article>;
}

function QuickAction({ icon, title, text, onClick }: { icon: IconName; title: string; text: string; onClick: () => void }) {
  return <button className={styles.quickAction} onClick={onClick}><span className={styles.quickIcon}><Icon name={icon} size={17} /></span><span className={styles.quickCopy}><strong>{title}</strong><small>{text}</small></span><Icon name="chevron" size={16} /></button>;
}

function SectionView({ section, reservations, people, events, statusFilter, onStatusFilter, onCreate, onToggleStatus, onNotify }: {
  section: Exclude<Section, "dashboard">;
  reservations: Reservation[];
  people: Person[];
  events: EventItem[];
  statusFilter: "Todas" | ReservationStatus;
  onStatusFilter: (status: "Todas" | ReservationStatus) => void;
  onCreate: (kind: ModalKind) => void;
  onToggleStatus: (id: number) => void;
  onNotify: (message: string) => void;
}) {
  const heading = section === "reservations" ? "Reservas" : section === "people" ? "Personas" : section === "events" ? "Eventos" : "Servicios";
  const subtitle = section === "reservations" ? "Organizá turnos, citas y actividades." : section === "people" ? "Centralizá la información de quienes forman parte de tu espacio." : section === "events" ? "Creá actividades y seguí sus inscripciones." : "Administrá las opciones que ofrecés.";
  const createKind: ModalKind = section === "reservations" ? "reservation" : section === "people" ? "person" : "event";
  const createLabel = section === "reservations" ? "Nueva reserva" : section === "people" ? "Agregar persona" : section === "events" ? "Crear evento" : "Nuevo servicio";

  return <>
    <div className={styles.sectionHeading}><div><div className={styles.eyebrow}><span className={styles.liveDot} /> MI ORGANIZACIÓN</div><h1>{heading}</h1><p>{subtitle}</p></div><button className={styles.primaryButton} onClick={() => section === "services" ? onNotify("La gestión de servicios estará disponible en la siguiente etapa.") : onCreate(createKind)}><Icon name="plus" size={17} />{createLabel}</button></div>
    {section === "reservations" && <><div className={styles.filterBar}><div className={styles.filterPills}>{(["Todas", "Confirmada", "Pendiente", "Cancelada"] as const).map((filter) => <button key={filter} onClick={() => onStatusFilter(filter)} className={statusFilter === filter ? styles.filterActive : ""}>{filter}{filter === "Todas" && <span>{reservations.length}</span>}</button>)}</div><button className={styles.filterButton} onClick={() => onNotify("Filtro de fechas listo para conectar.")}><Icon name="filter" size={16} /> Filtrar</button></div>
      <section className={styles.panel}><div className={styles.tableWrap}><table className={`${styles.dataTable} ${styles.fullTable}`}><thead><tr><th>PERSONA</th><th>SERVICIO / ACTIVIDAD</th><th>FECHA</th><th>HORARIO</th><th>ESTADO</th><th /></tr></thead><tbody>{reservations.map((item) => <tr key={item.id}><td><div className={styles.personCell}><span className={`${styles.avatar} ${styles[`avatar_${item.color}`]}`}>{item.initials}</span><strong>{item.name}</strong></div></td><td className={styles.detailCell}>{item.detail}</td><td>{item.date}</td><td><span className={styles.timeCell}><Icon name="clock" size={14} />{item.time}</span></td><td><button className={styles.statusButton} onClick={() => onToggleStatus(item.id)}><Status>{item.status}</Status></button></td><td><button className={styles.rowMenu} onClick={() => onNotify(`Reserva de ${item.name}`)} aria-label={`Más opciones para ${item.name}`}><Icon name="dots" size={17} /></button></td></tr>)}</tbody></table>{reservations.length === 0 && <EmptyState text="No hay reservas que coincidan con la búsqueda." />}</div></section></>}
    {section === "people" && <section className={styles.panel}><div className={styles.listToolbar}><span>{people.length} personas en este espacio</span><button className={styles.filterButton} onClick={() => onNotify("Filtros de personas listos para conectar.")}><Icon name="filter" size={16} /> Filtrar</button></div><div className={styles.tableWrap}><table className={`${styles.dataTable} ${styles.fullTable}`}><thead><tr><th>PERSONA</th><th>TIPO</th><th>CONTACTO</th><th>ÚLTIMA ACTIVIDAD</th><th>ESTADO</th><th /></tr></thead><tbody>{people.map((person) => <tr key={person.id}><td><div className={styles.personCell}><span className={`${styles.avatar} ${styles[`avatar_${person.color}`]}`}>{person.initials}</span><strong>{person.name}</strong></div></td><td><span className={styles.typePill}>{person.type}</span></td><td className={styles.detailCell}>{person.contact}</td><td>{person.lastVisit}</td><td><Status>{person.status}</Status></td><td><button className={styles.rowMenu} onClick={() => onNotify(`Ficha de ${person.name}`)} aria-label={`Más opciones para ${person.name}`}><Icon name="dots" size={17} /></button></td></tr>)}</tbody></table>{people.length === 0 && <EmptyState text="No encontramos personas con ese nombre." />}</div></section>}
    {section === "events" && <><div className={styles.eventSummary}><div><span className={styles.summaryNumber}>{events.length}</span><span>eventos programados</span></div><div><span className={styles.summaryNumber}>{events.reduce((sum, item) => sum + item.enrolled, 0)}</span><span>inscripciones registradas</span></div><button className={styles.secondaryButton} onClick={() => onNotify("Vista de calendario lista para conectar.")}>Ver calendario <Icon name="arrow" size={15} /></button></div><div className={styles.eventGrid}>{events.map((event) => <article className={styles.eventLargeCard} key={event.id}><div className={`${styles.eventBanner} ${styles[`banner_${event.color}`]}`}><span>{event.category}</span><button className={styles.rowMenu} aria-label={`Opciones de ${event.title}`}><Icon name="dots" size={17} /></button><div className={styles.bannerShape} /></div><div className={styles.eventLargeBody}><div className={styles.panelEyebrow}>{event.date} · {event.time}</div><h2>{event.title}</h2><p>Una actividad para compartir con las personas de tu espacio.</p><div className={styles.eventLargeFooter}><div className={styles.miniAvatars}><i>LF</i><i>MS</i><i>CT</i><b>+{Math.max(0, event.enrolled - 3)}</b></div><span>{event.enrolled} de {event.capacity} lugares</span></div><div className={styles.capacityTrack}><i style={{ width: `${Math.min(100, event.enrolled / event.capacity * 100)}%` }} /></div></div></article>)}{events.length === 0 && <EmptyState text="Todavía no hay eventos. Creá el primero para empezar." />}</div></>}
    {section === "services" && <section className={styles.panel}><div className={styles.listToolbar}><span>Servicios disponibles para reservar</span><button className={styles.filterButton} onClick={() => onNotify("La gestión de servicios estará disponible en la siguiente etapa.")}><Icon name="filter" size={16} /> Categorías</button></div><div className={styles.tableWrap}><table className={`${styles.dataTable} ${styles.fullTable}`}><thead><tr><th>SERVICIO</th><th>CATEGORÍA</th><th>DURACIÓN</th><th>VALOR</th><th>ESTADO</th><th /></tr></thead><tbody>{serviceItems.map((item) => <tr key={item.title}><td><div className={styles.personCell}><span className={`${styles.serviceDot} ${styles[`service_${item.color}`]}`} /><strong>{item.title}</strong></div></td><td><span className={styles.typePill}>{item.category}</span></td><td>{item.duration}</td><td><strong>{item.price}</strong></td><td><Status children="Activa" /></td><td><button className={styles.rowMenu} onClick={() => onNotify(`Servicio: ${item.title}`)} aria-label={`Opciones de ${item.title}`}><Icon name="dots" size={17} /></button></td></tr>)}</tbody></table></div></section>}
    <div className={styles.demoNote}><span>i</span> Datos de ejemplo para explorar la interfaz · Todavía no hay un backend conectado.</div>
  </>;
}

function EmptyState({ text }: { text: string }) {
  return <div className={styles.emptyState}><span><Icon name="search" size={20} /></span><strong>Sin resultados</strong><p>{text}</p></div>;
}
