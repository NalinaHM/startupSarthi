import { useEffect, useState } from "react";
import { buildWeekGuide, loadWeekChecks, saveWeekChecks } from "../utils/weekGuide";
import { t } from "../i18n/translations";

export default function ThisWeekGuide({
  context,
  ideaId,
  lang = "en",
  onNavigate,
  compact = false,
}) {
  const guide = buildWeekGuide(context);
  const [checks, setChecks] = useState(() => loadWeekChecks(ideaId));

  useEffect(() => {
    setChecks(loadWeekChecks(ideaId));
  }, [ideaId]);

  function toggle(taskId) {
    if (!ideaId) return;
    const next = { ...checks, [taskId]: !checks[taskId] };
    setChecks(next);
    saveWeekChecks(ideaId, next);
  }

  const doneCount = guide.tasks.filter((task) => checks[task.id]).length;
  const finished = guide.ready && doneCount === guide.tasks.length;

  return (
    <section
      className="card no-print"
      style={{
        marginBottom: compact ? 16 : 22,
        padding: compact ? "14px 16px" : "18px 20px",
        background: "linear-gradient(135deg, rgba(0,230,118,0.08), rgba(15,23,42,0.85))",
        border: "1px solid rgba(0,230,118,0.28)",
        borderRadius: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 12,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#00e676",
            }}
          >
            {t(lang, "weekKicker")} · {guide.weekLabel}
          </div>
          <div style={{ fontSize: compact ? 15 : 18, fontWeight: 800, color: "#f1efe9", marginTop: 4 }}>
            {guide.ready ? t(lang, "weekTitle") : t(lang, "weekStartTitle")}
          </div>
          <div style={{ fontSize: 13, color: "rgba(241,239,233,0.75)", marginTop: 4, lineHeight: 1.45 }}>
            {guide.goal}
          </div>
        </div>
        {guide.ready && (
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: finished ? "#00e676" : "#f1efe9",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 999,
              padding: "6px 10px",
            }}
          >
            {doneCount}/3 {t(lang, "weekDone")}
          </div>
        )}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {guide.tasks.map((task, index) => {
          const checked = Boolean(checks[task.id]);
          return (
            <div
              key={task.id}
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: "12px 12px",
                borderRadius: 12,
                background: checked ? "rgba(0,230,118,0.08)" : "rgba(5,8,16,0.45)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <button
                type="button"
                aria-pressed={checked}
                disabled={!ideaId}
                onClick={() => toggle(task.id)}
                style={{
                  width: 28,
                  height: 28,
                  flexShrink: 0,
                  borderRadius: 8,
                  border: checked ? "1px solid #00e676" : "1px solid rgba(255,255,255,0.2)",
                  background: checked ? "rgba(0,230,118,0.2)" : "transparent",
                  color: "#00e676",
                  fontWeight: 800,
                  cursor: ideaId ? "pointer" : "default",
                }}
              >
                {checked ? "✓" : index + 1}
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 750,
                    color: checked ? "rgba(241,239,233,0.65)" : "#f1efe9",
                    textDecoration: checked ? "line-through" : "none",
                  }}
                >
                  {task.title}
                </div>
                <div style={{ fontSize: 12.5, color: "rgba(241,239,233,0.68)", marginTop: 4, lineHeight: 1.45 }}>
                  {task.detail}
                </div>
                {task.goTo && onNavigate && (
                  <button
                    type="button"
                    className="nav-pill-btn"
                    onClick={() => onNavigate(task.goTo)}
                    style={{
                      marginTop: 8,
                      background: task.goTo === "legal" ? "rgba(129,140,248,0.15)" : "rgba(255,184,48,0.15)",
                      borderColor: task.goTo === "legal" ? "#818cf8" : "#ffb830",
                      color: task.goTo === "legal" ? "#c7d2fe" : "#ffb830",
                    }}
                  >
                    {task.goTo === "legal" ? t(lang, "weekOpenLegal") : t(lang, "weekOpenSchemes")} →
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {finished && (
        <div style={{ marginTop: 12, fontSize: 13, color: "#00e676", fontWeight: 700 }}>
          {t(lang, "weekFinished")}
        </div>
      )}

      {!guide.ready && onNavigate && (
        <button
          type="button"
          className="nav-pill-btn"
          onClick={() => onNavigate("validator")}
          style={{
            marginTop: 12,
            background: "rgba(0,230,118,0.16)",
            borderColor: "#00e676",
            color: "#00e676",
          }}
        >
          {t(lang, "weekGoValidate")} →
        </button>
      )}
    </section>
  );
}
