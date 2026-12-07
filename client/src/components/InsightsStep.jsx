import { useMemo, useState } from "react";
import {
  PREBUILT_VIEWS,
  formatDueDate,
  getLabelStyle,
  getListDotColor,
  isCardDueSoon,
  isCardOverdue,
} from "../utils/declutter";
import { KpiIcon, LayersIcon, MiniChartsStrip } from "./Icons";

export default function InsightsStep({
  cards,
  selectedViewId,
  customViews,
  boards,
  lists,
  members,
  labels,
  boardMap,
  listMap,
  targetListId,
  onChangeTargetList,
  onChangeView,
  selectedCardIds,
  onToggleCard,
  onToggleAllCards,
}) {
  const [search, setSearch] = useState("");
  const [boardFilter, setBoardFilter] = useState("all");
  const [listFilter, setListFilter] = useState("all");
  const [dueFilter, setDueFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");
  const [sortBy, setSortBy] = useState("dueAsc");

  const activeViewMeta = useMemo(() => {
    if (selectedViewId === "all") {
      return {
        id: "all",
        title: "All cards",
        description: "Every open card across your tracked boards.",
      };
    }
    const prebuilt = PREBUILT_VIEWS.find((v) => v.id === selectedViewId);
    if (prebuilt) return prebuilt;
    const custom = customViews.find((v) => v.id === selectedViewId);
    if (custom) {
      return {
        id: custom.id,
        title: custom.name,
        description: "Custom filtered view across your workspace cards.",
      };
    }
    return PREBUILT_VIEWS[0];
  }, [selectedViewId, customViews]);

  const kpis = useMemo(() => {
    const now = new Date();
    let inProgress = 0;
    let toDo = 0;
    let dueSoon = 0;
    let overdue = 0;
    const listCounts = new Map();

    for (const c of cards) {
      const listName = listMap[c.idList]?.name || "List";
      listCounts.set(listName, (listCounts.get(listName) || 0) + 1);

      const lname = listName.toLowerCase();
      if (lname.includes("progress") || lname.includes("doing") || lname.includes("active")) {
        inProgress++;
      } else if (lname.includes("to do") || lname.includes("todo") || lname.includes("backlog")) {
        toDo++;
      }
      if (isCardDueSoon(c, now)) dueSoon++;
      if (isCardOverdue(c, now)) overdue++;
    }

    const sortedLists = Array.from(listCounts.entries()).sort((a, b) => b[1] - a[1]);
    const hasNamedInProgress = inProgress > 0;
    const hasNamedToDo = toDo > 0;

    return {
      total: cards.length,
      kpi2Label: hasNamedInProgress ? "In Progress" : sortedLists[0]?.[0] || "In Progress",
      kpi2Value: hasNamedInProgress ? inProgress : sortedLists[0]?.[1] || 0,
      kpi3Label: hasNamedToDo ? "To Do" : sortedLists[1]?.[0] || "To Do",
      kpi3Value: hasNamedToDo ? toDo : sortedLists[1]?.[1] || 0,
      dueSoon,
      overdue,
    };
  }, [cards, listMap]);

  const uniqueListNames = useMemo(() => {
    const seen = new Set();
    lists.forEach((l) => seen.add(l.name));
    return Array.from(seen);
  }, [lists]);

  const uniqueLabels = useMemo(() => {
    const seen = new Map();
    labels.forEach((lbl) => {
      const labelKey = lbl.name || lbl.color;
      if (labelKey && !seen.has(labelKey)) seen.set(labelKey, labelKey);
    });
    return Array.from(seen.values());
  }, [labels]);

  const filteredCards = useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();

    return cards
      .filter((c) => {
        if (q && !c.name.toLowerCase().includes(q)) return false;
        if (boardFilter !== "all" && c.idBoard !== boardFilter) return false;
        if (listFilter !== "all") {
          const listName = listMap[c.idList]?.name || "";
          if (listName !== listFilter) return false;
        }
        if (dueFilter === "overdue" && !isCardOverdue(c, now)) return false;
        if (dueFilter === "soon" && !isCardDueSoon(c, now)) return false;
        if (dueFilter === "none" && c.due) return false;
        if (labelFilter !== "all") {
          const hasMatch = (c.labels || []).some(
            (l) => (l.name || l.color) === labelFilter
          );
          if (!hasMatch) return false;
        }
        if (memberFilter === "unassigned") {
          if (c.idMembers && c.idMembers.length > 0) return false;
        } else if (memberFilter !== "all") {
          if (!c.idMembers?.includes(memberFilter)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "dueAsc") {
          if (!a.due && !b.due) return 0;
          if (!a.due) return 1;
          if (!b.due) return -1;
          return new Date(a.due) - new Date(b.due);
        }
        if (sortBy === "dueDesc") {
          if (!a.due && !b.due) return 0;
          if (!a.due) return 1;
          if (!b.due) return -1;
          return new Date(b.due) - new Date(a.due);
        }
        if (sortBy === "nameAsc") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "staleOldest") {
          return new Date(a.dateLastActivity || 0) - new Date(b.dateLastActivity || 0);
        }
        return 0;
      });
  }, [
    cards,
    search,
    boardFilter,
    listFilter,
    dueFilter,
    labelFilter,
    memberFilter,
    sortBy,
    listMap,
  ]);

  const allVisibleSelected =
    filteredCards.length > 0 &&
    filteredCards.every((c) => selectedCardIds.includes(c.id));

  const hasActiveFilters =
    search !== "" ||
    boardFilter !== "all" ||
    listFilter !== "all" ||
    dueFilter !== "all" ||
    labelFilter !== "all" ||
    memberFilter !== "all";

  function clearFilters() {
    setSearch("");
    setBoardFilter("all");
    setListFilter("all");
    setDueFilter("all");
    setLabelFilter("all");
    setMemberFilter("all");
  }

  return (
    <div className="bd-step-content">
      <div className="bd-insights-head">
        <div className="bd-insights-title-wrap">
          <LayersIcon size={26} variant="purple" />
          <div>
            <h1 className="bd-page-title">Insights: {activeViewMeta.title}</h1>
            <p className="bd-subtitle">{activeViewMeta.description}</p>
          </div>
        </div>

        <div className="bd-view-switcher-wrap">
          {selectedViewId === "inThisList" && lists.length > 0 && (
            <select
              className="bd-select-pill"
              value={targetListId}
              onChange={(e) => onChangeTargetList(e.target.value)}
              aria-label="Target list"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  List: {l.name} ({boardMap[l.idBoard]?.name || "Board"})
                </option>
              ))}
            </select>
          )}
          <div className="bd-view-select-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20C5 16.7 8.1 14.5 12 14.5C15.9 14.5 19 16.7 19 20" strokeLinecap="round" />
            </svg>
            <span className="bd-view-select-prefix">View:</span>
            <select
              value={selectedViewId}
              onChange={(e) => onChangeView(e.target.value)}
              className="bd-view-select"
            >
              {PREBUILT_VIEWS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title}
                </option>
              ))}
              {customViews.map((cv) => (
                <option key={cv.id} value={cv.id}>
                  {cv.name}
                </option>
              ))}
              <option value="all">All cards</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bd-kpi-row-5">
        <div className="bd-kpi-card">
          <KpiIcon type="total" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{kpis.total}</div>
            <div className="bd-kpi-label">Total cards</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <KpiIcon type="inProgress" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{kpis.kpi2Value}</div>
            <div className="bd-kpi-label">{kpis.kpi2Label}</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <KpiIcon type="toDo" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{kpis.kpi3Value}</div>
            <div className="bd-kpi-label">{kpis.kpi3Label}</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <KpiIcon type="dueSoon" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{kpis.dueSoon}</div>
            <div className="bd-kpi-label">Due soon</div>
            <div className="bd-kpi-sub">(Next 7 days)</div>
          </div>
        </div>

        <div className="bd-kpi-card">
          <KpiIcon type="overdue" />
          <div className="bd-kpi-meta">
            <div className="bd-kpi-value">{kpis.overdue}</div>
            <div className="bd-kpi-label">Overdue</div>
          </div>
        </div>
      </div>

      <div className="bd-panel">
        <div className="bd-table-header">
          <div className="bd-table-title">Cards ({filteredCards.length})</div>
          <div className="bd-sort-wrap">
            <span className="bd-sort-prefix">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bd-sort-select"
            >
              <option value="dueAsc">Due date (earliest)</option>
              <option value="dueDesc">Due date (latest)</option>
              <option value="nameAsc">Card name (A–Z)</option>
              <option value="staleOldest">Last updated (oldest)</option>
            </select>
          </div>
        </div>

        <div className="bd-filters-bar">
          <div className="bd-search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20L16.5 16.5" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search cards..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="bd-filter-pill"
            value={boardFilter}
            onChange={(e) => setBoardFilter(e.target.value)}
          >
            <option value="all">Board</option>
            {boards.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            className="bd-filter-pill"
            value={listFilter}
            onChange={(e) => setListFilter(e.target.value)}
          >
            <option value="all">List</option>
            {uniqueListNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            className="bd-filter-pill"
            value={dueFilter}
            onChange={(e) => setDueFilter(e.target.value)}
          >
            <option value="all">Due date</option>
            <option value="overdue">Overdue</option>
            <option value="soon">Next 7 days</option>
            <option value="none">No due date</option>
          </select>

          <select
            className="bd-filter-pill"
            value={labelFilter}
            onChange={(e) => setLabelFilter(e.target.value)}
          >
            <option value="all">Label</option>
            {uniqueLabels.map((lbl) => (
              <option key={lbl} value={lbl}>
                {lbl}
              </option>
            ))}
          </select>

          <select
            className="bd-filter-pill"
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
          >
            <option value="all">Member</option>
            <option value="unassigned">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button type="button" className="bd-reset-filters" onClick={clearFilters}>
              Reset
            </button>
          )}
        </div>

        <div className="bd-table-scroll">
          <table className="bd-table">
            <thead>
              <tr>
                <th className="col-check">
                  <input
                    type="checkbox"
                    className="bd-checkbox"
                    checked={allVisibleSelected}
                    onChange={() =>
                      onToggleAllCards(
                        filteredCards.map((c) => c.id),
                        !allVisibleSelected
                      )
                    }
                    aria-label="Select all visible cards"
                  />
                </th>
                <th>Card name</th>
                <th>Board</th>
                <th>List</th>
                <th>Due date</th>
                <th>Labels</th>
              </tr>
            </thead>
            <tbody>
              {filteredCards.length === 0 ? (
                <tr>
                  <td colSpan={6} className="bd-empty-cell">
                    <div>No cards match the current view and filters.</div>
                    {selectedViewId !== "all" && (
                      <button
                        type="button"
                        className="bd-preview-btn"
                        style={{ marginTop: 10 }}
                        onClick={() => {
                          clearFilters();
                          onChangeView("all");
                        }}
                      >
                        Show All Cards
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredCards.map((card) => {
                  const isChecked = selectedCardIds.includes(card.id);
                  const boardName = boardMap[card.idBoard]?.name || "Board";
                  const listName = listMap[card.idList]?.name || "List";
                  const dotColor = getListDotColor(listName);
                  const overdue = isCardOverdue(card);

                  return (
                    <tr
                      key={card.id}
                      className={isChecked ? "is-checked" : ""}
                      onClick={() => onToggleCard(card.id)}
                    >
                      <td className="col-check" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          className="bd-checkbox"
                          checked={isChecked}
                          onChange={() => onToggleCard(card.id)}
                          aria-label={`Select ${card.name}`}
                        />
                      </td>
                      <td className="bd-td-name">{card.name}</td>
                      <td>
                        <div className="bd-cell-inline">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="1.8">
                            <rect x="3" y="5" width="18" height="14" rx="2" />
                            <path d="M3 10H21" />
                          </svg>
                          <span>{boardName}</span>
                        </div>
                      </td>
                      <td>
                        <div className="bd-cell-inline">
                          <span
                            className="bd-status-dot"
                            style={{ background: dotColor }}
                          />
                          <span>{listName}</span>
                        </div>
                      </td>
                      <td>
                        <div className={`bd-cell-inline ${overdue ? "is-overdue-text" : ""}`}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <rect x="3" y="5" width="18" height="15" rx="2.5" />
                            <path d="M3 10H21M8 3V6M16 3V6" strokeLinecap="round" />
                          </svg>
                          <span>{formatDueDate(card.due)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="bd-labels-wrap">
                          {card.labels && card.labels.length > 0 ? (
                            card.labels.map((lbl, idx) => {
                              const st = getLabelStyle(lbl.color);
                              return (
                                <span
                                  key={lbl.id || idx}
                                  className="bd-label-badge"
                                  style={{ background: st.bg, color: st.text }}
                                >
                                  {lbl.name || lbl.color || "Label"}
                                </span>
                              );
                            })
                          ) : (
                            <span className="bd-muted">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
            <div className="bd-banner-title">Key takeaways</div>
            <div className="bd-banner-desc">
              {kpis.overdue > 0 || kpis.dueSoon > 0
                ? `${kpis.overdue} cards are overdue and ${kpis.dueSoon} are due soon. Review and clean up to stay on track.`
                : `${kpis.total} cards in this view look well-paced. Select cards above to organize or archive them.`}
            </div>
          </div>
        </div>
        <MiniChartsStrip count={3} />
      </div>
    </div>
  );
}
