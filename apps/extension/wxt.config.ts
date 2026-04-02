import { defineConfig } from "wxt";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "Job Application Helper",
    description: "Capture application context and send it to the tracker.",
    permissions: ["tabs", "activeTab", "storage", "scripting"],
    host_permissions: ["<all_urls>"],
  },
});
