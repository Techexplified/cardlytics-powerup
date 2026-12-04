import { useState, useEffect, useMemo, useCallback } from "react";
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
  createDemoWorkspace,
  filterCardsByView,
  formatDueDate,
} from "./utils/declutter";
import { TRELLO_API_KEY, getStoredToken, storeToken } from "./utils/auth";
import LoginScreen from "./components/LoginScreen";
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

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");
  const initialListId = params.get("listId") || "";
  const urlDemo = params.get("demo") === "1";

  const initialDemo = useMemo(() => (urlDemo ? createDemoWorkspace() : null), [urlDemo]);

  const [token, setToken] = useState(() => getStoredToken());
  const [isDemo, setIsDemo] = useState(urlDemo);

  const [loading, setLoading] = useState(() => Boolean(!urlDemo && getStoredToken()));
  const [applying, setApplying] = useState(false);
  const [toast, setToast] = useState(null);

  // Workspace data
  const [memberId, setMemberId] = useState(() => initialDemo?.me?.id || null);
  const [boards, setBoards] = useState(() => initialDemo?.boards || []);
  const [lists, setLists] = useState(() => initialDemo?.lists || []);
  const [members, setMembers] = useState(() => initialDemo?.members || []);
  const [labels, setLabels] = useState(() => initialDemo?.labels || []);
  const [cards, setCards] = useState(() => initialDemo?.cards || []);

  // Wizard state: "choose" | "insights" | "action" | "preview" | "complete"
  const [screen, setScreen] = useState("choose");
  const [selectedViewId, setSelectedViewId] = useState(
    mode === "list" && initialListId ? "inThisList" : "assigned"
  );
  const [targetListId, setTargetListId] = useState(
    () => initialListId || initialDemo?.lists?.[0]?.id || ""
  );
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
    setTimeout(() => setToast(null), 3200);
  }

  const loadDemoData = useCallback(() => {
    const demo = createDemoWorkspace();
    setMemberId(demo.me.id);
    setBoards(demo.boards);
    setLists(demo.lists);
    setMembers(demo.members);
    setLabels(demo.labels);
    setCards(demo.cards);
    if (!targetListId && demo.lists[0]) {
      setTargetListId(demo.lists[0].id);
    }
    setIsDemo(true);
  }, [targetListId]);

  const fetchWorkspacePayload = useCallback(async (activeToken) => {
    const key = TRELLO_API_KEY;
    const t = window.TrelloPowerUp?.iframe?.();
    const contextBoardId = t
      ? (await t.board("id")).id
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
      return {
        memberId: me?.id || null,
        boards: [],
        cards: [],
        lists: [],
        members: [],
        labels: [],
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
    };
  }, []);

  const applyWorkspacePayload = useCallback((payload) => {
    setMemberId(payload.memberId);
    setBoards(payload.boards);
    setCards(payload.cards);
    setLists(payload.lists);
    setMembers(payload.members);
    setLabels(payload.labels);
    if (payload.lists.length > 0) {
      setTargetListId((prev) => prev || payload.lists[0].id);
    }
  }, []);

  useEffect(() => {
    if (isDemo || !token) return undefined;
    let cancelled = false;
    fetchWorkspacePayload(token)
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
  }, [token, isDemo, fetchWorkspacePayload, applyWorkspacePayload]);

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

  if (!token && !isDemo) {
    return (
      <LoginScreen
        onAuth={async (t) => {
          storeToken(t);
          setLoading(true);
          setToken(t);
          const trello = window.TrelloPowerUp?.iframe?.();
          if (trello) await trello.set("member", "private", "token", t);
        }}
        onTryDemo={() => loadDemoData()}
      />
    );
  }

  function handleCloseApp() {
    const t = window.TrelloPowerUp?.iframe?.();
    if (t?.closeModal) {
      t.closeModal();
      return;
    }
    setScreen("choose");
    setSelectedCardIds([]);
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
      if (!isDemo) {
        const key = TRELLO_API_KEY;
        const activeToken = getStoredToken();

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
              return addLabelToCard(
                key,
                activeToken,
                card.id,
                actionConfig.labelId,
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
      }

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
      showToast("Could not apply all changes to Trello. Please retry.", "error");
    } finally {
      setApplying(false);
    }
  }

  function handleScanAgain() {
    setCleanupResult(null);
    setSelectedCardIds([]);
    setScreen("choose");
    if (!isDemo && token) {
      setLoading(true);
      fetchWorkspacePayload(token)
        .then(applyWorkspacePayload)
        .catch(() => showToast("Failed to refresh Trello boards.", "error"))
        .finally(() => setLoading(false));
    }
  }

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
          isDemo={isDemo}
          onClose={handleCloseApp}
          onStepClick={(stepNum) => {
            if (stepNum === 1) setScreen("choose");
            if (stepNum === 2 && screen !== "choose") setScreen("insights");
          }}
        />

        <main className="bd-main">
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
