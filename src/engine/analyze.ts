import { checklists, vagueTerms, type ProjectType, type ChecklistField } from "../data/checklists";

export type Status = "Confirmed" | "Unclear" | "Missing";
export type Finding = { id: string; label: string; group: string; status: Status; quote: string; reason: string; question: string };
export type Analysis = { projectType: ProjectType; findings: Finding[]; vague: { term: string; quote: string; reason: string }[]; questions: string[]; clarity: number; confirmed: number; unclear: number; missing: number };

const typeSignals: Record<Exclude<ProjectType, "Other">, RegExp[]> = {
  Website: [/\bwebsite\b/i, /\bweb site\b/i, /\blanding page\b/i, /\bwebpage\b/i],
App: [
  /\bmobile app\b/i,
  /\bapplication\b/i,
  /\bandroid app\b/i,
  /\bios app\b/i,
  /\bweb app\b/i,
  /\bhospital\b/i,
  /\bclinic\b/i,
  /\bdoctor\b/i,
  /\bpatient\b/i,
  /\bappointment\b/i,
  /\bbooking system\b/i,
  /\bappointment booking\b/i,
  /\bhealthcare app\b/i,
  /\bmedical app\b/i
],   Design: [/\blogo\b/i, /\bposter\b/i, /\bbrand identity\b/i, /\bgraphic design\b/i, /\bmockup\b/i, /\bui\/ux\b/i],
  "Online store": [/\be-commerce\b/i, /\bonline store\b/i, /\bshopify\b/i, /\bwoocommerce\b/i, /\bonline shop\b/i],
  Content: [/\bblog post\b/i, /\barticle\b/i, /\bcopywriting\b/i, /\bnewsletter\b/i, /\bsocial media content\b/i]
};

function detectType(text: string): ProjectType {
  const scores = Object.entries(typeSignals).map(([type, patterns]) => ({
    type: type as ProjectType,
    score: patterns.reduce((sum, pattern) => sum + (pattern.test(text) ? 1 : 0), 0)
  })).sort((a, b) => b.score - a.score);
  return scores[0]?.score ? scores[0].type : "Other";
}

function findQuote(text: string, field: ChecklistField): string {
  const matches: string[] = [];

  for (const pattern of field.patterns) {
    const flags = pattern.flags.includes("g")
      ? pattern.flags
      : pattern.flags + "g";

    const globalPattern = new RegExp(pattern.source, flags);
    const found = text.match(globalPattern);

    if (found) {
      matches.push(...found.map(item => item.trim()));
    }
  }

return [...new Map(matches.map(item => [item.toLowerCase(), item.trim()])).values()].join(", ");}

function vagueForQuote(quote: string): { word: string; reason: string } | undefined {
  const lower = quote.toLowerCase();
  const match = vagueTerms.find(item => lower.includes(item.word.toLowerCase()));
  return match ? { word: match.word, reason: match.why } : undefined;
}

export function analyzeRequest(input: string, chosenType?: ProjectType): Analysis {
  const text = input.trim();
  const projectType = chosenType ?? detectType(text);
  const fields = checklists[projectType];
  const findings: Finding[] = fields.map(field => {
    const quote = findQuote(text, field);
    if (!quote) return {
      id: field.id, label: field.label, group: field.group, status: field.required ? "Missing" : "Unclear",
      quote: "", reason: field.required ? "This important decision is not stated in the request." : "This detail may need confirmation.",
      question: field.question
    };
    const vague = vagueForQuote(quote);
    return {
      id: field.id, label: field.label, group: field.group,
      status: vague ? "Unclear" : "Confirmed", quote,
      reason: vague ? vague.reason : "This detail is explicitly mentioned in the client's wording.",
      question: field.question
    };
  });

  const vague = vagueTerms.flatMap(item => {
    const regex = new RegExp(`\\b${item.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "ig");
    return [...text.matchAll(regex)].map(match => ({ term: item.word, quote: match[0], reason: item.why }));
  });

  const confirmed = findings.filter(f => f.status === "Confirmed").length;
  const unclear = findings.filter(f => f.status === "Unclear").length;
  const missing = findings.filter(f => f.status === "Missing").length;
  const clarity = Math.round((confirmed / Math.max(findings.length, 1)) * 100);
  const questions = findings.filter(f => f.status !== "Confirmed").sort((a, b) => {
    const priority = (f: Finding) => f.group === "Scope" || f.group === "Functionality" ? 0 : f.group === "Timeline" || f.group === "Commercial" ? 1 : 2;
    return priority(a) - priority(b);
  }).slice(0, 7).map(f => f.question);

  return { projectType, findings, vague, questions, clarity, confirmed, unclear, missing };
}

export function createBrief(analysis: Analysis): string {
  const confirmed = analysis.findings.filter(f => f.status === "Confirmed");
  const unresolved = analysis.findings.filter(f => f.status !== "Confirmed");
  return [
    `PROJECT BRIEF — ${analysis.projectType.toUpperCase()}`,
    "",
    "OVERVIEW",
    `Project type: ${analysis.projectType}`,
    "",
    "CONFIRMED REQUIREMENTS",
    ...(confirmed.length ? confirmed.map(f => `• ${f.label}: ${f.quote}`) : ["• No requirements have been confirmed yet."]),
    "",
    "PENDING DECISIONS",
    ...(unresolved.length ? unresolved.map(f => `• ${f.label}: To be confirmed (${f.status.toLowerCase()})`) : ["• No pending decisions detected by the current checklist."]),
    "",
    "NEXT STEP",
    "Review the pending decisions with the client before estimating or starting work.",
    "",
    "Note: This draft uses only details matched from the original request. It is a starting point for human review."
  ].join("\n");
}
