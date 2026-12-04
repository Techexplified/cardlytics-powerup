import {
  CLEANUP_ACTIONS,
  formatDueDate,
  getLabelStyle,
  getListDotColor,
} from "../utils/declutter";
import { ActionIcon, LayersIcon } from "./Icons";
import SelectedCardsSidebar from "./SelectedCardsSidebar";

export default function PreviewChangesStep({
  selectedCards,
  listMap,
  memberMap,
  labelMap,
  actionType,
  actionConfig,
}) {
  const actionMeta =
    CLEANUP_ACTIONS.find((a) => a.id === actionType) || CLEANUP_ACTIONS[0];

  const targetMember = memberMap[actionConfig.memberId];
  const targetLabel = labelMap[actionConfig.labelId];
  const targetList = listMap[actionConfig.targetListId];

  function getAfterSummary() {
    switch (actionType) {
      case "archive":
        return "Move to Archive";
      case "assignMember":
        return targetMember ? `Assign ${targetMember.fullName}` : "Assign Member";
      case "updateDue":
        return actionConfig.dueDate
          ? `Set ${formatDueDate(actionConfig.dueDate)}`
          : "Set Due Date";
      case "addLabel":
        return targetLabel
          ? `Add "${targetLabel.name || targetLabel.color}"`
          : "Add Label";
      case "moveToList":
        return targetList ? `Move to ${targetList.name}` : "Move to List";
      default:
        return actionMeta.changeType;
    }
  }

  function renderCurrentCell(card) {
    switch (actionType) {
      case "assignMember": {
        const names = (card.idMembers || [])
          .map((id) => memberMap[id]?.fullName || "Member")
          .slice(0, 2);
        return names.length > 0 ? names.join(", ") : "Unassigned";
      }
      case "updateDue":
        return formatDueDate(card.due);
      case "addLabel":
        return card.labels?.length > 0
          ? card.labels.map((l) => l.name || l.color).join(", ")
          : "No labels";
      case "archive":
      case "moveToList":
      default: {
        const listName = listMap[card.idList]?.name || "List";
        return (
          <div className="bd-cell-inline">
            <span
              className="bd-status-dot"
              style={{ background: getListDotColor(listName) }}
            />
            <span>{listName}</span>
          </div>
        );
      }
    }
  }

  function renderAfterCell() {
    switch (actionType) {
      case "archive":
        return (
          <div className="bd-cell-inline">
            <ActionIcon actionId="archive" size={15} />
            <span>Archived</span>
          </div>
        );
      case "assignMember":
        return (
          <div className="bd-cell-inline">
            <ActionIcon actionId="assignMember" size={15} />
            <span>+ {targetMember?.fullName || "Member"}</span>
          </div>
        );
      case "updateDue":
        return (
          <div className="bd-cell-inline">
            <ActionIcon actionId="updateDue" size={15} />
            <span>{formatDueDate(actionConfig.dueDate)}</span>
          </div>
        );
      case "addLabel": {
        const st = getLabelStyle(targetLabel?.color);
        return (
          <span
            className="bd-label-badge"
            style={{ background: st.bg, color: st.text }}
          >
            + {targetLabel?.name || targetLabel?.color || "Label"}
          </span>
        );
      }
      case "moveToList":
        return (
          <div className="bd-cell-inline">
            <span
              className="bd-status-dot"
              style={{ background: getListDotColor(targetList?.name) }}
            />
            <span>{targetList?.name || "Target List"}</span>
          </div>
        );
      default:
        return "Updated";
    }
  }

  return (
    <div className="bd-step-content">
      <div className="bd-insights-title-wrap bd-mb-20">
        <div className="bd-eye-hero">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A855F7" strokeWidth="2">
            <path d="M2 12C4.5 7.5 8 5.5 12 5.5C16 5.5 19.5 7.5 22 12C19.5 16.5 16 18.5 12 18.5C8 18.5 4.5 16.5 2 12Z" />
            <circle cx="12" cy="12" r="3" fill="#A855F7" fillOpacity="0.25" />
          </svg>
        </div>
        <div>
          <h1 className="bd-page-title">Preview changes</h1>
          <p className="bd-subtitle">
            Review the selected cards and the changes that will be applied.
          </p>
        </div>
      </div>

      <div className="bd-two-col">
        <SelectedCardsSidebar cards={selectedCards} listMap={listMap} />

        <div className="bd-panel bd-action-panel">
          <div className="bd-action-panel-head">
            <LayersIcon size={26} variant="blue" />
            <div>
              <div className="bd-panel-heading-lg">Changes to be applied</div>
              <div className="bd-subtitle-sm">
                Here&apos;s what will change on your board.
              </div>
            </div>
          </div>

          <div className="bd-preview-summary-bar">
            <div className="bd-preview-summary-item">
              <div className="bd-preview-icon-tile">
                <ActionIcon actionId={actionType} size={18} />
              </div>
              <div>
                <div className="bd-summary-k">Action</div>
                <div className="bd-summary-v">{actionMeta.title}</div>
              </div>
            </div>

            <div className="bd-summary-divider" />

            <div className="bd-preview-summary-item">
              <div>
                <div className="bd-summary-k">Cards affected</div>
                <div className="bd-summary-v">{selectedCards.length}</div>
              </div>
            </div>

            <div className="bd-summary-divider" />

            <div className="bd-preview-summary-item">
              <div>
                <div className="bd-summary-k">Change type</div>
                <div className="bd-summary-v">{getAfterSummary()}</div>
              </div>
            </div>
          </div>

          <div className="bd-preview-table-wrap">
            <table className="bd-table bd-preview-table">
              <thead>
                <tr>
                  <th>Card name</th>
                  <th>Current</th>
                  <th className="col-arrow" />
                  <th>Change (After)</th>
                </tr>
              </thead>
              <tbody>
                {selectedCards.map((card) => (
                  <tr key={card.id}>
                    <td className="bd-td-name">{card.name}</td>
                    <td>{renderCurrentCell(card)}</td>
                    <td className="col-arrow">→</td>
                    <td>{renderAfterCell()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bd-note-box">
            <div className="bd-bulb-circle sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FACC15" strokeWidth="2">
                <path d="M9 18H15M10 21H14M12 3C8.7 3 6 5.7 6 9C6 11.2 7.2 13.1 9 14.2V15.5C9 16.1 9.4 16.5 10 16.5H14C14.6 16.5 15 16.1 15 15.5V14.2C16.8 13.1 18 11.2 18 9C18 5.7 15.3 3 12 3Z" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="bd-note-title">Note</div>
              <div className="bd-note-desc">
                These changes will be applied to {selectedCards.length}{" "}
                {selectedCards.length === 1 ? "card" : "cards"}. You can go back to modify your selection or action.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
