import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), "config", ".env"),
  quiet: true,
});

const required = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value)
    throw new Error(
      `Missing ${name}. Add it to config/.env (see config/.env.example).`,
    );
  return value;
};

const text = (name: string, fallback: string): string =>
  process.env[name]?.trim() || fallback;
const number = (name: string, fallback: number): number => {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0)
    throw new Error(`${name} must be a non-negative number.`);
  return value;
};
const boolean = (name: string, fallback: boolean): boolean => {
  const raw = process.env[name]?.trim().toLowerCase();
  if (!raw) return fallback;
  if (!["true", "false"].includes(raw))
    throw new Error(`${name} must be true or false.`);
  return raw === "true";
};

const browser = text("BROWSER", "chromium");
if (!["chromium", "firefox", "webkit"].includes(browser))
  throw new Error("BROWSER must be chromium, firefox, or webkit.");

export const envConfig = {
  baseUrl: required("BASE_URL"),
  userEmail: required("USER_EMAIL"),
  userPassword: required("USER_PASSWORD"),
  journalName: required("JOURNAL_NAME"),
  articleType: text("ARTICLE_TYPE", "Article for Peer Review"),
  articleLanguage: text("ARTICLE_LANGUAGE", "English"),
  manuscriptFileName: required("MANUSCRIPT_FILE_NAME"),
  titlePageFileName: required("TITLE_PAGE_FILE_NAME"),
  authStateFile: text("AUTH_STATE_FILE", "reports/auth-state.json"),
  submissionStateFile: text(
    "SUBMISSION_STATE_FILE",
    "reports/submission-state.json",
  ),
  extractedTitle: required("EXTRACTED_TITLE"),
  validBoundaryTitle: required("VALID_BOUNDARY_TITLE"),
  invalidBoundaryTitle: required("INVALID_BOUNDARY_TITLE"),
  titleLengthError: required("TITLE_LENGTH_ERROR"),
  titleRequiredError: required("TITLE_REQUIRED_ERROR"),
  subtitle: required("SUBTITLE"),
  validBoundarySubtitle: required("VALID_BOUNDARY_SUBTITLE"),
  invalidBoundarySubtitle: required("INVALID_BOUNDARY_SUBTITLE"),
  finalSubtitle: required("FINAL_SUBTITLE"),
  subtitleLengthError: required("SUBTITLE_LENGTH_ERROR"),
  headless: boolean("HEADLESS", true),
  browser: browser as "chromium" | "firefox" | "webkit",
  viewport: {
    width: number("VIEWPORT_WIDTH", 1280),
    height: number("VIEWPORT_HEIGHT", 720),
  },
  defaultTimeout: number("DEFAULT_TIMEOUT_MS", 15000),
  scenarioTimeout: number("SCENARIO_TIMEOUT_MS", 120000),
  extractionTimeout: number("EXTRACTION_TIMEOUT_MS", 60000),
  slowMo: number("SLOW_MO_MS", 0),
} as const;
