const CASE: Record<string, string> = {
  "SOCIAL MEDIA": "Social media",
  "DESIGN & BRANDING": "Design & branding",
  "WEB DEVELOPMENT": "Web development",
  ALL: "Bombay",
};
export const topic = (c: string) =>
  CASE[c] || c.charAt(0) + c.slice(1).toLowerCase();
export const day = (iso: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "";
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
