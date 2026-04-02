import { useEffect, useState } from "react";
import type { CaptureSubmission, JobFieldSuggestions } from "@job-helper/shared";
import { defaultSettings, normalizeSettings, type ExtensionSettings } from "../../lib/settings";

type CaptureDraft = {
  page: {
    url: string;
    title: string;
    htmlSnapshot: string;
    capturedAt: string;
  };
  suggestions: JobFieldSuggestions;
};

async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id) {
    throw new Error("No active tab available.");
  }
  if (!tab.url || /^(chrome|edge|brave|about|moz-extension|chrome-extension):/i.test(tab.url)) {
    throw new Error("This tab cannot be captured.");
  }
  return tab;
}

async function getSettings(): Promise<ExtensionSettings> {
  const stored = await chrome.storage.sync.get(defaultSettings);
  return normalizeSettings(stored);
}

type ExecutedCapture = CaptureDraft;

async function executeCapture(tabId: number): Promise<ExecutedCapture> {
  if (!chrome.scripting?.executeScript) {
    const fallback = await chrome.tabs.sendMessage(tabId, { type: "job-helper:capture-page" });
    if (!fallback) {
      throw new Error("The page capture script is not available on this tab yet.");
    }
    return fallback as ExecutedCapture;
  }

  const [result] = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => {
      const normalizeWhitespace = (value: string | null | undefined): string | undefined => {
        if (!value) {
          return undefined;
        }

        const normalized = value.replace(/\s+/g, " ").trim();
        return normalized.length > 0 ? normalized : undefined;
      };

      const pickFirstText = (selectors: string[]): string | undefined => {
        for (const selector of selectors) {
          const text = normalizeWhitespace(document.querySelector(selector)?.textContent);
          if (text) {
            return text;
          }
        }
        return undefined;
      };

      const sourceSite = normalizeWhitespace(window.location.hostname.replace(/^www\./, ""));

      return {
        page: {
          url: window.location.href,
          title: document.title || "Untitled page",
          htmlSnapshot: document.documentElement.outerHTML.slice(0, 250000),
          capturedAt: new Date().toISOString(),
        },
        suggestions: {
          title: pickFirstText(["[data-job-title]", "h1", "main h1", "[role='main'] h1"]) ?? document.title,
          company: pickFirstText([
            "[data-company]",
            "[data-testid='company-name']",
            ".company",
            ".job-company",
            "[class*='company']",
          ]),
          location: pickFirstText([
            "[data-location]",
            "[data-testid='job-location']",
            ".location",
            ".job-location",
            "[class*='location']",
          ]),
          sourceSite,
          applicationUrl: window.location.href,
        },
      };
    },
  });

  if (!result?.result) {
    throw new Error("Unable to read the current page.");
  }

  return result.result;
}

async function captureDraft(): Promise<CaptureDraft & { screenshotDataUrl: string }> {
  const tab = await getCurrentTab();
  const response = await executeCapture(tab.id);
  const screenshotDataUrl = await chrome.tabs.captureVisibleTab(tab.windowId, {
    format: "png",
  });

  return {
    ...(response as CaptureDraft),
    screenshotDataUrl,
  };
}

export function App() {
  const [settings, setSettings] = useState<ExtensionSettings>(defaultSettings);
  const [draft, setDraft] = useState<(CaptureDraft & { screenshotDataUrl: string }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    getSettings().then(setSettings).catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  async function handleCapture() {
    setLoading(true);
    setError(null);
    setSavedMessage(null);

    try {
      const nextDraft = await captureDraft();
      setDraft(nextDraft);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to capture current page.";
      setError(
        `${message} Open a normal website tab, refresh it once after reloading the extension, and then try again.`,
      );
    } finally {
      setLoading(false);
    }
  }

  function updateSuggestion(key: keyof JobFieldSuggestions, value: string) {
    setDraft((current) =>
      current
        ? {
            ...current,
            suggestions: {
              ...current.suggestions,
              [key]: value || undefined,
            },
          }
        : current,
    );
  }

  async function handleSave() {
    if (!draft) {
      return;
    }

    setSaving(true);
    setError(null);
    setSavedMessage(null);

    const payload: CaptureSubmission = {
      page: {
        ...draft.page,
        screenshotDataUrl: draft.screenshotDataUrl,
      },
      suggestions: draft.suggestions,
      autoMarkApplied: settings.autoMarkApplied,
    };

    try {
      const response = await fetch(`${settings.apiBaseUrl}/api/extension/ingest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Save failed with status ${response.status}.`);
      }

      const data = (await response.json()) as { deduped: boolean };
      setSavedMessage(data.deduped ? "Updated existing job and added a new capture." : "Saved as a new applied job.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save capture.");
    } finally {
      setSaving(false);
    }
  }

  async function updateAndPersistSettings(nextSettings: ExtensionSettings) {
    setSettings(nextSettings);
    await chrome.storage.sync.set(nextSettings);
  }

  return (
    <div
      style={{
        width: 380,
        padding: 16,
        fontFamily: "Georgia, serif",
        background: "#f8f4ee",
        color: "#221b16",
      }}
    >
      <div style={{ display: "grid", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, textTransform: "uppercase", color: "#7f6f63", letterSpacing: "0.08em" }}>
            Job capture
          </div>
          <h1 style={{ margin: "6px 0 0", fontSize: 28, lineHeight: 1 }}>Record application</h1>
        </div>

        <label style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: 13, color: "#5f5147" }}>API base URL</span>
          <input
            value={settings.apiBaseUrl}
            onChange={(event) =>
              updateAndPersistSettings({
                ...settings,
                apiBaseUrl: event.target.value,
              })
            }
            style={{ borderRadius: 12, border: "1px solid #cdb8a3", padding: "10px 12px", background: "white" }}
          />
        </label>

        <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14 }}>
          <input
            type="checkbox"
            checked={settings.autoMarkApplied}
            onChange={(event) =>
              updateAndPersistSettings({
                ...settings,
                autoMarkApplied: event.target.checked,
              })
            }
          />
          Mark captures as applied automatically
        </label>

        <button
          onClick={handleCapture}
          disabled={loading}
          style={{
            borderRadius: 14,
            border: "none",
            background: "#b6552f",
            color: "white",
            padding: "12px 14px",
            cursor: loading ? "progress" : "pointer",
          }}
        >
          {loading ? "Capturing..." : "Capture current page"}
        </button>

        {error ? (
          <div style={{ borderRadius: 12, background: "#f8e4de", color: "#8d3b20", padding: 12 }}>{error}</div>
        ) : null}

        {savedMessage ? (
          <div style={{ borderRadius: 12, background: "#dff0e6", color: "#205d47", padding: 12 }}>
            {savedMessage}
          </div>
        ) : null}

        {draft ? (
          <div style={{ display: "grid", gap: 10, border: "1px solid #d9c8b4", borderRadius: 18, padding: 12 }}>
            <div style={{ fontSize: 13, color: "#5f5147" }}>Review extracted job details before saving.</div>
            {(["title", "company", "location", "sourceSite", "applicationUrl"] as const).map((field) => (
              <label key={field} style={{ display: "grid", gap: 6 }}>
                <span style={{ fontSize: 13, textTransform: "capitalize" }}>{field}</span>
                <input
                  value={draft.suggestions[field] ?? ""}
                  onChange={(event) => updateSuggestion(field, event.target.value)}
                  style={{
                    borderRadius: 12,
                    border: "1px solid #cdb8a3",
                    padding: "10px 12px",
                    background: "white",
                  }}
                />
              </label>
            ))}
            <div style={{ fontSize: 12, color: "#7f6f63" }}>
              Captured {new Date(draft.page.capturedAt).toLocaleString()} from {draft.page.url}
            </div>
            <img
              src={draft.screenshotDataUrl}
              alt="Captured tab preview"
              style={{ width: "100%", borderRadius: 14, border: "1px solid #d9c8b4" }}
            />
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                borderRadius: 14,
                border: "1px solid #a24420",
                background: "#fff2eb",
                color: "#a24420",
                padding: "12px 14px",
                cursor: saving ? "progress" : "pointer",
              }}
            >
              {saving ? "Saving..." : "Save capture"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
