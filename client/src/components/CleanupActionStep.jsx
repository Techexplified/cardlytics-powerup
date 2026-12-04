import { CLEANUP_ACTIONS, getLabelStyle } from "../utils/declutter";
import { ActionIcon, LayersIcon } from "./Icons";
import SelectedCardsSidebar from "./SelectedCardsSidebar";

export default function CleanupActionStep({
  selectedCards,
  listMap,
  boardMap,
  members,
  labels,
  lists,
  actionType,
  actionConfig,
  onSelectAction,
  onUpdateConfig,
}) {
  return (
    <div className="bd-step-content">
      <div className="bd-insights-title-wrap bd-mb-20">
        <LayersIcon size={28} variant="purple" />
        <div>
          <h1 className="bd-page-title">Review &amp; clean up cards</h1>
          <p className="bd-subtitle">
            Review your selected cards and choose what you want to do.
          </p>
        </div>
      </div>

      <div className="bd-two-col">
        <SelectedCardsSidebar cards={selectedCards} listMap={listMap} />

        <div className="bd-panel bd-action-panel">
          <div className="bd-action-panel-head">
            <LayersIcon size={26} variant="blue" />
            <div>
              <div className="bd-panel-heading-lg">Cleanup actions</div>
              <div className="bd-subtitle-sm">
                Choose a cleanup action for the selected cards.
              </div>
            </div>
          </div>

          <div className="bd-radio-list">
            {CLEANUP_ACTIONS.map((action) => {
              const isSelected = actionType === action.id;

              return (
                <div
                  key={action.id}
                  className={`bd-radio-card ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onSelectAction(action.id)}
                >
                  <div className="bd-radio-card-main">
                    <span className={`bd-radio-dot ${isSelected ? "is-checked" : ""}`}>
                      {isSelected && <span className="bd-radio-inner" />}
                    </span>
                    <div className="bd-action-icon-box">
                      <ActionIcon actionId={action.id} size={18} />
                    </div>
                    <div className="bd-radio-text">
                      <div className="bd-radio-title">{action.title}</div>
                      <div className="bd-radio-desc">{action.description}</div>
                    </div>
                  </div>

                  {isSelected && action.id === "assignMember" && (
                    <div
                      className="bd-action-inline-config"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <label className="bd-config-label">Select member to assign</label>
                      <select
                        className="bd-config-input"
                        value={actionConfig.memberId}
                        onChange={(e) => onUpdateConfig({ memberId: e.target.value })}
                      >
                        <option value="">Choose a member...</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.fullName} (@{m.username || m.initials})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {isSelected && action.id === "updateDue" && (
                    <div
                      className="bd-action-inline-config"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <label className="bd-config-label">Choose new due date</label>
                      <input
                        type="date"
                        className="bd-config-input"
                        value={actionConfig.dueDate}
                        onChange={(e) => onUpdateConfig({ dueDate: e.target.value })}
                      />
                    </div>
                  )}

                  {isSelected && action.id === "addLabel" && (
                    <div
                      className="bd-action-inline-config"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <label className="bd-config-label">Select label to add</label>
                      <div className="bd-label-picker-grid">
                        {labels.length === 0 ? (
                          <span className="bd-muted">No labels found on these boards.</span>
                        ) : (
                          labels.map((lbl) => {
                            const st = getLabelStyle(lbl.color);
                            const picked = actionConfig.labelId === lbl.id;
                            return (
                              <button
                                key={lbl.id}
                                type="button"
                                className={`bd-label-option ${picked ? "is-picked" : ""}`}
                                style={{ background: st.bg, color: st.text }}
                                onClick={() => onUpdateConfig({ labelId: lbl.id })}
                              >
                                {lbl.name || lbl.color}
                                {picked && " ✓"}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {isSelected && action.id === "moveToList" && (
                    <div
                      className="bd-action-inline-config"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <label className="bd-config-label">Select destination list</label>
                      <select
                        className="bd-config-input"
                        value={actionConfig.targetListId}
                        onChange={(e) => onUpdateConfig({ targetListId: e.target.value })}
                      >
                        <option value="">Choose a list...</option>
                        {lists.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name} ({boardMap[l.idBoard]?.name || "Board"})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
