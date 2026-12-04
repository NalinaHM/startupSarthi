const WEEK_CHECKS_KEY = "startupsarthi_week_checks_v1";

function readAllChecks() {
  try {
    const raw = localStorage.getItem(WEEK_CHECKS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function loadWeekChecks(ideaId) {
  if (!ideaId) return {};
  const all = readAllChecks();
  const entry = all[ideaId];
  return entry && typeof entry === "object" ? entry : {};
}

export function saveWeekChecks(ideaId, checks) {
  if (!ideaId) return checks;
  const all = readAllChecks();
  all[ideaId] = checks;
  try {
    localStorage.setItem(WEEK_CHECKS_KEY, JSON.stringify(all));
  } catch {
    // Ignore quota errors
  }
  return checks;
}

function firstScheme(result) {
  const schemes = result?.governmentSchemes;
  return Array.isArray(schemes) ? schemes[0] : null;
}

function weekOne(result) {
  const days = result?.bootstrapPlan?.first30Days;
  return Array.isArray(days) ? days[0] : null;
}

export function buildWeekGuide(context) {
  const result = context?.result || null;
  const location = context?.targetLocation || "your city";
  const sector = context?.sector || "your business";
  const name = result?.suggestedBusinessName || context?.businessName || "your idea";
  const week = weekOne(result);
  const actions = Array.isArray(week?.actions) ? week.actions.filter(Boolean) : [];
  const scheme = firstScheme(result);
  const persona = result?.marketingStrategy?.targetAudiencePersona;

  if (!result) {
    return {
      ready: false,
      weekLabel: "Start here",
      goal: "One idea. Three steps. Then your weekly actions appear.",
      tasks: [
        {
          id: "write",
          title: "Write the idea in one sentence",
          detail: "Say who it is for and what they pay for. A city and a customer are enough.",
        },
        {
          id: "place",
          title: "Add your city and the money you have now",
          detail: "₹0 is a valid start. The plan stays inside that budget.",
        },
        {
          id: "check",
          title: "Run the idea check",
          detail: "StartupSarthi saves the venture and gives you this week’s three actions.",
        },
      ],
    };
  }

  return {
    ready: true,
    weekLabel: week?.week || "This week",
    goal: week?.goal || `Know who pays for ${name}, then open one subsidy and one licence.`,
    tasks: [
      {
        id: "customers",
        title: actions[0] || `Talk to 10 people who would pay for ${name}`,
        detail: persona
          ? `First customer: ${persona}. Do this in ${location} before you spend money or register a company.`
          : `Do this in ${location} before you spend money or register a company.`,
      },
      {
        id: "subsidy",
        title: actions[1] || (scheme ? `Check whether ${scheme.name} fits` : "Check one subsidy that matches your budget"),
        detail: scheme?.summary || "Open Mudra and subsidies. Mark the documents you already have.",
        goTo: "schemes",
        cta: "Open subsidies",
      },
      {
        id: "licence",
        title: actions[2] || "See which licence this business needs this month",
        detail: `Use the ${sector} checklist for ${location}. Apply only for what it marks as required now.`,
        goTo: "legal",
        cta: "Open licences",
      },
    ],
  };
}
