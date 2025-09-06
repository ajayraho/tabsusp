// Global settings with new auto-suspend options
let settings = {
  whitelist: [],
  suspensionPage: "suspended.html",
  suspensionMode: "suspended_page", // "suspended_page" or "network_block"
  autoSuspendEnabled: false,
  autoSuspendDuration: 10 // in minutes
};
let inactivityTimers = {};

// Load settings from storage
function loadSettings() {
  chrome.storage.sync.get(
    {
      whitelist: [],
      suspensionPage: "suspended.html",
      suspensionMode: "suspended_page",
      autoSuspendEnabled: false,
      autoSuspendDuration: 10
    },
    (data) => {
      settings = data;
    }
  );
}
loadSettings();

// Listen for settings changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") {
    if (changes.whitelist) settings.whitelist = changes.whitelist.newValue;
    if (changes.suspensionPage) settings.suspensionPage = changes.suspensionPage.newValue;
    if (changes.suspensionMode) settings.suspensionMode = changes.suspensionMode.newValue;
    if (changes.autoSuspendEnabled) settings.autoSuspendEnabled = changes.autoSuspendEnabled.newValue;
    if (changes.autoSuspendDuration) settings.autoSuspendDuration = changes.autoSuspendDuration.newValue;
  }
});

// Open options page when extension icon is clicked
chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});

// Helper: Check if a URL is whitelisted
function isWhitelisted(url) {
  try {
    const hostname = new URL(url).hostname;
    return settings.whitelist.some(domain => hostname.includes(domain));
  } catch (e) {
    return false;
  }
}

// Add a dynamic rule to block subresource requests for a given tab (to freeze it)
function addBlockRuleForTab(tabId) {
  const ruleId = 300000 + tabId;
  const rule = {
    id: ruleId,
    priority: 1,
    action: { type: "block" },
    condition: {
      tabIds: [tabId],
      resourceTypes: [
        "script", "image", "stylesheet", "xmlhttprequest",
        "sub_frame", "font", "media", "object", "ping", "csp_report", "other"
      ]
    }
  };
  chrome.declarativeNetRequest.updateDynamicRules(
    { removeRuleIds: [ruleId], addRules: [rule] },
    () => {
      if (chrome.runtime.lastError) console.error(chrome.runtime.lastError);
    }
  );
}

// Remove the block rule for a given tab
function removeBlockRuleForTab(tabId) {
  const ruleId = 300000 + tabId;
  chrome.declarativeNetRequest.updateDynamicRules(
    { removeRuleIds: [ruleId], addRules: [] },
    () => {
      if (chrome.runtime.lastError) console.error(chrome.runtime.lastError);
    }
  );
}

// Suspend a tab based on the chosen mode
function suspendTab(tab) {
  if (!tab.url) return;
  if (tab.url.includes(settings.suspensionPage)) return;
  if (isWhitelisted(tab.url)) return;
  
  if (settings.suspensionMode === "suspended_page") {
    const suspensionBase = chrome.runtime.getURL(settings.suspensionPage);
    const suspendedUrl =
      suspensionBase +
      "?orig=" + encodeURIComponent(tab.url) +
      "&title=" + encodeURIComponent(tab.title || "Suspended Tab");
    chrome.tabs.update(tab.id, { url: suspendedUrl });
  } else if (settings.suspensionMode === "network_block") {
    // In Network Block Mode, keep the original URL and block further requests.
    addBlockRuleForTab(tab.id);
  }
}

// Start inactivity timer to auto-suspend tabs (only if autoSuspendEnabled is true)
function startInactivityTimer(tab) {
  if (!tab.url) return;
  if (tab.url.includes(settings.suspensionPage)) return;
  if (isWhitelisted(tab.url)) return;
  if (!settings.autoSuspendEnabled) return; // Do nothing if auto-suspend is off
  
  const threshold = settings.autoSuspendDuration * 60 * 1000;
  if (inactivityTimers[tab.id]) return;
  
  inactivityTimers[tab.id] = setTimeout(() => {
    chrome.tabs.get(tab.id, (updatedTab) => {
      if (updatedTab && !updatedTab.active && updatedTab.url && !updatedTab.url.includes(settings.suspensionPage)) {
        suspendTab(updatedTab);
      }
    });
    delete inactivityTimers[tab.id];
  }, threshold);
}

// Clear inactivity timer for a tab
function clearInactivityTimer(tabId) {
  if (inactivityTimers[tabId]) {
    clearTimeout(inactivityTimers[tabId]);
    delete inactivityTimers[tabId];
  }
}

// Suspend all tabs in the current window
function suspendAllTabs() {
  chrome.tabs.query({ currentWindow: true }, (tabs) => {
    tabs.forEach(tab => {
      if (tab.url && !tab.url.includes(settings.suspensionPage) && !isWhitelisted(tab.url)) {
        suspendTab(tab);
      }
    });
  });
}

// Preserve all suspended tabs: update them back to their original URL and freeze network activity.
function preserveAllTabs() {
  chrome.tabs.query({}, (tabs) => {
    const localSuspensionURL = chrome.runtime.getURL(settings.suspensionPage);
    tabs.forEach(tab => {
      if (tab.url && tab.url.indexOf(localSuspensionURL) !== -1) {
        let urlObj = new URL(tab.url);
        let originalUrl = urlObj.searchParams.get("orig");
        if (originalUrl) {
          chrome.tabs.update(tab.id, { url: originalUrl }, () => {
            addBlockRuleForTab(tab.id);
            chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => { window.stop(); }
            });
          });
        }
      }
    });
  });
}

// Window-level actions
function suspendTabsInWindow(windowId) {
  chrome.tabs.query({ windowId: windowId }, (tabs) => {
    tabs.forEach(tab => {
      if (tab.url && !tab.url.includes(settings.suspensionPage) && !isWhitelisted(tab.url)) {
        suspendTab(tab);		
      }
    });
  });
}

function resumeTabsInWindow(windowId) {
  chrome.tabs.query({ windowId: windowId }, (tabs) => {
    tabs.forEach(tab => {
      if (tab.url && tab.url.indexOf(chrome.runtime.getURL(settings.suspensionPage)) !== -1) {
        let urlObj = new URL(tab.url);
        let originalUrl = urlObj.searchParams.get("orig");
        if (originalUrl) {
          chrome.tabs.update(tab.id, { url: originalUrl }, () => {
            removeBlockRuleForTab(tab.id);
          });
        }
      }
    });
  });
}

// Event Listeners
chrome.runtime.onStartup.addListener(() => {
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach(tab => {
      // Always suspend on startup regardless of auto-suspend setting
      if (!tab.active && tab.url && !tab.url.includes(settings.suspensionPage) && !isWhitelisted(tab.url)) {
        suspendTab(tab);
      }
    });
  });
});

chrome.tabs.onCreated.addListener(tab => {
  if (!tab.active) startInactivityTimer(tab);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && !tab.active) startInactivityTimer(tab);
});

chrome.tabs.onActivated.addListener(activeInfo => {
  clearInactivityTimer(activeInfo.tabId);
});

chrome.windows.onFocusChanged.addListener(windowId => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  chrome.tabs.query({ windowId: windowId }, tabs => {
    tabs.forEach(tab => {
      if (!tab.active) startInactivityTimer(tab);
      else clearInactivityTimer(tab.id);
    });
  });
});

chrome.tabs.onRemoved.addListener(tabId => {
  clearInactivityTimer(tabId);
});

// Listen for keyboard shortcut command
chrome.commands.onCommand.addListener(command => {
  if (command === "suspend_all_tabs") {
    suspendAllTabs();
  }
});

// Context menu for "Suspend All Tabs" (optional)
chrome.contextMenus.removeAll(() => {
  chrome.contextMenus.create({
    id: "suspendAll",
    title: "Suspend All Tabs in Current Window",
    contexts: ["action"]
  });
});
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "suspendAll") suspendAllTabs();
});

// Message listener for Preserve All and window-level actions
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "preserveAllTabs") {
    preserveAllTabs();
    sendResponse({ success: true });
  } else if (message.action === "suspendTabsInWindow" && message.windowId !== undefined) {
    suspendTabsInWindow(message.windowId);
    sendResponse({ success: true });
  } else if (message.action === "resumeTabsInWindow" && message.windowId !== undefined) {
    resumeTabsInWindow(message.windowId);
    sendResponse({ success: true });
  }
});
