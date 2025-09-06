document.addEventListener("DOMContentLoaded", function () {
  chrome.storage.sync.get(
    {
      whitelist: [],
      suspensionPage: "suspended.html",
      suspensionMode: "suspended_page",
      autoSuspendEnabled: false,
      autoSuspendDuration: 10
    },
    function (items) {
      document.getElementById("whitelist").value = items.whitelist.join(", ");
      // document.getElementById("suspensionPage").value = items.suspensionPage;
      if (items.suspensionMode === "network_block") {
        document.getElementById("mode_network_block").checked = true;
        document.getElementById("block_network_block").classList.add("selected");
        document.getElementById("block_suspended_page").classList.remove("selected");
      } else {
        document.getElementById("mode_suspended_page").checked = true;
        document.getElementById("block_suspended_page").classList.add("selected");
        document.getElementById("block_network_block").classList.remove("selected");
      }
      document.getElementById("autoSuspendEnabled").checked = items.autoSuspendEnabled;
      document.getElementById("autoSuspendDuration").value = items.autoSuspendDuration;
      document.getElementById("autoSuspendDuration").disabled = !items.autoSuspendEnabled;
    }
  );

  // Toggle selected class on mode blocks when radio buttons change
  const modeRadios = document.querySelectorAll('input[name="suspensionMode"]');
  modeRadios.forEach(radio => {
    radio.addEventListener("change", function () {
      if (this.value === "suspended_page") {
        document.getElementById("block_suspended_page").classList.add("selected");
        document.getElementById("block_network_block").classList.remove("selected");
		document.getElementById("suspensionPage").disabled = false;
		
      } else if (this.value === "network_block") {
        document.getElementById("block_network_block").classList.add("selected");
        document.getElementById("block_suspended_page").classList.remove("selected");
		document.getElementById("suspensionPage").disabled = true;
      }
    });
  });

  // Enable/disable dropdown based on checkbox state
  document.getElementById("autoSuspendEnabled").addEventListener("change", function () {
    document.getElementById("autoSuspendDuration").disabled = !this.checked;
  });

  document.getElementById("optionsForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const whitelistInput = document.getElementById("whitelist").value;
    const whitelist = whitelistInput.split(",").map(s => s.trim()).filter(s => s);
    const suspensionPage = document.getElementById("suspensionPage").value.trim() || "suspended.html";
    const suspensionMode = document.querySelector('input[name="suspensionMode"]:checked').value;
    const autoSuspendEnabled = document.getElementById("autoSuspendEnabled").checked;
    const autoSuspendDuration = parseInt(document.getElementById("autoSuspendDuration").value, 10);
    
    chrome.storage.sync.set(
      {
        whitelist: whitelist,
        suspensionPage: suspensionPage,
        suspensionMode: suspensionMode,
        autoSuspendEnabled: autoSuspendEnabled,
        autoSuspendDuration: autoSuspendDuration
      },
      function () {
        alert("Options saved!");
        loadWindowList();
      }
    );
  });

  document.getElementById("preserveAllButton").addEventListener("click", function () {
    chrome.runtime.sendMessage({ action: "preserveAllTabs" }, function (response) {
      if (response && response.success) {
        alert("All suspended tabs have been preserved. Their original URLs are now active and frozen.");
      } else {
        alert("Failed to preserve suspended tabs.");
      }
    });
  });

  // Load list of open windows
  function loadWindowList() {
    chrome.windows.getAll({}, function (windows) {
      const listContainer = document.getElementById("windowList");
      listContainer.innerHTML = "";
      windows.forEach(win => {
        const row = document.createElement("div");
        row.className = "window-row";
        row.innerHTML = `
          <span>Window ${win.id}</span>
          <div>
            <button class="suspend-btn" data-windowid="${win.id}">Suspend all tabs</button>
            <button class="resume-btn" data-windowid="${win.id}">Resume all tabs</button>
          </div>
        `;
        listContainer.appendChild(row);
      });
      // Attach event listeners for the buttons
      document.querySelectorAll(".suspend-btn").forEach(btn => {
        btn.addEventListener("click", function () {
          const winId = parseInt(this.getAttribute("data-windowid"), 10);
          chrome.runtime.sendMessage({ action: "suspendTabsInWindow", windowId: winId }, function (response) {
            if (response && response.success) {
              alert(`Suspended all tabs in Window ${winId}`);
            } else {
              alert(`Failed to suspend tabs in Window ${winId}`);
            }
          });
        });
      });
      document.querySelectorAll(".resume-btn").forEach(btn => {
        btn.addEventListener("click", function () {
          const winId = parseInt(this.getAttribute("data-windowid"), 10);
          chrome.runtime.sendMessage({ action: "resumeTabsInWindow", windowId: winId }, function (response) {
            if (response && response.success) {
              alert(`Resumed all suspended tabs in Window ${winId}`);
            } else {
              alert(`Failed to resume tabs in Window ${winId}`);
            }
          });
        });
      });
    });
  }
  document.getElementById('refresh').addEventListener('click', function() {
    loadWindowList();
  });
  // Load window list on startup
  loadWindowList();
});
