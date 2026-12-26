(function () {
	if (window.__SSN_NOVAKORE_ACTIVE__) return;
	window.__SSN_NOVAKORE_ACTIVE__ = true;

	const CONFIG = {
		SOURCE_TYPE: "novakore",
		APP_ORIGIN: "https://app.novakore.xyz",
		SUPABASE_ORIGIN: "https://yhoqukkcgqvfyprcqbyq.supabase.co",
		// Public anon key embedded in the NovaKore web client.
		ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlob3F1a2tjZ3F2ZnlwcmNxYnlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAxNzU5MzEsImV4cCI6MjA3NTc1MTkzMX0.yeGSmu5qiM5pDmEuRj-bmq88B5h7cqsTp4wnlWcmZfo",
		CHANNEL_PREFIX: "creator-chat:",
		STICKER_PREFIX: "__STICKER__|",
		UNLOCKED_STICKER_PREFIX: "__LIVE_UNLOCKED_STICKER__|",
		REACTION_STICKERS: [
			"clip-on-fire", "creator-crush", "kore-heart", "mic-peaked",
			"nova-spark", "squad-love", "stream-tears", "victory-pop",
			"clip-that", "emerald-drop", "first-post", "gg-fist-bump",
			"going-live", "loadout-locked", "run-it-back", "squad-found",
			"squad-mic", "tournament-crown"
		],
		UNLOCKED_STICKERS: {
			laugh: "🤣", heart: "💘", fire: "🌋", sparkle: "🪩",
			love: "💞", party: "🎊", cry: "😭", "heart-hands": "🫶"
		},
		RANKED_STICKERS: {
			"ranked-s1-r1-sticker-1": "/assets/ranked/S1/ranked-s1-r1-sticker-1-stone-e84e684208.png",
			"ranked-s1-r1-sticker-2": "/assets/ranked/S1/ranked-s1-r1-sticker-2-stone-e26c4f1040.png",
			"ranked-s1-r1-sticker-3": "/assets/ranked/S1/ranked-s1-r1-sticker-3-stone-463a66f3ac.png",
			"ranked-s1-r2-sticker-1": "/assets/ranked/S1/ranked-s1-r2-sticker-1-iron-41e0046e1a.png",
			"ranked-s1-r2-sticker-2": "/assets/ranked/S1/ranked-s1-r2-sticker-2-iron-507e8cc950.png",
			"ranked-s1-r2-sticker-3": "/assets/ranked/S1/ranked-s1-r2-sticker-3-iron-65487d3728.png",
			"ranked-s1-r3-sticker-1": "/assets/ranked/S1/ranked-s1-r3-sticker-1-bronze-ae9d564611.png",
			"ranked-s1-r3-sticker-2": "/assets/ranked/S1/ranked-s1-r3-sticker-2-bronze-1c3a7e9815.png",
			"ranked-s1-r3-sticker-3": "/assets/ranked/S1/ranked-s1-r3-sticker-3-bronze-2c93775ad2.png",
			"ranked-s1-r4-sticker-1": "/assets/ranked/S1/ranked-s1-r4-sticker-1-silver-119a4aff80.png",
			"ranked-s1-r4-sticker-2": "/assets/ranked/S1/ranked-s1-r4-sticker-2-silver-5d8da693c7.png",
			"ranked-s1-r4-sticker-3": "/assets/ranked/S1/ranked-s1-r4-sticker-3-silver-613130f5bb.png",
			"ranked-s1-r5-sticker-1": "/assets/ranked/S1/ranked-s1-r5-sticker-1-gold-32dbeebed6.png",
			"ranked-s1-r5-sticker-2": "/assets/ranked/S1/ranked-s1-r5-sticker-2-gold-54d7e46f77.png",
			"ranked-s1-r5-sticker-3": "/assets/ranked/S1/ranked-s1-r5-sticker-3-gold-be6bf4738b.png",
			"ranked-s1-r6-sticker-1": "/assets/ranked/S1/ranked-s1-r6-sticker-1-platinum-46aff05b98.png",
			"ranked-s1-r6-sticker-2": "/assets/ranked/S1/ranked-s1-r6-sticker-2-platinum-45713b53de.png",
			"ranked-s1-r6-sticker-3": "/assets/ranked/S1/ranked-s1-r6-sticker-3-platinum-6aece8cac9.png",
			"ranked-s1-r7-sticker-1": "/assets/ranked/S1/ranked-s1-r7-sticker-1-diamond-94da57a5f5.png",
			"ranked-s1-r7-sticker-2": "/assets/ranked/S1/ranked-s1-r7-sticker-2-diamond-128a420e83.png",
			"ranked-s1-r7-sticker-3": "/assets/ranked/S1/ranked-s1-r7-sticker-3-diamond-1d46fb9924.png",
			"ranked-s1-r8-sticker-1": "/assets/ranked/S1/ranked-s1-r8-sticker-1-ruby-2ac9e133ef.png",
			"ranked-s1-r8-sticker-2": "/assets/ranked/S1/ranked-s1-r8-sticker-2-ruby-c62bc22027.png",
			"ranked-s1-r8-sticker-3": "/assets/ranked/S1/ranked-s1-r8-sticker-3-ruby-bbe39f7f86.png",
			"ranked-s1-r9-sticker-1": "/assets/ranked/S1/ranked-s1-r9-sticker-1-nova-elite-702e75f8b2.png",
			"ranked-s1-r9-sticker-2": "/assets/ranked/S1/ranked-s1-r9-sticker-2-nova-elite-535b0e15bc.png",
			"ranked-s1-r9-sticker-3": "/assets/ranked/S1/ranked-s1-r9-sticker-3-nova-elite-2070e9ff2b.png",
			"ranked-s1-r10-sticker-1": "/assets/ranked/S1/ranked-s1-r10-sticker-1-top-3-2202d7bfc8.png",
			"ranked-s1-r10-sticker-2": "/assets/ranked/S1/ranked-s1-r10-sticker-2-top-3-fc8c870080.png",
			"ranked-s1-r10-sticker-3": "/assets/ranked/S1/ranked-s1-r10-sticker-3-top-3-b82475a28e.png",
			"ranked-s1-r11-sticker-1": "/assets/ranked/S1/ranked-s1-r11-sticker-1-season-champion-b4be79f830.png",
			"ranked-s1-r11-sticker-2": "/assets/ranked/S1/ranked-s1-r11-sticker-2-season-champion-ff968969bc.png",
			"ranked-s1-r11-sticker-3": "/assets/ranked/S1/ranked-s1-r11-sticker-3-season-champion-53ff6ae839.png"
		}
	};

	const SNAPSHOT_URL = CONFIG.SUPABASE_ORIGIN + "/rest/v1/rpc/live_chat_snapshot";
	const REALTIME_URL = "wss://yhoqukkcgqvfyprcqbyq.supabase.co/realtime/v1/websocket?apikey=" + CONFIG.ANON_KEY + "&vsn=1.0.0";
	const POLL_INTERVAL = 60000;

	let settings = {};
	let isExtensionOn = true;
	let creator = "";
	let generation = 0;
	let baselineDone = false;
	let seen = new Set();
	let lastRefreshAt = 0;
	let refreshTimer = null;
	let inFlight = false;
	let queuedRefresh = false;
	let activeController = null;
	let ws = null;
	let wsJoinRef = "";
	let wsRef = 0;
	let heartbeatTimer = null;
	let reconnectTimer = null;
	let reconnectAttempts = 0;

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

	function creatorFromLocation(){
		try {
			const match = /^\/(?:popout|overlay)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/chat\/?$/i.exec(location.pathname || "");
			return match ? match[1].toLowerCase() : "";
		} catch(e){
			return "";
		}
	}

	function normalizeUrl(value){
		if (!value || typeof value !== "string"){ return ""; }
		try {
			const url = new URL(value, CONFIG.APP_ORIGIN);
			return url.protocol === "https:" ? url.href : "";
		} catch(e){
			return "";
		}
	}

	// Map NovaKore sticker ids to the same asset paths the site uses.
	function stickerUrl(name){
		if (!name || !/^[a-zA-Z0-9_:\-]+$/.test(name)){ return ""; }
		if (Object.prototype.hasOwnProperty.call(CONFIG.RANKED_STICKERS, name)){
			return CONFIG.APP_ORIGIN + CONFIG.RANKED_STICKERS[name];
		}
		const market = /^marketplace:([0-9a-f-]{36}):([0-9a-f-]{36})$/i.exec(name);
		if (market){
			return CONFIG.SUPABASE_ORIGIN + "/storage/v1/object/public/marketplace-cosmetics/" + market[1] + "/" + market[2] + ".png";
		}
		const index = CONFIG.REACTION_STICKERS.indexOf(name);
		if (index >= 0){
			const folder = index < 8 ? "01-Reactions" : "02-Gaming-and-Creators";
			return CONFIG.APP_ORIGIN + "/assets/stickers/NovaKore-Chat-Stickers-18/" + folder + "/" + name + ".png";
		}
		return CONFIG.APP_ORIGIN + "/assets/stickers/" + name + ".png";
	}

	function donationAmount(text){
		if (!text){ return ""; }
		const match = /(?:[$€£¥]\s?\d+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?\s?(?:USD|EUR|GBP|CAD|AUD|JPY|dollars?|euros?|pounds?|emeralds?|coins?))/i.exec(text);
		return match ? match[0].trim() : "";
	}

	function textBadge(label){
		return { type: "text", text: escapeHtml(label), rawText: label };
	}

	function buildPayload(m){
		if (!m || typeof m.id !== "string" || !m.id){ return null; }
		const kind = (m.kind || "message").toLowerCase();
		if (kind === "system"){ return null; }

		const username = (m.username || "").trim() || "Member";
		const rawText = typeof m.text === "string" ? m.text : "";
		const data = baseData();
		data.chatname = username;
		data.id = m.id;
		data.meta = { messageId: creator + ":" + m.id };
		data.chatimg = normalizeUrl(m.avatar_url);
		if (m.user_id){ data.userid = String(m.user_id); }

		const badges = [];
		if (m.host){ badges.push(textBadge("Host")); }
		if (m.moderator){
			badges.push(textBadge("Mod"));
			data.mod = true;
		}
		data.chatbadges = badges;

		let contentimg = normalizeUrl(m.image_url);
		let message = "";

		if (kind === "message"){
			if (rawText.indexOf(CONFIG.STICKER_PREFIX) === 0){
				const name = rawText.slice(CONFIG.STICKER_PREFIX.length);
				if (!contentimg){ contentimg = stickerUrl(name); }
				if (!contentimg){ message = name ? "[" + name + "]" : "[Sticker]"; }
			} else if (rawText.indexOf(CONFIG.UNLOCKED_STICKER_PREFIX) === 0){
				const name = rawText.slice(CONFIG.UNLOCKED_STICKER_PREFIX.length);
				message = CONFIG.UNLOCKED_STICKERS[name] || (name ? "[" + name + "]" : "[Sticker]");
			} else {
				message = rawText;
			}
			if (!message && !contentimg){ return null; }
		} else if (kind === "gift"){
			data.event = "gift";
			message = rawText || "sent a gift";
			const amount = donationAmount(rawText);
			if (amount){ data.hasDonation = amount; }
		} else if (kind === "follow"){
			data.event = "new_follower";
			message = rawText || (username + " is now following!");
		} else if (kind === "donation"){
			data.event = "donation";
			message = rawText || "sent a donation";
			const amount = donationAmount(rawText);
			if (amount){ data.hasDonation = amount; }
		} else {
			if (!rawText && !contentimg){ return null; }
			message = rawText;
		}

		data.chatmessage = escapeHtml(message);
		data.contentimg = contentimg;
		return data;
	}

	// Keep the newest 200 unique messages in time order, matching the site.
	function cleanMessages(list){
		const byId = new Map();
		(Array.isArray(list) ? list : []).forEach(function(m){
			if (!m || typeof m.id !== "string" || typeof m.created_at !== "string"){ return; }
			if (!isFinite(Date.parse(m.created_at))){ return; }
			byId.set(m.id, m);
		});
		return Array.from(byId.values()).sort(function(a, b){
			return (Date.parse(a.created_at) - Date.parse(b.created_at)) || a.id.localeCompare(b.id);
		}).slice(-200);
	}

	function markSeen(id){
		if (!id){ return false; }
		if (seen.has(id)){ return true; }
		seen.add(id);
		if (seen.size > 5000){ seen.delete(seen.values().next().value); }
		return false;
	}

	function handleSnapshot(data){
		if (!data || !Array.isArray(data.messages)){ return; }
		const messages = cleanMessages(data.messages);
		if (!baselineDone){
			// Messages already in the chat at startup are history: record and skip.
			messages.forEach(function(m){ markSeen(m.id); });
			baselineDone = true;
			requestRefresh();
			return;
		}
		messages.forEach(function(m){
			if (markSeen(m.id)){ return; }
			if (!isExtensionOn){ return; }
			const payload = buildPayload(m);
			if (payload){ pushMessage(payload); }
		});
	}

	function doRefresh(){
		if (!creator || inFlight){ if (inFlight){ queuedRefresh = true; } return; }
		const gen = generation;
		inFlight = true;
		queuedRefresh = false;
		lastRefreshAt = Date.now();
		let controller = null;
		try { controller = new AbortController(); } catch(e){}
		activeController = controller;
		const timeout = setTimeout(function(){
			try { if (controller){ controller.abort(); } } catch(e){}
		}, 15000);
		const options = {
			method: "POST",
			headers: {
				"apikey": CONFIG.ANON_KEY,
				"Authorization": "Bearer " + CONFIG.ANON_KEY,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ p_creator: creator, p_public: true }),
			cache: "no-store"
		};
		if (controller){ options.signal = controller.signal; }
		fetch(SNAPSHOT_URL, options)
			.then(function(response){ return response.ok ? response.json() : null; })
			.then(function(data){
				if (gen !== generation){ return; }
				if (data){ handleSnapshot(data); }
			})
			.catch(function(){})
			.then(function(){
				clearTimeout(timeout);
				if (gen !== generation){ return; }
				inFlight = false;
				activeController = null;
				if (!baselineDone && !refreshTimer){
					refreshTimer = setTimeout(function(){
						refreshTimer = null;
						if (gen === generation){ requestRefresh(); }
					}, 5000);
				} else if (queuedRefresh){
					queuedRefresh = false;
					requestRefresh();
				}
			});
	}

	function requestRefresh(){
		if (!creator){ return; }
		if (inFlight){ queuedRefresh = true; return; }
		if (refreshTimer){ return; }
		const elapsed = Date.now() - lastRefreshAt;
		if (elapsed < 1000){
			clearTimeout(refreshTimer);
			refreshTimer = setTimeout(function(){
				refreshTimer = null;
				requestRefresh();
			}, Math.max(200, 1000 - elapsed + 20));
			return;
		}
		doRefresh();
	}

	function sendSocket(payload){
		if (!ws || ws.readyState !== 1){ return false; }
		try {
			ws.send(JSON.stringify(payload));
			return true;
		} catch(e){
			return false;
		}
	}

	function dropSocket(socket){
		if (socket && ws && ws !== socket){ return; }
		clearInterval(heartbeatTimer);
		heartbeatTimer = null;
		const old = ws || socket;
		ws = null;
		wsJoinRef = "";
		if (old){
			try {
				old.onopen = old.onmessage = old.onerror = old.onclose = null;
				old.close();
			} catch(e){}
		}
	}

	function scheduleReconnect(gen){
		if (gen !== generation || !creator || ws || reconnectTimer){ return; }
		reconnectAttempts++;
		const delay = Math.min(30000, 2000 * Math.pow(2, Math.min(reconnectAttempts - 1, 4)));
		reconnectTimer = setTimeout(function(){
			reconnectTimer = null;
			if (gen === generation){ connectRealtime(); }
		}, delay);
	}

	function connectRealtime(){
		if (!creator || ws){ return; }
		clearTimeout(reconnectTimer);
		reconnectTimer = null;
		const gen = generation;
		let socket;
		try {
			socket = new WebSocket(REALTIME_URL);
		} catch(e){
			scheduleReconnect(gen);
			return;
		}
		ws = socket;
		socket.onopen = function(){
			if (gen !== generation || ws !== socket){ return; }
			reconnectAttempts = 0;
			wsJoinRef = String(++wsRef);
			sendSocket({
				topic: "realtime:" + CONFIG.CHANNEL_PREFIX + creator,
				event: "phx_join",
				payload: {
					config: {
						broadcast: { ack: false, self: false },
						presence: { key: "" },
						postgres_changes: [],
						private: false
					},
					access_token: CONFIG.ANON_KEY
				},
				ref: wsJoinRef
			});
			clearInterval(heartbeatTimer);
			heartbeatTimer = setInterval(function(){
				if (ws !== socket || socket.readyState !== 1){ return; }
				sendSocket({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++wsRef) });
			}, 25000);
		};
		socket.onmessage = function(event){
			if (gen !== generation || ws !== socket){ return; }
			let msg;
			try { msg = JSON.parse(event.data); } catch(e){ return; }
			if (!msg || typeof msg !== "object"){ return; }
			if (msg.event === "phx_reply" && msg.ref === wsJoinRef){
				if (msg.payload && msg.payload.status === "ok"){
					requestRefresh();
				} else {
					dropSocket(socket);
					scheduleReconnect(gen);
				}
				return;
			}
			if (msg.event === "broadcast" && msg.payload && msg.payload.event === "invalidate"){
				requestRefresh();
				return;
			}
			if (msg.event === "phx_error" || msg.event === "phx_close"){
				dropSocket(socket);
				scheduleReconnect(gen);
			}
		};
		socket.onerror = function(){
			dropSocket(socket);
			scheduleReconnect(gen);
		};
		socket.onclose = function(){
			dropSocket(socket);
			scheduleReconnect(gen);
		};
	}

	function switchCreator(next){
		generation++;
		try { if (activeController){ activeController.abort(); } } catch(e){}
		activeController = null;
		inFlight = false;
		queuedRefresh = false;
		clearTimeout(refreshTimer);
		refreshTimer = null;
		clearTimeout(reconnectTimer);
		reconnectTimer = null;
		reconnectAttempts = 0;
		dropSocket(ws);
		creator = next;
		baselineDone = false;
		seen = new Set();
		lastRefreshAt = 0;
		if (!creator){ return; }
		keepChatActive();
		requestRefresh();
		connectRealtime();
	}

	function syncCreator(){
		const next = creatorFromLocation();
		if (next !== creator){ switchCreator(next); }
	}

	function sendToApp(request, callback){
		try {
			if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id){
				chrome.runtime.sendMessage(chrome.runtime.id, request, callback || function(){});
			} else if (window.ninjafy && window.ninjafy.sendMessage){
				window.ninjafy.sendMessage(null, request, callback || null, window.__SSAPP_TAB_ID__);
			}
		} catch(e){}
	}

	function pushMessage(data){
		if (isExtensionOn){ sendToApp({ message: data }); }
	}

	function chatInput(){
		if (!creatorFromLocation()){ return null; }
		const input = document.querySelector('input[aria-label="Chat message"], textarea[aria-label="Chat message"], input[placeholder^="Send a message"], textarea[placeholder^="Send a message"]');
		if (!input || input.disabled || input.readOnly || input.getAttribute("aria-disabled") === "true"){ return null; }
		return input;
	}

	function updateSettings(request){
		if (!request || typeof request !== "object"){ return; }
		if ("settings" in request){ settings = request.settings || {}; }
		if ("state" in request){ isExtensionOn = !!request.state; }
	}

	if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage){
		chrome.runtime.onMessage.addListener(function(request, sender, respond){
			if (request === "getSource"){ respond(creatorFromLocation() ? CONFIG.SOURCE_TYPE : false); return; }
			if (request === "focusChat"){
				const input = chatInput();
				if (input){ input.focus(); }
				respond(!!input && document.activeElement === input);
				return;
			}
			if (request && typeof request === "object" && ("settings" in request || "state" in request)){
				updateSettings(request);
				respond(true);
				return;
			}
			respond(false);
		});
	}
	sendToApp({ getSettings: true }, updateSettings);

	syncCreator();
	setInterval(syncCreator, 1000);
	setInterval(function(){ if (creator){ requestRefresh(); } }, POLL_INTERVAL);
	window.addEventListener("online", function(){
		requestRefresh();
		connectRealtime();
	});
	window.addEventListener("popstate", syncCreator);

	console.log(`social stream injected (${CONFIG.SOURCE_TYPE})`);

	// Start the background-tab workaround only when there is a chat to capture.
	function keepChatActive(){
		if (keepChatActive.started){ return; }
		keepChatActive.started = true;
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
	}
})();
