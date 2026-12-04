import { getListDotColor } from "../utils/declutter";
import { CardMiniIcon } from "./Icons";

export default function SelectedCardsSidebar({ cards, listMap }) {
  return (
    <aside className="bd-selected-panel">
      <div className="bd-panel-heading">Selected cards ({cards.length})</div>
      <div className="bd-selected-list">
        {cards.map((card) => {
          const listName = listMap[card.idList]?.name || "List";
          const dotColor = getListDotColor(listName);
          return (
            <div key={card.id} className="bd-selected-card-item">
              <div className="bd-selected-card-icon">
                <CardMiniIcon />
              </div>
              <div className="bd-selected-card-text">
                <div className="bd-selected-card-name">{card.name}</div>
                <div className="bd-selected-card-list">
                  <span
                    className="bd-status-dot"
                    style={{ background: dotColor }}
                  />
                  <span>{listName}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
