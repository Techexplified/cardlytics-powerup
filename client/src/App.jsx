import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  getMemberMe,
  getMemberBoards,
  getBoard,
  getBoardCards,
  getBoardLists,
  getBoardMembers,
  getBoardLabels,
  archiveCard,
  assignMemberToCard,
  updateCardDueDate,
  addLabelToCard,
  moveCardToList,
} from "./trello";
import {
  CLEANUP_ACTIONS,
  computeBoardHealthMetrics,
  computeViewCounts,
  filterCardsByView,
  formatDueDate,
} from "./utils/declutter";
import {
  TRELLO_API_KEY,
  authorizeWithTrello,
  clearToken,
  getStoredToken,
  storeToken,
} from "./utils/auth";
import StepHeader from "./components/StepHeader";
import ChooseTrackStep from "./components/ChooseTrackStep";
import InsightsStep from "./components/InsightsStep";
import CleanupActionStep from "./components/CleanupActionStep";
import PreviewChangesStep from "./components/PreviewChangesStep";
import CleanupCompleteStep from "./components/CleanupCompleteStep";
import {
  ContactModal,
  CustomViewModal,
  PreviewViewModal,
} from "./components/Modals";
import "./index.css";

let trelloIframeSingleton = null;
function getTrelloIframe() {
  if (typeof window === "undefined") return null;
  if (window.self === window.top) return null;
  if (!trelloIframeSingleton && window.TrelloPowerUp?.iframe) {
    trelloIframeSingleton = window.TrelloPowerUp.iframe({
      appKey: TRELLO_API_KEY,
      appName: "Board Declutter V2",
    });
  }
  return trelloIframeSingleton;
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");
  const initialListId = params.get("listId") || "";

  const [loading, setLoading] = useState(() =>
    Boolean(getStoredToken() || getTrelloIframe())
  );
  const [applying, setApplying] = useState(false);
  const [toast, setToast] = useState(null);
  const mainRef = useRef(null);

  // Workspace data
  const [memberId, setMemberId] = useState(null);
  const [boards, setBoards] = useState([]);
  const [lists, setLists] = useState([]);
  const [members, setMembers] = useState([]);
  const [labels, setLabels] = useState([]);
  const [cards, setCards] = useState([]);

  // Wizard state: "choose" | "insights" | "action" | "preview" | "complete"
  const [screen, setScreen] = useState("choose");
  const [selectedViewId, setSelectedViewId] = useState(
    mode === "list" && initialListId ? "inThisList" : "assigned"
  );
  const [targetListId, setTargetListId] = useState(initialListId);
  const [customViews, setCustomViews] = useState([]);

  const [selectedCardIds, setSelectedCardIds] = useState([]);
  const [actionType, setActionType] = useState("archive");
  const [actionConfig, setActionConfig] = useState({
    memberId: "",
    dueDate: "",
    labelId: "",
    targetListId: "",
  });
  const [cleanupResult, setCleanupResult] = useState(null);

  // Modals
  const [previewModalViewId, setPreviewModalViewId] = useState(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), type === "error" ? 6000 : 3200);
  }

  const fetchFromPowerUpContext = useCallback(async (t) => {
    const [me, board, boardLists, boardCards] = await Promise.all([
      t.member("all").catch(() => null),
      t.board("all").catch(() => null),
      t.lists("all").catch(() => []),
      t.cards("all").catch(() => []),
    ]);

    if (!board) {
      return {
        memberId: me?.id || null,
        boards: [],
        cards: [],
        lists: [],
        members: [],
        labels: [],
        hint: "Could not read board context from Trello. Try refreshing.",
      };
    }

    const normalizedLists = (boardLists || []).map((l) => ({
      ...l,
      idBoard: board.id,
    }));

    const normalizedCards = (boardCards || [])
      .filter((c) => !c.closed)
      .map((c) => ({
        ...c,
        idBoard: board.id,
        idMembers: c.idMembers || (c.members ? c.members.map((m) => m.id) : []),
        idLabels: c.idLabels || (c.labels ? c.labels.map((l) => l.id) : []),
      }));

    return {
      memberId: me?.id || null,
      boards: [{ id: board.id, name: board.name }],
      cards: normalizedCards,
      lists: normalizedLists,
      members: board.members || [],
      labels: (board.labels || []).map((l) => ({ ...l, idBoard: board.id })),
      hint:
        normalizedCards.length === 0
          ? `Board "${board.name}" currently has 0 open cards. Add cards on Trello and click Refresh.`
          : "",
    };
  }, []);

  const fetchWorkspacePayload = useCallback(async () => {
    const t = getTrelloIframe();
    let activeToken = getStoredToken();
    if (!activeToken && t?.get) {
      activeToken = await t.get("member", "private", "token").catch(() => null);
      if (activeToken) storeToken(activeToken);
    }

    if (!activeToken) {
      if (t) {
        return fetchFromPowerUpContext(t);
      }
      return {
        memberId: null,
        boards: [],
        cards: [],
        lists: [],
        members: [],
        labels: [],
        hint: "Opened outside Trello. Launch from a Trello board's Power-Up button or connect your Trello account.",
      };
    }

    const key = TRELLO_API_KEY;
    const contextBoardId = t
      ? (await t.board("id").catch(() => null))?.id
      : new URLSearchParams(window.location.search).get("boardId");

    const [me, openBoards] = await Promise.all([
      getMemberMe(key, activeToken).catch(() => null),
      getMemberBoards(key, activeToken).catch(() => []),
    ]);

    let boardsToLoad = openBoards.slice(0, 6);
    if (contextBoardId && !boardsToLoad.some((b) => b.id === contextBoardId)) {
      const currentBoard = await getBoard(key, activeToken, contextBoardId).catch(
        () => null
      );
      if (currentBoard) boardsToLoad = [currentBoard, ...boardsToLoad];
    } else if (contextBoardId) {
      boardsToLoad.sort((a, b) =>
        a.id === contextBoardId ? -1 : b.id === contextBoardId ? 1 : 0
      );
    }

    if (boardsToLoad.length === 0) {
      if (t) return fetchFromPowerUpContext(t);
      return {
        memberId: me?.id || null,
        boards: [],
        cards: [],
        lists: [],
        members: [],
        labels: [],
        hint: "No open Trello boards found for this account.",
      };
    }

    const boardPayloads = await Promise.all(
      boardsToLoad.map(async (b) => {
        const [bCards, bLists, bMembers, bLabels] = await Promise.all([
          getBoardCards(key, activeToken, b.id).catch(() => []),
          getBoardLists(key, activeToken, b.id).catch(() => []),
          getBoardMembers(key, activeToken, b.id).catch(() => []),
          getBoardLabels(key, activeToken, b.id).catch(() => []),
        ]);
        return { bCards, bLists, bMembers, bLabels };
      })
    );

    const allCards = boardPayloads.flatMap((p) => p.bCards);
    const allLists = boardPayloads.flatMap((p) => p.bLists);

    const memberDedup = new Map();
    boardPayloads.flatMap((p) => p.bMembers).forEach((m) => {
      if (m?.id && !memberDedup.has(m.id)) memberDedup.set(m.id, m);
    });

    const labelDedup = new Map();
    boardPayloads.flatMap((p) => p.bLabels).forEach((l) => {
      if (l?.id && !labelDedup.has(l.id)) labelDedup.set(l.id, l);
    });

    if (t) {
      t.set("member", "private", "cardlyticsConnected", true).catch(() => {});
    }

    return {
      memberId: me?.id || null,
      boards: boardsToLoad,
      cards: allCards,
      lists: allLists,
      members: Array.from(memberDedup.values()),
      labels: Array.from(labelDedup.values()),
      hint:
        allCards.length === 0
          ? "Your connected Trello boards currently have 0 open cards."
          : "",
    };
  }, [fetchFromPowerUpContext]);

  const applyWorkspacePayload = useCallback(
    (payload) => {
      setMemberId(payload.memberId);
      setBoards(payload.boards);
      setCards(payload.cards);
      setLists(payload.lists);
      setMembers(payload.members);
      setLabels(payload.labels);
      const resolvedListId = targetListId || payload.lists[0]?.id || "";
      if (payload.lists.length > 0) {
        setTargetListId((prev) => prev || payload.lists[0].id);
      }
      if (mode !== "list" && payload.cards.length > 0) {
        const counts = computeViewCounts(payload.cards, {
          memberId: payload.memberId,
          targetListId: resolvedListId,
          customViews: [],
        });
        setSelectedViewId((prev) => {
          if (prev !== "assigned" || counts.assigned > 0) return prev;
          const firstNonEmpty = Object.entries(counts).find(([, n]) => n > 0)?.[0];
          return firstNonEmpty || "all";
        });
      }
    },
    [mode, targetListId]
  );

  useEffect(() => {
    let cancelled = false;
    fetchWorkspacePayload()
      .then((payload) => {
        if (!cancelled) applyWorkspacePayload(payload);
      })
      .catch((err) => {
        console.error("Failed to load Trello data:", err);
        if (!cancelled) {
          showToast("Failed to load Trello boards. Please refresh.", "error");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchWorkspacePayload, applyWorkspacePayload]);

  // Lookup maps
  const boardMap = useMemo(() => {
    const map = {};
    boards.forEach((b) => (map[b.id] = b));
    return map;
  }, [boards]);

  const listMap = useMemo(() => {
    const map = {};
    lists.forEach((l) => (map[l.id] = l));
    return map;
  }, [lists]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => (map[m.id] = m));
    return map;
  }, [members]);

  const labelMap = useMemo(() => {
    const map = {};
    labels.forEach((l) => (map[l.id] = l));
    return map;
  }, [labels]);

  const viewCounts = useMemo(
    () =>
      computeViewCounts(cards, {
        memberId,
        targetListId,
        customViews,
      }),
    [cards, memberId, targetListId, customViews]
  );

  const viewCards = useMemo(
    () =>
      filterCardsByView(cards, selectedViewId, {
        memberId,
        targetListId,
        customViews,
      }),
    [cards, selectedViewId, memberId, targetListId, customViews]
  );

  const previewModalCards = useMemo(() => {
    if (!previewModalViewId) return [];
    return filterCardsByView(cards, previewModalViewId, {
      memberId,
      targetListId,
      customViews,
    });
  }, [cards, previewModalViewId, memberId, targetListId, customViews]);

  const selectedCards = useMemo(
    () => cards.filter((c) => selectedCardIds.includes(c.id) && !c.closed),
    [cards, selectedCardIds]
  );

  function handleCloseApp() {
    const t = getTrelloIframe();
    if (t?.closeModal) {
      t.closeModal();
      return;
    }
    setScreen("choose");
    setSelectedCardIds([]);
  }

  async function handleConnectTrello() {
    try {
      const newToken = await authorizeWithTrello();
      storeToken(newToken);
      const t = getTrelloIframe();
      if (t?.set) {
        await t.set("member", "private", "token", newToken).catch(() => {});
      }
      setLoading(true);
      const payload = await fetchWorkspacePayload();
      applyWorkspacePayload(payload);
    } catch (err) {
      showToast(err?.message || "Trello connection cancelled.", "error");
    } finally {
      setLoading(false);
    }
  }

  function handleToggleCard(cardId) {
    setSelectedCardIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  }

  function handleToggleAllCards(visibleIds, selectAll) {
    setSelectedCardIds((prev) => {
      if (selectAll) {
        const merged = new Set([...prev, ...visibleIds]);
        return Array.from(merged);
      }
      return prev.filter((id) => !visibleIds.includes(id));
    });
  }

  function openInsightsForView(viewId) {
    setSelectedViewId(viewId);
    setSelectedCardIds([]);
    setPreviewModalViewId(null);
    setShowCustomModal(false);
    setScreen("insights");
  }

  function isActionConfigValid() {
    if (actionType === "archive") return true;
    if (actionType === "assignMember") return Boolean(actionConfig.memberId);
    if (actionType === "updateDue") return Boolean(actionConfig.dueDate);
    if (actionType === "addLabel") return Boolean(actionConfig.labelId);
    if (actionType === "moveToList") return Boolean(actionConfig.targetListId);
    return false;
  }

  async function handleApplyChanges() {
    if (selectedCards.length === 0 || !isActionConfigValid()) return;
    setApplying(true);

    const beforeMetrics = computeBoardHealthMetrics(cards, listMap);
    const affectedIds = new Set(selectedCards.map((c) => c.id));

    try {
      const key = TRELLO_API_KEY;
      const t = getTrelloIframe();
      // Check stored token synchronously first so window.open keeps the user click gesture
      let activeToken = getStoredToken();
      if (!activeToken) {
        activeToken = await authorizeWithTrello();
        storeToken(activeToken);
        if (t?.set) {
          await t.set("member", "private", "token", activeToken).catch(() => {});
        }
      }

      await Promise.all(
        selectedCards.map((card) => {
          if (actionType === "archive") {
            return archiveCard(key, activeToken, card.id);
          }
          if (actionType === "assignMember") {
            return assignMemberToCard(
              key,
              activeToken,
              card.id,
              actionConfig.memberId,
              card.idMembers || []
            );
          }
          if (actionType === "updateDue") {
            const dueIso = new Date(`${actionConfig.dueDate}T12:00:00Z`).toISOString();
            return updateCardDueDate(key, activeToken, card.id, dueIso);
          }
          if (actionType === "addLabel") {
            const pickedLabel = labelMap[actionConfig.labelId];
            let resolvedLabelId = actionConfig.labelId;
            if (pickedLabel && pickedLabel.idBoard !== card.idBoard) {
              const boardMatch = labels.find(
                (l) =>
                  l.idBoard === card.idBoard &&
                  (l.color === pickedLabel.color ||
                    (pickedLabel.name && l.name === pickedLabel.name))
              );
              if (boardMatch) resolvedLabelId = boardMatch.id;
            }
            return addLabelToCard(
              key,
              activeToken,
              card.id,
              resolvedLabelId,
              card.idLabels || []
            );
          }
          if (actionType === "moveToList") {
            const destList = listMap[actionConfig.targetListId];
            const destBoardId =
              destList && destList.idBoard !== card.idBoard
                ? destList.idBoard
                : null;
            return moveCardToList(
              key,
              activeToken,
              card.id,
              actionConfig.targetListId,
              destBoardId
            );
          }
          return Promise.resolve();
        })
      );

      const nowIso = new Date().toISOString();
      const targetLabel = labelMap[actionConfig.labelId];
      const targetMember = memberMap[actionConfig.memberId];
      const targetList = listMap[actionConfig.targetListId];

      const updatedCards = cards.map((card) => {
        if (!affectedIds.has(card.id)) return card;

        if (actionType === "archive") {
          return { ...card, closed: true, dateLastActivity: nowIso };
        }
        if (actionType === "assignMember" && actionConfig.memberId) {
          const idMembers = card.idMembers?.includes(actionConfig.memberId)
            ? card.idMembers
            : [...(card.idMembers || []), actionConfig.memberId];
          return { ...card, idMembers, dateLastActivity: nowIso };
        }
        if (actionType === "updateDue" && actionConfig.dueDate) {
          const dueIso = new Date(`${actionConfig.dueDate}T12:00:00Z`).toISOString();
          return { ...card, due: dueIso, dueComplete: false, dateLastActivity: nowIso };
        }
        if (actionType === "addLabel" && targetLabel) {
          const hasLbl = card.labels?.some((l) => l.id === targetLabel.id);
          return {
            ...card,
            labels: hasLbl ? card.labels : [...(card.labels || []), targetLabel],
            idLabels: hasLbl
              ? card.idLabels
              : [...(card.idLabels || []), targetLabel.id],
            dateLastActivity: nowIso,
          };
        }
        if (actionType === "moveToList" && targetList) {
          return {
            ...card,
            idList: targetList.id,
            idBoard: targetList.idBoard || card.idBoard,
            dateLastActivity: nowIso,
          };
        }
        return card;
      });

      setCards(updatedCards);
      const afterMetrics = computeBoardHealthMetrics(updatedCards, listMap);

      let actionSummaryLabel =
        CLEANUP_ACTIONS.find((a) => a.id === actionType)?.title || "Updated";
      if (actionType === "archive") actionSummaryLabel = "Archived";
      if (actionType === "assignMember")
        actionSummaryLabel = `Assigned to ${targetMember?.fullName || "Member"}`;
      if (actionType === "updateDue")
        actionSummaryLabel = `Due ${formatDueDate(actionConfig.dueDate)}`;
      if (actionType === "addLabel")
        actionSummaryLabel = `Added "${targetLabel?.name || targetLabel?.color || "Label"}"`;
      if (actionType === "moveToList")
        actionSummaryLabel = `Moved to ${targetList?.name || "List"}`;

      setCleanupResult({
        appliedCards: selectedCards,
        actionType,
        actionSummaryLabel,
        labelsAddedCount: actionType === "addLabel" ? selectedCards.length : 0,
        beforeMetrics,
        afterMetrics,
      });
      setSelectedCardIds([]);
      setScreen("complete");
      showToast(`${selectedCards.length} card(s) updated successfully`);
    } catch (err) {
      console.error("Failed to apply cleanup changes:", err);
      if (err?.status === 401) {
        clearToken();
        const t = getTrelloIframe();
        if (t?.set) t.set("member", "private", "token", null).catch(() => {});
      }
      showToast(
        err?.message || "Could not apply changes to Trello. Please retry.",
        "error"
      );
    } finally {
      setApplying(false);
    }
  }

  function handleRefreshData() {
    setLoading(true);
    fetchWorkspacePayload()
      .then(applyWorkspacePayload)
      .catch(() => showToast("Failed to refresh Trello boards.", "error"))
      .finally(() => setLoading(false));
  }

  function handleScanAgain() {
    setCleanupResult(null);
    setSelectedCardIds([]);
    setScreen("choose");
    handleRefreshData();
  }

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [screen]);

  const currentStepNum =
    screen === "choose" ? 1 : screen === "insights" ? 2 : 3;

  return (
    <div className="bd-shell">
      {toast && (
        <div className={`bd-toast ${toast.type === "error" ? "is-error" : "is-success"}`}>
          <span>{toast.type === "error" ? "⚠" : "✓"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      <div className="bd-window">
        <StepHeader
          currentStep={currentStepNum}
          isWelcome={screen === "choose"}
          inTrelloModal={Boolean(getTrelloIframe())}
          needsConnect={!getStoredToken() && !getTrelloIframe()}
          onRefresh={handleRefreshData}
          onConnect={handleConnectTrello}
          onClose={handleCloseApp}
          onStepClick={(stepNum) => {
            if (stepNum === 1) setScreen("choose");
            if (stepNum === 2 && screen !== "choose") setScreen("insights");
          }}
        />

        <main ref={mainRef} className="bd-main">
          {loading ? (
            <div className="bd-loading-state">
              <div className="bd-spinner" />
              <p>Scanning your Trello workspace…</p>
            </div>
          ) : (
            <>
              {screen === "choose" && (
                <ChooseTrackStep
                  selectedViewId={selectedViewId}
                  viewCounts={viewCounts}
                  customViews={customViews}
                  onSelectView={(id) => setSelectedViewId(id)}
                  onPreviewView={(id) => setPreviewModalViewId(id)}
                  onOpenCustomModal={() => setShowCustomModal(true)}
                />
              )}

              {screen === "insights" && (
                <InsightsStep
                  cards={viewCards}
                  selectedViewId={selectedViewId}
                  customViews={customViews}
                  boards={boards}
                  lists={lists}
                  members={members}
                  labels={labels}
                  boardMap={boardMap}
                  listMap={listMap}
                  targetListId={targetListId}
                  onChangeTargetList={(id) => setTargetListId(id)}
                  onChangeView={(id) => {
                    setSelectedViewId(id);
                    setSelectedCardIds([]);
                  }}
                  selectedCardIds={selectedCardIds}
                  onToggleCard={handleToggleCard}
                  onToggleAllCards={handleToggleAllCards}
                />
              )}

              {screen === "action" && (
                <CleanupActionStep
                  selectedCards={selectedCards}
                  listMap={listMap}
                  boardMap={boardMap}
                  members={members}
                  labels={labels}
                  lists={lists}
                  actionType={actionType}
                  actionConfig={actionConfig}
                  onSelectAction={(id) => setActionType(id)}
                  onUpdateConfig={(patch) =>
                    setActionConfig((prev) => ({ ...prev, ...patch }))
                  }
                />
              )}

              {screen === "preview" && (
                <PreviewChangesStep
                  selectedCards={selectedCards}
                  listMap={listMap}
                  memberMap={memberMap}
                  labelMap={labelMap}
                  actionType={actionType}
                  actionConfig={actionConfig}
                />
              )}

              {screen === "complete" && (
                <CleanupCompleteStep result={cleanupResult} />
              )}
            </>
          )}
        </main>

        <footer className="bd-footer">
          <button
            type="button"
            className="bd-btn-secondary"
            onClick={() => setShowContactModal(true)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M21 11.5C21 16.2 16.9 20 12 20C10.4 20 8.9 19.6 7.6 18.9L3 20L4.2 15.8C3.4 14.5 3 13 3 11.5C3 6.8 7.1 3 12 3C16.9 3 21 6.8 21 11.5Z" strokeLinejoin="round" />
            </svg>
            Contact us
          </button>

          <div className="bd-footer-actions">
            {screen === "choose" && (
              <button
                type="button"
                className="bd-btn-primary"
                onClick={() => openInsightsForView(selectedViewId)}
              >
                Let&apos;s get started →
              </button>
            )}

            {screen === "insights" && (
              <>
                <button
                  type="button"
                  className="bd-btn-secondary"
                  onClick={() => setScreen("choose")}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bd-btn-primary"
                  disabled={selectedCardIds.length === 0}
                  onClick={() => setScreen("action")}
                >
                  Clean Up ({selectedCardIds.length} selected) →
                </button>
              </>
            )}

            {screen === "action" && (
              <>
                <button
                  type="button"
                  className="bd-btn-secondary"
                  onClick={() => setScreen("insights")}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bd-btn-primary"
                  disabled={!isActionConfigValid()}
                  onClick={() => setScreen("preview")}
                >
                  Preview Changes →
                </button>
              </>
            )}

            {screen === "preview" && (
              <>
                <button
                  type="button"
                  className="bd-btn-secondary"
                  disabled={applying}
                  onClick={() => setScreen("action")}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="bd-btn-primary"
                  disabled={applying}
                  onClick={handleApplyChanges}
                >
                  {applying ? "Applying Changes…" : "Apply Changes →"}
                </button>
              </>
            )}

            {screen === "complete" && (
              <>
                <button
                  type="button"
                  className="bd-btn-secondary"
                  onClick={handleScanAgain}
                >
                  ↻ Scan Again
                </button>
                <button
                  type="button"
                  className="bd-btn-primary"
                  onClick={handleCloseApp}
                >
                  Done ✓
                </button>
              </>
            )}
          </div>
        </footer>
      </div>

      <PreviewViewModal
        viewId={previewModalViewId}
        cards={previewModalCards}
        boardMap={boardMap}
        listMap={listMap}
        onClose={() => setPreviewModalViewId(null)}
        onStartWithView={(id) => openInsightsForView(id)}
      />

      <CustomViewModal
        show={showCustomModal}
        boards={boards}
        lists={lists}
        onClose={() => setShowCustomModal(false)}
        onCreate={(newView) => {
          setCustomViews((prev) => [...prev, newView]);
          openInsightsForView(newView.id);
        }}
      />

      <ContactModal
        show={showContactModal}
        onClose={() => setShowContactModal(false)}
      />
    </div>
  );
}
