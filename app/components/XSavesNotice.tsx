import { X_SAVES_ISSUE, X_SAVES_WORK } from "../content/known-issues";

export function XSavesNotice() {
  if (X_SAVES_WORK) return null;
  return (
    <aside className="callout" aria-labelledby="x-saves-issue" data-known-issue="x-saves" style={{ margin: "24px 0" }}>
      <h2 id="x-saves-issue" style={{ fontSize: 17, letterSpacing: "-0.01em", lineHeight: 1.35, margin: 0 }}>{X_SAVES_ISSUE.title}</h2>
      <p>{X_SAVES_ISSUE.body}</p>
    </aside>
  );
}
