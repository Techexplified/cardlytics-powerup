import { PREBUILT_VIEWS } from "../utils/declutter";
import { MiniChartsStrip, SparkleIcon, ViewIconTile } from "./Icons";

export default function ChooseTrackStep({
  selectedViewId,
  viewCounts,
  customViews,
  onSelectView,
  onPreviewView,
  onOpenCustomModal,
}) {
  return (
    <div className="bd-step-content">
      <div className="bd-heading-block">
        <div className="bd-heading-row">
          <SparkleIcon size={22} />
          <h1>What would you like to track first?</h1>
        </div>
        <p className="bd-subtitle">
          Choose a pre-built view to get started. You can customize or add more later.
        </p>
      </div>

      <div className="bd-views-grid">
        {PREBUILT_VIEWS.map((view) => {
          const isSelected = selectedViewId === view.id;
          const count = viewCounts[view.id] ?? 0;

          return (
            <div
              key={view.id}
              role="button"
              tabIndex={0}
              className={`bd-view-card ${isSelected ? "is-selected" : ""}`}
              onClick={() => onSelectView(view.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectView(view.id);
                }
              }}
            >
              <div className="bd-view-card-inner">
                <ViewIconTile type={view.id} />
                <div className="bd-view-card-body">
                  <div className="bd-view-card-top">
                    <span className="bd-view-title">{view.title}</span>
                    <span className="bd-count-pill">{count}</span>
                  </div>
                  <p className="bd-view-desc">{view.description}</p>
                  <button
                    type="button"
                    className="bd-preview-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPreviewView(view.id);
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 12C4.5 7.5 8 5.5 12 5.5C16 5.5 19.5 7.5 22 12C19.5 16.5 16 18.5 12 18.5C8 18.5 4.5 16.5 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    Preview
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <div
          role="button"
          tabIndex={0}
          className={`bd-view-card is-customize ${
            customViews.some((v) => v.id === selectedViewId) ? "is-selected" : ""
          }`}
          onClick={onOpenCustomModal}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenCustomModal();
            }
          }}
        >
          <div className="bd-view-card-inner">
            <div className="bd-customize-plus">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9.5" />
                <path d="M12 8V16M8 12H16" strokeLinecap="round" />
              </svg>
            </div>
            <div className="bd-view-card-body">
              <div className="bd-view-card-top">
                <span className="bd-view-title is-blue">Customize</span>
              </div>
              <p className="bd-view-desc">
                Build your own view with custom filters and conditions.
              </p>
              <button
                type="button"
                className="bd-preview-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCustomModal();
                }}
              >
                Create custom view
              </button>
            </div>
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
            <div className="bd-banner-title">You can always change this later</div>
            <div className="bd-banner-desc">
              Add more views, customize filters, and build dashboards anytime from your dashboard.
            </div>
          </div>
        </div>
        <MiniChartsStrip count={4} />
      </div>
    </div>
  );
}
