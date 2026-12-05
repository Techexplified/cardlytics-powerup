const BASE = "https://api.trello.com/1";

export function buildAuth(key, token) {
  return `key=${encodeURIComponent(key)}&token=${encodeURIComponent(token)}`;
}

export async function getMemberMe(key, token) {
  const res = await fetch(
    `${BASE}/members/me?${buildAuth(key, token)}&fields=id,fullName,username,initials`
  );
  if (!res.ok) throw new Error(`Trello error ${res.status}`);
  return res.json();
}

export async function getMemberId(key, token) {
  try {
    const me = await getMemberMe(key, token);
    return me.id;
  } catch {
    return null;
  }
}

export async function getMemberBoards(key, token) {
  const res = await fetch(
    `${BASE}/members/me/boards?${buildAuth(key, token)}&filter=open&fields=id,name,url`
  );
  if (!res.ok) throw new Error(`Trello error ${res.status}`);
  return res.json();
}

export async function getBoard(key, token, boardId) {
  const res = await fetch(
    `${BASE}/boards/${boardId}?${buildAuth(key, token)}&fields=id,name`
  );
  if (!res.ok) throw new Error(`Trello error ${res.status}`);
  return res.json();
}

export async function getBoardCards(key, token, boardId) {
  const res = await fetch(
    `${BASE}/boards/${boardId}/cards?${buildAuth(key, token)}&filter=open&fields=id,name,idMembers,labels,idLabels,due,dueComplete,dateLastActivity,idList,idBoard,closed,url`
  );
  if (!res.ok) throw new Error(`Trello error ${res.status}`);
  return res.json();
}

export async function getListCards(key, token, listId) {
  const res = await fetch(
    `${BASE}/lists/${listId}/cards?${buildAuth(key, token)}&filter=open&fields=id,name,idMembers,labels,idLabels,due,dueComplete,dateLastActivity,idList,idBoard,closed,url`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function getBoardLists(key, token, boardId) {
  const res = await fetch(
    `${BASE}/boards/${boardId}/lists?${buildAuth(key, token)}&filter=open&fields=id,name,idBoard`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function getBoardMembers(key, token, boardId) {
  const res = await fetch(
    `${BASE}/boards/${boardId}/members?${buildAuth(key, token)}&fields=id,fullName,username,initials`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function getBoardLabels(key, token, boardId) {
  const res = await fetch(
    `${BASE}/boards/${boardId}/labels?${buildAuth(key, token)}&fields=id,name,color&limit=100`
  );
  if (!res.ok) return [];
  return res.json();
}

// ── Cleanup Actions ──────────────────────────────────────────────────────────

async function throwTrelloError(res, fallback) {
  const text = await res.text().catch(() => "");
  const err = new Error(text ? `Trello ${res.status}: ${text}` : `${fallback} (${res.status})`);
  err.status = res.status;
  throw err;
}

export async function archiveCard(key, token, cardId) {
  const res = await fetch(
    `${BASE}/cards/${cardId}?${buildAuth(key, token)}&closed=true`,
    { method: "PUT" }
  );
  if (!res.ok) await throwTrelloError(res, `Failed to archive card ${cardId}`);
  return res.json();
}

export async function assignMemberToCard(key, token, cardId, memberId, existingMemberIds = []) {
  if (existingMemberIds.includes(memberId)) return null;
  const res = await fetch(
    `${BASE}/cards/${cardId}/idMembers?${buildAuth(key, token)}&value=${encodeURIComponent(memberId)}`,
    { method: "POST" }
  );
  if (!res.ok) await throwTrelloError(res, `Failed to assign member to card ${cardId}`);
  return res.json();
}

export async function updateCardDueDate(key, token, cardId, dueIso) {
  const res = await fetch(
    `${BASE}/cards/${cardId}?${buildAuth(key, token)}&due=${encodeURIComponent(dueIso)}&dueComplete=false`,
    { method: "PUT" }
  );
  if (!res.ok) await throwTrelloError(res, `Failed to update due date on card ${cardId}`);
  return res.json();
}

export async function addLabelToCard(key, token, cardId, labelId, existingLabelIds = []) {
  if (existingLabelIds.includes(labelId)) return null;
  const res = await fetch(
    `${BASE}/cards/${cardId}/idLabels?${buildAuth(key, token)}&value=${encodeURIComponent(labelId)}`,
    { method: "POST" }
  );
  if (!res.ok) await throwTrelloError(res, `Failed to add label to card ${cardId}`);
  return res.json();
}

export async function moveCardToList(key, token, cardId, listId, targetBoardId = null) {
  let url = `${BASE}/cards/${cardId}?${buildAuth(key, token)}&idList=${encodeURIComponent(listId)}`;
  if (targetBoardId) {
    url += `&idBoard=${encodeURIComponent(targetBoardId)}`;
  }
  const res = await fetch(url, { method: "PUT" });
  if (!res.ok) await throwTrelloError(res, `Failed to move card ${cardId}`);
  return res.json();
}
