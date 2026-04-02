export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.set({
      autoMarkApplied: true,
      apiBaseUrl: "http://localhost:3000",
    });
  });
});
