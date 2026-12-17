export type ProjectType = "Website" | "App" | "Design" | "Online store" | "Content" | "Other";
export type ChecklistField = { id: string; label: string; group: string; patterns: RegExp[]; required: boolean; question: string };

const make = (id: string, label: string, group: string, patterns: string[], question: string, required = true): ChecklistField => ({
  id, label, group, patterns: patterns.map(p => new RegExp(p, "i")), required, question
});

export const checklists: Record<ProjectType, ChecklistField[]> = {
  Website: [
    make("deliverable","Website deliverable","Scope",[String.raw`(?:website|web site|landing page|webpage|site)`],"What type of website or pages do you need?"),
    make("pages","Number of pages","Scope",[String.raw`\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+pages?\b`,String.raw`\b(?:home|about|contact|services|pricing)\s+pages?\b`],"How many pages should the website contain?"),
    make("features","Required features","Functionality",[String.raw`\b(?:booking|appointment|contact form|search|login|sign.?up|dashboard|gallery|chat|payment|map|newsletter|blog)\b`],"Which features must the website include?"),
    make("design","Visual direction","Design",[String.raw`\b(?:modern|minimal|simple|clean|elegant|bold|playful|professional|premium|colourful|colorful|dark|light)\b`],"Can you share a reference or describe the visual style you have in mind?"),
    make("content","Content responsibility","Content",[String.raw`(?:we will provide|we'll provide|client will provide|i will provide|provide the (?:text|copy|content|images|photos)|content is ready)`],"Who will write and supply the website text and images?"),
    make("deadline","Deadline","Timeline",[String.raw`\b(?:by|before|on)\s+(?:\w+\s+){0,3}(?:20\d{2}|\d{1,2}(?:st|nd|rd|th)?)\b`,String.raw`\b(?:within \d+ (?:days?|weeks?)|in \d+ (?:days?|weeks?))\b`,String.raw`\b(?:next week|next month|tomorrow|today|ASAP|soon|quickly)\b`],"What is the exact launch or delivery date?"),
make("budget","Budget","Commercial",[String.raw`(?:budget\s*(?:is|of|:)?\s*(?:₹|rs\.?|inr|\$|usd|€)?\s*\d[\d,]*(?:\.\d{1,2})?|(?:₹|rs\.?|inr|\$|usd|€)\s*\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s*(?:rupees|rs\.?|inr|usd|dollars|euros))`],"What budget range have you allocated?"),    make("hosting","Domain and hosting","Technical",[String.raw`\b(?:hosting|domain|server|deployment|deploy|vercel|netlify)\b`],"Do you already have a domain and hosting, or should these be arranged?"),
    make("revisions","Revision expectations","Delivery",[String.raw`\b\d+\s+revisions?\b|\b(?:unlimited|two|three)\s+revisions?\b`],"How many revision rounds should be included?"),
    make("approval","Acceptance criteria","Delivery",[String.raw`\b(?:approved|sign.?off|acceptance criteria|definition of done|launch when|go live when)\b`],"What will make the website complete and approved?")
  ],
  
App: [
  make("deliverable","Application type","Scope",[String.raw`\b(?:mobile app|web app|android app|ios app|cross.?platform app)\b`],"Is this a mobile, web or cross-platform application?"),

  make("users","Target users","Users",[String.raw`\b(?:students|customers|employees|admins|administrators|teachers|patients|doctors|vendors|freelancers|parents|staff|clients)\b`],"Who will use the application?"),

  make("features","Core features","Functionality",[String.raw`\b(?:login|sign.?up|register|registration|dashboard|booking|book appointments?|appointment reminders?|reminders?|notifications?|attendance|available doctors|doctor availability|manage schedules|schedule management|manage users|manage appointments|admin|payment|chat|search|upload|tracking|report|profile|cart)\b`],"Which features are essential for the first version?"),

  make("platform","Target platform","Technical",[String.raw`\b(?:android|ios|web|browser|desktop|cross.?platform)\b`],"Which platforms and devices must be supported?"),

make("login_method","Login method","Authentication",[String.raw`\blogin\b.{0,40}\b(?:college id|student id)\b.{0,30}\bpassword\b`],"How should users log in?"),
  make("attendance_method","Attendance method","Functionality",[String.raw`\b(?:teachers?|faculty|students?)\s+(?:will\s+)?(?:mark|record|take|update)\s+attendance\b|\battendance\s+(?:marked|recorded|taken)\s+by\s+(?:teachers?|faculty|students?)\b`],"Who will mark and manage attendance?"),

make("notification_rule","Notification conditions","Notifications",[String.raw`\bnotifications?\s+when\s+attendance\s+is\s+below\s+\d{1,3}\s*%`],"When should notifications be sent?"),
make("dashboard_details","Dashboard information","Functionality",[String.raw`\bdashboard\s+should\s+show\s+attendance\s+percentage\s+and\s+subject.wise\s+attendance\b`],"What information should the dashboard display?"),
  make("design","Visual direction","Design",[String.raw`\b(?:modern|minimal|simple|clean|elegant|bold|professional|premium|user.friendly)\b`],"Do you have design references or brand guidelines?"),

  make("content","Content responsibility","Content",[String.raw`(?:we will provide|we'll provide|client will provide|i will provide|provide the content|content is ready)`],"Who will provide the text, images and other content?"),

make("deadline","Deadline","Timeline",[String.raw`\bdeadline\s+(?:is|:)\s+\d{1,2}\s+[a-z]+\s+20\d{2}\b|\b(?:by|before|on)\s+\d{1,2}\s+[a-z]+\s+20\d{2}\b`,String.raw`\b(?:within \d+ (?:days?|weeks?)|next week|next month|ASAP|soon|quickly)\b`],"What is the exact target date?"),
  make("budget","Budget","Commercial",[String.raw`(?:budget\s*(?:is|of|:)?\s*(?:₹|rs\.?|inr|\$|usd|€)?\s*\d[\d,]*(?:\.\d{1,2})?|(?:₹|rs\.?|inr|\$|usd|€)\s*\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s*(?:rupees|rs\.?|inr|usd|dollars|euros))`],"What budget is available for development?"),

  make("integrations","External integrations","Technical",[String.raw`\b(?:api|payment gateway|maps|google login|whatsapp|third.party|integration)\b`],"Are any third-party services or integrations required?"),

  make("approval","Acceptance criteria","Delivery",[String.raw`\b(?:acceptance criteria|definition of done|approved|sign.?off)\b`],"What should be true for the app to be considered complete?")
],

  Design: [
    make("deliverable","Design deliverable","Scope",[String.raw`\b(?:logo|brand identity|poster|brochure|flyer|banner|social media|mockup|ui|ux|design)\b`],"Which exact design assets or screens are required?"),
    make("quantity","Number of assets","Scope",[String.raw`\b\d+\s+(?:designs?|screens?|posts?|banners?|pages?|concepts?)\b`],"How many final assets or variations are needed?"),
    make("brand","Brand assets","Inputs",[String.raw`\b(?:logo|brand guide|brand guidelines|colour palette|color palette|font|typography)\b`],"Can you provide existing brand assets and guidelines?"),
    make("style","Visual direction","Design",[String.raw`\b(?:modern|minimal|simple|clean|elegant|bold|playful|premium|vibrant)\b`],"What visual references define the style you want?"),
    make("content","Content responsibility","Content",[String.raw`(?:we will provide|we'll provide|client will provide|i will provide|provide the text|content is ready)`],"Who supplies the copy, images and other assets?"),
    make("formats","Output formats","Delivery",[String.raw`\b(?:png|jpg|jpeg|svg|pdf|figma|source file|editable file)\b`],"Which file formats and editable source files do you need?"),
    make("deadline","Deadline","Timeline",[String.raw`\b(?:by|before|on)\s+(?:\w+\s+){0,3}(?:20\d{2}|\d{1,2}(?:st|nd|rd|th)?)\b`,String.raw`\b(?:next week|next month|ASAP|soon|quickly)\b`],"What is the exact delivery date?"),
make("budget","Budget","Commercial",[String.raw`(?:budget\s*(?:is|of|:)?\s*(?:₹|rs\.?|inr|\$|usd|€)?\s*\d[\d,]*(?:\.\d{1,2})?|(?:₹|rs\.?|inr|\$|usd|€)\s*\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s*(?:rupees|rs\.?|inr|usd|dollars|euros))`],"What is the budget range?"),    make("revisions","Revision expectations","Delivery",[String.raw`\b\d+\s+revisions?\b|\b(?:unlimited|two|three)\s+revisions?\b`],"How many revision rounds are included?")
  ],
  "Online store": [
    make("deliverable","Store platform","Scope",[String.raw`\b(?:online store|e.?commerce|shop|store|website)\b`],"Is this a new online store or an addition to an existing one?"),
    make("products","Product catalogue","Catalogue",[String.raw`\b\d+\s+(?:products?|items?|skus?)\b|\b(?:product catalogue|inventory)\b`],"How many products and product variations will be listed?"),
    make("payments","Payment methods","Checkout",[String.raw`\b(?:payment|upi|credit card|debit card|razorpay|stripe|cod|cash on delivery)\b`],"Which payment methods should customers be able to use?"),
    make("shipping","Shipping and delivery","Operations",[String.raw`\b(?:shipping|delivery|courier|pickup|pick.?up|fulfilment|fulfillment)\b`],"Which delivery areas and shipping rules should apply?"),
    make("features","Store features","Functionality",[String.raw`\b(?:cart|wishlist|coupon|discount|search|filter|tracking|reviews|returns)\b`],"Which shopping and account features are essential?"),
    make("content","Content responsibility","Content",[String.raw`(?:we will provide|we'll provide|client will provide|i will provide|product photos|product descriptions)`],"Who will provide product photos, descriptions and prices?"),
    make("deadline","Deadline","Timeline",[String.raw`\b(?:by|before|on)\s+(?:\w+\s+){0,3}(?:20\d{2}|\d{1,2}(?:st|nd|rd|th)?)\b`,String.raw`\b(?:next week|next month|ASAP|soon|quickly)\b`],"What is the exact launch date?"),
make("budget","Budget","Commercial",[String.raw`(?:budget\s*(?:is|of|:)?\s*(?:₹|rs\.?|inr|\$|usd|€)?\s*\d[\d,]*(?:\.\d{1,2})?|(?:₹|rs\.?|inr|\$|usd|€)\s*\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s*(?:rupees|rs\.?|inr|usd|dollars|euros))`],"What is the project budget?"),    make("platform","Store platform","Technical",[String.raw`\b(?:shopify|woocommerce|wordpress|custom build)\b`],"Do you have a preferred e-commerce platform?")
  ],
  Content: [
    make("deliverable","Content deliverable","Scope",[String.raw`\b(?:blog|article|copywriting|social media|newsletter|script|content|caption|website copy)\b`],"What content formats do you need?"),
    make("quantity","Quantity and length","Scope",[String.raw`\b\d+\s+(?:articles?|blogs?|posts?|captions?|scripts?|words?)\b`],"How many pieces and what length should each be?"),
    make("audience","Target audience","Audience",[String.raw`\b(?:for|targeting)\s+(?:students|founders|customers|parents|professionals|beginners|business owners)\b`],"Who is the intended audience?"),
    make("tone","Tone and style","Editorial",[String.raw`\b(?:friendly|formal|conversational|technical|professional|playful|persuasive|informative)\b`],"What tone and style should the content use?"),
    make("platform","Publishing platform","Distribution",[String.raw`\b(?:instagram|linkedin|website|blog|youtube|facebook|email|newsletter)\b`],"Where will this content be published?"),
    make("content","Source material","Inputs",[String.raw`\b(?:research|source material|references|brief|interview|notes|outline)\b`],"Will you provide source material, references or subject-matter input?"),
    make("deadline","Deadline","Timeline",[String.raw`\b(?:by|before|on)\s+(?:\w+\s+){0,3}(?:20\d{2}|\d{1,2}(?:st|nd|rd|th)?)\b`,String.raw`\b(?:next week|next month|ASAP|soon|quickly)\b`],"When is the first draft and final delivery due?"),
make("budget","Budget","Commercial",[String.raw`(?:budget\s*(?:is|of|:)?\s*(?:₹|rs\.?|inr|\$|usd|€)?\s*\d[\d,]*(?:\.\d{1,2})?|(?:₹|rs\.?|inr|\$|usd|€)\s*\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s*(?:rupees|rs\.?|inr|usd|dollars|euros))`],"What is the budget?")  ],
  Other: [
    make("deliverable","Main deliverable","Scope",[String.raw`\b(?:build|create|design|develop|prepare|make|deliver|produce)\b`],"What exact output or deliverable do you expect?"),
    make("features","Requirements or components","Scope",[String.raw`\b(?:include|must have|need|requires|with)\b`],"What must the deliverable include?"),
    make("audience","Intended users","Audience",[String.raw`\b(?:customers|students|employees|users|team|clients|public)\b`],"Who will use or receive the deliverable?"),
    make("content","Inputs and responsibility","Inputs",[String.raw`\b(?:we will provide|we'll provide|client will provide|i will provide|materials|content|assets)\b`],"Which inputs will you provide, and which should the team create?"),
    make("deadline","Deadline","Timeline",[String.raw`\b(?:by|before|on)\s+(?:\w+\s+){0,3}(?:20\d{2}|\d{1,2}(?:st|nd|rd|th)?)\b`,String.raw`\b(?:next week|next month|ASAP|soon|quickly)\b`],"What is the exact deadline?"),
    make("budget","Budget","Commercial",[String.raw`(?:budget\s*(?:is|of|:)?\s*(?:₹|rs\.?|inr|\$|usd|€)?\s*\d[\d,]*(?:\.\d{1,2})?|(?:₹|rs\.?|inr|\$|usd|€)\s*\d[\d,]*(?:\.\d{1,2})?|\d[\d,]*(?:\.\d{1,2})?\s*(?:rupees|rs\.?|inr|usd|dollars|euros))`],"What budget range is available?"),
    make("approval","Acceptance criteria","Delivery",[String.raw`\b(?:acceptance criteria|definition of done|approved|sign.?off)\b`],"How will you decide that the work is complete?"),  ]
};

export const vagueTerms = [
  { word: "modern", why: "A subjective visual direction; no reference or design criteria are specified." },
  { word: "simple", why: "The expected level of complexity is not defined." },
  { word: "quickly", why: "No measurable delivery date is provided." },
  { word: "soon", why: "The timing is relative and needs an exact date." },
  { word: "ASAP", why: "Urgency is stated without a committed deadline." },
  { word: "flexible", why: "The acceptable range or boundary is not stated." },
  { word: "user-friendly", why: "The usability expectations and target users are not defined." },
  { word: "affordable", why: "No budget range or cost ceiling is provided." },
  { word: "high quality", why: "Quality criteria or acceptance conditions are not specified." },
  { word: "professional", why: "The desired style needs examples or brand guidance." },
  { word: "a few", why: "The quantity is not measurable." },
  { word: "later", why: "The timing or milestone is not defined." }
];
