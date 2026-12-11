(function () {
	//////////////////////////////
	// Xive — Social Stream Ninja chat adapter (DRAFT v1, Oct 30 2026)
	//
	// Status: DRAFT, NOT tested in the SSN app. Registered in the manifest
	// (Dec 11 2026). Verified against the LIVE channel page (read-only,
	// signed in):
	//   https://thexive.com/channel/ohmcgawgaming
	//   ("Fresh Wipe — OhMcGawGaming live on Xive", 4 watching, Connected)
	// This is a CHANNEL-PAGE adapter. Xive popouts were NOT inspected:
	// William's own popouts are inaccessible until he is live, and
	// another channel's popout is inaccessible. Do NOT assume the
	// popout shares this DOM — re-check the popout when live.
	//
	// Verified channel-page chat structure (Oct 30 2026):
	// - Chat scroll container (unique on the page):
	//     div.overflow-y-auto.p-3.space-y-2.5
	//   inside the "Live Chat" section. Fallback: find the "Live Chat"
	//   heading, then the scroll container inside its section.
	// - Normal message row:
	//     div.group.flex.items-start.text-sm.gap-1
	//       > div.flex-1.min-w-0
	//           span.mr-1.align-middle > span.xive-chat-badge-mark.xive-badge
	//             [title="Xive Ambassador"|"Verified"|"Xive CEO"|"Creator"|…,
	//              data-badge-id, inner img.xive-chat-badge-img alt=title]
	//           span.font-semibold.cursor-pointer.hover:underline
	//             [style="color: #…", data-chat-user="<uuid>"] = username
	//           span = ": "
	//           span = message text
	//           img (optional, after the text span) = GIF attachment
	//             [class mt-1 max-w-[220px]…, src media.xivecdn.com/…/chat/….gif]
	//       > div.relative.shrink-0… > button (hover menu — ignored)
	// - Event rows are NOT messages — skip them:
	//     div.xive-chat-event.xive-chat-event--points
	//       ("Phillip Michael was 1st to the stream!", cost ◆ 1, etc.)
	// - Composer: input[aria-label="Chat message"],
	//   placeholder "Send a message..."
	// - NO avatar img for users on the channel page, and NO <time>
	//   element in a row. So chatimg is empty here. Dedupe is the
	//   per-row data-ssn-done mark only; a new row is a new message
	//   even when username, badges and text repeat exactly.
	//   (Content-key dedupe was removed Dec 11 2026 — it dropped
	//   real repeat messages.)
	// - Transport: NOT verified. DOM-only (MutationObserver), same as
	//   the Zylfr draft's primary path. Do not guess an API endpoint.
	//////////////////////////////
	const CONFIG = {
		SOURCE_TYPE: "xive",
		CONTAINER_SELECTOR: "div.overflow-y-auto.p-3.space-y-2\\.5",
		ROW_SELECTOR: "div.group.flex.items-start",
		EVENT_SELECTOR: "div.xive-chat-event",
		NAME_SELECTOR: "span.font-semibold.cursor-pointer",
		BADGE_SELECTOR: ".xive-chat-badge-mark",
		BADGE_IMG_SELECTOR: "img.xive-chat-badge-img",
		INPUT_SELECTOR: 'input[aria-label="Chat message"], textarea, input[type="text"], [contenteditable="true"]'
	};

	//////////////////////////////
	// Runtime state
	//////////////////////////////
	let settings = {};
	let isExtensionOn = true;
	let chatObserver = null;
	let chatObserverTarget = null;
	// History mode: while true, added nodes are SEEDED, not sent.
	// Starts true on every attach (page load / reconnect), ends when
	// the log has been quiet for 3s, or 20s after attach, whichever
	// is first. This stops initial-load history from spamming SSN.
	let historyMode = true;
	let historyStart = Date.now();
	let lastAddTime = Date.now();
	// Deliberately NO content-based dedupe set. A new DOM row is a
	// new message even if username, badges, and text repeat exactly
	// (Woupi v1.3 lesson). The only dedupe is the per-row
	// data-ssn-done mark, and the observer only fires on new nodes.

	//////////////////////////////
	// Helpers
	//////////////////////////////
	function escapeHtml(unsafe){
		try {
			if (!unsafe){ return ""; }
			if (settings.textonlymode){ return unsafe; }
			return (unsafe + "")
				.replace(/&/g, "&amp;")
				.replace(/</g, "&lt;")
				.replace(/>/g, "&gt;")
				.replace(/\"/g, "&quot;")
				.replace(/'/g, "&#039;");
		} catch(e){
			return "";
		}
	}

	function baseData(){
		return {
			chatname: "",
			chatbadges: [],
			backgroundColor: "",
			textColor: "",
			nameColor: "",
			chatmessage: "",
			chatimg: "",
			hasDonation: "",
			membership: "",
			contentimg: "",
			event: "",
			textonly: settings.textonlymode || false,
			type: CONFIG.SOURCE_TYPE
		};
	}

	//////////////////////////////
	// Parsing — from the verified channel-page structure above.
	// A row that is an event, or has no username / no message text,
	// is dropped.
	//////////////////////////////
	function parseRow(row){
		if (!row || !row.matches){ return null; }
		try {
			if (row.matches(CONFIG.EVENT_SELECTOR)){ return null; }
		} catch(e){}
		// Only group rows are messages; an event row nested inside a
		// wrapper is also skipped here.
		if (row.querySelector && row.querySelector(CONFIG.EVENT_SELECTOR) &&
			!row.querySelector(CONFIG.NAME_SELECTOR)){ return null; }

		const nameEl = row.querySelector(CONFIG.NAME_SELECTOR);
		if (!nameEl){ return null; }
		const username = (nameEl.textContent || "").trim();
		if (!username){ return null; }

		let nameColor = "";
		try { nameColor = (nameEl.style && nameEl.style.color) || ""; } catch(e){}

		const badges = [];
		try {
			row.querySelectorAll(CONFIG.BADGE_SELECTOR).forEach(function(b){
				const t = (b.getAttribute("title") || "").trim() ||
					((b.querySelector("img") || {}).alt || "").trim();
				if (t){ badges.push(t); }
			});
		} catch(e){}

		// Message text: spans inside .flex-1 that come AFTER the username
		// element, excluding the ": " separator. GIF attachments are an
		// <img> after the text span, captured as contentimg, not text.
		let message = "";
		let contentimg = "";
		try {
			const flex = row.querySelector("div.flex-1");
			if (flex){
				const spans = Array.from(flex.querySelectorAll("span"));
				const nameIdx = spans.indexOf(nameEl);
				const after = nameIdx >= 0 ? spans.slice(nameIdx + 1) : spans;
				message = after.map(function(s){ return (s.textContent || "").trim(); })
					.filter(function(t){ return t && t !== ":"; })
					.join(" ").replace(/\s+/g, " ").trim();
				const imgs = Array.from(flex.querySelectorAll("img"))
					.filter(function(img){ return !img.matches(CONFIG.BADGE_IMG_SELECTOR); });
				if (imgs.length){ contentimg = imgs[0].getAttribute("src") || imgs[0].currentSrc || ""; }
			}
		} catch(e){}
		if (!message){
			// Fallback: whole flex-1 text minus "username: " prefix.
			try {
				const flex = row.querySelector("div.flex-1");
				let t = flex ? (flex.textContent || "").trim() : "";
				if (t.indexOf(username) === 0){ t = t.slice(username.length).trim(); }
				if (t.indexOf(":") === 0){ t = t.slice(1).trim(); }
				message = t;
			} catch(e){}
		}
		if (!message){ return null; }

		const data = baseData();
		data.chatname = escapeHtml(username);
		data.nameColor = nameColor;
		data.chatmessage = escapeHtml(message);
		data.chatimg = ""; // No user avatar on the channel page (verified).
		data.chatbadges = badges.map(escapeHtml);
		data.contentimg = contentimg || "";
		if (badges.some(function(b){ return /vip/i.test(b); })){ data.membership = "vip"; }
		if (badges.some(function(b){ return /mod/i.test(b); })){ data.membership = "mod"; }

		return { data: data };
	}

	function processRow(row, shouldPush){
		if (shouldPush === undefined){ shouldPush = true; }
		if (!row || !row.matches){ return false; }
		try { if (!row.matches(CONFIG.ROW_SELECTOR)){ return false; } } catch(e){ return false; }
		if (row.dataset && row.dataset.ssnDone){ return false; }
		if (row.dataset){ row.dataset.ssnDone = "1"; }
		const parsed = parseRow(row);
		if (!parsed){ return false; }
		if (shouldPush){ pushMessage(parsed.data); }
		return true;
	}

	// Parse the node itself first; only if it does NOT parse do we try
	// its direct children. Parsing both lets a wrapper and its children
	// each push a copy of the same message.
	function processCandidate(node, shouldPush){
		if (!(node instanceof HTMLElement)){ return; }
		if (processRow(node, shouldPush)){ return; }
		if (node.querySelectorAll){
			try {
				node.querySelectorAll(CONFIG.ROW_SELECTOR).forEach(function(child){
					processRow(child, shouldPush);
				});
			} catch(e){}
		}
	}

	function seedCandidate(node){
		processCandidate(node, false);
	}

	//////////////////////////////
	// Bridge + command handling (same contract as tango.js / zylfr.js)
	//////////////////////////////
	function pushMessage(data){
		try {
			chrome.runtime.sendMessage(chrome.runtime.id, { message: data }, function(){});
		} catch(e){}
	}

	function focusChatInput(){
		const input = document.querySelector(CONFIG.INPUT_SELECTOR);
		if (input && input.focus){
			input.focus();
			return true;
		}
		return false;
	}

	chrome.runtime.onMessage.addListener(function(request, sender, sendResponse){
		try {
			if (request === "getSource") { sendResponse(CONFIG.SOURCE_TYPE); return; }
			if (request === "focusChat") { sendResponse(focusChatInput()); return; }
			if (request && typeof request === "object" && "settings" in request){
				settings = request.settings || {};
				sendResponse(true);
				return;
			}
			if (request && typeof request === "object" && "state" in request){
				isExtensionOn = !!request.state;
				sendResponse(true);
				return;
			}
		} catch(e){}
		sendResponse(false);
	});

	chrome.runtime.sendMessage(chrome.runtime.id, { getSettings: true }, function(response){
		if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.lastError) { return; }
		response = response || {};
		if (response.settings) { settings = response.settings; }
		if ("state" in response) { isExtensionOn = !!response.state; }
	});

	//////////////////////////////
	// MutationObserver bootstrap
	//////////////////////////////
	function findContainer(){
		try {
			const cont = document.querySelector(CONFIG.CONTAINER_SELECTOR);
			if (cont){ return cont; }
		} catch(e){}
		// Fallback: the scroll container inside the "Live Chat" section.
		try {
			const headings = Array.from(document.querySelectorAll("*"))
				.filter(function(el){ return el.children.length === 0 && (el.textContent || "").trim() === "Live Chat"; });
			for (const h of headings){
				let section = h.closest("section");
				if (section){
					const cont = section.querySelector("div.overflow-y-auto");
					if (cont){ return cont; }
				}
			}
		} catch(e){}
		return null;
	}

	function onMutations(mutations){
		if (!isExtensionOn){ return; }
		mutations.forEach(function(m){
			try {
				if (m.type === "childList" && m.removedNodes.length > 0 &&
					chatObserverTarget && chatObserverTarget.childNodes.length === 0){
					historyMode = true;
					historyStart = Date.now();
					lastAddTime = Date.now();
				}
			} catch(e){}
			m.addedNodes.forEach(function(node){
				if (!(node instanceof HTMLElement)){ return; }
				lastAddTime = Date.now();
				if (historyMode){
					seedCandidate(node);
				} else {
					processCandidate(node, true);
				}
			});
		});
	}

	function attachObserver(){
		const target = findContainer();
		if (!target || target === chatObserverTarget){ return; }

		if (chatObserver){ try { chatObserver.disconnect(); } catch(e){} }
		const MO = window.MutationObserver || window.WebKitMutationObserver;
		chatObserver = new MO(onMutations);
		chatObserver.observe(target, { childList: true, subtree: true });
		chatObserverTarget = target;
		historyMode = true;
		historyStart = Date.now();
		lastAddTime = Date.now();

		try { Array.from(target.childNodes).forEach(seedCandidate); } catch(e){}
	}

	setInterval(function(){
		try {
			if (!chatObserverTarget || !chatObserverTarget.isConnected){ attachObserver(); }
			if (historyMode && (Date.now() - lastAddTime >= 3000 ||
				Date.now() - historyStart >= 20000)){
				historyMode = false;
				console.log("social stream (xive): history settled, live mode on");
			}
		} catch(e){}
	}, 1000);

	console.log(`social stream injected (${CONFIG.SOURCE_TYPE})`);
	attachObserver();

	///////// the following is a loopback webrtc trick to get chrome to not throttle this tab when not visible.
	try {
		var receiveChannelCallback = function (event) {
			remoteConnection.datachannel = event.channel;
			remoteConnection.datachannel.onmessage = function (e) {};
			remoteConnection.datachannel.onopen = function (e) {};
			remoteConnection.datachannel.onclose = function (e) {};
			setInterval(function () {
				remoteConnection.datachannel.send("KEEPALIVE");
			}, 1000);
		};
		var errorHandle = function (e) {};
		var localConnection = new RTCPeerConnection();
		var remoteConnection = new RTCPeerConnection();
		localConnection.onicecandidate = e => !e.candidate || remoteConnection.addIceCandidate(e.candidate).catch(errorHandle);
		remoteConnection.onicecandidate = e => !e.candidate || localConnection.addIceCandidate(e.candidate).catch(errorHandle);
		remoteConnection.ondatachannel = receiveChannelCallback;
		localConnection.sendChannel = localConnection.createDataChannel("sendChannel");
		localConnection.sendChannel.onopen = function (e) {
			localConnection.sendChannel.send("CONNECTED");
		};
		localConnection.sendChannel.onclose = function (e) {};
		localConnection.sendChannel.onmessage = function (e) {};
		localConnection
			.createOffer()
			.then(offer => localConnection.setLocalDescription(offer))
			.then(() => remoteConnection.setRemoteDescription(localConnection.localDescription))
			.then(() => remoteConnection.createAnswer())
			.then(answer => remoteConnection.setLocalDescription(answer))
			.then(() => {
				localConnection.setRemoteDescription(remoteConnection.localDescription);
				console.log("KEEP ALIVE TRICk ENABLED");
			})
			.catch(errorHandle);
	} catch (e) {
		console.log(e);
	}
	
	
	function preventBackgroundThrottling() {
		window.onblur = null;
		window.blurred = false;
		document.hidden = false;
		document.mozHidden = false;
		document.webkitHidden = false;
		
		document.hasFocus = () => true;
		window.onFocus = () => true;

		Object.defineProperties(document, {
			mozHidden: { value: false, configurable: true },
			msHidden: { value: false, configurable: true },
			webkitHidden: { value: false, configurable: true },
			hidden: { value: false, configurable: true, writable: true },
			visibilityState: { 
				get: () => "visible",
				configurable: true
			}
		});
	}

	const events = [
		"visibilitychange",
		"webkitvisibilitychange",
		"blur",
		"mozvisibilitychange",
		"msvisibilitychange"
	];

	events.forEach(event => {
		window.addEventListener(event, (e) => {
			e.stopImmediatePropagation();
			e.preventDefault();
		}, true);
	});

	setInterval(preventBackgroundThrottling, 200);

})();
