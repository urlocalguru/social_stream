(function () {
	//////////////////////////////
	// Woupi — Social Stream Ninja chat adapter (v1.3, Dec 11 2026)
	//
	// Status: an earlier draft captured live chat. This version was NOT
	// re-tested in the SSN app: woupi.buzz answered 503 (down) at test
	// time on Dec 11 2026. Registered in the manifest (Dec 11 2026).
	// Selectors verified against the LIVE streamer dashboard
	// (read-only, signed in as UrLocalGuru):
	//   https://woupi.buzz/streamer-dashboard
	// Stream live at check time: "Exodus Fleet needs more scans to
	// finetune New Eden search - Ep4 | #spacehaven", Space Haven,
	// English, 0 viewers, 1 commenter. This is a DASHBOARD-CHAT
	// adapter. The watch/stream page chat was NOT inspected — it may
	// share this structure (Woupi is VPZone-built, see footer note in
	// the notes file), but do NOT assume it does until checked.
	//
	// Verified dashboard chat structure (Oct 30 2026):
	// - Chat scroll container (unique on the page):
	//     div.flex-1.overflow-y-auto.px-3.py-2.space-y-1.5.min-h-0
	// - Container children that are NOT messages — skipped because
	//   they are not group rows:
	//     p "There were no gifters in this period"
	//     p "Remember to keep chat within the community standards…"
	//     div.my-1.5 date separators ("Live on Oct 30, 2026, 5:33 PM")
	// - Normal message row:
	//     div.group.text-sm.leading-snug.flex.items-start.gap-1
	//       > span.break-words.min-w-0
	//           span.inline-flex…rounded-full [title="Level 6"]
	//             > img src="/brand/badges/level-5.webp" + text "6"
	//             (LEVEL badge — title is authoritative; the img
	//              filename is off by one, e.g. Level 6 / level-5.webp,
	//              so never derive the level from the filename.)
	//           span.font-bold [style="color: rgb(255, 154, 122);"]
	//             = username
	//           span.text-inkdim = ": "
	//           span.text-ink > span = message text
	//       > button.ml-auto… = "✕" (mod delete, dashboard only —
	//             NEVER click it, and NEVER include it in the message:
	//             message text comes from span.text-ink only, never
	//             from the row's full textContent, which would append ✕)
	// - Composer: input[placeholder="Say something..."] + Send button.
	// - NO user avatar img on the dashboard (the only img in a row is
	//   the level badge). So chatimg is empty here.
	// - NO <time> element in a row; date separators are per-broadcast
	//   headers, not per-message timestamps. Dedupe is
	//   username|badges|message plus the row's data-ssn-done mark.
	//   Identical repeat messages from the same user can collide on
	//   that key — revisit if seen live.
	// - Transport: NOT verified. DOM-only (MutationObserver). Woupi
	//   does have a developer API / WebSocket for chat (dev.woupi.buzz),
	//   but that is a later redundancy path, not guessed here.
	//////////////////////////////
	const CONFIG = {
		SOURCE_TYPE: "woupi",
		// TWO chat containers, same site, different pages:
		//   dashboard: div.flex-1.overflow-y-auto.px-3.py-2.space-y-1.5
		//   channel:   div.flex-1.overflow-y-auto.px-2.py-2.space-y-0.5
		// v1 only listed the dashboard one, so the channel page never
		// attached at all.
		CONTAINER_SELECTORS: [
			"div.flex-1.overflow-y-auto.px-3.py-2.space-y-1\\.5",
			"div.flex-1.overflow-y-auto.px-2.py-2.space-y-0\\.5"
		],
		ROW_SELECTOR: "div.group",
		LEVEL_SELECTOR: "span[title^=\"Level\"]",
		INPUT_SELECTOR: 'input[placeholder="Say something..."], textarea, input[type="text"], [contenteditable="true"]'
	};

	//////////////////////////////
	// Runtime state
	//////////////////////////////
	let settings = {};
	let isExtensionOn = true;
	let chatObserver = null;
	let chatObserverTarget = null;
	// History mode: while true, added nodes are SEEDED, not sent.
	// Starts true on every attach, ends when the log has been quiet
	// for 3s, or 20s after attach, whichever is first.
	let historyMode = true;
	let historyStart = Date.now();
	let lastAddTime = Date.now();
	let clearPending = false; // log cleared while capture was off; settle history after resume
	// NOTE (v1.3): there is deliberately NO content-based dedupe
	// set here. v1–v1.2 kept a seenKeys set keyed on
	// username|badges|message, which meant a legitimate repeat
	// message ("test" sent a second time) was treated as a duplicate
	// and dropped forever. Repeat messages are normal chat. The only
	// dedupe is per-DOM-row: processRow marks the row
	// data-ssn-done and never processes that node again. A new DOM
	// row is a new message even if its text is identical.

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
	// Parsing — from the verified dashboard structure above.
	// A row with no username or no message text is dropped (this is
	// also what filters the gifters/standards/date-separator lines,
	// which are not group rows at all).
	//////////////////////////////
	function parseRow(row){
		if (!row || !row.matches){ return null; }
		try { if (!row.matches(CONFIG.ROW_SELECTOR)){ return null; } } catch(e){ return null; }

		// BUG in v1, fixed here: span.font-bold matches the LEVEL badge
		// first, not the username — the level badge's class list also
		// contains font-bold ("… px-1.5 py-0.5 text-[11px] font-bold
		// leading-none …"). So v1 took "6" as the username. The real
		// username span is the one whose class is EXACTLY "font-bold"
		// (and which carries the inline color style); the level badge
		// has a long class list and no inline color style.
		// STRUCTURAL parsing (v1.2) — class-token selectors are NOT
		// safe on Woupi, because the level badge shares tokens with
		// the real fields:
		//   v1 bug 1: span.font-bold matched the level badge first
		//     (its class list contains font-bold), so username = "6".
		//   v1 bug 2: span.text-ink matched the level badge first
		//     (its class list contains text-ink), so message = "6".
		//   channel-page bug: username is a BUTTON.font-extrabold,
		//     not a SPAN.font-bold at all.
		// So parse by POSITION inside span.break-words, whose children
		// are always, in order: [level badge, username, ": ", message].
		// That order held on both dashboard and channel pages.
		const flex = row.querySelector("span.break-words");
		if (!flex){ return null; }
		const kids = Array.from(flex.children);
		if (kids.length < 4){ return null; }
		const levelEl = kids.find(function(el){
			return (el.getAttribute("title") || "").indexOf("Level") === 0;
		});
		const msgEl = kids[kids.length - 1];
		const nameEl = kids.find(function(el){
			return el !== levelEl && el !== msgEl &&
				(el.textContent || "").trim() !== ":";
		});
		if (!nameEl){ return null; }
		const username = (nameEl.textContent || "").trim();
		if (!username){ return null; }

		let nameColor = "";
		try { nameColor = (nameEl.style && nameEl.style.color) || ""; } catch(e){}
		if (!nameColor){
			try { nameColor = window.getComputedStyle ? getComputedStyle(nameEl).color : ""; } catch(e){}
		}

		const badges = [];
		if (levelEl){
			const t = (levelEl.getAttribute("title") || "").trim();
			if (t){ badges.push(t); }
		}

		let message = "";
		let contentimg = "";
		try {
			message = (msgEl.textContent || "").trim();
			const imgs = Array.from(msgEl.querySelectorAll("img"));
			if (imgs.length){ contentimg = imgs[0].getAttribute("src") || imgs[0].currentSrc || ""; }
		} catch(e){}
		if (!message){ return null; }

		const data = baseData();
		data.chatname = escapeHtml(username);
		data.nameColor = nameColor;
		data.chatmessage = escapeHtml(message);
		data.chatimg = ""; // No user avatar on the dashboard (verified).
		// Text badges: plain strings are read as image URLs by the overlay.
		data.chatbadges = badges.map(function(label){ return { type: "text", text: escapeHtml(label), rawText: label }; });
		data.contentimg = contentimg || "";
		if (badges.some(function(b){ return /vip/i.test(b); })){ data.membership = "vip"; }
		if (badges.some(function(b){ return /mod/i.test(b); })){ data.membership = "mod"; }

		const dedupeKey = username + "|" + badges.join(",") + "|" + message;
		return { data: data, key: dedupeKey };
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
	// Bridge + command handling (same contract as tango.js / xive.js)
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

	// A log clear seen while capture was off stays pending until capture
	// resumes; then the history window restarts so fresh history rows are
	// seeded, not sent.
	function resumeHistoryIfPending(){
		if (isExtensionOn && clearPending){
			clearPending = false;
			historyMode = true;
			historyStart = Date.now();
			lastAddTime = Date.now();
		}
	}

	chrome.runtime.onMessage.addListener(function(request, sender, sendResponse){
		try {
			if (request === "getSource") { sendResponse(CONFIG.SOURCE_TYPE); return; }
			if (request === "focusChat") { sendResponse(focusChatInput()); return; }
			if (request && typeof request === "object" && ("settings" in request || "state" in request)){
				if ("settings" in request){ settings = request.settings || {}; }
				if ("state" in request){
					isExtensionOn = !!request.state;
					resumeHistoryIfPending();
				}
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
		if ("state" in response) { isExtensionOn = !!response.state; resumeHistoryIfPending(); }
	});

	//////////////////////////////
	// MutationObserver bootstrap
	//////////////////////////////
	function findContainer(){
		try {
			for (const sel of CONFIG.CONTAINER_SELECTORS){
				const cont = document.querySelector(sel);
				if (cont){ return cont; }
			}
		} catch(e){}
		// Fallback: any scroll container that actually holds group rows.
		try {
			const cands = Array.from(document.querySelectorAll("div.flex-1.overflow-y-auto"));
			for (const c of cands){
				if (c.querySelector("div.group")){ return c; }
			}
		} catch(e){}
		return null;
	}

	function onMutations(mutations){
		mutations.forEach(function(m){
			// Record a cleared log even while capture is off, so rows rendered
			// after capture resumes are seeded, not sent.
			try {
				if (m.type === "childList" && m.removedNodes.length > 0 &&
					chatObserverTarget && chatObserverTarget.childNodes.length === 0){
					historyMode = true;
					historyStart = Date.now();
					lastAddTime = Date.now();
					if (!isExtensionOn){ clearPending = true; }
				}
			} catch(e){}
			if (!isExtensionOn){ return; }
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
			// Do not settle history while capture is off; rows that render
			// when capture resumes must still be seeded.
			if (!isExtensionOn){ return; }
			if (historyMode && (Date.now() - lastAddTime >= 3000 ||
				Date.now() - historyStart >= 20000)){
				historyMode = false;
				console.log("social stream (woupi): history settled, live mode on");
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
