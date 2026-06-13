(function(){"use strict";console.log("Promptious background script loaded!"),chrome.action.onClicked.addListener(o=>{o.id!==void 0&&chrome.sidePanel.open({tabId:o.id})})})();
