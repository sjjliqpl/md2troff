/** Supported options for the Markdown-to-troff converter */
export interface ConvertOptions {
  /** man section number (default: "1") */
  section?: string;
  /** date shown in the footer (default: current date ISO string) */
  date?: string;
  /** source/project name shown in the footer */
  source?: string;
  /** manual title shown in the header (e.g. "User Commands") */
  manual?: string;
}
