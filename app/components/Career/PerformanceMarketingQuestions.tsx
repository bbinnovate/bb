"use client";

// Extra screening questions shown only for Performance Marketing roles.

export const PM_EXPERIENCE_OPTIONS = [
  "Fresher",
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5+ years",
];

export const PM_PLATFORM_OPTIONS = ["Meta Ads", "Google Ads", "Others"];

export const PM_OBJECTIVE_OPTIONS = [
  "Conversions / Sales",
  "Lead Generation",
  "Brand Awareness / Reach",
  "App Installs",
  "Others",
];

export const PM_BUDGET_OPTIONS = [
  "Below ₹1 lakh",
  "₹1–5 lakh",
  "₹5–10 lakh",
  "₹10–50 lakh",
  "₹50 lakh+",
];

export type PMAnswers = {
  experience: string;
  platforms: string[];
  platformsOther: string;
  objectives: string[];
  objectivesOther: string;
  adBudget: string;
};

export type PMErrors = Partial<Record<keyof PMAnswers, string>>;

export const emptyPMAnswers: PMAnswers = {
  experience: "",
  platforms: [],
  platformsOther: "",
  objectives: [],
  objectivesOther: "",
  adBudget: "",
};

export const isPerformanceMarketingJob = (
  job?: { category?: string; title?: string } | null
) =>
  !!job &&
  (job.category === "performance" ||
    /performance\s+marketing/i.test(job.title ?? ""));

export const validatePMAnswers = (a: PMAnswers): PMErrors => {
  const e: PMErrors = {};
  if (!a.experience) e.experience = "Please select your experience";
  if (a.platforms.length === 0) e.platforms = "Please select at least one platform";
  if (a.platforms.includes("Others") && !a.platformsOther.trim())
    e.platformsOther = "Please specify the other platforms";
  if (a.objectives.length === 0)
    e.objectives = "Please select at least one objective";
  if (a.objectives.includes("Others") && !a.objectivesOther.trim())
    e.objectivesOther = "Please specify the other objectives";
  if (!a.adBudget) e.adBudget = "Please select a budget range";
  return e;
};

// Flatten "Others" + free text into readable lists for the API.
export const toPMPayload = (a: PMAnswers) => {
  const expand = (list: string[], other: string) =>
    list.map((v) => (v === "Others" ? `Others: ${other.trim()}` : v));
  return {
    experience: a.experience,
    platforms: expand(a.platforms, a.platformsOther),
    objectives: expand(a.objectives, a.objectivesOther),
    adBudget: a.adBudget,
  };
};

type Props = {
  value: PMAnswers;
  onChange: (next: PMAnswers) => void;
  errors: PMErrors;
  onClearError: (field: keyof PMAnswers) => void;
  heading: React.ReactNode;
};

const pill = (active: boolean) =>
  `border px-3 py-2 rounded-md text-sm text-center cursor-pointer transition-colors ${
    active
      ? "bg-[var(--color-highlight)] text-black border-[var(--color-highlight)]"
      : "text-white border-[var(--color-highlight)] hover:bg-[color-mix(in_srgb,var(--color-highlight)_10%,transparent)]"
  }`;

const ErrorText = ({ msg }: { msg?: string }) =>
  msg ? <p className="text-red-500 text-xs mt-1">{msg}</p> : null;

export default function PerformanceMarketingQuestions({
  value,
  onChange,
  errors,
  onClearError,
  heading,
}: Props) {
  const setSingle = (field: "experience" | "adBudget", opt: string) => {
    onChange({ ...value, [field]: opt });
    onClearError(field);
  };

  const toggleMulti = (field: "platforms" | "objectives", opt: string) => {
    const list = value[field];
    const next = list.includes(opt)
      ? list.filter((v) => v !== opt)
      : [...list, opt];
    onChange({ ...value, [field]: next });
    onClearError(field);
  };

  const setOther = (field: "platformsOther" | "objectivesOther", text: string) => {
    onChange({ ...value, [field]: text });
    onClearError(field);
  };

  const otherInput = (
    field: "platformsOther" | "objectivesOther",
    placeholder: string
  ) => (
    <div
      className={`mt-3 border-b ${
        errors[field] ? "border-red-500" : "border-[var(--color-highlight)]"
      }`}
    >
      <input
        type="text"
        value={value[field]}
        onChange={(e) => setOther(field, e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent white-text placeholder-gray-400 focus:outline-none small-placeholder py-1"
      />
    </div>
  );

  return (
    <div className="mb-5">
      {heading}

      {/* 1. Experience */}
      <div className="mb-8">
        <p className="white-text text-sm mb-3">
          How many years of experience do you have in Performance Marketing?
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PM_EXPERIENCE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={value.experience === opt}
              onClick={() => setSingle("experience", opt)}
              className={pill(value.experience === opt)}
            >
              {opt}
            </button>
          ))}
        </div>
        <ErrorText msg={errors.experience} />
      </div>

      {/* 2. Platforms */}
      <div className="mb-8">
        <p className="white-text text-sm mb-3">
          Which platforms have you worked on?{" "}
          <span className="text-gray-400">(select all that apply)</span>
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PM_PLATFORM_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={value.platforms.includes(opt)}
              onClick={() => toggleMulti("platforms", opt)}
              className={pill(value.platforms.includes(opt))}
            >
              {opt}
            </button>
          ))}
        </div>
        {value.platforms.includes("Others") &&
          otherInput("platformsOther", "Please specify other platforms")}
        <ErrorText msg={errors.platforms || errors.platformsOther} />
      </div>

      {/* 3. Objectives */}
      <div className="mb-8">
        <p className="white-text text-sm mb-3">
          Which campaign objectives have you worked on?{" "}
          <span className="text-gray-400">(select all that apply)</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PM_OBJECTIVE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={value.objectives.includes(opt)}
              onClick={() => toggleMulti("objectives", opt)}
              className={pill(value.objectives.includes(opt))}
            >
              {opt}
            </button>
          ))}
        </div>
        {value.objectives.includes("Others") &&
          otherInput("objectivesOther", "Please specify other objectives")}
        <ErrorText msg={errors.objectives || errors.objectivesOther} />
      </div>

      {/* 4. Budget */}
      <div className="mb-4">
        <p className="white-text text-sm mb-3">
          What is the highest monthly ad budget you have independently managed?
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PM_BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={value.adBudget === opt}
              onClick={() => setSingle("adBudget", opt)}
              className={pill(value.adBudget === opt)}
            >
              {opt}
            </button>
          ))}
        </div>
        <ErrorText msg={errors.adBudget} />
      </div>
    </div>
  );
}
