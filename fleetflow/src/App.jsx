import { useState, useEffect, useMemo } from "react";

// ─── INITIAL DATA ────────────────────────────────────────────────────────────
const INITIAL_VEHICLES = [
  { id: "V001", name: "Van-01", model: "Ford Transit", plate: "KCA 001A", type: "Van", capacity: 800, odometer: 45200, status: "Available", acquisitionCost: 3200000, region: "Nairobi" },
  { id: "V002", name: "Truck-01", model: "Isuzu NQR", plate: "KCB 202B", type: "Truck", capacity: 5000, odometer: 120000, status: "On Trip", acquisitionCost: 8500000, region: "Mombasa" },
  { id: "V003", name: "Van-02", model: "Toyota HiAce", plate: "KCC 303C", type: "Van", capacity: 1000, odometer: 33800, status: "In Shop", acquisitionCost: 2900000, region: "Nairobi" },
  { id: "V004", name: "Bike-01", model: "Honda CB500", plate: "KCD 404D", type: "Bike", capacity: 50, odometer: 12400, status: "Available", acquisitionCost: 450000, region: "Kisumu" },
  { id: "V005", name: "Truck-02", model: "MAN TGS", plate: "KCE 505E", type: "Truck", capacity: 12000, odometer: 201000, status: "Available", acquisitionCost: 14000000, region: "Nairobi" },
  { id: "V006", name: "Van-03", model: "Nissan NV200", plate: "KCF 606F", type: "Van", capacity: 700, odometer: 67000, status: "Retired", acquisitionCost: 2100000, region: "Eldoret" },
];

const INITIAL_DRIVERS = [
  { id: "D001", name: "Alex Mwangi", license: "DL-2025-001", licenseExpiry: "2026-08-15", categories: ["Van", "Truck"], status: "Available", trips: 42, completedTrips: 40, safetyScore: 94, phone: "+254 712 000 001" },
  { id: "D002", name: "Brenda Achieng", license: "DL-2024-002", licenseExpiry: "2025-01-10", categories: ["Van", "Bike"], status: "On Trip", trips: 35, completedTrips: 34, safetyScore: 97, phone: "+254 712 000 002" },
  { id: "D003", name: "Calvin Omondi", license: "DL-2023-003", licenseExpiry: "2027-03-22", categories: ["Truck"], status: "Off Duty", trips: 18, completedTrips: 16, safetyScore: 78, phone: "+254 712 000 003" },
  { id: "D004", name: "Diana Wanjiru", license: "DL-2026-004", licenseExpiry: "2028-11-30", categories: ["Van", "Bike", "Truck"], status: "Available", trips: 61, completedTrips: 59, safetyScore: 98, phone: "+254 712 000 004" },
  { id: "D005", name: "Evan Kipchoge", license: "DL-2022-005", licenseExpiry: "2024-06-01", categories: ["Bike"], status: "Suspended", trips: 10, completedTrips: 8, safetyScore: 55, phone: "+254 712 000 005" },
];

const INITIAL_TRIPS = [
  { id: "T001", vehicleId: "V002", driverId: "D002", origin: "Nairobi CBD", destination: "Mombasa Port", cargo: "Electronics", cargoWeight: 3200, status: "Dispatched", date: "2026-02-20", odometerStart: 119500, odometerEnd: null, revenue: 85000 },
  { id: "T002", vehicleId: "V001", driverId: "D001", origin: "Westlands", destination: "Thika", cargo: "FMCG", cargoWeight: 650, status: "Completed", date: "2026-02-18", odometerStart: 44800, odometerEnd: 45200, revenue: 12000 },
  { id: "T003", vehicleId: "V005", driverId: "D004", origin: "Industrial Area", destination: "Nakuru", cargo: "Steel Sheets", cargoWeight: 10000, status: "Completed", date: "2026-02-15", odometerStart: 200350, odometerEnd: 201000, revenue: 62000 },
  { id: "T004", vehicleId: "V004", driverId: "D003", origin: "CBD", destination: "Kilimani", cargo: "Documents", cargoWeight: 20, status: "Cancelled", date: "2026-02-14", odometerStart: 12380, odometerEnd: null, revenue: 0 },
];

const INITIAL_MAINTENANCE = [
  { id: "M001", vehicleId: "V003", type: "Oil Change", description: "Full synthetic oil + filter", date: "2026-02-19", cost: 12000, technician: "Jua Kali Garage", status: "In Progress" },
  { id: "M002", vehicleId: "V002", type: "Tire Rotation", description: "All 6 tires rotated and balanced", date: "2026-02-10", cost: 8500, technician: "Auto Hub", status: "Completed" },
  { id: "M003", vehicleId: "V001", type: "Brake Service", description: "Front brake pads replaced", date: "2026-02-05", cost: 22000, technician: "Auto Hub", status: "Completed" },
];

const INITIAL_FUEL = [
  { id: "F001", vehicleId: "V001", date: "2026-02-18", liters: 45, costPerLiter: 180, totalCost: 8100, odometer: 45200, station: "Shell Westlands" },
  { id: "F002", vehicleId: "V002", date: "2026-02-17", liters: 120, costPerLiter: 178, totalCost: 21360, odometer: 119800, station: "Total Mombasa" },
  { id: "F003", vehicleId: "V005", date: "2026-02-15", liters: 180, costPerLiter: 180, totalCost: 32400, odometer: 201000, station: "Kenol Nakuru" },
  { id: "F004", vehicleId: "V001", date: "2026-02-10", liters: 40, costPerLiter: 179, totalCost: 7160, odometer: 44800, station: "Shell Westlands" },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const isExpired = (dateStr) => new Date(dateStr) < new Date();
const today = () => new Date().toISOString().split("T")[0];
const fmt = (n) => (n || 0).toLocaleString("en-KE");
const fmtRs = (n) => `Rs ${fmt(n)}`;
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const STATUS_COLORS = {
  Available: { bg: "#0d2f1a", text: "#22c55e", border: "#166534" },
  "On Trip": { bg: "#0c1f3f", text: "#60a5fa", border: "#1d4ed8" },
  "In Shop": { bg: "#2d1b00", text: "#f59e0b", border: "#92400e" },
  Retired: { bg: "#1f1f1f", text: "#6b7280", border: "#374151" },
  "Off Duty": { bg: "#1f1f1f", text: "#9ca3af", border: "#374151" },
  Suspended: { bg: "#2d0f0f", text: "#ef4444", border: "#7f1d1d" },
  Dispatched: { bg: "#0c1f3f", text: "#60a5fa", border: "#1d4ed8" },
  Completed: { bg: "#0d2f1a", text: "#22c55e", border: "#166534" },
  Cancelled: { bg: "#2d0f0f", text: "#ef4444", border: "#7f1d1d" },
  Draft: { bg: "#1a1a2e", text: "#a78bfa", border: "#5b21b6" },
  "In Progress": { bg: "#2d1b00", text: "#f59e0b", border: "#92400e" },
};

const Pill = ({ status }) => {
  const c = STATUS_COLORS[status] || STATUS_COLORS["Retired"];
  return (
    <span style={{
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      padding: "2px 10px", borderRadius: 3, fontSize: 11, fontWeight: 700,
      letterSpacing: "0.06em", textTransform: "uppercase", whiteSpace: "nowrap"
    }}>{status}</span>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function FleetFlow() {
  const [page, setPage] = useState("login");
  const [userRole, setUserRole] = useState(null);
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [trips, setTrips] = useState(INITIAL_TRIPS);
  const [maintenance, setMaintenance] = useState(INITIAL_MAINTENANCE);
  const [fuel, setFuel] = useState(INITIAL_FUEL);
  const [notification, setNotification] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const NAV = [
    { id: "dashboard", label: "Command Center", icon: "⬡" },
    { id: "vehicles", label: "Vehicle Registry", icon: "▣" },
    { id: "trips", label: "Trip Dispatcher", icon: "⤢" },
    { id: "maintenance", label: "Maintenance Logs", icon: "⚙" },
    { id: "fuel", label: "Fuel & Expenses", icon: "◈" },
    { id: "drivers", label: "Driver Profiles", icon: "◉" },
    { id: "analytics", label: "Analytics & Reports", icon: "◫" },
  ];

  if (page === "login") {
    return <LoginPage onLogin={(role) => { setUserRole(role); setPage("dashboard"); }} />;
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0a0a0b", color: "#e5e7eb", fontFamily: "'DM Mono', 'Courier New', monospace", overflow: "hidden" }}>
      {/* Notification */}
      {notification && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 9999,
          background: notification.type === "error" ? "#2d0f0f" : "#0d2f1a",
          border: `1px solid ${notification.type === "error" ? "#ef4444" : "#22c55e"}`,
          color: notification.type === "error" ? "#ef4444" : "#22c55e",
          padding: "12px 20px", borderRadius: 4, fontSize: 13, maxWidth: 360,
          animation: "slideIn 0.2s ease"
        }}>{notification.msg}</div>
      )}

      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 220 : 60, background: "#111113", borderRight: "1px solid #222",
        display: "flex", flexDirection: "column", transition: "width 0.2s ease", flexShrink: 0, overflow: "hidden"
      }}>
        <div style={{ padding: "20px 16px", borderBottom: "1px solid #222", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, background: "#f59e0b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, flexShrink: 0, clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}>F</div>
          {sidebarOpen && <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: "0.1em", color: "#f59e0b" }}>FLEETFLOW</span>}
        </div>
        <nav style={{ flex: 1, padding: "12px 0" }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setPage(n.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "9px 16px", background: page === n.id ? "#1a1a1e" : "transparent",
              border: "none", borderLeft: page === n.id ? "2px solid #f59e0b" : "2px solid transparent",
              color: page === n.id ? "#f59e0b" : "#6b7280", cursor: "pointer",
              fontSize: 12, letterSpacing: "0.05em", textAlign: "left", whiteSpace: "nowrap",
              transition: "all 0.15s"
            }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>{n.icon}</span>
              {sidebarOpen && n.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "12px 16px", borderTop: "1px solid #222" }}>
          {sidebarOpen && <div style={{ fontSize: 11, color: "#4b5563", marginBottom: 8 }}>
            Logged in as <span style={{ color: "#9ca3af" }}>{userRole}</span>
          </div>}
          <button onClick={() => setPage("login")} style={{
            width: "100%", padding: "8px", background: "#1a1a1e", border: "1px solid #2a2a2e",
            color: "#6b7280", cursor: "pointer", fontSize: 11, borderRadius: 3
          }}>{sidebarOpen ? "Sign Out" : "⏻"}</button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
        <div style={{ height: 56, background: "#111113", borderBottom: "1px solid #222", display: "flex", alignItems: "center", padding: "0 24px", gap: 16, flexShrink: 0 }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 18 }}>☰</button>
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            {NAV.find(n => n.id === page)?.icon} <span style={{ color: "#9ca3af", marginLeft: 4 }}>{NAV.find(n => n.id === page)?.label}</span>
          </div>
          <div style={{ marginLeft: "auto", fontSize: 11, color: "#4b5563" }}>
            {new Date().toLocaleDateString("en-KE", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
          </div>
        </div>

        <div style={{ flex: 1, padding: 24 }}>
          {page === "dashboard" && <Dashboard vehicles={vehicles} drivers={drivers} trips={trips} maintenance={maintenance} />}
          {page === "vehicles" && <VehicleRegistry vehicles={vehicles} setVehicles={setVehicles} maintenance={maintenance} notify={notify} />}
          {page === "trips" && <TripDispatcher trips={trips} setTrips={setTrips} vehicles={vehicles} setVehicles={setVehicles} drivers={drivers} setDrivers={setDrivers} notify={notify} />}
          {page === "maintenance" && <MaintenanceLogs maintenance={maintenance} setMaintenance={setMaintenance} vehicles={vehicles} setVehicles={setVehicles} notify={notify} />}
          {page === "fuel" && <FuelExpenses fuel={fuel} setFuel={setFuel} vehicles={vehicles} maintenance={maintenance} notify={notify} />}
          {page === "drivers" && <DriverProfiles drivers={drivers} setDrivers={setDrivers} trips={trips} notify={notify} />}
          {page === "analytics" && <Analytics vehicles={vehicles} drivers={drivers} trips={trips} fuel={fuel} maintenance={maintenance} />}
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        input, select, textarea { background: #1a1a1e !important; border: 1px solid #2a2a2e !important; color: #e5e7eb !important; padding: 8px 12px; border-radius: 3px; font-family: inherit; font-size: 12px; }
        input:focus, select:focus, textarea:focus { outline: none; border-color: #f59e0b !important; }
        button:hover { opacity: 0.85; }
        table { border-collapse: collapse; width: 100%; }
        th { background: #111113; color: #4b5563; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; padding: 10px 12px; text-align: left; border-bottom: 1px solid #222; font-weight: 600; }
        td { padding: 10px 12px; border-bottom: 1px solid #1a1a1e; font-size: 12px; }
        tr:hover td { background: #111113; }
      `}</style>
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("manager@fleetflow.ke");
  const [password, setPassword] = useState("••••••••");
  const [role, setRole] = useState("Fleet Manager");

  return (
    <div style={{ height: "100vh", background: "#0a0a0b", display: "flex", fontFamily: "'DM Mono', monospace", color: "#e5e7eb" }}>
      <div style={{ width: "45%", background: "#111113", borderRight: "1px solid #222", display: "flex", flexDirection: "column", justifyContent: "center", padding: 60 }}>
        <div style={{ marginBottom: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
            <div style={{ width: 40, height: 40, background: "#f59e0b", clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 900 }}>F</div>
            <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: "0.15em", color: "#f59e0b" }}>FLEETFLOW</span>
          </div>
          <div style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.8 }}>Fleet & Logistics Management System<br />v2.4.1 — Secure Access Portal</div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 10, letterSpacing: "0.1em", color: "#6b7280", marginBottom: 6 }}>EMAIL ADDRESS</label>
          <input style={{ width: "100%" }} value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 10, letterSpacing: "0.1em", color: "#6b7280", marginBottom: 6 }}>PASSWORD</label>
          <input style={{ width: "100%" }} type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 10, letterSpacing: "0.1em", color: "#6b7280", marginBottom: 6 }}>ACCESS ROLE</label>
          <select style={{ width: "100%" }} value={role} onChange={e => setRole(e.target.value)}>
            <option>Fleet Manager</option>
            <option>Dispatcher</option>
            <option>Safety Officer</option>
            <option>Financial Analyst</option>
          </select>
        </div>

        <button onClick={() => onLogin(role)} style={{
          width: "100%", padding: "13px", background: "#f59e0b", border: "none",
          color: "#0a0a0b", fontWeight: 800, fontSize: 13, letterSpacing: "0.1em",
          cursor: "pointer", fontFamily: "inherit"
        }}>AUTHENTICATE →</button>
        <button style={{ background: "none", border: "none", color: "#4b5563", fontSize: 11, marginTop: 14, cursor: "pointer", fontFamily: "inherit" }}>Forgot Password?</button>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: 60, position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 60% 40%, #1a120000 0%, transparent 60%), repeating-linear-gradient(0deg, #ffffff03 0px, #ffffff03 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, #ffffff03 0px, #ffffff03 1px, transparent 1px, transparent 40px)" }} />
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: 72, fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em", lineHeight: 1, color: "#1a1a1e", marginBottom: 40 }}>FLEET<br/>COMMAND<br/>HUB</div>
          {[
            { label: "Active Vehicles", value: "4 / 6" },
            { label: "Trips Today", value: "1 Active" },
            { label: "Pending Alerts", value: "2 Critical" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1a1a1e", padding: "12px 0", fontSize: 12 }}>
              <span style={{ color: "#4b5563" }}>{s.label}</span>
              <span style={{ color: "#9ca3af" }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: "0.05em", color: "#f5f5f5" }}>{title}</h1>
        {subtitle && <div style={{ fontSize: 11, color: "#4b5563", marginTop: 4 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

function KPICard({ label, value, sub, color = "#f59e0b", icon }) {
  return (
    <div style={{ background: "#111113", border: "1px solid #222", padding: "20px 24px", borderTop: `2px solid ${color}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ fontSize: 10, letterSpacing: "0.1em", color: "#6b7280", textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 28, fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "0.05em", color }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000cc", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#111113", border: "1px solid #333", width: 480, maxHeight: "85vh", overflow: "auto", borderRadius: 4 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid #222" }}>
          <span style={{ fontWeight: 700, fontSize: 13, letterSpacing: "0.05em" }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", small }) {
  const styles = {
    primary: { background: "#f59e0b", color: "#0a0a0b", border: "none" },
    secondary: { background: "transparent", color: "#9ca3af", border: "1px solid #333" },
    danger: { background: "#2d0f0f", color: "#ef4444", border: "1px solid #7f1d1d" },
    success: { background: "#0d2f1a", color: "#22c55e", border: "1px solid #166534" },
  };
  return (
    <button onClick={onClick} style={{
      ...styles[variant], padding: small ? "5px 12px" : "9px 18px",
      cursor: "pointer", fontFamily: "inherit", fontWeight: 700,
      fontSize: small ? 11 : 12, letterSpacing: "0.05em", borderRadius: 3, whiteSpace: "nowrap"
    }}>{children}</button>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 10, letterSpacing: "0.1em", color: "#6b7280", marginBottom: 6, textTransform: "uppercase" }}>{label}</label>
      {children}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ vehicles, drivers, trips, maintenance }) {
  const activeFleet = vehicles.filter(v => v.status === "On Trip").length;
  const inShop = vehicles.filter(v => v.status === "In Shop").length;
  const available = vehicles.filter(v => v.status === "Available").length;
  const utilRate = Math.round((activeFleet / (vehicles.length - vehicles.filter(v => v.status === "Retired").length)) * 100);
  const pendingCargo = trips.filter(t => t.status === "Draft" || t.status === "Dispatched").length;
  const expiredLicenses = drivers.filter(d => isExpired(d.licenseExpiry)).length;

  const recentTrips = [...trips].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <div>
      <PageHeader title="Command Center" subtitle={`Fleet overview — ${new Date().toLocaleDateString("en-KE", { dateStyle: "full" })}`} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <KPICard label="Active Fleet" value={activeFleet} sub={`of ${vehicles.filter(v => v.status !== "Retired").length} operational`} color="#60a5fa" icon="▶" />
        <KPICard label="In Maintenance" value={inShop} sub="vehicles in shop" color="#f59e0b" icon="⚙" />
        <KPICard label="Fleet Utilization" value={`${utilRate}%`} sub={`${available} available`} color="#22c55e" icon="◈" />
        <KPICard label="Pending Trips" value={pendingCargo} sub="active or draft" color="#a78bfa" icon="⤢" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "#111113", border: "1px solid #222", padding: 20 }}>
          <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: "0.1em", marginBottom: 14 }}>VEHICLE STATUS DISTRIBUTION</div>
          {[
            { label: "Available", count: vehicles.filter(v => v.status === "Available").length, color: "#22c55e" },
            { label: "On Trip", count: vehicles.filter(v => v.status === "On Trip").length, color: "#60a5fa" },
            { label: "In Shop", count: vehicles.filter(v => v.status === "In Shop").length, color: "#f59e0b" },
            { label: "Retired", count: vehicles.filter(v => v.status === "Retired").length, color: "#4b5563" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 60, fontSize: 11, color: "#6b7280" }}>{s.label}</div>
              <div style={{ flex: 1, background: "#1a1a1e", height: 8, borderRadius: 2 }}>
                <div style={{ width: `${(s.count / vehicles.length) * 100}%`, background: s.color, height: "100%", borderRadius: 2 }} />
              </div>
              <div style={{ width: 20, fontSize: 12, color: s.color, textAlign: "right" }}>{s.count}</div>
            </div>
          ))}
        </div>

        <div style={{ background: "#111113", border: "1px solid #222", padding: 20 }}>
          <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: "0.1em", marginBottom: 14 }}>COMPLIANCE ALERTS</div>
          {expiredLicenses > 0 && (
            <div style={{ background: "#2d0f0f", border: "1px solid #7f1d1d", padding: "10px 14px", borderRadius: 3, marginBottom: 10 }}>
              <div style={{ color: "#ef4444", fontSize: 12, fontWeight: 700 }}>⚠ {expiredLicenses} Expired License(s)</div>
              <div style={{ color: "#9ca3af", fontSize: 11, marginTop: 3 }}>Drivers blocked from new assignments</div>
            </div>
          )}
          {inShop > 0 && (
            <div style={{ background: "#2d1b00", border: "1px solid #92400e", padding: "10px 14px", borderRadius: 3, marginBottom: 10 }}>
              <div style={{ color: "#f59e0b", fontSize: 12, fontWeight: 700 }}>⚙ {inShop} Vehicle(s) In Maintenance</div>
              <div style={{ color: "#9ca3af", fontSize: 11, marginTop: 3 }}>Hidden from dispatcher pool</div>
            </div>
          )}
          {drivers.filter(d => d.status === "Suspended").length > 0 && (
            <div style={{ background: "#2d0f0f", border: "1px solid #7f1d1d", padding: "10px 14px", borderRadius: 3 }}>
              <div style={{ color: "#ef4444", fontSize: 12, fontWeight: 700 }}>✕ {drivers.filter(d => d.status === "Suspended").length} Suspended Driver(s)</div>
              <div style={{ color: "#9ca3af", fontSize: 11, marginTop: 3 }}>Cannot be assigned to trips</div>
            </div>
          )}
          {expiredLicenses === 0 && inShop === 0 && <div style={{ color: "#22c55e", fontSize: 12 }}>✓ No critical compliance issues</div>}
        </div>
      </div>

      <div style={{ background: "#111113", border: "1px solid #222", padding: 20 }}>
        <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: "0.1em", marginBottom: 14 }}>RECENT TRIPS</div>
        <table>
          <thead><tr><th>Trip ID</th><th>Route</th><th>Driver</th><th>Vehicle</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {recentTrips.map(t => (
              <tr key={t.id}>
                <td style={{ color: "#f59e0b", fontWeight: 700 }}>{t.id}</td>
                <td style={{ color: "#9ca3af" }}>{t.origin} → {t.destination}</td>
                <td>Driver #{t.driverId}</td>
                <td style={{ color: "#6b7280" }}>{t.vehicleId}</td>
                <td style={{ color: "#6b7280" }}>{t.date}</td>
                <td><Pill status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── VEHICLE REGISTRY ─────────────────────────────────────────────────────────
function VehicleRegistry({ vehicles, setVehicles, maintenance, notify }) {
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState({ type: "", status: "", region: "" });
  const [form, setForm] = useState({ name: "", model: "", plate: "", type: "Van", capacity: "", odometer: "", acquisitionCost: "", region: "Nairobi" });

  const filtered = vehicles.filter(v =>
    (!filter.type || v.type === filter.type) &&
    (!filter.status || v.status === filter.status) &&
    (!filter.region || v.region === filter.region)
  );

  const addVehicle = () => {
    if (!form.name || !form.plate || !form.capacity) return notify("Fill all required fields", "error");
    const exists = vehicles.find(v => v.plate === form.plate);
    if (exists) return notify("License plate already registered", "error");
    setVehicles([...vehicles, { ...form, id: "V" + uid(), capacity: +form.capacity, odometer: +form.odometer || 0, acquisitionCost: +form.acquisitionCost || 0, status: "Available" }]);
    setShowModal(false);
    setForm({ name: "", model: "", plate: "", type: "Van", capacity: "", odometer: "", acquisitionCost: "", region: "Nairobi" });
    notify("Vehicle registered successfully");
  };

  const toggleRetired = (id) => {
    setVehicles(vehicles.map(v => v.id === id ? { ...v, status: v.status === "Retired" ? "Available" : "Retired" } : v));
  };

  return (
    <div>
      <PageHeader title="Vehicle Registry" subtitle={`${vehicles.length} assets · ${vehicles.filter(v => v.status === "Available").length} available`}
        action={<Btn onClick={() => setShowModal(true)}>+ Register Vehicle</Btn>} />

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        {[
          { key: "type", opts: ["Van", "Truck", "Bike"] },
          { key: "status", opts: ["Available", "On Trip", "In Shop", "Retired"] },
          { key: "region", opts: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"] },
        ].map(f => (
          <select key={f.key} value={filter[f.key]} onChange={e => setFilter({ ...filter, [f.key]: e.target.value })} style={{ fontSize: 11 }}>
            <option value="">All {f.key.charAt(0).toUpperCase() + f.key.slice(1)}s</option>
            {f.opts.map(o => <option key={o}>{o}</option>)}
          </select>
        ))}
        {(filter.type || filter.status || filter.region) && <Btn variant="secondary" small onClick={() => setFilter({ type: "", status: "", region: "" })}>Clear</Btn>}
      </div>

      <div style={{ background: "#111113", border: "1px solid #222" }}>
        <table>
          <thead><tr><th>ID</th><th>Vehicle</th><th>Type</th><th>Plate</th><th>Capacity</th><th>Odometer</th><th>Region</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(v => (
              <tr key={v.id}>
                <td style={{ color: "#f59e0b", fontWeight: 700 }}>{v.id}</td>
                <td><div style={{ fontWeight: 600 }}>{v.name}</div><div style={{ fontSize: 11, color: "#6b7280" }}>{v.model}</div></td>
                <td style={{ color: "#9ca3af" }}>{v.type}</td>
                <td style={{ fontFamily: "monospace", fontSize: 12 }}>{v.plate}</td>
                <td>{fmt(v.capacity)} kg</td>
                <td>{fmt(v.odometer)} km</td>
                <td style={{ color: "#6b7280" }}>{v.region}</td>
                <td><Pill status={v.status} /></td>
                <td>
                  <Btn small variant={v.status === "Retired" ? "success" : "danger"} onClick={() => toggleRetired(v.id)}>
                    {v.status === "Retired" ? "Reinstate" : "Retire"}
                  </Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title="Register New Vehicle" onClose={() => setShowModal(false)}>
          <Field label="Vehicle Name *"><input style={{ width: "100%" }} placeholder="e.g. Van-05" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Model"><input style={{ width: "100%" }} placeholder="e.g. Toyota HiAce" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} /></Field>
          <Field label="License Plate * (Unique)"><input style={{ width: "100%" }} placeholder="e.g. KCG 707G" value={form.plate} onChange={e => setForm({ ...form, plate: e.target.value })} /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Type"><select style={{ width: "100%" }} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option>Van</option><option>Truck</option><option>Bike</option></select></Field>
            <Field label="Region"><select style={{ width: "100%" }} value={form.region} onChange={e => setForm({ ...form, region: e.target.value })}>{["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"].map(r => <option key={r}>{r}</option>)}</select></Field>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Max Capacity (kg) *"><input style={{ width: "100%" }} type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} /></Field>
            <Field label="Odometer (km)"><input style={{ width: "100%" }} type="number" value={form.odometer} onChange={e => setForm({ ...form, odometer: e.target.value })} /></Field>
          </div>
          <Field label="Acquisition Cost (Rs)"><input style={{ width: "100%" }} type="number" value={form.acquisitionCost} onChange={e => setForm({ ...form, acquisitionCost: e.target.value })} /></Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={addVehicle}>Register Vehicle</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TRIP DISPATCHER ──────────────────────────────────────────────────────────
function TripDispatcher({ trips, setTrips, vehicles, setVehicles, drivers, setDrivers, notify }) {
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ vehicleId: "", driverId: "", origin: "", destination: "", cargo: "", cargoWeight: "", revenue: "" });

  const availableVehicles = vehicles.filter(v => v.status === "Available");
  const availableDrivers = drivers.filter(d => d.status === "Available" && !isExpired(d.licenseExpiry));

  const selectedVehicle = vehicles.find(v => v.id === form.vehicleId);
  const selectedDriver = drivers.find(d => d.id === form.driverId);
  const overCapacity = selectedVehicle && form.cargoWeight > selectedVehicle.capacity;
  const wrongCategory = selectedVehicle && selectedDriver && !selectedDriver.categories.includes(selectedVehicle.type);

  const createTrip = () => {
    if (!form.vehicleId || !form.driverId || !form.origin || !form.destination || !form.cargoWeight) return notify("Fill all required fields", "error");
    if (overCapacity) return notify(`Cargo exceeds vehicle capacity (${selectedVehicle.capacity}kg)`, "error");
    if (wrongCategory) return notify(`Driver not licensed for ${selectedVehicle.type}`, "error");

    const tripId = "T" + uid();
    setTrips([...trips, { id: tripId, ...form, cargoWeight: +form.cargoWeight, revenue: +form.revenue || 0, status: "Dispatched", date: today(), odometerStart: selectedVehicle.odometer, odometerEnd: null }]);
    setVehicles(vehicles.map(v => v.id === form.vehicleId ? { ...v, status: "On Trip" } : v));
    setDrivers(drivers.map(d => d.id === form.driverId ? { ...d, status: "On Trip" } : d));
    setShowModal(false);
    setForm({ vehicleId: "", driverId: "", origin: "", destination: "", cargo: "", cargoWeight: "", revenue: "" });
    notify(`Trip ${tripId} dispatched successfully`);
  };

  const completeTrip = (trip) => {
    const finalOdo = parseInt(prompt("Enter final odometer reading (km):", trip.odometerStart + 100));
    if (isNaN(finalOdo)) return;
    setTrips(trips.map(t => t.id === trip.id ? { ...t, status: "Completed", odometerEnd: finalOdo } : t));
    setVehicles(vehicles.map(v => v.id === trip.vehicleId ? { ...v, status: "Available", odometer: finalOdo } : v));
    setDrivers(drivers.map(d => d.id === trip.driverId ? { ...d, status: "Available", completedTrips: (d.completedTrips || 0) + 1, trips: (d.trips || 0) + 1 } : d));
    notify("Trip completed. Vehicle and driver returned to Available.");
  };

  const cancelTrip = (trip) => {
    setTrips(trips.map(t => t.id === trip.id ? { ...t, status: "Cancelled" } : t));
    setVehicles(vehicles.map(v => v.id === trip.vehicleId ? { ...v, status: "Available" } : v));
    setDrivers(drivers.map(d => d.id === trip.driverId ? { ...d, status: "Available" } : d));
    notify("Trip cancelled.");
  };

  const filtered = trips.filter(t => !filter || t.status === filter);

  return (
    <div>
      <PageHeader title="Trip Dispatcher" subtitle={`${trips.filter(t => t.status === "Dispatched").length} active · ${availableVehicles.length} vehicles ready`}
        action={<Btn onClick={() => setShowModal(true)}>+ New Trip</Btn>} />

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        {["", "Draft", "Dispatched", "Completed", "Cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            background: filter === s ? "#f59e0b" : "transparent", color: filter === s ? "#0a0a0b" : "#6b7280",
            border: `1px solid ${filter === s ? "#f59e0b" : "#333"}`, padding: "5px 14px",
            cursor: "pointer", fontSize: 11, fontFamily: "inherit", borderRadius: 3
          }}>{s || "All"}</button>
        ))}
      </div>

      <div style={{ background: "#111113", border: "1px solid #222" }}>
        <table>
          <thead><tr><th>ID</th><th>Route</th><th>Cargo</th><th>Weight</th><th>Vehicle</th><th>Driver</th><th>Date</th><th>Revenue</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(t => {
              const v = vehicles.find(v => v.id === t.vehicleId);
              const d = drivers.find(d => d.id === t.driverId);
              return (
                <tr key={t.id}>
                  <td style={{ color: "#f59e0b", fontWeight: 700 }}>{t.id}</td>
                  <td><div style={{ fontWeight: 600 }}>{t.origin}</div><div style={{ fontSize: 11, color: "#6b7280" }}>→ {t.destination}</div></td>
                  <td style={{ color: "#9ca3af" }}>{t.cargo}</td>
                  <td>{fmt(t.cargoWeight)} kg</td>
                  <td style={{ fontSize: 11 }}>{v?.name || t.vehicleId}</td>
                  <td style={{ fontSize: 11 }}>{d?.name || t.driverId}</td>
                  <td style={{ color: "#6b7280" }}>{t.date}</td>
                  <td style={{ color: "#22c55e" }}>{fmtRs(t.revenue)}</td>
                  <td><Pill status={t.status} /></td>
                  <td style={{ display: "flex", gap: 6 }}>
                    {t.status === "Dispatched" && <>
                      <Btn small variant="success" onClick={() => completeTrip(t)}>Done</Btn>
                      <Btn small variant="danger" onClick={() => cancelTrip(t)}>Cancel</Btn>
                    </>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title="Create New Trip" onClose={() => setShowModal(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Vehicle *">
              <select style={{ width: "100%" }} value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
                <option value="">Select vehicle...</option>
                {availableVehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.type}, {fmt(v.capacity)}kg)</option>)}
              </select>
            </Field>
            <Field label="Driver *">
              <select style={{ width: "100%" }} value={form.driverId} onChange={e => setForm({ ...form, driverId: e.target.value })}>
                <option value="">Select driver...</option>
                {availableDrivers.map(d => <option key={d.id} value={d.id}>{d.name} ({d.categories.join(", ")})</option>)}
              </select>
            </Field>
          </div>
          {wrongCategory && <div style={{ color: "#ef4444", fontSize: 11, marginBottom: 10 }}>⚠ Driver not licensed for {selectedVehicle?.type}</div>}
          <Field label="Origin *"><input style={{ width: "100%" }} placeholder="Pickup location" value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} /></Field>
          <Field label="Destination *"><input style={{ width: "100%" }} placeholder="Drop-off location" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} /></Field>
          <Field label="Cargo Description"><input style={{ width: "100%" }} placeholder="e.g. Electronics, FMCG" value={form.cargo} onChange={e => setForm({ ...form, cargo: e.target.value })} /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Cargo Weight (kg) *">
              <input style={{ width: "100%" }} type="number" value={form.cargoWeight} onChange={e => setForm({ ...form, cargoWeight: e.target.value })} />
            </Field>
            <Field label="Revenue (Rs)"><input style={{ width: "100%" }} type="number" value={form.revenue} onChange={e => setForm({ ...form, revenue: e.target.value })} /></Field>
          </div>
          {selectedVehicle && <div style={{ background: overCapacity ? "#2d0f0f" : "#0d2f1a", border: `1px solid ${overCapacity ? "#7f1d1d" : "#166534"}`, padding: "10px 14px", borderRadius: 3, marginBottom: 16, fontSize: 12 }}>
            {overCapacity
              ? <span style={{ color: "#ef4444" }}>✕ OVERLOAD: {fmt(form.cargoWeight)}kg exceeds {fmt(selectedVehicle.capacity)}kg limit</span>
              : <span style={{ color: "#22c55e" }}>✓ Load OK: {fmt(form.cargoWeight || 0)}kg / {fmt(selectedVehicle.capacity)}kg</span>}
          </div>}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={createTrip} variant={overCapacity ? "danger" : "primary"} disabled={overCapacity}>Dispatch Trip</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── MAINTENANCE LOGS ─────────────────────────────────────────────────────────
function MaintenanceLogs({ maintenance, setMaintenance, vehicles, setVehicles, notify }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ vehicleId: "", type: "Oil Change", description: "", date: today(), cost: "", technician: "" });

  const addLog = () => {
    if (!form.vehicleId || !form.cost) return notify("Fill required fields", "error");
    const id = "M" + uid();
    setMaintenance([...maintenance, { ...form, id, cost: +form.cost, status: "In Progress" }]);
    setVehicles(vehicles.map(v => v.id === form.vehicleId ? { ...v, status: "In Shop" } : v));
    setShowModal(false);
    setForm({ vehicleId: "", type: "Oil Change", description: "", date: today(), cost: "", technician: "" });
    notify("Maintenance log added. Vehicle status → In Shop.");
  };

  const closeLog = (id) => {
    const log = maintenance.find(m => m.id === id);
    setMaintenance(maintenance.map(m => m.id === id ? { ...m, status: "Completed" } : m));
    setVehicles(vehicles.map(v => v.id === log.vehicleId ? { ...v, status: "Available" } : v));
    notify("Maintenance completed. Vehicle returned to Available.");
  };

  return (
    <div>
      <PageHeader title="Maintenance & Service Logs" subtitle="Preventative & reactive health tracking"
        action={<Btn onClick={() => setShowModal(true)}>+ Log Service</Btn>} />

      <div style={{ background: "#111113", border: "1px solid #222" }}>
        <table>
          <thead><tr><th>ID</th><th>Vehicle</th><th>Service Type</th><th>Description</th><th>Date</th><th>Cost</th><th>Technician</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {maintenance.map(m => {
              const v = vehicles.find(v => v.id === m.vehicleId);
              return (
                <tr key={m.id}>
                  <td style={{ color: "#f59e0b", fontWeight: 700 }}>{m.id}</td>
                  <td>{v?.name || m.vehicleId}</td>
                  <td style={{ fontWeight: 600 }}>{m.type}</td>
                  <td style={{ color: "#6b7280", fontSize: 11 }}>{m.description}</td>
                  <td style={{ color: "#6b7280" }}>{m.date}</td>
                  <td style={{ color: "#f59e0b" }}>{fmtRs(m.cost)}</td>
                  <td style={{ fontSize: 11 }}>{m.technician}</td>
                  <td><Pill status={m.status} /></td>
                  <td>{m.status === "In Progress" && <Btn small variant="success" onClick={() => closeLog(m.id)}>Mark Done</Btn>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title="Log Service Record" onClose={() => setShowModal(false)}>
          <Field label="Vehicle *">
            <select style={{ width: "100%" }} value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
              <option value="">Select vehicle...</option>
              {vehicles.filter(v => v.status !== "Retired").map(v => <option key={v.id} value={v.id}>{v.name} — {v.status}</option>)}
            </select>
          </Field>
          <Field label="Service Type">
            <select style={{ width: "100%" }} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {["Oil Change", "Tire Rotation", "Brake Service", "Engine Check", "Transmission", "Electrical", "Bodywork", "Other"].map(t => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Description"><textarea style={{ width: "100%", minHeight: 60, resize: "vertical" }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Date"><input style={{ width: "100%" }} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Cost (Rs) *"><input style={{ width: "100%" }} type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} /></Field>
          </div>
          <Field label="Technician / Workshop"><input style={{ width: "100%" }} value={form.technician} onChange={e => setForm({ ...form, technician: e.target.value })} /></Field>
          <div style={{ background: "#2d1b00", border: "1px solid #92400e", padding: "10px 14px", borderRadius: 3, fontSize: 12, color: "#f59e0b", marginBottom: 16 }}>
            ⚙ Auto-Logic: Adding this log will set vehicle status to "In Shop" and remove it from the dispatcher pool.
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={addLog}>Log Service</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── FUEL & EXPENSES ──────────────────────────────────────────────────────────
function FuelExpenses({ fuel, setFuel, vehicles, maintenance, notify }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ vehicleId: "", date: today(), liters: "", costPerLiter: "", odometer: "", station: "" });

  const addFuel = () => {
    if (!form.vehicleId || !form.liters || !form.costPerLiter) return notify("Fill required fields", "error");
    const totalCost = +form.liters * +form.costPerLiter;
    setFuel([...fuel, { ...form, id: "F" + uid(), liters: +form.liters, costPerLiter: +form.costPerLiter, totalCost, odometer: +form.odometer || 0 }]);
    setShowModal(false);
    setForm({ vehicleId: "", date: today(), liters: "", costPerLiter: "", odometer: "", station: "" });
    notify("Fuel log added");
  };

  const vehicleSummary = vehicles.map(v => {
    const vFuel = fuel.filter(f => f.vehicleId === v.id);
    const vMaint = maintenance.filter(m => m.vehicleId === v.id);
    const totalFuel = vFuel.reduce((s, f) => s + f.totalCost, 0);
    const totalMaint = vMaint.reduce((s, m) => s + m.cost, 0);
    const totalLiters = vFuel.reduce((s, f) => s + f.liters, 0);
    return { ...v, totalFuel, totalMaint, totalOps: totalFuel + totalMaint, totalLiters };
  }).filter(v => v.totalOps > 0);

  return (
    <div>
      <PageHeader title="Fuel & Expense Logs" subtitle="Financial tracking per asset"
        action={<Btn onClick={() => setShowModal(true)}>+ Log Fuel</Btn>} />

      <div style={{ background: "#111113", border: "1px solid #222", marginBottom: 20 }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #222", fontSize: 11, color: "#6b7280", letterSpacing: "0.1em" }}>OPERATIONAL COST SUMMARY BY VEHICLE</div>
        <table>
          <thead><tr><th>Vehicle</th><th>Total Fuel (Rs)</th><th>Total Maint. (Rs)</th><th>Total Ops Cost</th><th>Liters Consumed</th></tr></thead>
          <tbody>
            {vehicleSummary.map(v => (
              <tr key={v.id}>
                <td><div style={{ fontWeight: 600 }}>{v.name}</div><div style={{ fontSize: 11, color: "#6b7280" }}>{v.plate}</div></td>
                <td style={{ color: "#60a5fa" }}>{fmtRs(v.totalFuel)}</td>
                <td style={{ color: "#f59e0b" }}>{fmtRs(v.totalMaint)}</td>
                <td style={{ color: "#ef4444", fontWeight: 700 }}>{fmtRs(v.totalOps)}</td>
                <td style={{ color: "#9ca3af" }}>{fmt(v.totalLiters)} L</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ background: "#111113", border: "1px solid #222" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #222", fontSize: 11, color: "#6b7280", letterSpacing: "0.1em" }}>FUEL LOG ENTRIES</div>
        <table>
          <thead><tr><th>ID</th><th>Vehicle</th><th>Date</th><th>Liters</th><th>Rate (Rs/L)</th><th>Total Cost</th><th>Odometer</th><th>Station</th></tr></thead>
          <tbody>
            {fuel.map(f => {
              const v = vehicles.find(v => v.id === f.vehicleId);
              return (
                <tr key={f.id}>
                  <td style={{ color: "#f59e0b", fontWeight: 700 }}>{f.id}</td>
                  <td>{v?.name || f.vehicleId}</td>
                  <td style={{ color: "#6b7280" }}>{f.date}</td>
                  <td>{fmt(f.liters)} L</td>
                  <td>{fmt(f.costPerLiter)}</td>
                  <td style={{ color: "#22c55e" }}>{fmtRs(f.totalCost)}</td>
                  <td style={{ color: "#6b7280" }}>{fmt(f.odometer)} km</td>
                  <td style={{ fontSize: 11, color: "#6b7280" }}>{f.station}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <Modal title="Log Fuel Entry" onClose={() => setShowModal(false)}>
          <Field label="Vehicle *">
            <select style={{ width: "100%" }} value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
              <option value="">Select vehicle...</option>
              {vehicles.filter(v => v.status !== "Retired").map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Date"><input style={{ width: "100%" }} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Odometer (km)"><input style={{ width: "100%" }} type="number" value={form.odometer} onChange={e => setForm({ ...form, odometer: e.target.value })} /></Field>
            <Field label="Liters *"><input style={{ width: "100%" }} type="number" value={form.liters} onChange={e => setForm({ ...form, liters: e.target.value })} /></Field>
            <Field label="Cost per Liter (Rs) *"><input style={{ width: "100%" }} type="number" value={form.costPerLiter} onChange={e => setForm({ ...form, costPerLiter: e.target.value })} /></Field>
          </div>
          {form.liters && form.costPerLiter && (
            <div style={{ background: "#0d2f1a", border: "1px solid #166534", padding: "10px 14px", borderRadius: 3, color: "#22c55e", fontSize: 12, marginBottom: 12 }}>
              Total: {fmtRs(+form.liters * +form.costPerLiter)}
            </div>
          )}
          <Field label="Station"><input style={{ width: "100%" }} placeholder="e.g. Shell Westlands" value={form.station} onChange={e => setForm({ ...form, station: e.target.value })} /></Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={addFuel}>Log Fuel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── DRIVER PROFILES ──────────────────────────────────────────────────────────
function DriverProfiles({ drivers, setDrivers, trips, notify }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", license: "", licenseExpiry: "", categories: [], phone: "" });

  const addDriver = () => {
    if (!form.name || !form.license || !form.licenseExpiry) return notify("Fill required fields", "error");
    setDrivers([...drivers, { ...form, id: "D" + uid(), status: "Available", trips: 0, completedTrips: 0, safetyScore: 80 }]);
    setShowModal(false);
    setForm({ name: "", license: "", licenseExpiry: "", categories: [], phone: "" });
    notify("Driver profile created");
  };

  const toggleStatus = (id, newStatus) => {
    setDrivers(drivers.map(d => d.id === id ? { ...d, status: newStatus } : d));
    notify(`Driver status updated to ${newStatus}`);
  };

  const getDriverTrips = (driverId) => trips.filter(t => t.driverId === driverId);

  return (
    <div>
      <PageHeader title="Driver Profiles & Safety" subtitle={`${drivers.length} drivers · ${drivers.filter(d => isExpired(d.licenseExpiry)).length} expired licenses`}
        action={<Btn onClick={() => setShowModal(true)}>+ Add Driver</Btn>} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
        {drivers.map(d => {
          const expired = isExpired(d.licenseExpiry);
          const driverTrips = getDriverTrips(d.id);
          const completionRate = d.trips > 0 ? Math.round((d.completedTrips / d.trips) * 100) : 0;
          return (
            <div key={d.id} style={{ background: "#111113", border: `1px solid ${expired ? "#7f1d1d" : "#222"}`, padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{d.name}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{d.id} · {d.phone}</div>
                </div>
                <Pill status={d.status} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 }}>
                <div style={{ background: "#1a1a1e", padding: "8px 10px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: d.safetyScore > 85 ? "#22c55e" : d.safetyScore > 65 ? "#f59e0b" : "#ef4444" }}>{d.safetyScore}</div>
                  <div style={{ fontSize: 9, color: "#4b5563", letterSpacing: "0.05em" }}>SAFETY</div>
                </div>
                <div style={{ background: "#1a1a1e", padding: "8px 10px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#60a5fa" }}>{d.trips}</div>
                  <div style={{ fontSize: 9, color: "#4b5563", letterSpacing: "0.05em" }}>TRIPS</div>
                </div>
                <div style={{ background: "#1a1a1e", padding: "8px 10px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#9ca3af" }}>{completionRate}%</div>
                  <div style={{ fontSize: 9, color: "#4b5563", letterSpacing: "0.05em" }}>COMPLETE</div>
                </div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: "#6b7280" }}>License</span>
                  <span style={{ color: "#9ca3af" }}>{d.license}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                  <span style={{ color: "#6b7280" }}>Expires</span>
                  <span style={{ color: expired ? "#ef4444" : "#9ca3af", fontWeight: expired ? 700 : 400 }}>
                    {expired ? "⚠ EXPIRED " : ""}{d.licenseExpiry}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                  <span style={{ color: "#6b7280" }}>Categories</span>
                  <span style={{ color: "#9ca3af" }}>{d.categories.join(", ")}</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                {d.status !== "On Duty" && d.status !== "On Trip" && <Btn small variant="success" onClick={() => toggleStatus(d.id, "On Duty")}>On Duty</Btn>}
                {d.status !== "Off Duty" && d.status !== "On Trip" && <Btn small variant="secondary" onClick={() => toggleStatus(d.id, "Off Duty")}>Off Duty</Btn>}
                {d.status !== "Suspended" && d.status !== "On Trip" && <Btn small variant="danger" onClick={() => toggleStatus(d.id, "Suspended")}>Suspend</Btn>}
                {d.status === "Suspended" && <Btn small variant="success" onClick={() => toggleStatus(d.id, "Available")}>Reinstate</Btn>}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <Modal title="Add Driver Profile" onClose={() => setShowModal(false)}>
          <Field label="Full Name *"><input style={{ width: "100%" }} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="License Number *"><input style={{ width: "100%" }} value={form.license} onChange={e => setForm({ ...form, license: e.target.value })} /></Field>
            <Field label="License Expiry *"><input style={{ width: "100%" }} type="date" value={form.licenseExpiry} onChange={e => setForm({ ...form, licenseExpiry: e.target.value })} /></Field>
          </div>
          <Field label="Phone"><input style={{ width: "100%" }} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="Licensed Categories">
            <div style={{ display: "flex", gap: 10 }}>
              {["Van", "Truck", "Bike"].map(cat => (
                <label key={cat} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, cursor: "pointer", color: "#9ca3af" }}>
                  <input type="checkbox" checked={form.categories.includes(cat)} onChange={e => {
                    const cats = e.target.checked ? [...form.categories, cat] : form.categories.filter(c => c !== cat);
                    setForm({ ...form, categories: cats });
                  }} style={{ width: "auto", padding: 0 }} />
                  {cat}
                </label>
              ))}
            </div>
          </Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={addDriver}>Add Driver</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
function Analytics({ vehicles, drivers, trips, fuel, maintenance }) {
  const completedTrips = trips.filter(t => t.status === "Completed");
  const totalRevenue = completedTrips.reduce((s, t) => s + (t.revenue || 0), 0);
  const totalFuelCost = fuel.reduce((s, f) => s + f.totalCost, 0);
  const totalMaintCost = maintenance.reduce((s, m) => s + m.cost, 0);
  const totalOps = totalFuelCost + totalMaintCost;
  const netProfit = totalRevenue - totalOps;

  const vehicleAnalytics = vehicles.map(v => {
    const vTrips = completedTrips.filter(t => t.vehicleId === v.id);
    const vFuel = fuel.filter(f => f.vehicleId === v.id);
    const vMaint = maintenance.filter(m => m.vehicleId === v.id);
    const vRevenue = vTrips.reduce((s, t) => s + (t.revenue || 0), 0);
    const vFuelCost = vFuel.reduce((s, f) => s + f.totalCost, 0);
    const vMaintCost = vMaint.reduce((s, m) => s + m.cost, 0);
    const vTotalLiters = vFuel.reduce((s, f) => s + f.liters, 0);
    const kmTravelled = vTrips.reduce((s, t) => s + ((t.odometerEnd || 0) - (t.odometerStart || 0)), 0);
    const fuelEff = vTotalLiters > 0 ? (kmTravelled / vTotalLiters).toFixed(1) : "—";
    const roi = v.acquisitionCost > 0 ? (((vRevenue - vFuelCost - vMaintCost) / v.acquisitionCost) * 100).toFixed(1) : "—";
    return { ...v, vRevenue, vFuelCost, vMaintCost, vTotalLiters, kmTravelled, fuelEff, roi };
  });

  const exportCSV = () => {
    const rows = [
      ["Vehicle", "Revenue", "Fuel Cost", "Maint Cost", "Net", "Km", "Efficiency", "ROI %"],
      ...vehicleAnalytics.map(v => [v.name, v.vRevenue, v.vFuelCost, v.vMaintCost, v.vRevenue - v.vFuelCost - v.vMaintCost, v.kmTravelled, v.fuelEff, v.roi])
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "fleetflow_report.csv"; a.click();
  };

  return (
    <div>
      <PageHeader title="Analytics & Financial Reports" subtitle="Data-driven fleet performance"
        action={<Btn onClick={exportCSV}>⬇ Export CSV</Btn>} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        <KPICard label="Total Revenue" value={`Rs ${(totalRevenue / 1000).toFixed(0)}K`} sub={`${completedTrips.length} completed trips`} color="#22c55e" icon="◈" />
        <KPICard label="Total Fuel Cost" value={`Rs ${(totalFuelCost / 1000).toFixed(0)}K`} sub={`${fuel.reduce((s, f) => s + f.liters, 0).toLocaleString()} liters`} color="#60a5fa" icon="◈" />
        <KPICard label="Maintenance Cost" value={`Rs ${(totalMaintCost / 1000).toFixed(0)}K`} sub={`${maintenance.length} service records`} color="#f59e0b" icon="⚙" />
        <KPICard label="Net Profit" value={`Rs ${(netProfit / 1000).toFixed(0)}K`} sub="Revenue − Ops costs" color={netProfit >= 0 ? "#22c55e" : "#ef4444"} icon="▣" />
      </div>

      <div style={{ background: "#111113", border: "1px solid #222", marginBottom: 20 }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #222", fontSize: 11, color: "#6b7280", letterSpacing: "0.1em" }}>VEHICLE ROI & EFFICIENCY MATRIX</div>
        <table>
          <thead><tr><th>Vehicle</th><th>Revenue</th><th>Fuel Cost</th><th>Maint Cost</th><th>Net</th><th>Km Travelled</th><th>Fuel Eff. (km/L)</th><th>ROI %</th></tr></thead>
          <tbody>
            {vehicleAnalytics.map(v => {
              const net = v.vRevenue - v.vFuelCost - v.vMaintCost;
              return (
                <tr key={v.id}>
                  <td><div style={{ fontWeight: 600 }}>{v.name}</div><div style={{ fontSize: 11, color: "#6b7280" }}>{v.plate}</div></td>
                  <td style={{ color: "#22c55e" }}>{fmtRs(v.vRevenue)}</td>
                  <td style={{ color: "#60a5fa" }}>{fmtRs(v.vFuelCost)}</td>
                  <td style={{ color: "#f59e0b" }}>{fmtRs(v.vMaintCost)}</td>
                  <td style={{ color: net >= 0 ? "#22c55e" : "#ef4444", fontWeight: 700 }}>{fmtRs(net)}</td>
                  <td>{fmt(v.kmTravelled)} km</td>
                  <td style={{ color: "#9ca3af" }}>{v.fuelEff} km/L</td>
                  <td style={{ color: +v.roi > 0 ? "#22c55e" : "#ef4444", fontWeight: 700 }}>{v.roi !== "—" ? `${v.roi}%` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "#111113", border: "1px solid #222", padding: 20 }}>
          <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: "0.1em", marginBottom: 14 }}>DRIVER PERFORMANCE RANKING</div>
          {[...drivers].sort((a, b) => b.safetyScore - a.safetyScore).map((d, i) => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, padding: "8px 0", borderBottom: "1px solid #1a1a1e" }}>
              <div style={{ width: 22, height: 22, background: i === 0 ? "#f59e0b" : "#1a1a1e", color: i === 0 ? "#0a0a0b" : "#6b7280", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800 }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{d.name}</div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>{d.completedTrips}/{d.trips} trips · {isExpired(d.licenseExpiry) ? <span style={{ color: "#ef4444" }}>EXPIRED</span> : <span style={{ color: "#22c55e" }}>Valid</span>}</div>
              </div>
              <div style={{ fontSize: 20, fontFamily: "'Bebas Neue', sans-serif", color: d.safetyScore > 85 ? "#22c55e" : d.safetyScore > 65 ? "#f59e0b" : "#ef4444" }}>{d.safetyScore}</div>
            </div>
          ))}
        </div>

        <div style={{ background: "#111113", border: "1px solid #222", padding: 20 }}>
          <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: "0.1em", marginBottom: 14 }}>COST BREAKDOWN</div>
          {[
            { label: "Fuel Expenses", val: totalFuelCost, color: "#60a5fa", pct: totalOps > 0 ? (totalFuelCost / totalOps * 100) : 0 },
            { label: "Maintenance", val: totalMaintCost, color: "#f59e0b", pct: totalOps > 0 ? (totalMaintCost / totalOps * 100) : 0 },
          ].map(item => (
            <div key={item.label} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "#9ca3af" }}>{item.label}</span>
                <span style={{ fontSize: 12, color: item.color, fontWeight: 700 }}>{fmtRs(item.val)}</span>
              </div>
              <div style={{ background: "#1a1a1e", height: 10, borderRadius: 2 }}>
                <div style={{ width: `${item.pct}%`, background: item.color, height: "100%", borderRadius: 2, transition: "width 0.5s" }} />
              </div>
              <div style={{ fontSize: 10, color: "#4b5563", marginTop: 3 }}>{item.pct.toFixed(0)}% of total ops cost</div>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #222", paddingTop: 14, marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700 }}>
              <span style={{ color: "#6b7280" }}>Total Ops Cost</span>
              <span style={{ color: "#ef4444" }}>{fmtRs(totalOps)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, marginTop: 6 }}>
              <span style={{ color: "#6b7280" }}>Net Profit</span>
              <span style={{ color: netProfit >= 0 ? "#22c55e" : "#ef4444" }}>{fmtRs(netProfit)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
