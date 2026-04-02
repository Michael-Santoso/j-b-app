import { buildHtmlSnapshot, extractJobSuggestionsFromDocument } from "@job-helper/shared";

export type CaptureDraft = {
  page: {
    url: string;
    title: string;
    htmlSnapshot: string;
    capturedAt: string;
  };
  suggestions: ReturnType<typeof extractJobSuggestionsFromDocument>;
};

export default defineContentScript({
  matches: ["<all_urls>"],
  main() {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type !== "job-helper:capture-page") {
        return undefined;
      }

      const url = window.location.href;
      const draft: CaptureDraft = {
        page: {
          url,
          title: document.title || "Untitled page",
          htmlSnapshot: buildHtmlSnapshot(document),
          capturedAt: new Date().toISOString(),
        },
        suggestions: extractJobSuggestionsFromDocument(document, url),
      };

      sendResponse(draft);
      return true;
    });
  },
});
