
import { analyzeRequest, createBrief } from "./src/engine/analyze";

const DEMO_USER_ID = "03318f67-dae7-4132-93c1-b52b0ac81e11";

const projects = [
  {
    title: "E-commerce Website Development",
    type: "Online store" as const,
    request: `We need a new online store for 80 products. Customers should be able to search products, filter categories, add items to a cart, and pay through UPI or credit cards. We will provide product photos, descriptions and prices. Include shipping and delivery tracking. Build using Shopify. Deliver by 30 January 2027. Budget is ₹75,000.`
  },
  {
    title: "College Management System",
    type: "App" as const,
    request: `Develop an Android and web application for college students, teachers and administrators. Include login using college ID and password, attendance tracking, notifications when attendance is below 75%, and a dashboard showing attendance percentage and subject-wise attendance. Teachers will mark attendance. Use a modern, user-friendly design. We will provide student and faculty data. Deadline is 15 February 2027. Budget is ₹1,50,000.`
  },
  {
    title: "Mobile App Development",
    type: "App" as const,
    request: `Build an Android mobile app for college students. It should include login, attendance tracking, notifications, a dashboard, student profiles and reports. The dashboard should show attendance percentage and subject-wise attendance. Teachers will mark attendance. Use a simple, clean and user-friendly design. We will provide the content. Deliver by 28 February 2027. Budget is ₹1,00,000.`
  }
];

function sqlString(value: string): string {
  return "'" + value.replace(/'/g, "''") + "'";
}

const statements = projects.map(project => {
  const analysis = analyzeRequest(project.request, project.type);
  const brief = createBrief(analysis);

  return `INSERT INTO public.projects
(user_id, title, request_text, analysis, client_reply, approved_changes, brief)
VALUES (
  '${DEMO_USER_ID}',
  ${sqlString(project.title)},
  ${sqlString(project.request)},
  ${sqlString(JSON.stringify(analysis))}::jsonb,
  '',
  NULL,
  ${sqlString(brief)}
);`;
});

console.log(statements.join("\n\n"));
