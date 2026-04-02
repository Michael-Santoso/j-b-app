export type ExtensionSettings = {
  autoMarkApplied: boolean;
  apiBaseUrl: string;
};

export const defaultSettings: ExtensionSettings = {
  autoMarkApplied: true,
  apiBaseUrl: "http://localhost:3000",
};

export function normalizeSettings(input: Partial<ExtensionSettings> | undefined): ExtensionSettings {
  return {
    autoMarkApplied: input?.autoMarkApplied ?? defaultSettings.autoMarkApplied,
    apiBaseUrl:
      typeof input?.apiBaseUrl === "string" && input.apiBaseUrl.trim().length > 0
        ? input.apiBaseUrl
        : defaultSettings.apiBaseUrl,
  };
}
