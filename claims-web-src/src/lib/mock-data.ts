// Static mock data for the UI mock-ups. Mirrors the shapes in src/Claims.Api/Models.
// Nothing here is fetched; swap for real API calls later.

export type ClaimStage =
  | "Submitted"
  | "Checking"
  | "Investigating"
  | "AwaitingDecision"
  | "AwaitingDriverInfo"
  | "Approved"
  | "Rejected"
  | "Challenged"
  | "Paid"
  | "Closed";

export type CheckType =
  | "PolicyCover"
  | "MotHistory"
  | "DamageDescription"
  | "DuplicateDetection";

export type CheckOutcome = "Pending" | "Passed" | "NeedsLook" | "CouldNotComplete";

export type ActorType = "Driver" | "Handler" | "Admin" | "System" | "Investigator";

export interface CheckResult {
  type: CheckType;
  outcome: CheckOutcome;
  summary: string;
}

export interface Finding {
  text: string;
  evidence: string;
}

export interface ClaimSummary {
  claimNumber: string;
  driver: string;
  policyNumber: string;
  registration: string;
  accidentDate: string;
  submittedAt: string;
  stage: ClaimStage;
  flagged: boolean;
  waitingFor: string;
}

export const stageLabels: Record<ClaimStage, string> = {
  Submitted: "Submitted",
  Checking: "Checking",
  Investigating: "Under review",
  AwaitingDecision: "Awaiting decision",
  AwaitingDriverInfo: "Info requested",
  Approved: "Approved",
  Rejected: "Rejected",
  Challenged: "Challenged",
  Paid: "Paid",
  Closed: "Closed",
};

export const checkLabels: Record<CheckType, string> = {
  PolicyCover: "Policy cover",
  MotHistory: "MOT history",
  DamageDescription: "Damage from photos",
  DuplicateDetection: "Matches other claims",
};

/** The happy path a driver sees as a progress tracker. */
export const driverTimeline: { stage: ClaimStage; label: string }[] = [
  { stage: "Submitted", label: "Submitted" },
  { stage: "Checking", label: "Checks running" },
  { stage: "AwaitingDecision", label: "With a handler" },
  { stage: "Approved", label: "Decision made" },
  { stage: "Paid", label: "Paid" },
];

export const claims: ClaimSummary[] = [
  {
    claimNumber: "CLM-2026-004812",
    driver: "Sam Carter",
    policyNumber: "POL-88213",
    registration: "AB12 CDE",
    accidentDate: "2026-12-28",
    submittedAt: "2026-12-28 14:02",
    stage: "AwaitingDecision",
    flagged: true,
    waitingFor: "3 days",
  },
  {
    claimNumber: "CLM-2026-004809",
    driver: "Priya Shah",
    policyNumber: "POL-10452",
    registration: "KP70 XYZ",
    accidentDate: "2026-12-27",
    submittedAt: "2026-12-27 09:41",
    stage: "AwaitingDecision",
    flagged: false,
    waitingFor: "4 days",
  },
  {
    claimNumber: "CLM-2026-004815",
    driver: "Tom Evans",
    policyNumber: "POL-55310",
    registration: "LD19 HJK",
    accidentDate: "2026-12-30",
    submittedAt: "2026-12-30 18:20",
    stage: "Investigating",
    flagged: true,
    waitingFor: "1 day",
  },
  {
    claimNumber: "CLM-2026-004817",
    driver: "Aisha Bello",
    policyNumber: "POL-77120",
    registration: "MW66 PLO",
    accidentDate: "2026-12-31",
    submittedAt: "2026-12-31 11:05",
    stage: "Checking",
    flagged: false,
    waitingFor: "6 hours",
  },
  {
    claimNumber: "CLM-2026-004790",
    driver: "Jon Hughes",
    policyNumber: "POL-31894",
    registration: "YT21 BNM",
    accidentDate: "2026-12-20",
    submittedAt: "2026-12-21 08:15",
    stage: "AwaitingDriverInfo",
    flagged: false,
    waitingFor: "10 days",
  },
  {
    claimNumber: "CLM-2026-004771",
    driver: "Sam Carter",
    policyNumber: "POL-88213",
    registration: "AB12 CDE",
    accidentDate: "2026-11-02",
    submittedAt: "2026-11-02 16:47",
    stage: "Paid",
    flagged: false,
    waitingFor: "-",
  },
];

/** The claim shown in detail on the driver and handler screens. */
export const selectedClaim = {
  ...claims[0],
  description:
    "Stopped at a red light on Station Road when the car behind drove into the back of mine. Rear bumper and boot lid are dented, one rear light is cracked.",
  photos: ["Rear bumper", "Boot lid", "Rear light", "Other car"],
  checks: [
    { type: "PolicyCover", outcome: "NeedsLook", summary: "Policy started 27 Dec 2026, one day before the accident." },
    { type: "MotHistory", outcome: "Passed", summary: "Make, model and colour match the MOT record. MOT valid until Aug 2027." },
    { type: "DamageDescription", outcome: "Passed", summary: "Rear impact damage to bumper, boot lid and near-side light cluster." },
    { type: "DuplicateDetection", outcome: "CouldNotComplete", summary: "Matching service timed out after 3 retries. Will try again." },
  ] satisfies CheckResult[],
  investigation: {
    status: "Finished",
    steps: "7 of 12 steps",
    cost: "£0.00 of £0.05",
    duration: "48s",
    summary:
      "The only warning sign is how new the policy is. The damage in the photos fits the description, and the car matches its MOT history. Nothing links this car or driver to past claims.",
    findings: [
      { text: "Policy bought one day before the accident.", evidence: "Policy POL-88213, start date" },
      { text: "Damage pattern fits a low-speed rear impact.", evidence: "Photos 1, 2 and 3" },
      { text: "No earlier claims on this registration in the last 3 years.", evidence: "Claims search, AB12 CDE" },
      { text: "Previous policy with another insurer ended 26 Dec 2026, so there is no gap in cover.", evidence: "Policy wording, section 2.1" },
    ] satisfies Finding[],
  },
};

export const auditLog: { at: string; actor: ActorType; who: string; action: string; claim: string }[] = [
  { at: "16:42:10", actor: "Handler", who: "R. Patel", action: "Asked driver for the other car's registration", claim: "CLM-2026-004790" },
  { at: "16:40:55", actor: "Investigator", who: "investigator-v3", action: "Report finished (7 steps)", claim: "CLM-2026-004812" },
  { at: "16:39:02", actor: "System", who: "worker-2", action: "Check MotHistory passed", claim: "CLM-2026-004817" },
  { at: "16:38:47", actor: "System", who: "worker-1", action: "Check DuplicateDetection failed, retry 3 of 5 in 80s", claim: "CLM-2026-004812" },
  { at: "16:35:12", actor: "Driver", who: "A. Bello", action: "Uploaded 3 photos", claim: "CLM-2026-004817" },
  { at: "16:31:30", actor: "Admin", who: "admin", action: "Restarted step PolicyCover", claim: "CLM-2026-004802" },
  { at: "16:30:01", actor: "System", who: "worker-3", action: "Payment sent, £1,240.00", claim: "CLM-2026-004771" },
];

export const workers = [
  { id: "worker-1", status: "Busy", job: "DuplicateDetection · CLM-2026-004812", heartbeat: "2s ago", processed: 184 },
  { id: "worker-2", status: "Busy", job: "MotHistory · CLM-2026-004817", heartbeat: "1s ago", processed: 201 },
  { id: "worker-3", status: "Idle", job: "-", heartbeat: "4s ago", processed: 176 },
  { id: "worker-4", status: "Unresponsive", job: "PolicyCover · CLM-2026-004802", heartbeat: "3m 12s ago", processed: 92 },
] as const;

export const stuckClaims = [
  { claimNumber: "CLM-2026-004802", step: "PolicyCover", stage: "Checking" as ClaimStage, since: "3m 12s", reason: "Worker stopped sending heartbeats", attempts: "1 of 5" },
  { claimNumber: "CLM-2026-004798", step: "DuplicateDetection", stage: "Checking" as ClaimStage, since: "42m", reason: "Matching service down, retries used up", attempts: "5 of 5" },
  { claimNumber: "CLM-2026-004756", step: "Payment", stage: "Approved" as ClaimStage, since: "2h 5m", reason: "Payment service returned 503", attempts: "5 of 5" },
];

export const serviceHealth = [
  { name: "MOT history API", status: "Up", latency: "310 ms", note: "412 of 1,000 daily lookups used" },
  { name: "AI model", status: "Up", latency: "1.8 s", note: "£0.41 of £5.00 monthly limit" },
  { name: "Claim matching", status: "Down", latency: "timeout", note: "Failing since 15:58" },
  { name: "Payments (fake)", status: "Degraded", latency: "2.4 s", note: "Some 503 replies" },
] as const;
