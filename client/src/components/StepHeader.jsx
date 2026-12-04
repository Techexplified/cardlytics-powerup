import React from "react";

const STEPS = [
  { num: 1, label: "Choose what to track" },
  { num: 2, label: "Get insights" },
  { num: 3, label: "Take action" },
];

export default function StepHeader({
  currentStep,
  isWelcome = false,
  inTrelloModal = false,
  needsConnect = false,
  onRefresh,
  onConnect,
  onClose,
  onStepClick,
}) {
  return (
    <header className="bd-header">
      <div className="bd-topbar">
        <div className="bd-topbar-left">
          {typeof onRefresh === "function" && (
            <button
              type="button"
              className="bd-top-pill-btn"
              onClick={onRefresh}
              title="Refresh cards from Trello"
            >
              ↻ Refresh
            </button>
          )}
          {needsConnect && typeof onConnect === "function" && (
            <button
              type="button"
              className="bd-top-pill-btn is-accent"
              onClick={onConnect}
            >
              Connect Trello
            </button>
          )}
        </div>
        <div className="bd-topbar-title">
          <span>{isWelcome ? "Welcome to Board Declutter V2" : "Board Declutter V2"}</span>
          <span className="bd-title-sparkle">✨</span>
        </div>
        <div className="bd-topbar-right">
          {!inTrelloModal && (
            <button
              type="button"
              className="bd-close-btn"
              onClick={onClose}
              title="Close"
              aria-label="Close"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M18 6L6 18M6 6L18 18" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <nav className="bd-stepper" aria-label="Progress">
        {STEPS.map((step, index) => {
          const isCompleted = step.num < currentStep;
          const isActive = step.num === currentStep;
          const canClick = isCompleted && typeof onStepClick === "function";

          return (
            <React.Fragment key={step.num}>
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onStepClick(step.num)}
                className={`bd-step-item ${isActive ? "is-active" : ""} ${
                  isCompleted ? "is-completed" : ""
                } ${canClick ? "is-clickable" : ""}`}
              >
                <span className="bd-step-circle">
                  {isCompleted ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                      <path d="M5 13L9 17L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    step.num
                  )}
                </span>
                <span className="bd-step-label">{step.label}</span>
              </button>
              {index < STEPS.length - 1 && (
                <div
                  className={`bd-step-line ${isCompleted ? "is-completed" : ""}`}
                />
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </header>
  );
}
