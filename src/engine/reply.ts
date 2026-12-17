
import type { Finding } from "./analyze";
import { checklists, type ProjectType } from "../data/checklists";

export type ReplySuggestion = {
  fieldId: string;
  label: string;
  group: string;
  evidence: string;
  question: string;
};

export function findReplySuggestions(
  reply: string,
  unresolvedFindings: Finding[],
  projectType: ProjectType
): ReplySuggestion[] {
  if (!reply.trim()) return [];

  const fields = checklists[projectType];
  const suggestions: ReplySuggestion[] = [];

  for (const finding of unresolvedFindings) {
    if (finding.status === "Confirmed") continue;

    const field = fields.find((item) => item.id === finding.id);
    if (!field) continue;

    let evidence = "";

    for (const pattern of field.patterns) {
      pattern.lastIndex = 0;
      const match = pattern.exec(reply);
      pattern.lastIndex = 0;

      if (match?.[0]) {
        evidence = match[0].trim();
        break;
      }
    }

    if (!evidence) continue;

    suggestions.push({
      fieldId: finding.id,
      label: finding.label,
      group: finding.group,
      evidence,
      question: finding.question,
    });
  }

  return suggestions;
}
    