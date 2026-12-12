import { describe, expect, it } from "vitest";
import { analyzeRequest } from "./analyze";

const cases = [
  "Build a website for a bakery with five pages.",
  "Create a modern website with a contact form.",
  "We need a simple landing page by next month.",
  "Design a logo and three social media posts.",
  "Build an Android app with login and notifications.",
  "Create an online store with 100 products and UPI payments.",
  "Write four blog articles for students.",
  "Develop a web app for employees with a dashboard.",
  "Make a professional poster in PDF format.",
  "Build a Shopify store with shipping and returns.",
  "Prepare ten LinkedIn posts in a friendly tone.",
  "Create a website with booking and a gallery.",
  "Build an iOS application for customers.",
  "Design a brand identity with logo and colour palette.",
  "Create a newsletter for business owners.",
  "Build an e-commerce website with cart and checkout.",
  "Make a simple mobile app quickly.",
  "Create a landing page with a newsletter form.",
  "Write two articles by next week.",
  "Design five screens in Figma.",
  "Build a web application with search and upload.",
  "Create a WooCommerce shop with 50 products.",
  "Prepare social media captions for Instagram.",
  "Develop an app with payment gateway integration.",
  "Create a website for a school with student login.",
  "Design a banner and brochure in PDF.",
  "Write a technical article for beginners.",
  "Build an online shop with cash on delivery.",
  "Create a modern logo with three concepts.",
  "Prepare a project deliverable for our team."
];

describe("BriefReady rules engine", () => {
  it("analyses a request and returns a project type and findings", () => {
    const result = analyzeRequest("Build a website for a bakery with five pages.");
    expect(result.projectType).toBe("Website");
    expect(result.findings.length).toBeGreaterThan(0);
    expect(result.confirmed).toBeGreaterThan(0);
  });

  it("does not mark vague wording as confirmed", () => {
    const result = analyzeRequest("Build a modern website quickly.");
    expect(result.findings.some(f => f.status === "Unclear")).toBe(true);
  });

  it("returns questions for unresolved decisions", () => {
    const result = analyzeRequest("Build a website for a bakery.");
    expect(result.questions.length).toBeGreaterThan(0);
    expect(result.questions.length).toBeLessThanOrEqual(7);
  });

  it("reaches full checklist coverage for a fully specified website request", () => {
    const request = "We need a website for our photography studio with five pages: Home, About, Services, Gallery and Contact. Include a contact form and an image gallery. Use a bold visual style with a black-and-white colour palette. We will provide all text and images. Deliver the website by 15 January 2027. The budget is ₹50,000. We already have a domain and hosting. Include 2 revisions. The acceptance criteria are: all five pages must work on desktop and mobile, the contact form must send submissions to our studio email, and all gallery images must load correctly.";
    const result = analyzeRequest(request);
    expect(result.projectType).toBe("Website");
    expect(result.clarity).toBe(100);
    expect(result.confirmed).toBe(result.findings.length);
    expect(result.unclear).toBe(0);
    expect(result.missing).toBe(0);
  });

  it("runs across 30 varied sample requests", () => {
    for (const request of cases) {
      const result = analyzeRequest(request);
      expect(result.findings.length).toBeGreaterThan(0);
      expect(result.questions.length).toBeLessThanOrEqual(7);
    }
  });
});
