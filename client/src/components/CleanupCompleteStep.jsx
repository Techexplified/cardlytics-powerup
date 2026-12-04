import { ActionIcon, KpiIcon, LayersIcon, MiniChartsStrip, SparkleIcon } from "./Icons";

export default function CleanupCompleteStep({ result }) {
  if (!result) return null;

  const {
    appliedCards,
    actionType,
    actionSummaryLabel,
    labelsAddedCount,
    beforeMetrics,
    afterMetrics,
  } = result;

  const healthDelta = Math.max(0, afterMetrics.healthScore - beforeMetrics.healthScore);

  const secondaryMetricLabel =
    actionType === "archive"
      ? "Cards archived"
      : actionType === "assignMember"
      ? "Cards assigned"
      : actionType === "updateDue"
      ? "Due dates set"
      : actionType === "addLabel"
      ? "Cards labeled"
      : "Cards moved";

  const statusRows = [
    {
      id: "overdue",
      label: "Overdue cards",
      before: beforeMetrics.overdue,
      after: afterMetrics.overdue,
    },
    {
      id: "dueSoon",
      label: "Due soon (next 7 days)",
      before: beforeMetrics.dueSoon,
      after: afterMetrics.dueSoon,
    },
    {
      id: "unassigned",
      label: "Unassigned cards",
      before: beforeMetrics.unassigned,
      after: afterMetrics.unassigned,
    },
    {
      id: "stale",
      label: "Stale cards (14+ days)",
      before: beforeMetrics.stale,
      after: afterMetrics.stale,
    },
  ];

  return (
    <div className="bd-step-content">
      <div className="bd-insights-title-wrap bd-mb-20">
        <div className="bd-complete-check-badge">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8">
            <path d="M5 13L9 17L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h1 className="bd-page-title">Cleanup Complete!</h1>
          <p className="bd-subtitle">
            The selected changes have been applied to your board.
          </p>
        </div>
      </div>

      <div className="bd-kpi-row-4">
        <div className="bd-kpi-card is-highlighted">
          <KpiIcon type="total" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{appliedCards.length}</div>
            <div className="bd-kpi-label">Cards updated</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <KpiIcon type="inProgress" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{appliedCards.length}</div>
            <div className="bd-kpi-label">{secondaryMetricLabel}</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <div className="bd-kpi-icon" style={{ background: "rgba(139,92,246,0.16)", borderColor: "rgba(139,92,246,0.35)" }}>
            <LayersIcon size={18} variant="purple" />
          </div>
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{labelsAddedCount}</div>
            <div className="bd-kpi-label">Labels added</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <KpiIcon type="health" />
          <div className="bd-kpi-meta">
            <div className="bd-health-val-row">
              <span className="bd-kpi-value">{afterMetrics.healthScore}%</span>
              {healthDelta > 0 && (
                <span className="bd-delta-pill">↑ +{healthDelta}%</span>
              )}
            </div>
            <div className="bd-kpi-label">Board health score</div>
          </div>
        </div>
      </div>

      <div className="bd-two-col-even">
        <div className="bd-panel">
          <div className="bd-complete-panel-head">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2.2">
              <path d="M8 6H20M8 12H20M8 18H20" strokeLinecap="round" />
              <circle cx="4" cy="6" r="1.3" fill="#3B82F6" />
              <circle cx="4" cy="12" r="1.3" fill="#3B82F6" />
              <circle cx="4" cy="18" r="1.3" fill="#3B82F6" />
            </svg>
            <span>Changes applied ({appliedCards.length})</span>
          </div>

          <div className="bd-preview-table-wrap">
            <table className="bd-table">
              <thead>
                <tr>
                  <th>Card name</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appliedCards.map((card) => (
                  <tr key={card.id}>
                    <td>
                      <div className="bd-cell-inline">
                        <span className="bd-row-check">✓</span>
                        <span className="bd-td-name">{card.name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="bd-cell-inline">
                        <ActionIcon actionId={actionType} size={15} />
                        <span>{actionSummaryLabel}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bd-panel">
          <div className="bd-complete-panel-head">
            <SparkleIcon size={18} />
            <span>Board status after cleanup</span>
          </div>

          <div className="bd-status-rows">
            {statusRows.map((row) => {
              const improved = row.after < row.before;
              return (
                <div key={row.id} className="bd-status-row">
                  <div className="bd-status-row-left">
                    <span className={`bd-status-icon-sm is-${row.id}`}>
                      {row.id === "overdue" && "!"}
                      {row.id === "dueSoon" && "◔"}
                      {row.id === "unassigned" && "○"}
                      {row.id === "stale" && "✦"}
                    </span>
                    <span className="bd-status-row-label">{row.label}</span>
                  </div>
                  {improved ? (
                    <span className="bd-status-pill is-improved">
                      {row.before} → {row.after}
                    </span>
                  ) : (
                    <span className="bd-status-pill">{row.after}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bd-banner-card">
        <div className="bd-banner-left">
          <div className="bd-bulb-circle">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FACC15" strokeWidth="2">
              <path d="M9 18H15M10 21H14M12 3C8.7 3 6 5.7 6 9C6 11.2 7.2 13.1 9 14.2V15.5C9 16.1 9.4 16.5 10 16.5H14C14.6 16.5 15 16.1 15 15.5V14.2C16.8 13.1 18 11.2 18 9C18 5.7 15.3 3 12 3Z" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="bd-banner-title">Keep your board clean</div>
            <div className="bd-banner-desc">
              Run a scan regularly (e.g., weekly) to find and fix new clutter.
            </div>
          </div>
        </div>
        <MiniChartsStrip count={3} />
      </div>
    </div>
  );
}
