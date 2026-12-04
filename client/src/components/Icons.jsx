export function SparkleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2L14.2 8.2L20.5 10.5L14.2 12.8L12 19L9.8 12.8L3.5 10.5L9.8 8.2L12 2Z"
        fill="url(#sparkleGrad)"
      />
      <path
        d="M19 15L19.9 17.5L22.5 18.4L19.9 19.3L19 21.8L18.1 19.3L15.5 18.4L18.1 17.5L19 15Z"
        fill="#60A5FA"
      />
      <defs>
        <linearGradient id="sparkleGrad" x1="3.5" y1="2" x2="20.5" y2="19">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function LayersIcon({ size = 24, variant = "purple" }) {
  const top = variant === "blue" ? "#60A5FA" : "#A78BFA";
  const mid = variant === "blue" ? "#3B82F6" : "#8B5CF6";
  const bot = variant === "blue" ? "#1D4ED8" : "#6D28D9";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 3L3 7.5L12 12L21 7.5L12 3Z" fill={top} />
      <path d="M3 12L12 16.5L21 12" stroke={mid} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 16.5L12 21L21 16.5" stroke={bot} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ViewIconTile({ type }) {
  switch (type) {
    case "assigned":
      return (
        <div className="bd-icon-tile tile-blue">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="4" fill="#60A5FA" />
            <path d="M4.5 19.5C4.5 15.9 7.9 13.5 12 13.5C16.1 13.5 19.5 15.9 19.5 19.5" fill="#2563EB" />
          </svg>
        </div>
      );
    case "dueThisWeek":
      return (
        <div className="bd-icon-tile tile-teal">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="5" width="18" height="16" rx="3.5" fill="#10B981" fillOpacity="0.25" stroke="#34D399" strokeWidth="1.7" />
            <path d="M3 9.5H21" stroke="#34D399" strokeWidth="1.7" />
            <path d="M8 3V6M16 3V6" stroke="#6EE7B7" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="8.5" cy="13.5" r="1.2" fill="#6EE7B7" />
            <circle cx="12" cy="13.5" r="1.2" fill="#6EE7B7" />
            <circle cx="15.5" cy="13.5" r="1.2" fill="#6EE7B7" />
            <circle cx="8.5" cy="17" r="1.2" fill="#6EE7B7" />
            <circle cx="12" cy="17" r="1.2" fill="#6EE7B7" />
          </svg>
        </div>
      );
    case "overdue":
      return (
        <div className="bd-icon-tile tile-red">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M7 17V12C7 9.2 9.2 7 12 7C14.8 7 17 9.2 17 12V17H7Z" fill="#EF4444" />
            <rect x="5" y="17" width="14" height="2.8" rx="1.2" fill="#FCA5A5" />
            <path d="M12 2.5V4.5M5.5 5.5L7 7M18.5 5.5L17 7M3 12H5M19 12H21" stroke="#F87171" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "unassigned":
      return (
        <div className="bd-icon-tile tile-purple">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M7 6.5C7 5.4 7.9 4.5 9 4.5H15C16.1 4.5 17 5.4 17 6.5V12H7V6.5Z" fill="#A855F7" />
            <rect x="5" y="11.5" width="14" height="4.5" rx="1.8" fill="#C084FC" />
            <path d="M7 16V19.5M17 16V19.5" stroke="#D8B4FE" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "withLabel":
      return (
        <div className="bd-icon-tile tile-amber">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M3.5 12.2V5.5C3.5 4.4 4.4 3.5 5.5 3.5H12.2L20.3 11.6C21.1 12.4 21.1 13.7 20.3 14.5L14.5 20.3C13.7 21.1 12.4 21.1 11.6 20.3L3.5 12.2Z"
              fill="#F59E0B"
            />
            <circle cx="8" cy="8" r="1.6" fill="#0B1020" />
          </svg>
        </div>
      );
    case "stale":
      return (
        <div className="bd-icon-tile tile-green">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M12 19V11" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" />
            <path d="M12 12.5C12 9 14.8 6.5 18.5 6.5C18.5 10.2 15.8 12.5 12 12.5Z" fill="#22C55E" />
            <path d="M12 14C12 10.8 9.2 8.5 5.5 8.5C5.5 11.8 8.2 14 12 14Z" fill="#4ADE80" />
            <ellipse cx="12" cy="19.5" rx="5.5" ry="1.6" fill="#166534" />
          </svg>
        </div>
      );
    case "createdToday":
      return (
        <div className="bd-icon-tile tile-sky">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="8.5" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1.6" />
            <path d="M12 12V3.5C16.7 3.5 20.5 7.3 20.5 12H12Z" fill="#3B82F6" />
          </svg>
        </div>
      );
    case "inThisList":
      return (
        <div className="bd-icon-tile tile-violet">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <circle cx="6.5" cy="7" r="1.6" fill="#C084FC" />
            <rect x="10" y="5.7" width="9" height="2.6" rx="1.3" fill="#A855F7" />
            <circle cx="6.5" cy="12" r="1.6" fill="#C084FC" />
            <rect x="10" y="10.7" width="9" height="2.6" rx="1.3" fill="#A855F7" />
            <circle cx="6.5" cy="17" r="1.6" fill="#C084FC" />
            <rect x="10" y="15.7" width="9" height="2.6" rx="1.3" fill="#A855F7" />
          </svg>
        </div>
      );
    default:
      return null;
  }
}

export function KpiIcon({ type }) {
  const styles = {
    total: { bg: "rgba(59,130,246,0.16)", border: "rgba(59,130,246,0.35)", color: "#3B82F6" },
    inProgress: { bg: "rgba(16,185,129,0.16)", border: "rgba(16,185,129,0.35)", color: "#10B981" },
    toDo: { bg: "rgba(139,92,246,0.16)", border: "rgba(139,92,246,0.35)", color: "#A78BFA" },
    dueSoon: { bg: "rgba(245,158,11,0.16)", border: "rgba(245,158,11,0.35)", color: "#F59E0B" },
    overdue: { bg: "rgba(239,68,68,0.16)", border: "rgba(239,68,68,0.35)", color: "#EF4444" },
    health: { bg: "rgba(34,197,94,0.16)", border: "rgba(34,197,94,0.35)", color: "#22C55E" },
  };
  const s = styles[type] || styles.total;

  return (
    <div
      className="bd-kpi-icon"
      style={{ background: s.bg, borderColor: s.border, color: s.color }}
    >
      {type === "total" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 10H21" />
        </svg>
      )}
      {type === "inProgress" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 12.5L11 15L16 9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {type === "toDo" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 6H20M9 12H20M9 18H20" strokeLinecap="round" />
          <circle cx="5" cy="6" r="1.2" fill="currentColor" />
          <circle cx="5" cy="12" r="1.2" fill="currentColor" />
          <circle cx="5" cy="18" r="1.2" fill="currentColor" />
        </svg>
      )}
      {type === "dueSoon" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7V12L15.5 14" strokeLinecap="round" />
        </svg>
      )}
      {type === "overdue" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 17V12C8 9.8 9.8 8 12 8C14.2 8 16 9.8 16 12V17H8Z" fill="currentColor" fillOpacity="0.25" />
          <path d="M6 17H18M12 3V5M5 6L6.5 7.5M19 6L17.5 7.5" strokeLinecap="round" />
        </svg>
      )}
      {type === "health" && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 17L10 11L14 14.5L20 7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 7.5H20V12.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

export function ActionIcon({ actionId, size = 18 }) {
  switch (actionId) {
    case "archive":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="4" width="18" height="4.5" rx="1.2" />
          <path d="M5 8.5V19C5 19.6 5.4 20 6 20H18C18.6 20 19 19.6 19 19V8.5" />
          <path d="M10 12.5H14" strokeLinecap="round" />
        </svg>
      );
    case "assignMember":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="9.5" cy="8" r="3.5" />
          <path d="M3.5 19C3.5 15.8 6.2 14 9.5 14C12.8 14 15.5 15.8 15.5 19" strokeLinecap="round" />
          <path d="M19 9V14M16.5 11.5H21.5" strokeLinecap="round" />
        </svg>
      );
    case "updateDue":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="15" rx="2.5" />
          <path d="M3 10H21M8 3V6M16 3V6" strokeLinecap="round" />
          <path d="M9.5 15H14.5" strokeLinecap="round" />
        </svg>
      );
    case "addLabel":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M3.5 12V5.5C3.5 4.4 4.4 3.5 5.5 3.5H12L20.2 11.7C20.9 12.4 20.9 13.6 20.2 14.3L14.3 20.2C13.6 20.9 12.4 20.9 11.7 20.2L3.5 12Z" />
          <circle cx="8" cy="8" r="1.3" fill="currentColor" />
        </svg>
      );
    case "moveToList":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M5 7H14M5 12H19M5 17H14" strokeLinecap="round" />
          <path d="M16 9L19 12L16 15" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

export function CardMiniIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3 10H21" />
    </svg>
  );
}

export function MiniChartsStrip({ count = 3 }) {
  return (
    <div className="bd-mini-charts" aria-hidden="true">
      {count === 4 && (
        <div className="bd-mini-chart-box">
          <svg width="72" height="36" viewBox="0 0 72 36" fill="none">
            <rect x="6" y="8" width="32" height="4" rx="2" fill="#475569" />
            <rect x="6" y="16" width="44" height="4" rx="2" fill="#334155" />
            <rect x="6" y="24" width="24" height="4" rx="2" fill="#334155" />
            <circle cx="58" cy="18" r="7" fill="#1E293B" stroke="#3B82F6" strokeWidth="1.5" />
            <circle cx="58" cy="18" r="2" fill="#60A5FA" />
          </svg>
        </div>
      )}
      <div className="bd-mini-chart-box">
        <svg width="56" height="36" viewBox="0 0 56 36" fill="none">
          <rect x="8" y="22" width="6" height="9" rx="1.5" fill="#2563EB" />
          <rect x="18" y="16" width="6" height="15" rx="1.5" fill="#3B82F6" />
          <rect x="28" y="11" width="6" height="20" rx="1.5" fill="#60A5FA" />
          <rect x="38" y="6" width="6" height="25" rx="1.5" fill="#818CF8" />
        </svg>
      </div>
      <div className="bd-mini-chart-box">
        <svg width="64" height="36" viewBox="0 0 64 36" fill="none">
          <circle cx="10" cy="9" r="2.2" fill="#22C55E" />
          <rect x="17" y="7.5" width="36" height="3" rx="1.5" fill="#334155" />
          <circle cx="10" cy="18" r="2.2" fill="#3B82F6" />
          <rect x="17" y="16.5" width="28" height="3" rx="1.5" fill="#334155" />
          <circle cx="10" cy="27" r="2.2" fill="#A855F7" />
          <rect x="17" y="25.5" width="32" height="3" rx="1.5" fill="#334155" />
        </svg>
      </div>
      <div className="bd-mini-chart-box">
        <svg width="44" height="36" viewBox="0 0 44 36" fill="none">
          <circle cx="22" cy="18" r="11" stroke="#1E293B" strokeWidth="5" />
          <circle cx="22" cy="18" r="11" stroke="#3B82F6" strokeWidth="5" strokeDasharray="44 69" strokeLinecap="round" transform="rotate(-90 22 18)" />
          <circle cx="22" cy="18" r="11" stroke="#8B5CF6" strokeWidth="5" strokeDasharray="18 69" strokeDashoffset="-44" strokeLinecap="round" transform="rotate(-90 22 18)" />
        </svg>
      </div>
    </div>
  );
}
