import { useState } from "react";
import { PREBUILT_VIEWS, formatDueDate, getListDotColor } from "../utils/declutter";
import { ViewIconTile } from "./Icons";

export function PreviewViewModal({
  viewId,
  cards,
  boardMap,
  listMap,
  onClose,
  onStartWithView,
}) {
  if (!viewId) return null;
  const view = PREBUILT_VIEWS.find((v) => v.id === viewId);
  if (!view) return null;

  return (
    <div className="bd-modal-overlay" onClick={onClose}>
      <div className="bd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bd-modal-head">
          <div className="bd-modal-title-row">
            <ViewIconTile type={view.id} />
            <div>
              <h3>{view.title}</h3>
              <p>{view.description}</p>
            </div>
          </div>
          <button type="button" className="bd-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="bd-modal-body">
          <div className="bd-modal-count-line">
            Showing {Math.min(cards.length, 8)} of {cards.length} matching cards
          </div>
          {cards.length === 0 ? (
            <div className="bd-empty-box">No cards currently match this view.</div>
          ) : (
            <div className="bd-modal-card-list">
              {cards.slice(0, 8).map((c) => {
                const listName = listMap[c.idList]?.name || "List";
                const boardName = boardMap[c.idBoard]?.name || "Board";
                return (
                  <div key={c.id} className="bd-modal-card-row">
                    <div>
                      <div className="bd-td-name">{c.name}</div>
                      <div className="bd-modal-card-meta">
                        <span>{boardName}</span>
                        <span>•</span>
                        <span className="bd-cell-inline">
                          <span
                            className="bd-status-dot"
                            style={{ background: getListDotColor(listName) }}
                          />
                          {listName}
                        </span>
                      </div>
                    </div>
                    <div className="bd-modal-card-due">{formatDueDate(c.due)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bd-modal-foot">
          <button type="button" className="bd-btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="bd-btn-primary"
            onClick={() => onStartWithView(view.id)}
          >
            Open in Insights →
          </button>
        </div>
      </div>
    </div>
  );
}

export function CustomViewModal({ show, boards, lists, onClose, onCreate }) {
  const [name, setName] = useState("My Custom View");
  const [boardId, setBoardId] = useState("all");
  const [listId, setListId] = useState("all");
  const [assignee, setAssignee] = useState("all");
  const [due, setDue] = useState("all");
  const [label, setLabel] = useState("all");
  const [stale, setStale] = useState("");

  if (!show) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onCreate({
      id: `custom_${Date.now()}`,
      name: name.trim() || "Custom View",
      boardId,
      listId,
      assignee,
      due,
      label,
      stale,
    });
  }

  return (
    <div className="bd-modal-overlay" onClick={onClose}>
      <div className="bd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bd-modal-head">
          <div>
            <h3>Create Custom View</h3>
            <p>Combine filters and conditions to focus on specific clutter.</p>
          </div>
          <button type="button" className="bd-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bd-modal-body bd-form-grid">
            <div className="bd-form-field">
              <label>View name</label>
              <input
                type="text"
                className="bd-config-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Overdue & Unassigned"
              />
            </div>

            <div className="bd-form-row-2">
              <div className="bd-form-field">
                <label>Board</label>
                <select
                  className="bd-config-input"
                  value={boardId}
                  onChange={(e) => setBoardId(e.target.value)}
                >
                  <option value="all">All boards</option>
                  {boards.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bd-form-field">
                <label>List</label>
                <select
                  className="bd-config-input"
                  value={listId}
                  onChange={(e) => setListId(e.target.value)}
                >
                  <option value="all">Any list</option>
                  {lists
                    .filter((l) => boardId === "all" || l.idBoard === boardId)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="bd-form-row-2">
              <div className="bd-form-field">
                <label>Assignee</label>
                <select
                  className="bd-config-input"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                >
                  <option value="all">Anyone</option>
                  <option value="me">Assigned to me</option>
                  <option value="unassigned">Unassigned only</option>
                </select>
              </div>

              <div className="bd-form-field">
                <label>Due date</label>
                <select
                  className="bd-config-input"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                >
                  <option value="all">Any due date</option>
                  <option value="overdue">Overdue</option>
                  <option value="week">Due within 7 days</option>
                  <option value="none">No due date</option>
                </select>
              </div>
            </div>

            <div className="bd-form-row-2">
              <div className="bd-form-field">
                <label>Labels</label>
                <select
                  className="bd-config-input"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                >
                  <option value="all">Any</option>
                  <option value="has">Has a label</option>
                  <option value="none">No label</option>
                </select>
              </div>

              <div className="bd-form-field">
                <label>Inactivity</label>
                <select
                  className="bd-config-input"
                  value={stale}
                  onChange={(e) => setStale(e.target.value)}
                >
                  <option value="">Any activity</option>
                  <option value="14">Stale 14+ days</option>
                  <option value="30">Stale 30+ days</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bd-modal-foot">
            <button type="button" className="bd-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="bd-btn-primary">
              Create &amp; View Insights →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ContactModal({ show, onClose }) {
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");

  if (!show) return null;

  function handleSend(e) {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setMessage("");
      onClose();
    }, 1200);
  }

  return (
    <div className="bd-modal-overlay" onClick={onClose}>
      <div className="bd-modal bd-modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="bd-modal-head">
          <div>
            <h3>Contact Support</h3>
            <p>Questions or feedback on Board Declutter V2?</p>
          </div>
          <button type="button" className="bd-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <form onSubmit={handleSend}>
          <div className="bd-modal-body">
            {sent ? (
              <div className="bd-empty-box" style={{ color: "#4ADE80" }}>
                ✓ Thanks! Your message has been noted.
              </div>
            ) : (
              <div className="bd-form-field">
                <label>Message</label>
                <textarea
                  rows={4}
                  required
                  className="bd-config-input"
                  placeholder="Tell us how we can help..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
            )}
          </div>
          {!sent && (
            <div className="bd-modal-foot">
              <button type="button" className="bd-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="bd-btn-primary">
                Send message
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
