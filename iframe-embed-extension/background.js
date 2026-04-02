const RULE_ID = 1;

chrome.runtime.onInstalled.addListener(registerRules);
chrome.runtime.onStartup.addListener(registerRules);

async function registerRules() {
  // Remove any existing dynamic rules first
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const existingIds = existing.map(r => r.id);

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existingIds,
    addRules: [
      {
        id: RULE_ID,
        priority: 1,
        action: {
          type: "modifyHeaders",
          responseHeaders: [
            { header: "content-security-policy", operation: "remove" },
            { header: "x-frame-options", operation: "remove" }
          ]
        },
        condition: {
          urlFilter: "||orgfarm-ce52668809.test2.my.pc-rnd.site.com",
          resourceTypes: ["main_frame", "sub_frame"]
        }
      }
    ]
  });

  console.log("CSP strip rules registered");
}
