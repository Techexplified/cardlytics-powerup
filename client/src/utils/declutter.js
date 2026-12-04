export const PREBUILT_VIEWS = [
  {
    id: "assigned",
    title: "Assigned to me",
    description: "Track cards assigned to you across all your workspace boards.",
    accent: "blue",
  },
  {
    id: "dueThisWeek",
    title: "Due this week",
    description: "See all cards that are due within the next 7 days.",
    accent: "teal",
  },
  {
    id: "overdue",
    title: "Overdue",
    description: "Keep track of cards that are past their due date.",
    accent: "red",
  },
  {
    id: "unassigned",
    title: "Unassigned",
    description: "Find cards that don't have an assignee yet.",
    accent: "purple",
  },
  {
    id: "withLabel",
    title: "With a label",
    description: "Organize and track cards with specific labels.",
    accent: "amber",
  },
  {
    id: "stale",
    title: "Stale cards",
    description: "Identify cards that haven't been updated in a while.",
    accent: "green",
  },
  {
    id: "createdToday",
    title: "Created today",
    description: "View cards that were created today across your boards.",
    accent: "sky",
  },
  {
    id: "inThisList",
    title: "In this list",
    description: "Track cards in a specific list.",
    accent: "violet",
  },
];

export const CLEANUP_ACTIONS = [
  {
    id: "archive",
    title: "Archive cards",
    description: "Move selected cards to archive.",
    changeType: "Move to Archive",
  },
  {
    id: "assignMember",
    title: "Assign member",
    description: "Add a member to the selected cards.",
    changeType: "Assign Member",
  },
  {
    id: "updateDue",
    title: "Add or update due date",
    description: "Set a due date for the selected cards.",
    changeType: "Set Due Date",
  },
  {
    id: "addLabel",
    title: "Add label",
    description: "Add a label to the selected cards.",
    changeType: "Add Label",
  },
  {
    id: "moveToList",
    title: "Move to list",
    description: "Move selected cards to another list.",
    changeType: "Move to List",
  },
];

export const LABEL_COLOR_MAP = {
  purple: { bg: "#6D28D9", text: "#EDE9FE" },
  green: { bg: "#15803D", text: "#DCFCE7" },
  red: { bg: "#991B1B", text: "#FEE2E2" },
  blue: { bg: "#1D4ED8", text: "#DBEAFE" },
  sky: { bg: "#0369A1", text: "#E0F2FE" },
  yellow: { bg: "#A16207", text: "#FEF9C3" },
  orange: { bg: "#C2410C", text: "#FFEDD5" },
  pink: { bg: "#BE185D", text: "#FCE7F3" },
  lime: { bg: "#4D7C0F", text: "#ECFCCB" },
  black: { bg: "#334155", text: "#E2E8F0" },
};

export function getLabelStyle(color) {
  return LABEL_COLOR_MAP[color] || { bg: "#334155", text: "#E2E8F0" };
}

export function getListDotColor(listName = "") {
  const n = listName.toLowerCase();
  if (n.includes("progress") || n.includes("doing") || n.includes("active")) return "#0EA5E9";
  if (n.includes("done") || n.includes("complete") || n.includes("shipped")) return "#22C55E";
  if (n.includes("review") || n.includes("qa") || n.includes("test")) return "#F59E0B";
  if (n.includes("block") || n.includes("urgent")) return "#EF4444";
  return "#8B5CF6";
}

export function cardCreatedDate(cardId) {
  if (!cardId || cardId.length < 8) return new Date(0);
  const ts = parseInt(cardId.substring(0, 8), 16);
  if (Number.isNaN(ts)) return new Date(0);
  return new Date(ts * 1000);
}

export function formatDueDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function isCardOverdue(card, now = new Date()) {
  if (!card.due || card.dueComplete) return false;
  return new Date(card.due) < now;
}

export function isCardDueSoon(card, now = new Date()) {
  if (!card.due || card.dueComplete) return false;
  const due = new Date(card.due);
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return due >= now && due <= weekFromNow;
}

export function isCardStale(card, now = new Date(), days = 14) {
  if (!card.dateLastActivity) return false;
  const threshold = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return new Date(card.dateLastActivity) < threshold;
}

export function isCardCreatedToday(card, now = new Date()) {
  if (card.createdAt) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return new Date(card.createdAt) >= start;
  }
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return cardCreatedDate(card.id) >= start;
}

export function filterCardsByView(cards, viewId, options = {}) {
  const { memberId, targetListId, customViews = [] } = options;
  const now = new Date();
  const activeCards = cards.filter((c) => !c.closed);

  if (viewId === "all") return activeCards;

  const custom = customViews.find((v) => v.id === viewId);
  if (custom) {
    return activeCards.filter((card) => {
      if (custom.boardId && custom.boardId !== "all" && card.idBoard !== custom.boardId) return false;
      if (custom.listId && custom.listId !== "all" && card.idList !== custom.listId) return false;
      if (custom.assignee === "me" && (!memberId || !card.idMembers?.includes(memberId))) return false;
      if (custom.assignee === "unassigned" && card.idMembers?.length > 0) return false;
      if (custom.due === "overdue" && !isCardOverdue(card, now)) return false;
      if (custom.due === "week" && !isCardDueSoon(card, now)) return false;
      if (custom.due === "none" && card.due) return false;
      if (custom.label === "has" && (!card.labels || card.labels.length === 0)) return false;
      if (custom.label === "none" && card.labels?.length > 0) return false;
      if (custom.stale && !isCardStale(card, now, Number(custom.stale))) return false;
      return true;
    });
  }

  switch (viewId) {
    case "assigned":
      return activeCards.filter((c) => (memberId ? c.idMembers?.includes(memberId) : true));
    case "dueThisWeek":
      return activeCards.filter((c) => isCardDueSoon(c, now));
    case "overdue":
      return activeCards.filter((c) => isCardOverdue(c, now));
    case "unassigned":
      return activeCards.filter((c) => !c.idMembers || c.idMembers.length === 0);
    case "withLabel":
      return activeCards.filter((c) => c.labels && c.labels.length > 0);
    case "stale":
      return activeCards.filter((c) => isCardStale(c, now, 14));
    case "createdToday":
      return activeCards.filter((c) => isCardCreatedToday(c, now));
    case "inThisList":
      return targetListId ? activeCards.filter((c) => c.idList === targetListId) : activeCards;
    default:
      return activeCards;
  }
}

export function computeViewCounts(cards, options = {}) {
  const counts = {};
  for (const view of PREBUILT_VIEWS) {
    counts[view.id] = filterCardsByView(cards, view.id, options).length;
  }
  return counts;
}

export function computeBoardHealthMetrics(cards, listMap = {}) {
  const openCards = cards.filter((c) => !c.closed);
  const now = new Date();
  let overdue = 0;
  let dueSoon = 0;
  let unassigned = 0;
  let stale = 0;
  let inProgress = 0;
  let toDo = 0;

  for (const c of openCards) {
    if (isCardOverdue(c, now)) overdue++;
    if (isCardDueSoon(c, now)) dueSoon++;
    if (!c.idMembers || c.idMembers.length === 0) unassigned++;
    if (isCardStale(c, now, 14)) stale++;

    const listName = (listMap[c.idList]?.name || "").toLowerCase();
    if (listName.includes("progress") || listName.includes("doing")) {
      inProgress++;
    } else if (listName.includes("to do") || listName.includes("todo") || listName.includes("backlog")) {
      toDo++;
    }
  }

  const total = openCards.length || 1;
  const penalty =
    (overdue / total) * 35 +
    (stale / total) * 25 +
    (unassigned / total) * 20;
  const healthScore = Math.max(12, Math.min(99, Math.round(100 - penalty)));

  return {
    total: openCards.length,
    overdue,
    dueSoon,
    unassigned,
    stale,
    inProgress,
    toDo,
    healthScore,
  };
}

// ── Rich Demo Data (used only when user explicitly clicks "Try Demo" or ?demo=1) ──
export function createDemoWorkspace() {
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const isoOffset = (days) => new Date(now.getTime() + days * dayMs).toISOString();

  const members = [
    { id: "m1", fullName: "Aarav Sharma", username: "aarav", initials: "AS" },
    { id: "m2", fullName: "Priya Nair", username: "priya", initials: "PN" },
    { id: "m3", fullName: "Liam Brooks", username: "liam", initials: "LB" },
  ];

  const boards = [
    { id: "b1", name: "Product" },
    { id: "b2", name: "Marketing" },
    { id: "b3", name: "Strategy" },
  ];

  const lists = [
    { id: "l1", idBoard: "b1", name: "In Progress" },
    { id: "l2", idBoard: "b1", name: "To Do" },
    { id: "l3", idBoard: "b2", name: "To Do" },
    { id: "l4", idBoard: "b2", name: "In Progress" },
    { id: "l5", idBoard: "b3", name: "To Do" },
    { id: "l6", idBoard: "b1", name: "Done" },
  ];

  const labels = [
    { id: "lbl1", idBoard: "b1", name: "Design", color: "purple" },
    { id: "lbl2", idBoard: "b2", name: "Content", color: "green" },
    { id: "lbl3", idBoard: "b1", name: "Bug", color: "red" },
    { id: "lbl4", idBoard: "b3", name: "Research", color: "blue" },
    { id: "lbl5", idBoard: "b1", name: "UX", color: "purple" },
    { id: "lbl6", idBoard: "b1", name: "Priority", color: "orange" },
  ];

  const cards = [
    {
      id: "demo01",
      name: "Update product screenshots",
      idBoard: "b1",
      idList: "l1",
      idMembers: ["m1"],
      labels: [labels[0]],
      idLabels: ["lbl1"],
      due: isoOffset(-3),
      dueComplete: false,
      dateLastActivity: isoOffset(-20),
      closed: false,
    },
    {
      id: "demo02",
      name: "Review pricing copy",
      idBoard: "b2",
      idList: "l3",
      idMembers: ["m1"],
      labels: [labels[1]],
      idLabels: ["lbl2"],
      due: isoOffset(-1),
      dueComplete: false,
      dateLastActivity: isoOffset(-18),
      closed: false,
    },
    {
      id: "demo03",
      name: "Fix mobile layout",
      idBoard: "b1",
      idList: "l1",
      idMembers: ["m1", "m2"],
      labels: [labels[2]],
      idLabels: ["lbl3"],
      due: isoOffset(-2),
      dueComplete: false,
      dateLastActivity: isoOffset(-16),
      closed: false,
    },
    {
      id: "demo04",
      name: "Competitor research",
      idBoard: "b3",
      idList: "l5",
      idMembers: ["m1"],
      labels: [labels[3]],
      idLabels: ["lbl4"],
      due: isoOffset(2),
      dueComplete: false,
      dateLastActivity: isoOffset(-4),
      closed: false,
    },
    {
      id: "demo05",
      name: "Onboarding flow updates",
      idBoard: "b1",
      idList: "l2",
      idMembers: ["m1"],
      labels: [labels[4]],
      idLabels: ["lbl5"],
      due: isoOffset(5),
      dueComplete: false,
      dateLastActivity: isoOffset(-2),
      closed: false,
    },
    {
      id: "demo06",
      name: "Audit unused webhooks",
      idBoard: "b1",
      idList: "l2",
      idMembers: [],
      labels: [],
      idLabels: [],
      due: isoOffset(4),
      dueComplete: false,
      dateLastActivity: isoOffset(-25),
      closed: false,
    },
    {
      id: "demo07",
      name: "Q3 launch checklist",
      idBoard: "b2",
      idList: "l4",
      idMembers: [],
      labels: [labels[5]],
      idLabels: ["lbl6"],
      due: isoOffset(6),
      dueComplete: false,
      dateLastActivity: isoOffset(-19),
      closed: false,
    },
    {
      id: "demo08",
      name: "Customer interview notes",
      idBoard: "b3",
      idList: "l5",
      idMembers: ["m2"],
      labels: [labels[3]],
      idLabels: ["lbl4"],
      due: isoOffset(3),
      dueComplete: false,
      dateLastActivity: isoOffset(0),
      createdAt: isoOffset(0),
      closed: false,
    },
    {
      id: "demo09",
      name: "Refine dark mode tokens",
      idBoard: "b1",
      idList: "l1",
      idMembers: ["m1"],
      labels: [labels[0]],
      idLabels: ["lbl1"],
      due: isoOffset(6),
      dueComplete: false,
      dateLastActivity: isoOffset(-1),
      createdAt: isoOffset(0),
      closed: false,
    },
    {
      id: "demo10",
      name: "Archive legacy API docs",
      idBoard: "b1",
      idList: "l2",
      idMembers: [],
      labels: [],
      idLabels: [],
      due: null,
      dueComplete: false,
      dateLastActivity: isoOffset(-34),
      closed: false,
    },
  ];

  return {
    me: members[0],
    boards,
    lists,
    members,
    labels,
    cards,
  };
}
