/** Sends a lead, except inside the admin preview, where the form only acts as if it did. */
export const post: typeof fetch = (url, options) =>
  document.documentElement.dataset.draft
    ? Promise.resolve(Response.json({ success: true }))
    : fetch(url, options);
