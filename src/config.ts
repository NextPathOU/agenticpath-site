// Notes go to functions/api/note.ts, which runs on Cloudflare Pages. The full address
// keeps the form working wherever the site itself is hosted.
export const noteEndpoint = 'https://agenticpath-site.pages.dev/api/note';

// Shown only when a note could not be sent.
export const backupFormUrl =
  'https://docs.google.com/forms/d/e/1FAIpQLSd6_JaUBZmlDsEuRnHvLHHnYs9AA9WSED-D__tYVtDPusqkgg/viewform';

// GA4 Measurement ID, "G-…". If it is empty, agenticpath.net shows no banner and measures nothing.
export const measurementId = 'G-PHGNJG5QQS';
