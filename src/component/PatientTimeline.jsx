import { useState } from "react";
import PATIENTS_DATA from "./patientsData.json";
import { SEVERITY_CONFIG, TYPE_ICON } from "./timelineConfig";
import "./PatientTimeline.css";



// ── Components ──────────────────────────────────────────────────────────────

function Badge({ text, color, bg, border }) {
  return (
    <span className="pt-badge" style={{ color, background: bg, border: `1px solid ${border}` }}>
      {text}
    </span>
  );
}

function PatientCard({ patient, selected, onClick }) {
  const criticalCount = patient.visits.filter(v => v.severity === "critical").length;
  return (
    <div
      onClick={onClick}
      className="pt-patient-card"
      style={{
        border: `2px solid ${selected ? "#6366f1" : "#e5e7eb"}`,
        background: selected ? "#eef2ff" : "#fff",
        boxShadow: selected ? "0 0 0 3px #a5b4fc40" : "0 1px 3px #0001",
      }}
    >
      <div className="pt-patient-card-header">
        <div
          className="pt-patient-card-avatar"
          style={{
            background: selected ? "#6366f1" : "#e0e7ff",
            color: selected ? "#fff" : "#6366f1",
          }}
        >
          {patient.name[0]}
        </div>
        <div>
          <div className="pt-patient-card-name">{patient.name}</div>
          <div className="pt-patient-card-meta">
            {patient.id} · {patient.age}歲 · {patient.gender} · {patient.bloodType}
          </div>
        </div>
      </div>
      <div className="pt-patient-card-badges">
        <Badge text={`${patient.visits.length} 次就診`} color="#6366f1" bg="#eef2ff" border="#c7d2fe" />
        {criticalCount > 0 && <Badge text={`${criticalCount} 次緊急`} color="#ef4444" bg="#fef2f2" border="#fca5a5" />}
        <Badge text={`主治：${patient.primaryDoctor}`} color="#374151" bg="#f3f4f6" border="#e5e7eb" />
      </div>
    </div>
  );
}

function VisitDetail({ visit, onClose }) {
  const sev = SEVERITY_CONFIG[visit.severity];
  return (
    <div className="pt-modal-overlay" onClick={onClose}>
      <div className="pt-modal" onClick={e => e.stopPropagation()}>
        <div className="pt-modal-header">
          <div>
            <div className="pt-modal-dept">
              {TYPE_ICON[visit.type] || "📅"} {visit.department}
            </div>
            <div className="pt-modal-meta">
              {visit.date} {visit.time} · {visit.doctor}
            </div>
          </div>
          <button onClick={onClose} className="pt-modal-close">✕</button>
        </div>

        <div className="pt-modal-badges">
          <Badge text={visit.type} color="#6366f1" bg="#eef2ff" border="#c7d2fe" />
          <Badge text={sev.label} color={sev.color} bg={sev.bg} border={sev.border} />
        </div>

        {[
          { label: "主訴", value: visit.chiefComplaint },
          { label: "診斷", value: visit.diagnosis },
        ].map(({ label, value }) => (
          <div key={label} className="pt-modal-section">
            <div className="pt-modal-section-label">{label}</div>
            <div className="pt-modal-text">{value}</div>
          </div>
        ))}

        <div className="pt-modal-section">
          <div className="pt-modal-section-label">處置 / 檢查</div>
          <div className="pt-modal-tags">
            {visit.procedures.map(p => (
              <span key={p} className="pt-modal-tag">{p}</span>
            ))}
          </div>
        </div>

        <div className="pt-modal-section">
          <div className="pt-modal-section-label">藥物</div>
          <div className="pt-modal-tags">
            {visit.medications.map(m => (
              <span key={m} className="pt-modal-med-tag">{m}</span>
            ))}
          </div>
        </div>

        <div className="pt-modal-section">
          <div className="pt-modal-section-label">備註</div>
          <div className="pt-modal-notes">{visit.notes}</div>
        </div>

        {visit.followUp && (
          <div className="pt-modal-followup">
            📅 下次回診：{visit.followUp}
          </div>
        )}
      </div>
    </div>
  );
}

function TimelineNode({ visit, isLast, index }) {
  const [hovered, setHovered] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const sev = SEVERITY_CONFIG[visit.severity];

  return (
    <>
      {showDetail && <VisitDetail visit={visit} onClose={() => setShowDetail(false)} />}
      <div className="pt-node">
        {/* Left axis */}
        <div className="pt-node-axis">
          <div style={{
            width: 20, height: 20, borderRadius: "50%",
            background: hovered ? sev.dot : sev.bg,
            border: `3px solid ${sev.dot}`,
            boxShadow: hovered ? `0 0 0 4px ${sev.dot}28` : "none",
            transition: "all 0.18s",
            zIndex: 1,
            flexShrink: 0,
          }} />
          {!isLast && <div className="pt-node-line" />}
        </div>

        {/* Card */}
        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => setShowDetail(true)}
          className="pt-node-card"
          style={{
            marginBottom: isLast ? 0 : 20,
            background: hovered ? sev.bg : "#fff",
            border: `1.5px solid ${hovered ? sev.border : "#e5e7eb"}`,
            boxShadow: hovered ? `0 4px 16px ${sev.dot}22` : "0 1px 4px #0001",
          }}
        >
          <div className="pt-node-card-top">
            <div>
              <div className="pt-node-card-dept">
                {TYPE_ICON[visit.type] || "📅"} {visit.department}
              </div>
              <div className="pt-node-card-meta">
                {visit.date} {visit.time} · {visit.doctor}
              </div>
            </div>
            <div className="pt-node-card-badges">
              <Badge text={sev.label} color={sev.color} bg={sev.bg} border={sev.border} />
              <Badge text={visit.type} color="#6366f1" bg="#eef2ff" border="#c7d2fe" />
            </div>
          </div>

          <div className="pt-node-card-diagnosis">
            <strong>診斷：</strong>{visit.diagnosis}
          </div>

          <div className="pt-node-card-procs">
            {visit.procedures.slice(0, 3).map(p => (
              <span key={p} className="pt-node-card-proc-tag">{p}</span>
            ))}
            {visit.procedures.length > 3 && (
              <span className="pt-node-card-proc-tag" style={{ color: "#9ca3af" }}>+{visit.procedures.length - 3}</span>
            )}
          </div>

          <div className="pt-node-card-hint">點擊查看詳情 →</div>
        </div>
      </div>
    </>
  );
}

function PatientTimeline({ patient }) {
  const sorted = [...patient.visits].sort((a, b) => {
    const da = new Date(`${a.date}T${a.time}`);
    const db = new Date(`${b.date}T${b.time}`);
    return da - db;
  });

  const criticalVisits = sorted.filter(v => v.severity === "critical").length;
  const lastVisit = sorted[sorted.length - 1];

  return (
    <div>
      <div className="pt-patient-header">
        <div className="pt-patient-header-inner">
          <div className="pt-patient-header-avatar">{patient.name[0]}</div>
          <div style={{ flex: 1 }}>
            <div className="pt-patient-header-name">{patient.name}</div>
            <div className="pt-patient-header-meta">
              {patient.id} · {patient.age}歲 · {patient.gender} · 血型：{patient.bloodType} · 主治：{patient.primaryDoctor}
            </div>
          </div>
        </div>
        <div className="pt-patient-header-stats">
          <div className="pt-patient-header-stat">📊 共 {patient.visits.length} 次就診</div>
          {criticalVisits > 0 && (
            <div className="pt-patient-header-critical-stat">🚨 {criticalVisits} 次緊急就診</div>
          )}
          <div className="pt-patient-header-stat">🕐 最近：{lastVisit.date}</div>
        </div>
        {patient.allergies.length > 0 && (
          <div className="pt-patient-header-allergy">⚠️ 過敏：{patient.allergies.join("、")}</div>
        )}
      </div>

      <div style={{ padding: "0 4px" }}>
        {sorted.map((visit, i) => (
          <TimelineNode key={visit.id} visit={visit} isLast={i === sorted.length - 1} index={i} />
        ))}
      </div>
    </div>
  );
}

function JsonViewer({ data }) {
  return (
    <pre className="pt-json-viewer">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

// ── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [selectedId, setSelectedId] = useState("P001");
  const [showJson, setShowJson] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState("all");

  const patient = PATIENTS_DATA.find(p => p.id === selectedId);

  const filteredPatient = filterSeverity === "all"
    ? patient
    : { ...patient, visits: patient.visits.filter(v => v.severity === filterSeverity) };

  return (
    <div className="pt-app">
      {/* Header */}
      <div className="pt-header">
        <div className="pt-header-logo">
          <span style={{ fontSize: 22 }}>🏥</span>
          <span className="pt-header-title">病人時序診療系統</span>
        </div>
        <button
          onClick={() => setShowJson(v => !v)}
          className={`pt-json-btn ${showJson ? "pt-json-btn-active" : "pt-json-btn-inactive"}`}
        >
          {showJson ? "隱藏 JSON" : "查看 JSON 資料"}
        </button>
      </div>

      <div className="pt-body">
        {/* Left sidebar */}
        <div className="pt-sidebar">
          <div className="pt-sidebar-label">病人列表</div>
          {PATIENTS_DATA.map(p => (
            <PatientCard
              key={p.id}
              patient={p}
              selected={p.id === selectedId}
              onClick={() => setSelectedId(p.id)}
            />
          ))}
        </div>

        {/* Main content */}
        <div className="pt-main">
          {/* Filter bar */}
          <div className="pt-filter-bar">
            <span className="pt-filter-label">篩選嚴重度：</span>
            {[
              { key: "all", label: "全部" },
              ...Object.entries(SEVERITY_CONFIG).map(([k, v]) => ({ key: k, label: v.label }))
            ].map(({ key, label }) => {
              const sev = SEVERITY_CONFIG[key];
              const active = filterSeverity === key;
              return (
                <button
                  key={key}
                  onClick={() => setFilterSeverity(key)}
                  className="pt-filter-btn"
                  style={{
                    borderColor: active ? (sev?.dot || "#6366f1") : "#e5e7eb",
                    background: active ? (sev?.bg || "#eef2ff") : "#fff",
                    color: active ? (sev?.color || "#6366f1") : "#374151",
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* JSON viewer */}
          {showJson && (
            <div className="pt-json-section">
              <div className="pt-json-section-label">JSON 資料結構</div>
              <JsonViewer data={patient} />
            </div>
          )}

          {/* Timeline */}
          <PatientTimeline patient={filteredPatient} />
        </div>
      </div>
    </div>
  );
}
