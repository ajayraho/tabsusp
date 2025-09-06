document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const originalUrl = params.get("orig");
  const originalTitle = params.get("title") || "Suspended Tab";

  document.title = originalTitle;
  document.getElementById("pageTitle").textContent = originalTitle;

  document.getElementById("resumeButton").addEventListener("click", () => {
    chrome.tabs.update({ url: originalUrl });
  });

  let statsText = "";
  
  // Fetch system memory info if available
  if (chrome.system && chrome.system.memory) {
    chrome.system.memory.getInfo(info => {
      const availableMB = Math.round(info.availableCapacity / (1024 * 1024));
      const totalMB = Math.round(info.capacity / (1024 * 1024));
      statsText += `\nSystem Memory: ${(availableMB/1024).toFixed(2)} GB available out of ${(totalMB/1024).toFixed(2)} GB total. `;
      document.getElementById("stats").innerText = statsText;
    });
  }
  
  // Count the number of suspended tabs (if any)
  chrome.tabs.query({ url: chrome.runtime.getURL("suspended.html") + "*" }, (tabs) => {
    statsText += `Suspended Tabs: ${tabs.length}.`;
    document.getElementById("stats").innerText = statsText;
  });
});
