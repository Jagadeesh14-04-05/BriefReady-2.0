import { useState, useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import Auth from "./components/Auth";
import { supabase } from "./lib/supabaseClient";
import { jsPDF } from "jspdf";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown,
  Copy, FileCheck2, FileText, Fingerprint, Lightbulb, LogOut, MessageCircle,
LoaderCircle, RotateCcw, ScanSearch, ShieldCheck, WandSparkles, Trash2} 
from "lucide-react";
import { analyzeRequest, createBrief, type Analysis, type Finding, type Status } from "./engine/analyze";
import { checklists, type ProjectType } from "./data/checklists";
import { findReplySuggestions, type ReplySuggestion } from "./engine/reply";
const examples = [
  { label: "Bakery website", type: "Website" as ProjectType, text: "We need a modern website for our bakery with five pages: Home, About, Menu, Gallery and Contact. Our team will provide the images. Please include a contact form. We need it quickly, ideally next month. Budget is flexible." },
  { label: "Student app", type: "App" as ProjectType, text: "Build an Android app for college students. It should have login, attendance tracking, notifications and a dashboard. Make it simple and user-friendly. We want it by 30 March 2027." },
  { label: "Brand identity", type: "Design" as ProjectType, text: "Create a modern brand identity for a small organic skincare business. We need a logo, packaging design and three Instagram post designs. Deliver the final files in PNG, SVG and PDF." },
  { label: "Online store", type: "Online store" as ProjectType, text: "We want an online store for 80 products. Customers should be able to search, add items to a cart and pay through UPI or cards. We will provide product photos and descriptions." },
  { label: "Complete website brief", type: "Website" as ProjectType, text: "We need a website for our photography studio with five pages: Home, About, Services, Gallery and Contact. Include a contact form and an image gallery. Use a bold visual style with a black-and-white colour palette. We will provide all text and images. Deliver the website by 15 January 2027. The budget is ₹50,000. We already have a domain and hosting. Include 2 revisions. The acceptance criteria are: all five pages must work on desktop and mobile, the contact form must send submissions to our studio email, and all gallery images must load correctly." }
];

const statusClass: Record<Status, string> = { Confirmed: "confirmed", Unclear: "unclear", Missing: "missing" };
type Tab =
  | "overview"
  | "annotated"
  | "brief"
  | "questions"
  | "reply"
  | "deadline";
  function formalQuestion(question: string) {
  return `Could you please clarify: ${question}`;
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const [request, setRequest] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [uiScale, setUiScale] = useState(1);
  const [selectedType, setSelectedType] = useState<ProjectType | "Auto">("Auto");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [clientReply, setClientReply] = useState("");
const [replySuggestions, setReplySuggestions] = useState<ReplySuggestion[]>([]);
const [, setRejectedSuggestions] = useState<string[]>([]);
const [clientBudget, setClientBudget] = useState("");
const [estimatedProjectCost, setEstimatedProjectCost] = useState("");
const [featureEstimates, setFeatureEstimates] = useState<
  { id: number; name: string; cost: string }[]
>([]);
const [newFeatureName, setNewFeatureName] = useState("");
const [newFeatureCost, setNewFeatureCost] = useState("");
const [deadline, setDeadline] = useState("");
const [dailyWorkingHours, setDailyWorkingHours] = useState("8");
const [workingDaysPerWeek, setWorkingDaysPerWeek] = useState("5");
const [deadlineFeatures, setDeadlineFeatures] = useState<
  { id: number; name: string; difficulty: "Easy" | "Medium" | "Hard"; hours: string }[]
>([]);

const [newDeadlineFeature, setNewDeadlineFeature] = useState("");
const [newFeatureDifficulty, setNewFeatureDifficulty] = useState<
  "Easy" | "Medium" | "Hard"
>("Medium");
const [newFeatureHours, setNewFeatureHours] = useState("");
  const [tone, setTone] = useState<"Friendly" | "Formal">("Friendly");
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [brief, setBrief] = useState("");
  const [projectName, setProjectName] = useState("");
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [savedProjects, setSavedProjects] = useState<any[]>([]);
  const [copied, setCopied] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);

  const activeLabel = activeTab === "brief" ? "Brief builder" : activeTab === "questions" ? "Client questions" : "Request review";
  const confirmedPercent = analysis?.clarity ?? 0;

  

function runAnalysis() {
  if (request.trim().length < 12 || isAnalyzing) return;

  setIsAnalyzing(true);

  setTimeout(() => {
    setCurrentProjectId(null);
    setProjectName("");
    setClientReply("");
    setReplySuggestions([]);
    setRejectedSuggestions([]);

    const result = analyzeRequest(
      request,
      selectedType === "Auto" ? undefined : selectedType
    );

    setAnalysis(result);
    setBrief(createBrief(result));
    setActiveTab("overview");
    setShowAll(false);

    setIsAnalyzing(false);
    setShowSuccess(true);

setTimeout(() => {
  setShowSuccess(false);
}, 2500);
  }, 800);
}


  async function saveProject() {
  if (!session) return;

  const projectData = {
    user_id: session.user.id,
    title: projectName.trim() || "Untitled Project",
    request_text: request,
    analysis: analysis,
    client_reply: clientReply,
    brief: brief,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = currentProjectId
    ? await supabase
        .from("projects")
        .update(projectData)
        .eq("id", currentProjectId)
        .select()
        .single()
    : await supabase
        .from("projects")
        .insert(projectData)
        .select()
        .single();

  if (error) {
    alert("Unable to save project: " + error.message);
    return;
  }

  setCurrentProjectId(data.id);
await loadProjects();
alert("Project saved successfully!");
}
async function loadProjects() {
  const { data, error } = await supabase
    .from("projects")
    .select("id, title, created_at, updated_at")
    .order("updated_at", { ascending: false });

  if (error) {
    alert("Unable to load projects: " + error.message);
    return;
  }

  setSavedProjects(data || []);
}
async function openProject(projectId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (error) {
    alert("Unable to open project: " + error.message);
    return;
  }

  setCurrentProjectId(data.id);
  setProjectName(data.title || "");
  setRequest(data.request_text || "");
  setAnalysis(data.analysis as Analysis | null);
  setClientReply(data.client_reply || "");
  setBrief(data.brief || "");
  setActiveTab("overview");

  alert("Project opened successfully!");
}
async function deleteProject(projectId: string) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this project?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    alert("Unable to delete project: " + error.message);
    return;
  }

  if (currentProjectId === projectId) {
    setCurrentProjectId(null);
    setProjectName("");
    setRequest("");
    setAnalysis(null);
    setClientReply("");
    setBrief("");
  }

  await loadProjects();
  alert("Project deleted successfully!");
}
useEffect(() => {
  if (session) {
    loadProjects();
  } else {
    setSavedProjects([]);
  }
}, [session]);
  function processClientReply() {
    if (!analysis || !clientReply.trim()) return;

    const unresolved = analysis.findings.filter(
      (finding) => finding.status !== "Confirmed"
    );

    const suggestions = findReplySuggestions(
      clientReply,
      unresolved,
      analysis.projectType
    );

    setReplySuggestions(suggestions);
    setRejectedSuggestions([]);
  }
const featureEstimateTotal = featureEstimates.reduce(
  (total, feature) => total + (Number(feature.cost) || 0),
  0
);

function addFeatureEstimate() {
  if (!newFeatureName.trim() || !newFeatureCost.trim()) return;

  const cost = Number(newFeatureCost);

  if (!Number.isFinite(cost) || cost <= 0) return;

  setFeatureEstimates((prev) => [
    ...prev,
    {
      id: Date.now(),
      name: newFeatureName.trim(),
      cost: newFeatureCost,
    },
  ]);

  setNewFeatureName("");
  setNewFeatureCost("");
}

function removeFeatureEstimate(id: number) {
  setFeatureEstimates((prev) =>
    prev.filter((feature) => feature.id !== id)
  );
}  
function addDeadlineFeature() {
  if (!newDeadlineFeature.trim() || !newFeatureHours.trim()) return;

  const hours = Number(newFeatureHours);

  if (!Number.isFinite(hours) || hours <= 0) return;

  setDeadlineFeatures((prev) => [
    ...prev,
    {
      id: Date.now(),
      name: newDeadlineFeature.trim(),
      difficulty: newFeatureDifficulty,
      hours: newFeatureHours,
    },
  ]);

  setNewDeadlineFeature("");
  setNewFeatureHours("");
  setNewFeatureDifficulty("Medium");
}

function removeDeadlineFeature(id: number) {
  setDeadlineFeatures((prev) =>
    prev.filter((feature) => feature.id !== id)
  );
}

const totalEffortHours = deadlineFeatures.reduce(
  (total, feature) => total + Number(feature.hours || 0),
  0
);

function getDeadlineStatus() {
  if (!deadline || deadlineFeatures.length === 0) {
    return "Enter a deadline and add at least one feature.";
  }

  const deadlineDate = new Date(`${deadline}T23:59:59`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const hoursPerDay = Number(dailyWorkingHours);

  if (
  Number.isNaN(deadlineDate.getTime()) ||
  deadlineDate < today ||
  !Number.isFinite(hoursPerDay) ||
  hoursPerDay <= 0 ||
  hoursPerDay > 24 ||
  ![5, 6, 7].includes(Number(workingDaysPerWeek))
){
    return "Please enter a valid future deadline and daily working hours (1–24).";
  }

  const workingDays = Number(workingDaysPerWeek);

let availableDays = 0;
const currentDate = new Date(today);

while (currentDate <= deadlineDate) {
  const day = currentDate.getDay();

  if (
    workingDays === 7 ||
    (workingDays === 6 && day !== 0) ||
    (workingDays === 5 && day !== 0 && day !== 6)
  ) {
    availableDays++;
  }

  currentDate.setDate(currentDate.getDate() + 1);
}

const availableHours = availableDays * hoursPerDay;

  if (totalEffortHours <= availableHours * 0.75) {
    return `Achievable — ${availableHours - totalEffortHours} working hours remaining.`;
  }

  if (totalEffortHours <= availableHours) {
    return `Tight — only ${availableHours - totalEffortHours} working hours remaining. Plan carefully.`;
  }

  return `Not realistic — you need ${totalEffortHours - availableHours} additional working hours. Consider reducing features, delivering in phases, or extending the deadline.`;
}
function getBudgetStatus() {
  const budget = Number(clientBudget);
const estimatedCost =
  featureEstimates.length > 0
    ? featureEstimateTotal
    : Number(estimatedProjectCost);
  if (
    !clientBudget.trim() ||
(featureEstimates.length === 0 && !estimatedProjectCost.trim()) ||
!Number.isFinite(budget) ||
    !Number.isFinite(estimatedCost) ||
    budget <= 0 ||
    estimatedCost <= 0
  ) {
    return "Enter a valid client budget and estimated project cost.";
  }

  if (estimatedCost > budget) {
    return `Warning: Estimated cost exceeds the client's budget by ₹${(estimatedCost - budget).toLocaleString("en-IN")}.`;
  }

  if (estimatedCost === budget) {
    return "Estimated cost exactly matches the client's budget.";
  }

  return `Within budget. Remaining budget: ₹${(budget - estimatedCost).toLocaleString("en-IN")}.`;
}

  
function approveReplySuggestion(suggestion: ReplySuggestion) {
  if (!analysis) return;

  // Automatically extract the budget when the budget suggestion is approved.
  if (suggestion.fieldId === "budget") {
    const amountMatch =
      suggestion.evidence.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)/i) ||
      suggestion.evidence.match(/budget\s*(?:is|of|:)?\s*([\d,]+(?:\.\d+)?)/i);

    if (amountMatch) {
      setClientBudget(amountMatch[1].replace(/,/g, ""));
    }
  }

  const findings = analysis.findings.map((finding) =>
    finding.id === suggestion.fieldId
      ? {
          ...finding,
          status: "Confirmed" as const,
          quote: suggestion.evidence,
          reason: "Confirmed by client reply.",
        }
      : finding
  );

  const confirmed = findings.filter(
    (finding) => finding.status === "Confirmed"
  ).length;

  const unclear = findings.filter(
    (finding) => finding.status === "Unclear"
  ).length;

  const missing = findings.filter(
    (finding) => finding.status === "Missing"
  ).length;

  const clarity = findings.length
    ? Math.round((confirmed / findings.length) * 100)
    : 0;

  const updated: Analysis = {
    ...analysis,
    findings,
    confirmed,
    unclear,
    missing,
    clarity,
    questions: findings
      .filter((finding) => finding.status !== "Confirmed")
      .map((finding) => finding.question)
      .slice(0, 7),
  };

  setAnalysis(updated);
  setBrief(createBrief(updated));

  setReplySuggestions((prev) =>
    prev.filter((item) => item.fieldId !== suggestion.fieldId)
  );
}

  function loadExample(example: typeof examples[number]) {
    setRequest(example.text);
    setSelectedType(example.type);
    setAnalysis(null);
    setActiveTab("overview");
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("manual");
    }
  }

  

async function downloadBriefPDF() {  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });
  const fontResponse = await fetch("/fonts/NotoSans-VariableFont_wdth,wght.ttf");

if (!fontResponse.ok) {
  alert("Font file not found. Please check public/fonts.");
  return;
}

const fontBuffer = await fontResponse.arrayBuffer();
const fontBytes = new Uint8Array(fontBuffer);
let fontBinary = "";

for (let i = 0; i < fontBytes.length; i++) {
  fontBinary += String.fromCharCode(fontBytes[i]);
}

const fontBase64 = btoa(fontBinary);

doc.addFileToVFS("NotoSans.ttf", fontBase64);
doc.addFont("NotoSans.ttf", "NotoSans", "normal");
doc.setFont("NotoSans", "normal");

  const margin = 18;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
const matchingExample = examples.find(
  (example) => example.text === request
);

const suggestedProjectName =
  matchingExample?.label ||
  (() => {
    const text = request.toLowerCase();

    const patterns = [
  // Healthcare
  { pattern: /hospital|clinic|doctor|patient|appointment/, name: "Hospital Appointment App" },
  { pattern: /pharmacy|medicine delivery|medical store/, name: "Pharmacy Management App" },
  { pattern: /telemedicine|online consultation|video consultation/, name: "Telemedicine App" },

  // Education
  { pattern: /college|student|attendance|classroom|school/, name: "Student Management App" },
  { pattern: /online learning|e-learning|course platform|lms/, name: "E-Learning Platform" },
  { pattern: /exam|quiz|assessment|test preparation/, name: "Online Examination System" },

  // Business and services
  { pattern: /restaurant|cafe|coffee shop|food ordering/, name: "Restaurant Website" },
  { pattern: /hotel|room booking|accommodation/, name: "Hotel Booking System" },
  { pattern: /travel|tourism|trip planner|tour package/, name: "Travel Booking App" },
  { pattern: /banking|bank account|money transfer/, name: "Banking App" },
  { pattern: /employee|payroll|human resources|hr management/, name: "Employee Management System" },
  { pattern: /inventory|stock management|warehouse/, name: "Inventory Management System" },
  { pattern: /real estate|property listing|house rental/, name: "Real Estate Platform" },

  // E-commerce
  { pattern: /bakery|baker|cake shop/, name: "Bakery Website" },
  { pattern: /online store|e-commerce|ecommerce|shopping cart/, name: "Online Store" },
  { pattern: /fashion|clothing|apparel/, name: "Fashion Store Website" },

  // Creative and design
  { pattern: /photography|photographer|photo studio/, name: "Photography Website" },
  { pattern: /skincare|skin care|organic beauty/, name: "Skincare Brand Design" },
  { pattern: /logo|brand identity|branding/, name: "Brand Identity Design" },
  { pattern: /poster|brochure|flyer/, name: "Graphic Design Project" },

  // Technology
  { pattern: /chatbot|customer support bot|virtual assistant/, name: "AI Chatbot" },
  { pattern: /portfolio|personal website|resume website/, name: "Portfolio Website" },
  { pattern: /weather forecast|weather prediction/, name: "Weather Forecast App" },
  { pattern: /electricity monitoring|energy monitoring|smart meter/, name: "Smart Energy Monitoring System" },
  { pattern: /task management|project management|to-do list/, name: "Task Management App" },
];

    const match = patterns.find(item => item.pattern.test(text));

    return match?.name || `${analysis?.projectType || "Project"} Project`;
  })();
 // Royal Indigo PDF Header
doc.setFillColor(67, 56, 120);
doc.rect(margin - 2, 10, maxWidth + 4, 25, "F");

// Main heading
doc.setFont("NotoSans", "normal");
doc.setFontSize(15);
doc.setTextColor(255, 255, 255);
doc.text("BRIEFREADY - PROJECT BRIEF", margin, 19);

// Project name
doc.setFontSize(10);
doc.setTextColor(218, 211, 248);
doc.text(
  `PROJECT NAME: ${projectName.trim() || suggestedProjectName}`,
  margin,
  28
);

// Reset body text colour
doc.setFont("NotoSans", "normal");
doc.setFontSize(10);
doc.setTextColor(48, 45, 61);

  // Royal Indigo section styling
const lines = doc.splitTextToSize(brief, maxWidth);
let y = 40;

lines.forEach((line: string) => {
  if (y > pageHeight - margin) {
    doc.addPage();
    y = margin;
  }

  const heading = line.trim().toUpperCase();

  const isSectionHeading =
    ["OVERVIEW", "CONFIRMED REQUIREMENTS", "PENDING DECISIONS", "NEXT STEP"].includes(heading) ||
    /^PROJECT BRIEF\s*[—-]/.test(heading);

  if (line.trim() === "") {
    y += 3;
    return;
  }

  if (isSectionHeading) {
    doc.setFillColor(238, 234, 249);
    doc.rect(margin - 1, y - 4.5, maxWidth + 2, 7, "F");

    doc.setFont("NotoSans", "normal");
    doc.setFontSize(10);
    doc.setTextColor(67, 56, 120);
    doc.text(line, margin, y);

    y += 8;
  } else {
    doc.setFont("NotoSans", "normal");
    doc.setFontSize(10);
    doc.setTextColor(48, 45, 61);
    doc.text(line, margin, y);

    y += 6;
  }
});

const fileName = (projectName.trim() || suggestedProjectName)
  .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
  .trim()
  .replace(/\s+/g, "-");

doc.save(`${fileName || "Project-Brief"}.pdf`);}
async function handleSignOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Unable to sign out: " + error.message);
  }
}

async function handleDeleteAccount() {
  const confirmed = window.confirm(
    "Are you sure you want to permanently delete your account and all saved projects? This cannot be undone."
  );

  if (!confirmed) return;

  const { error } = await supabase.functions.invoke("delete-account", {
    method: "POST",
  });

  if (error) {
    alert("Unable to delete account: " + error.message);
    return;
  }

  await supabase.auth.signOut({ scope: "local" });

  alert("Your account and saved projects have been deleted.");
}

 
function reset() {
  setCurrentProjectId(null);
  setProjectName("");
  setAnalysis(null);
  setRequest("");
  setBrief("");
  setClientReply("");
  setReplySuggestions([]);
  setRejectedSuggestions([]);
  setSelectedType("Auto");
  setActiveTab("overview");
  setShowAll(false);
}


  const questionsText = analysis?.questions.map((q, i) => `${i + 1}. ${tone === "Friendly" ? q : formalQuestion(q)}`).join("\n") ?? "";

    if (authLoading) {
    return <div className="auth-container">Loading BriefReady...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="app-shell" style={{ zoom: uiScale }}>
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><span/><span/><span/></div>
          <div><div className="brand-name">brief<span>ready</span><sup>®</sup></div><div className="brand-tag">THE CLARITY WORKSPACE</div></div>
        </div>
        <div className="side-rule" />
        <div className="workspace-label">WORKSPACE</div>
        <div className="saved-projects-section">
  <div className="workspace-label">MY PROJECTS</div>

  <div className="saved-projects-list">
    {savedProjects.length === 0 ? (
      <p className="edit-hint">No saved projects yet.</p>
    ) : (
      savedProjects.map((project) => (
        <div key={project.id} className="saved-project-item">
          <button
            className="side-link"
            onClick={() => openProject(project.id)}
            title={project.title}
          >
            <FileText size={17} />
            <span>{project.title}</span>
          </button>

          <button
            className="delete-project-btn"
            onClick={() => deleteProject(project.id)}
            title="Delete project"
            aria-label={`Delete ${project.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))
    )}
  </div>
</div>
        <button className={`side-link ${activeTab === "overview" || activeTab === "annotated" ? "active" : ""}`} onClick={() => setActiveTab("overview")}><ScanSearch size={17}/> Request review <span className="side-dot"/></button>
        <button className={`side-link ${activeTab === "brief" ? "active" : ""}`} onClick={() => setActiveTab("brief")}><FileText size={17}/> Brief builder</button>
        <button className={`side-link ${activeTab === "questions" ? "active" : ""}`} onClick={() => setActiveTab("questions")}><MessageCircle size={17}/> Client questions</button>
        <button className="side-link" onClick={handleSignOut}>
  <LogOut size={17} /> Sign Out
</button>
<button className="side-link" onClick={handleDeleteAccount}>
  <Trash2 size={17} /> Delete Account
</button>
        <div className="side-bottom">
          <div className="privacy-card">
            <ShieldCheck size={18}/>
            <div>
              <strong>Private by design</strong>
              <p>Your request stays in this browser session. No account needed.</p>
              </div>
              </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <b>{activeLabel}</b></div>
          <div className="top-actions">
            <button className="side-link save-project-btn" onClick={saveProject}>
  <FileCheck2 size={17} /> Save Project
</button>
          <div className="text-size-controls">
  <button
    type="button"
    title="Decrease text size"
    onClick={() => setUiScale((size) => Math.max(0.8, +(size - 0.1).toFixed(1)))}
  >
    A−
  </button>

  <button
    type="button"
    title="Increase text size"
    onClick={() => setUiScale((size) => Math.min(1.3, +(size + 0.1).toFixed(1)))}
  >
    A+
  </button>
</div><span className="local-indicator"><i/> LOCAL ANALYSIS</span><button className="icon-button" title="Start over" onClick={reset}><RotateCcw size={17}/></button></div>
        </header>

        <div className="content-wrap">
          <section className="hero-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line"/> CLARITY BEFORE COMMITMENT</div>
              <h1>Good work starts<br/><em>with clear requirements.</em></h1>
              <p className="hero-copy">Turn a scattered client request into a brief your team can actually build from. No guesswork. No silent assumptions.</p>
            </div>

<button
  type="button"
  className="hero-stamp"
  onClick={() => setShowEvidence(!showEvidence)}
  aria-expanded={showEvidence}
>
  <div className="stamp-icon">
    <Fingerprint size={23}/>
  </div>
  <div>
    <b>Evidence-led review</b>
    <span>
      Every finding points back
      <br/>
      to the client's words.
    </span>
  </div>
  <ArrowUpRight size={18}/>
</button>
{showEvidence && (
  <div className="evidence-popup">
    <h3>How Evidence-led Review Works</h3>
    <p>
      BriefReady checks every project request against the client's
      original message.
    </p>

    <div>
      <strong>Confirmed</strong>
      <span>Requirements clearly stated by the client.</span>
    </div>

    <div>
      <strong>Unclear</strong>
      <span>Details that need further clarification.</span>
    </div>

    <div>
      <strong>Missing</strong>
      <span>Important information not provided by the client.</span>
    </div>

    <button
      type="button"
      onClick={() => setShowEvidence(false)}
    >
      Close
    </button>
  </div>
)}
          </section>

          <section className="work-grid">
            <div className="input-panel panel">
              <div className="panel-heading"><div><span className="step-index">01</span><div><h2>Bring in the request</h2><p>Start with the message exactly as you received it.</p></div></div><span className="optional-tag">INPUT</span></div>
              <div className="field-label"><span>CLIENT MESSAGE</span><span className="char-count">{request.length} / 5,000</span></div>
              <textarea maxLength={5000} value={request} onChange={e => setRequest(e.target.value)} placeholder={'Paste an email, chat message or project note here...\n\nExample: “We need a website for our new studio...”'} />
              <div className="input-meta"><span><ShieldCheck size={14}/> Your text is not uploaded</span><span>{request.trim().split(/\s+/).filter(Boolean).length} words</span></div>
              <div className="input-options">
                <label htmlFor="project-type">PROJECT TYPE</label>
                <select id="project-type" value={selectedType} onChange={e => setSelectedType(e.target.value as ProjectType | "Auto")}>
                  <option value="Auto">Auto-detect project type</option>
                  {Object.keys(checklists).map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div className="example-head"><span>NEED A STARTING POINT?</span><span>TRY A SAMPLE <ArrowDownRight size={13}/></span></div>
              <div className="example-chips">{examples.map(example => <button key={example.label} onClick={() => loadExample(example)}>{example.label}<ArrowUpRight size={12}/></button>)}</div>
<button
  className="analyze-button"
  onClick={runAnalysis}
  disabled={request.trim().length < 12 || isAnalyzing}
>
  <span>
    {isAnalyzing ? (
      <LoaderCircle size={17} className="loading-spinner" />
    ) : (
      <WandSparkles size={17} />
    )}
  </span>
  {isAnalyzing ? "Analysing..." : "Analyse this request"}
  {!isAnalyzing && <ArrowRight size={17} />}
</button>              <div className="button-note"><span/> Runs locally · No API key required</div>
            </div>

            <div className={`results-panel panel ${analysis ? "has-results" : ""}`}>
              {showSuccess && (
  <div className="success-message">
<Check size={18} />   
 <span>Analysis Complete!</span>
  </div>
)}
              {!analysis ? <div className="empty-state">
                <div className="orbit-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><ScanSearch size={30}/></div><span className="orbit-node node-a"/><span className="orbit-node node-b"/><span className="orbit-node node-c"/></div>
                <div className="empty-kicker">YOUR REVIEW WILL APPEAR HERE</div>
                <h2>Make the unknown<br/><em>visible.</em></h2>
                <p>Analyse a request to see what is stated, what is fuzzy and what still needs a decision.</p>
                <div className="empty-legend"><span><i className="legend-green"/> Confirmed</span><span><i className="legend-amber"/> Unclear</span><span><i className="legend-red"/> Missing</span></div>
                <div className="empty-foot"><Lightbulb size={15}/> A good brief doesn't fill gaps. It makes them impossible to miss.</div>
              </div> : <div className="result-content">
                <div className="result-title-row"><div><div className="result-kicker"><span className="live-dot"/> REVIEW COMPLETE</div><h2>Here's what we <em>know.</em></h2><p>Detected as <b>{analysis.projectType}</b> · {analysis.findings.length} checklist points reviewed</p></div><button className="small-outline" onClick={reset}><RotateCcw size={14}/> New review</button></div>
                <div className="score-strip"><div className="score-main"><div className="score-number">{confirmedPercent}<small>%</small></div><div><b>Clarity score</b><span>Share of checklist fields confirmed</span></div></div><div className="score-breakdown"><div><i className="legend-green"/><b>{analysis.confirmed}</b><span>Confirmed</span></div><div><i className="legend-amber"/><b>{analysis.unclear}</b><span>Unclear</span></div><div><i className="legend-red"/><b>{analysis.missing}</b><span>Missing</span></div></div></div>
                
<div className="tabs">
  <button
    className={`tab-review ${activeTab === "overview" ? "selected" : ""}`}
    onClick={() => setActiveTab("overview")}
  >
    Review <span>{analysis.findings.length}</span>
  </button>

  <button
    className={`tab-map ${activeTab === "annotated" ? "selected" : ""}`}
    onClick={() => setActiveTab("annotated")}
  >
    Message Map
  </button>

  <button
    className={`tab-brief ${activeTab === "brief" ? "selected" : ""}`}
    onClick={() => setActiveTab("brief")}
  >
    Draft Brief
  </button>

  <button
    className={`tab-questions ${activeTab === "questions" ? "selected" : ""}`}
    onClick={() => setActiveTab("questions")}
  >
    Questions <span>{analysis.questions.length}</span>
  </button>

  <button
    className={`tab-reply ${activeTab === "reply" ? "selected" : ""}`}
    onClick={() => setActiveTab("reply")}
  >
    Client Reply
  </button>

  <button
    className={`tab-deadline ${activeTab === "deadline" ? "selected" : ""}`}
    onClick={() => setActiveTab("deadline")}
  >
    Deadline Check
  </button>
</div>

                {activeTab === "overview" && <div className="findings-list">
                  <div className="findings-toolbar"><span>REQUIREMENT MAP</span><button onClick={() => setShowAll(!showAll)}>{showAll ? "Show priority only" : "Show all fields"} <ChevronDown size={13}/></button></div>
                  {(showAll ? analysis.findings : analysis.findings.slice(0, 7)).map((finding, index) => <FindingCard key={finding.id} finding={finding} index={index}/>)}
                  {!showAll && analysis.findings.length > 7 && <button className="view-all" onClick={() => setShowAll(true)}>View all {analysis.findings.length} checklist fields <ArrowRight size={14}/></button>}
                </div>}
                {activeTab === "annotated" && <AnnotatedMessage request={request} findings={analysis.findings}/>}
                {activeTab === "reply" && (
  <div className="reply-panel">
    <div className="editor-head">
      <div>
        <FileCheck2 size={16}/>
        <b>Process Client Reply</b>
      </div>
      <span>REVIEW CLIENT ANSWERS</span>
    </div>

    <p className="edit-hint">
      Paste your client's response to identify answers to previously missing or unclear requirements.
    </p>

    <textarea
      aria-label="Client reply"
      value={clientReply}
      onChange={(e) => setClientReply(e.target.value)}
      placeholder="Paste your client's reply here..."
    />

    <button
      className="small-solid"
      onClick={processClientReply}
      disabled={!clientReply.trim()}
    >
      <ScanSearch size={14}/> Analyse Client Reply
    </button>

    {replySuggestions.length > 0 && (
      <div className="findings-list">
        <h3>Suggested requirement updates</h3>
        <p className="edit-hint">
          Review each suggestion. Nothing changes until you approve it.
        </p>

        {replySuggestions.map((suggestion) => (
          <div className="finding-card" key={suggestion.fieldId}>
            <b>{suggestion.label}</b>
            <p>Client's answer: "{suggestion.evidence}"</p>
            <div className="editor-actions">
              <button
                className="small-solid"
                onClick={() => approveReplySuggestion(suggestion)}
              >
                Approve
              </button>
              <button
                className="small-outline"
                onClick={() => {
                  setRejectedSuggestions((prev) => [...prev, suggestion.fieldId]);
                  setReplySuggestions((prev) =>
                    prev.filter((item) => item.fieldId !== suggestion.fieldId)
                  );
                }}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
        <div className="budget-check">
      <div className="editor-head">
        <div>
          <FileCheck2 size={16}/>
          <b>Budget & Feature Check</b>
        </div>
        <span>PROJECT COST REVIEW</span>
      </div>

      <p className="edit-hint">
        Enter the client's budget and your estimated project cost.
      </p>

      <label htmlFor="client-budget">CLIENT BUDGET (₹)</label>
      <input
        id="client-budget"
        type="number"
        min="1"
        value={clientBudget}
        onChange={(e) => setClientBudget(e.target.value)}
        placeholder="Example: 25000"
      />

      <label htmlFor="estimated-cost">ESTIMATED PROJECT COST (₹)</label>

<div className="feature-estimates">
  <h3>Feature Cost Breakdown</h3>
  <p className="edit-hint">
    Add each requested feature and enter your estimated cost.
  </p>

  <input
    type="text"
    value={newFeatureName}
    onChange={(e) => setNewFeatureName(e.target.value)}
    placeholder="Feature name (e.g. Login system)"
  />

  <input
    type="number"
    min="1"
    value={newFeatureCost}
    onChange={(e) => setNewFeatureCost(e.target.value)}
    placeholder="Estimated feature cost (₹)"
  />

  <button
    type="button"
    className="small-solid"
    onClick={addFeatureEstimate}
    disabled={!newFeatureName.trim() || !newFeatureCost.trim()}
  >
    Add Feature
  </button>

  {featureEstimates.map((feature) => (
    <div className="feature-estimate-row" key={feature.id}>
      <span>{feature.name}</span>
      <b>₹{Number(feature.cost).toLocaleString("en-IN")}</b>
      <button
        type="button"
        className="small-outline"
        onClick={() => removeFeatureEstimate(feature.id)}
      >
        Remove
      </button>
    </div>
  ))}

  {featureEstimates.length > 0 && (
    <div className="feature-total">
      Total feature estimate: ₹
      {featureEstimateTotal.toLocaleString("en-IN")}
    </div>
  )}
</div>

      <input
        id="estimated-cost"
        type="number"
        min="1"
        value={estimatedProjectCost}
        onChange={(e) => setEstimatedProjectCost(e.target.value)}
        placeholder="Enter your estimated cost"
      />

      {clientBudget.trim() &&
  (estimatedProjectCost.trim() || featureEstimates.length > 0) && (
    <div className="budget-result">
      {getBudgetStatus()}
    </div>
  )}
    </div>

    {replySuggestions.length === 0 && clientReply.trim() && (
      <p className="edit-hint">
        No suggestions yet. Analyse the reply to check for matching answers.
      </p>
    )}
  </div>
)}

{activeTab === "deadline" && (
  <div className="reply-panel">
    <div className="editor-head">
      <div>
        <FileCheck2 size={16}/>
        <b>Deadline Feasibility Check</b>
      </div>
      <span>DELIVERY PLANNING</span>
    </div>

    <p className="edit-hint">
      Estimate feature effort and check whether your project can be completed before the deadline.
    </p>

    <label htmlFor="project-deadline">PROJECT DEADLINE</label>
    <input
      id="project-deadline"
      type="date"
      value={deadline}
      onChange={(e) => setDeadline(e.target.value)}
    />

    <label htmlFor="daily-hours">AVAILABLE WORKING HOURS PER DAY</label>
    <input
      id="daily-hours"
      type="number"
      min="1"
      max="24"
      value={dailyWorkingHours}
      onChange={(e) => setDailyWorkingHours(e.target.value)}
    />
<label htmlFor="working-days">WORKING DAYS PER WEEK</label>
<select
  id="working-days"
  value={workingDaysPerWeek}
  onChange={(e) => setWorkingDaysPerWeek(e.target.value)}
>
  <option value="5">5 days (Monday–Friday)</option>
  <option value="6">6 days (Monday–Saturday)</option>
  <option value="7">7 days (Every day)</option>
</select>
    <div className="budget-check">
      <div className="editor-head">
        <div>
          <FileCheck2 size={16}/>
          <b>Feature Effort Breakdown</b>
        </div>
        <span>EFFORT ESTIMATION</span>
      </div>

      <input
        type="text"
        value={newDeadlineFeature}
        onChange={(e) => setNewDeadlineFeature(e.target.value)}
        placeholder="Feature name (e.g. Login system)"
      />

      <label>FEATURE DIFFICULTY</label>
      <select
        value={newFeatureDifficulty}
        onChange={(e) =>
          setNewFeatureDifficulty(
            e.target.value as "Easy" | "Medium" | "Hard"
          )
        }
      >
        <option value="Easy">Easy</option>
        <option value="Medium">Medium</option>
        <option value="Hard">Hard</option>
      </select>

      <label>ESTIMATED EFFORT (HOURS)</label>
      <input
        type="number"
        min="1"
        value={newFeatureHours}
        onChange={(e) => setNewFeatureHours(e.target.value)}
        placeholder="Example: 10"
      />

      <button
        type="button"
        className="small-solid"
        onClick={addDeadlineFeature}
        disabled={!newDeadlineFeature.trim() || !newFeatureHours.trim()}
      >
        Add Feature
      </button>

      {deadlineFeatures.map((feature) => (
        <div className="feature-estimate-row" key={feature.id}>
          <span>
            {feature.name} · {feature.difficulty}
          </span>
          <b>{feature.hours} hrs</b>
          <button
            type="button"
            className="small-outline"
            onClick={() => removeDeadlineFeature(feature.id)}
          >
            Remove
          </button>
        </div>
      ))}

      <div className="feature-total">
        Total estimated effort: {totalEffortHours} hours
      </div>
    </div>

    <div
  className={`budget-result ${
    getDeadlineStatus().startsWith("Achievable")
      ? "deadline-achievable"
      : getDeadlineStatus().startsWith("Tight")
      ? "deadline-tight"
      : getDeadlineStatus().startsWith("Not realistic")
      ? "deadline-unrealistic"
      : ""
  }`}
>
  <b>Deadline Assessment</b>
  <p>{getDeadlineStatus()}</p>
</div>

    {deadline && deadlineFeatures.length > 0 && (
      <p className="edit-hint">
        This estimate assumes you can work every day until the deadline.
        Actual availability may vary.
      </p>
    )}
  </div>
)}

                {activeTab === "brief" && <div className="brief-editor">
                  <div className="project-name-field">
  <label htmlFor="project-name">PROJECT NAME</label>
  <input
    id="project-name"
    type="text"
    value={projectName}
    onChange={(e) => setProjectName(e.target.value)}
    placeholder="Enter your project name"
  />
</div><div className="editor-head"><div><FileCheck2 size={16}/><b>Editable project brief</b></div><span>DRAFT · REVIEW BEFORE SENDING</span></div><p className="edit-hint">Click anywhere in the document below to change the wording. Your edits are included when you copy or download it.</p><textarea aria-label="Editable project brief" value={brief} onChange={e => setBrief(e.target.value)} /><div className="editor-actions"><button className="small-outline" onClick={() => copyText(brief, "brief")}>{copied === "brief" ? <Check size={14}/> : <Copy size={14}/>} {copied === "brief" ? "Copied" : "Copy brief"}</button><button className="small-solid" onClick={downloadBriefPDF}>
  <FileText size={14}/> Download PDF
</button></div></div>}
                {activeTab === "questions" && <div className="questions-view"><div className="question-intro"><div><MessageCircle size={17}/><b>Ready for the client</b></div><p>Prioritised questions based on unresolved checklist items. Review and edit the wording before sending.</p></div><div className="tone-switch"><span>MESSAGE TONE</span><button className={tone === "Friendly" ? "on" : ""} onClick={() => setTone("Friendly")}>Friendly</button><button className={tone === "Formal" ? "on" : ""} onClick={() => setTone("Formal")}>Formal</button></div><ol>{analysis.questions.map((q, i) => <li key={`${i}-${q}`}><span>{String(i + 1).padStart(2, "0")}</span><p>{tone === "Friendly" ? q : formalQuestion(q)}</p></li>)}</ol><button className="small-solid copy-questions" onClick={() => copyText(questionsText, "questions")}>{copied === "questions" ? <Check size={14}/> : <Copy size={14}/>} {copied === "questions" ? "Copied questions" : "Copy question pack"}</button></div>}
                <div className="result-footnote"><ShieldCheck size={14}/> Confirmed items are matched to the original text. Review all results before sharing.</div>
              </div>}
            </div>
          </section>

          <section className="bottom-strip">
            <div className="bottom-note"><div className="bottom-icon"><BookOpen size={17}/></div><div><b>Built to ask, not assume.</b><span>BriefReady keeps client decisions separate from suggestions.</span></div></div>
            <div className="bottom-stats"><div><strong>06</strong><span>Project types</span></div><div><strong>03</strong><span>Clarity states</span></div><div><strong>00</strong><span>Assumptions added</span></div></div>
          </section>
          <footer><span>BRIEFREADY <i>©</i> 2026 · THINK TOGETHER</span><span>READ THE REQUEST. SEE THE GAPS. ASK THE RIGHT QUESTIONS.</span></footer>
        </div>
      </main>
    </div>
  );
}

function FindingCard({ finding, index }: { finding: Finding; index: number }) {
  return <div className={`finding-card ${statusClass[finding.status]}`}>
    <div className="finding-marker">{String(index + 1).padStart(2, "0")}</div>
    <div className="finding-main"><div className="finding-head"><b>{finding.label}</b><span className={`status-pill ${statusClass[finding.status]}`}>{finding.status}</span></div>
      {finding.quote ? <div className="quote-line">“{finding.quote}”</div> : <div className="no-quote">No matching detail found in the request</div>}
      <p>{finding.reason}</p>
    </div>
  </div>;
}

function AnnotatedMessage({ request, findings }: { request: string; findings: Finding[] }) {
  const marks = findings.flatMap(f => {
    if (!f.quote) return [];
    const start = request.toLowerCase().indexOf(f.quote.toLowerCase());
    return start < 0 ? [] : [{ start, end: start + f.quote.length, status: f.status, label: f.label }];
  }).sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const segments: { text: string; status?: Status; label?: string }[] = [];
  let cursor = 0;
  for (const mark of marks) {
    if (mark.start < cursor) continue;
    if (mark.start > cursor) segments.push({ text: request.slice(cursor, mark.start) });
    segments.push({ text: request.slice(mark.start, mark.end), status: mark.status, label: mark.label });
    cursor = mark.end;
  }
  if (cursor < request.length) segments.push({ text: request.slice(cursor) });
  return <div className="annotated-view"><div className="annotation-head"><div><Fingerprint size={17}/><b>Original message, annotated</b></div><span>HIGHLIGHTS COME FROM MATCHED WORDING</span></div><div className="annotation-legend"><span><i className="legend-green"/> Confirmed</span><span><i className="legend-amber"/> Unclear</span><span><i className="legend-red"/> Missing details appear in the review</span></div><div className="annotated-text">{segments.map((segment, i) => segment.status ? <mark key={i} className={`mark-${statusClass[segment.status]}`} title={`${segment.label}: ${segment.status}`}>{segment.text}</mark> : <span key={i}>{segment.text}</span>)}</div><p className="annotation-note">A missing item has no matching phrase to highlight. Open the Review tab to see those gaps and why they matter.</p></div>;
}

export default App;
