const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 16 * 1024, // 16 KB max packet — text-only lightweight limit
  pingInterval: 20000,
  pingTimeout: 20000,
  cors: {
    origin: [
      'https://presidency-blindmatch.onrender.com',
      'https://localhost',
      'http://localhost',
      'capacitor://localhost'
    ],
    methods: ['GET', 'POST']
  }
});

// Basic security headers
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/robots.txt', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const today = new Date().toISOString().split('T')[0];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
});

app.get('/download/app.apk', (_req, res) => {
  res.redirect(302, 'https://github.com/shanto-stack/presidency-blindmatch/releases/download/v1.0.0/Presidency-Blindmatch.apk');
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    online: getActiveOnlineCount(),
    waiting: waitingQueue.length,
    rooms: activePairs.size
  });
});

// ============================================================
// IN-MEMORY MATCHMAKING STATE (100% Traceless — No Database)
// ============================================================
const waitingQueue = [];      // array of socket ids
const activePairs = new Map(); // socketId -> { roomId, partnerId }
const userMeta = new Map();    // socketId -> { gender: 'male' | 'female', ageVerified: true }
const socketToUid = new Map(); // socketId -> persistent anonymous userId
const uidToSockets = new Map(); // userId -> Set<socketId>
const socketVisible = new Map(); // socketId -> boolean (true only when tab is actively visible)
const roomStats = new Map();   // roomId -> { msgCount, unlocked, saveRequests: Set<socketId> }
const userWatchers = new Map(); // targetUid -> Set<watcherUid> (who saved targetUid)
const recentSkips = new Map(); // socketId -> Set of recently skipped partnerIds
const lastMessageTime = new Map(); // socketId -> timestamp (anti-spam)
const blockedIds = new Map();  // socketId -> Set of blocked partnerIds
const reportedCounts = new Map(); // ip -> count (lightweight moderation)
const violationRecords = new Map(); // key (ip:<ip> or uid:<uid>) -> { strikes, banTier, blockedUntil }
const vibeScores = new Map(); // key (ip:<ip> or uid:<uid>) -> number (0..100, default 50, hidden Good Vibe Score)

const ALLOWED_REACTIONS = new Set(['❤️', '😂', '😮', '😢', '😡', '👍']);
// Convert Bengali digits (০-৯) & full-width digits to ASCII digits (0-9)
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function normalizeDigits(str) {
  let out = '';
  for (const ch of str) {
    const idx = BN_DIGITS.indexOf(ch);
    if (idx !== -1) {
      out += String(idx);
    } else if (ch >= '\uFF10' && ch <= '\uFF19') {
      out += String(ch.charCodeAt(0) - 0xFF10);
    } else {
      out += ch;
    }
  }
  return out;
}

// Strict server-side anti-number / anti-link / anti-contact filter
function checkMessageSafety(rawText) {
  if (typeof rawText !== 'string') return { ok: false, reason: 'invalid' };
  const text = rawText.trim();
  if (!text) return { ok: false, reason: 'empty' };
  if (text.length > 500) return { ok: false, reason: 'too_long' };

  const normalized = normalizeDigits(text);

  // 1. Block ANY phone/contact number tricks (even spaced, dashed, dotted, bracketed)
  // Extract all digits — if 5 or more digits appear in the message, block it!
  const digitsOnly = normalized.replace(/[^0-9]/g, '');
  if (digitsOnly.length >= 5) {
    return { ok: false, reason: 'no_numbers', strike: true };
  }

  // Block Bangladesh mobile prefixes even partially written with separators
  if (/(\+?88\s*0?1|0\s*1\s*[3-9])/.test(normalized.replace(/[\s\-_.()]+/g, ''))) {
    return { ok: false, reason: 'no_numbers', strike: true };
  }

  // 2. Block URLs, links, domains, emails, social handles
  const lower = text.toLowerCase();
  if (/(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|bd|me|io|xyz|info|ly|gg|co|in|app|live)\b)/i.test(lower)) {
    return { ok: false, reason: 'no_links', strike: true };
  }
  if (/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/i.test(lower)) {
    return { ok: false, reason: 'no_links', strike: true };
  }
  if (/(^|\s)@[a-z0-9_.]{3,}/i.test(lower)) {
    return { ok: false, reason: 'no_links', strike: true };
  }

  // 3. Block common contact-app keywords combined with sharing intent
  if (/\b(whatsapp|telegram|imo|viber|snapchat|fb\.com|wa\.me|t\.me|instagram\.com|messenger)\b/i.test(lower)) {
    return { ok: false, reason: 'no_links', strike: true };
  }

  // 4. Block number-words used to bypass digit checks (e.g. "zero one seven...")
  const numberWords = lower.match(/\b(zero|one|two|three|four|five|six|seven|eight|nine|oh|শূন্য|এক|দুই|তিন|চার|পাঁচ|ছয়|ছয়|সাত|আট|নয়|নয়)\b/g);
  if (numberWords && numberWords.length >= 4) {
    return { ok: false, reason: 'no_numbers', strike: true };
  }

  // 5. Block abusive language / profanity / slurs (English + Banglish + Bengali)
  const abuseEn = /\b(fuck|fucking|fucker|motherfucker|mf|bitch|slut|whore|dick|cock|pussy|asshole|bastard|cunt|blowjob|handjob|rape|rapist|nude|nudes|sexting|horny|boobs|tits|porn|xxx)\b/i;
  const abuseBanglish = /\b(magi|magir|khanki|khankir|chuda|chudi|chud|choda|chodo|chod|bhoda|boda|bokachoda|bkcd|mc|bc|bal|bara|baal|shalar|shala|haramjada|haramzada|kuttar|kutta|suorer|suor|hijra|madarchod|behenchod|banchod|randi|chutmarani|lauda|lawda|gaand|gand)\b/i;
  const abuseBn = /(মাগি|খানকি|চুদা|চুদি|চুদ|চোদা|চোদ|ভোদা|বোকাচোদা|মাদারচোদ|বাল|বাড়া|বাড়া|শালার|হারামজাদা|কুত্তার|শুয়োরের|রান্ডি|ধোন|গুদ|নুনু)/;
  if (abuseEn.test(lower) || abuseBanglish.test(lower) || abuseBn.test(text)) {
    return { ok: false, reason: 'abuse', strike: true };
  }

  // 6. Block illegal / dangerous / blackmail / threat content
  const illegalEn = /\b(cocaine|heroin|meth|yaba|weed|marijuana|drug\s*deal|gun|pistol|weapon|bomb|explosive|kill\s*you|murder|blackmail|extort|suicide|self\s*harm|child\s*porn|cp\b|scam|carding|hack\s*(your|account))\b/i;
  const illegalBn = /(ইয়াবা|ইয়াবা|গাঁজা|হেরোইন|ফেনসিডিল|অস্ত্র|পিস্তল|বোমা|খুন\s*করব|মেরে\s*ফেলব|ব্ল্যাকমেইল|আত্মহত্যা)/;
  if (illegalEn.test(lower) || illegalBn.test(text)) {
    return { ok: false, reason: 'illegal', strike: true };
  }

  // 7. Block sharing or asking for personal info (numbers, socials, address, location, money/NID, pics)
  const personalEn = /\b(phone\s*number|mobile\s*number|contact\s*number|home\s*address|real\s*name|full\s*name|nid|national\s*id|passport|bkash|nagad|rocket|bank\s*account|credit\s*card|debit\s*card|otp|password)\b/i;
  const askPersonalEn = /\b(give|send|share|tell|drop|dm)\s*(me\s*)?(your\s*)?(number|num|no|fb|facebook|insta|instagram|snap|snapchat|whatsapp|wa|telegram|tg|imo|email|address|location|pic|photo|selfie|nude)\b/i;
  const askBanglish = /\b(tomar|tumar|tmr|apnar)\s*(number|num|no|fb|id|insta|whatsapp|imo|basha|basa|bari|thikana|naam|name|pic|chobi)\b|\b(kothay\s*thako|kothai\s*thako|bari\s*kothay|basa\s*kothay|number\s*(dao|de|den|diba)|id\s*(dao|de|den|diba)|pic\s*(dao|de|den|diba))\b/i;
  const personalBn = /(ফোন\s*নম্বর|মোবাইল\s*নম্বর|নাম্বার\s*(দাও|দে|দেন|দিবা)|আইডি\s*(দাও|দে|দেন)|ঠিকানা|বাসা\s*কোথায়|কোথায়\s*থাকো|বাড়ি\s*কোথায়|আসল\s*নাম|বিকাশ|নগদ|রকেট|পাসওয়ার্ড|ছবি\s*(দাও|দে|দেন)|পিক\s*(দাও|দে))/;
  if (personalEn.test(lower) || askPersonalEn.test(lower) || askBanglish.test(lower) || personalBn.test(text)) {
    return { ok: false, reason: 'personal_info', strike: true };
  }

  return { ok: true, text };
}

function getViolationKeys(socket) {
  const keys = [`ip:${getClientIp(socket)}`];
  const uid = socketToUid.get(socket.id);
  if (uid) keys.push(`uid:${uid}`);
  return keys;
}

function getActiveBan(socket) {
  const now = Date.now();
  let maxUntil = 0;
  let maxTier = 0;
  for (const key of getViolationKeys(socket)) {
    const rec = violationRecords.get(key);
    if (rec && rec.blockedUntil > now && rec.blockedUntil > maxUntil) {
      maxUntil = rec.blockedUntil;
      maxTier = rec.banTier || 1;
    }
  }
  if (maxUntil > now) {
    return {
      blocked: true,
      remainingMs: maxUntil - now,
      durationMinutes: maxTier >= 2 ? 60 : 5
    };
  }
  return { blocked: false, remainingMs: 0, durationMinutes: 0 };
}

function recordViolation(socket, reason) {
  const now = Date.now();
  const keys = getViolationKeys(socket);
  let strikes = 0;
  let banTier = 0;
  for (const key of keys) {
    const rec = violationRecords.get(key);
    if (rec) {
      strikes = Math.max(strikes, rec.strikes || 0);
      banTier = Math.max(banTier, rec.banTier || 0);
    }
  }

  if (strikes === 0) {
    const nextRec = { strikes: 1, banTier: 0, blockedUntil: 0 };
    for (const key of keys) violationRecords.set(key, { ...nextRec });
    adjustVibeScore(socket, -12);
    return { action: 'warn', reason };
  }

  // 2nd violation -> 5 min block; 3rd+ violation -> 1 hour block
  const nextTier = banTier === 0 ? 1 : 2;
  const durationMinutes = nextTier === 1 ? 5 : 60;
  const blockedUntil = now + durationMinutes * 60 * 1000;
  const nextRec = { strikes: strikes + 1, banTier: nextTier, blockedUntil };
  for (const key of keys) violationRecords.set(key, { ...nextRec });
  adjustVibeScore(socket, -25);

  return {
    action: 'ban',
    reason,
    durationMinutes,
    remainingMs: durationMinutes * 60 * 1000
  };
}

function getVibeScore(socket) {
  let minScore = 50;
  let hasRecord = false;
  for (const key of getViolationKeys(socket)) {
    if (vibeScores.has(key)) {
      const val = vibeScores.get(key);
      minScore = hasRecord ? Math.min(minScore, val) : val;
      hasRecord = true;
    }
  }
  return minScore;
}

function adjustVibeScore(socket, delta) {
  if (!socket || !delta) return;
  for (const key of getViolationKeys(socket)) {
    const cur = vibeScores.has(key) ? vibeScores.get(key) : 50;
    const next = Math.max(0, Math.min(100, cur + delta));
    vibeScores.set(key, next);
  }
}

function getVibeTier(score) {
  if (score >= 65) return 2; // High Vibe
  if (score >= 30) return 1; // Neutral Vibe
  return 0;                  // Low Vibe / Troll
}

function getClientIp(socket) {
  const fwd = socket.handshake.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return socket.handshake.address || 'unknown';
}

function removeFromQueue(socketId) {
  const idx = waitingQueue.indexOf(socketId);
  if (idx !== -1) waitingQueue.splice(idx, 1);
}

function getActiveOnlineCount() {
  let count = 0;
  for (const [sid, isVis] of socketVisible.entries()) {
    if (isVis && io.sockets.sockets.has(sid)) count += 1;
  }
  return count;
}

function isUidVisiblyOnline(uid) {
  const sids = uidToSockets.get(uid);
  if (!sids) return false;
  for (const sid of sids) {
    if (socketVisible.get(sid) === true && io.sockets.sockets.has(sid)) return true;
  }
  return false;
}

function broadcastOnlineCount() {
  io.emit('online_count', getActiveOnlineCount());
}

function leaveCurrentPair(socket, notifyReason = 'partner_left') {
  const pair = activePairs.get(socket.id);
  if (!pair) return;

  const { roomId, partnerId } = pair;
  activePairs.delete(socket.id);
  activePairs.delete(partnerId);
  roomStats.delete(roomId);

  socket.leave(roomId);
  const partnerSocket = io.sockets.sockets.get(partnerId);
  if (partnerSocket) {
    partnerSocket.leave(roomId);
    partnerSocket.emit('partner_disconnected', { reason: notifyReason });
  }
}

function tryMatch(socket) {
  // Already in a pair? Skip safely first.
  if (activePairs.has(socket.id)) return;
  removeFromQueue(socket.id);

  const mySkipped = recentSkips.get(socket.id) || new Set();
  const myBlocked = blockedIds.get(socket.id) || new Set();
  const myVibe = getVibeScore(socket);
  const myTier = getVibeTier(myVibe);

  // Evaluate all compatible waiting strangers and pick the closest Vibe Karma match
  // (High-vibe users pair with high-vibe users; trolls pair with trolls)
  let bestIdx = -1;
  let bestCost = Infinity;
  for (let i = 0; i < waitingQueue.length; i++) {
    const candidateId = waitingQueue[i];
    if (candidateId === socket.id) continue;
    const candidate = io.sockets.sockets.get(candidateId);
    if (!candidate || activePairs.has(candidateId)) {
      waitingQueue.splice(i, 1);
      i--;
      continue;
    }
    const candSkipped = recentSkips.get(candidateId) || new Set();
    const candBlocked = blockedIds.get(candidateId) || new Set();
    if (myBlocked.has(candidateId) || candBlocked.has(socket.id)) continue;

    const isRecentlySkipped = mySkipped.has(candidateId) || candSkipped.has(socket.id);
    if (isRecentlySkipped && waitingQueue.length > 1) {
      continue;
    }

    const candVibe = getVibeScore(candidate);
    const candTier = getVibeTier(candVibe);
    const tierDist = Math.abs(myTier - candTier);
    const scoreDist = Math.abs(myVibe - candVibe);
    const cost = tierDist * 200 + scoreDist + (isRecentlySkipped ? 500 : 0);

    if (cost < bestCost) {
      bestCost = cost;
      bestIdx = i;
    }
  }

  if (bestIdx === -1) {
    waitingQueue.push(socket.id);
    socket.emit('waiting');
    return;
  }

  const partnerId = waitingQueue.splice(bestIdx, 1)[0];
  const partner = io.sockets.sockets.get(partnerId);
  if (!partner) {
    waitingQueue.push(socket.id);
    socket.emit('waiting');
    return;
  }

  const roomId = `r_${socket.id.slice(0, 6)}_${partnerId.slice(0, 6)}_${Date.now()}`;
  socket.join(roomId);
  partner.join(roomId);

  activePairs.set(socket.id, { roomId, partnerId });
  activePairs.set(partnerId, { roomId, partnerId: socket.id });
  roomStats.set(roomId, {
    msgCount: 0,
    unlocked: false,
    startedAt: Date.now(),
    cleanBonus: new Map(),
    vibeAwarded: false,
    saveRequests: new Set()
  });

  const myMeta = userMeta.get(socket.id) || {};
  const partnerMeta = userMeta.get(partnerId) || {};

  socket.emit('matched', { partnerGender: partnerMeta.gender || null });
  partner.emit('matched', { partnerGender: myMeta.gender || null });
}

function registerWatcher(watcherUid, targetUid) {
  if (!watcherUid || !targetUid || watcherUid === targetUid) return;
  if (!userWatchers.has(targetUid)) userWatchers.set(targetUid, new Set());
  userWatchers.get(targetUid).add(watcherUid);
}

function unregisterWatcher(watcherUid, targetUid) {
  const set = userWatchers.get(targetUid);
  if (set) {
    set.delete(watcherUid);
    if (set.size === 0) userWatchers.delete(targetUid);
  }
}

function notifyWatchersOnline(uid) {
  const watchers = userWatchers.get(uid);
  if (!watchers || watchers.size === 0) return;
  // Determine gender if currently known
  let gender = null;
  const mySockets = uidToSockets.get(uid);
  if (mySockets) {
    for (const sid of mySockets) {
      const m = userMeta.get(sid);
      if (m && m.gender) { gender = m.gender; break; }
    }
  }
  for (const watcherUid of watchers) {
    const wSockets = uidToSockets.get(watcherUid);
    if (!wSockets) continue;
    for (const wsid of wSockets) {
      const ws = io.sockets.sockets.get(wsid);
      if (ws) ws.emit('saved_contact_online', { userId: uid, gender });
    }
  }
}

function notifyWatchersOffline(uid) {
  const watchers = userWatchers.get(uid);
  if (!watchers || watchers.size === 0) return;
  for (const watcherUid of watchers) {
    const wSockets = uidToSockets.get(watcherUid);
    if (!wSockets) continue;
    for (const wsid of wSockets) {
      const ws = io.sockets.sockets.get(wsid);
      if (ws) ws.emit('saved_contact_offline', { userId: uid });
    }
  }
}

function emitContactsStatus(socket, ids) {
  if (!Array.isArray(ids)) return;
  const onlineIds = [];
  for (const id of ids.slice(0, 100)) {
    if (typeof id === 'string' && isUidVisiblyOnline(id)) {
      onlineIds.push(id);
    }
  }
  socket.emit('contacts_status', { onlineIds });
}

function markRecentSkip(aId, bId) {
  if (!recentSkips.has(aId)) recentSkips.set(aId, new Set());
  const set = recentSkips.get(aId);
  set.add(bId);
  if (set.size > 3) {
    const first = set.values().next().value;
    set.delete(first);
  }
}

io.on('connection', (socket) => {
  const authUid = socket.handshake && socket.handshake.auth && socket.handshake.auth.userId;
  const uid = (typeof authUid === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(authUid))
    ? authUid
    : `u_${socket.id}`;
  const initVisible = !(socket.handshake && socket.handshake.auth && socket.handshake.auth.visible === false);
  socketToUid.set(socket.id, uid);
  const wasVisiblyOnline = isUidVisiblyOnline(uid);
  socketVisible.set(socket.id, initVisible);
  if (!uidToSockets.has(uid)) uidToSockets.set(uid, new Set());
  uidToSockets.get(uid).add(socket.id);
  if (!wasVisiblyOnline && isUidVisiblyOnline(uid)) notifyWatchersOnline(uid);

  broadcastOnlineCount();

  socket.on('presence_state', (payload) => {
    const myUid = socketToUid.get(socket.id);
    if (!myUid) return;
    const prevOnline = isUidVisiblyOnline(myUid);
    const nextVis = Boolean(payload && payload.visible);
    if (socketVisible.get(socket.id) === nextVis) return;
    socketVisible.set(socket.id, nextVis);
    broadcastOnlineCount();
    const nowOnline = isUidVisiblyOnline(myUid);
    if (!prevOnline && nowOnline) {
      notifyWatchersOnline(myUid);
    } else if (prevOnline && !nowOnline) {
      notifyWatchersOffline(myUid);
    }
  });

  socket.on('sync_contacts', (ids) => {
    const myUid = socketToUid.get(socket.id);
    if (!myUid || !Array.isArray(ids)) return;
    for (const targetUid of ids.slice(0, 100)) {
      if (typeof targetUid === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(targetUid)) {
        registerWatcher(myUid, targetUid);
      }
    }
    emitContactsStatus(socket, ids);
  });

  socket.on('remove_saved_contact', (targetUid) => {
    const myUid = socketToUid.get(socket.id);
    if (myUid && typeof targetUid === 'string') {
      unregisterWatcher(myUid, targetUid);
    }
  });

  socket.on('invite_saved_contact', (payload = {}) => {
    const activeBan = getActiveBan(socket);
    if (activeBan.blocked) {
      socket.emit('blocked_notice', {
        reason: 'policy_ban',
        durationMinutes: activeBan.durationMinutes,
        remainingMs: activeBan.remainingMs
      });
      return;
    }
    const myUid = socketToUid.get(socket.id);
    const targetUid = payload && payload.targetUid;
    if (!myUid || typeof targetUid !== 'string' || targetUid === myUid) return;

    // Ensure inviter has valid userMeta if inviting directly from landing/favorites
    if (!userMeta.has(socket.id)) {
      const g = payload.gender;
      const validG = (g === 'male' || g === 'female' || g === 'stranger') ? g : 'stranger';
      userMeta.set(socket.id, { gender: validG, ageVerified: true });
    }

    if (!isUidVisiblyOnline(targetUid)) {
      socket.emit('invite_status', { ok: false, reason: 'offline' });
      return;
    }
    const targetSids = uidToSockets.get(targetUid);
    let targetSocket = null;
    if (targetSids) {
      for (const sid of targetSids) {
        if (socketVisible.get(sid) === true && io.sockets.sockets.has(sid)) {
          targetSocket = io.sockets.sockets.get(sid);
          break;
        }
      }
    }
    if (!targetSocket) {
      socket.emit('invite_status', { ok: false, reason: 'offline' });
      return;
    }
    const myMeta = userMeta.get(socket.id) || {};
    targetSocket.emit('direct_chat_invite', {
      fromUid: myUid,
      fromGender: myMeta.gender || null
    });
    socket.emit('invite_status', { ok: true, reason: 'sent' });
  });

  socket.on('accept_direct_invite', (payload = {}) => {
    const myUid = socketToUid.get(socket.id);
    const fromUid = payload && payload.fromUid;
    if (!myUid || typeof fromUid !== 'string' || fromUid === myUid) return;

    if (!userMeta.has(socket.id)) {
      const g = payload.gender;
      const validG = (g === 'male' || g === 'female' || g === 'stranger') ? g : 'stranger';
      userMeta.set(socket.id, { gender: validG, ageVerified: true });
    }

    const fromSids = uidToSockets.get(fromUid);
    let fromSocket = null;
    if (fromSids) {
      for (const sid of fromSids) {
        const s = io.sockets.sockets.get(sid);
        if (s) {
          fromSocket = s;
          if (socketVisible.get(sid) === true) break;
        }
      }
    }
    if (!fromSocket) {
      socket.emit('invite_status', { ok: false, reason: 'offline' });
      return;
    }

    removeFromQueue(socket.id);
    removeFromQueue(fromSocket.id);
    leaveCurrentPair(socket, 'partner_left');
    leaveCurrentPair(fromSocket, 'partner_left');

    const roomId = `r_${fromSocket.id.slice(0, 6)}_${socket.id.slice(0, 6)}_${Date.now()}`;
    socket.join(roomId);
    fromSocket.join(roomId);

    activePairs.set(socket.id, { roomId, partnerId: fromSocket.id });
    activePairs.set(fromSocket.id, { roomId, partnerId: socket.id });
    roomStats.set(roomId, {
      msgCount: 0,
      unlocked: false,
      startedAt: Date.now(),
      cleanBonus: new Map(),
      vibeAwarded: false,
      saveRequests: new Set()
    });

    const myMeta = userMeta.get(socket.id) || {};
    const fromMeta = userMeta.get(fromSocket.id) || {};
    socket.emit('matched', { partnerGender: fromMeta.gender || null, isDirect: true });
    fromSocket.emit('matched', { partnerGender: myMeta.gender || null, isDirect: true });
  });

  socket.on('decline_direct_invite', (payload = {}) => {
    const fromUid = payload && payload.fromUid;
    if (typeof fromUid !== 'string') return;
    const fromSids = uidToSockets.get(fromUid);
    if (!fromSids) return;
    for (const sid of fromSids) {
      const s = io.sockets.sockets.get(sid);
      if (s) s.emit('invite_status', { ok: false, reason: 'declined' });
    }
  });

  socket.on('request_save_contact', () => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;
    const stats = roomStats.get(pair.roomId);
    if (!stats || stats.msgCount < 10) return;

    stats.saveRequests.add(socket.id);
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (!partner) return;

    // Mutual save: both agreed!
    if (stats.saveRequests.has(pair.partnerId)) {
      const myUid = socketToUid.get(socket.id);
      const partnerUid = socketToUid.get(pair.partnerId);
      const myMeta = userMeta.get(socket.id) || {};
      const partnerMeta = userMeta.get(pair.partnerId) || {};
      registerWatcher(myUid, partnerUid);
      registerWatcher(partnerUid, myUid);
      adjustVibeScore(socket, 6);
      adjustVibeScore(partner, 6);
      const savedAt = Date.now();
      socket.emit('contact_saved', {
        partnerUid,
        partnerGender: partnerMeta.gender || null,
        savedAt
      });
      partner.emit('contact_saved', {
        partnerUid: myUid,
        partnerGender: myMeta.gender || null,
        savedAt
      });
    } else {
      socket.emit('save_request_sent');
      partner.emit('save_request_received');
    }
  });

  socket.on('find_stranger', (payload = {}) => {
    const activeBan = getActiveBan(socket);
    if (activeBan.blocked) {
      socket.emit('blocked_notice', {
        reason: 'policy_ban',
        durationMinutes: activeBan.durationMinutes,
        remainingMs: activeBan.remainingMs
      });
      return;
    }
    const ip = getClientIp(socket);
    if ((reportedCounts.get(ip) || 0) >= 6) {
      socket.emit('blocked_notice', { reason: 'temp_ban' });
      return;
    }
    const gender = payload && payload.gender;
    const ageVerified = Boolean(payload && payload.ageVerified);
    if (!ageVerified || (gender !== 'male' && gender !== 'female' && gender !== 'stranger')) {
      socket.emit('entry_required');
      return;
    }
    userMeta.set(socket.id, { gender, ageVerified: true });
    leaveCurrentPair(socket, 'partner_left');
    tryMatch(socket);
  });

  socket.on('skip_stranger', () => {
    const activeBan = getActiveBan(socket);
    if (activeBan.blocked) {
      socket.emit('blocked_notice', {
        reason: 'policy_ban',
        durationMinutes: activeBan.durationMinutes,
        remainingMs: activeBan.remainingMs
      });
      return;
    }
    if (!userMeta.has(socket.id)) {
      socket.emit('entry_required');
      return;
    }
    const pair = activePairs.get(socket.id);
    if (pair) {
      const stats = roomStats.get(pair.roomId);
      if (stats && Date.now() - (stats.startedAt || 0) < 10000 && stats.msgCount < 2) {
        adjustVibeScore(socket, -1); // Rapidly skipping within 10s
      }
      markRecentSkip(socket.id, pair.partnerId);
      leaveCurrentPair(socket, 'partner_skipped');
    }
    tryMatch(socket);
  });

  socket.on('stop_chat', () => {
    removeFromQueue(socket.id);
    leaveCurrentPair(socket, 'partner_left');
    socket.emit('stopped');
  });

  socket.on('typing', (isTyping) => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (partner) partner.emit('partner_typing', Boolean(isTyping));
  });

  socket.on('messages_seen', (payload) => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;
    const upToTs = Number(payload && payload.upToTs) || Date.now();
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (partner) partner.emit('partner_seen', { upToTs });
  });

  socket.on('change_theme', (payload) => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;
    const theme = payload && payload.theme;
    const allowed = new Set(['midnight', 'love', 'dusk', 'ocean', 'aurora', 'rose']);
    if (!allowed.has(theme)) return;
    socket.emit('theme_changed', { theme, who: 'me' });
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (partner) partner.emit('theme_changed', { theme, who: 'them' });
  });

  socket.on('react_message', (payload) => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;
    const msgId = payload && payload.msgId;
    const emoji = payload && payload.emoji;
    if (typeof msgId !== 'string' || !/^m_[a-zA-Z0-9_]{4,32}$/.test(msgId)) return;
    const validEmoji = emoji === null ? null : (ALLOWED_REACTIONS.has(emoji) ? emoji : undefined);
    if (validEmoji === undefined) return;

    socket.emit('message_reaction', { msgId, emoji: validEmoji, who: 'me' });
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (partner) {
      partner.emit('message_reaction', { msgId, emoji: validEmoji, who: 'them' });
    }
  });

  socket.on('send_message', (payload) => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;

    // Rate limit: max ~1 msg per 250ms
    const now = Date.now();
    const prev = lastMessageTime.get(socket.id) || 0;
    if (now - prev < 250) {
      adjustVibeScore(socket, -2);
      socket.emit('message_blocked', { reason: 'too_fast' });
      return;
    }

    const check = checkMessageSafety(payload && payload.text);
    let firstStrikeWarningReason = null;
    if (!check.ok) {
      if (check.strike) {
        const outcome = recordViolation(socket, check.reason);
        if (outcome.action === 'warn') {
          // 1st offense: still deliver the message, then show mid-chat warning
          firstStrikeWarningReason = outcome.reason;
        } else {
          leaveCurrentPair(socket, 'partner_violated');
          socket.emit('blocked_notice', {
            reason: 'policy_ban',
            violation: outcome.reason,
            durationMinutes: outcome.durationMinutes,
            remainingMs: outcome.remainingMs
          });
          return;
        }
      } else {
        socket.emit('message_blocked', { reason: check.reason });
        return;
      }
    }

    const finalText = check.ok ? check.text : String(payload.text).trim();
    lastMessageTime.set(socket.id, now);
    const msgId = `m_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const msgObj = { id: msgId, text: finalText, ts: now };

    // Deliver immediately to partner & echo confirmation to sender (never stored!)
    socket.emit('message_sent', msgObj);
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (partner) {
      partner.emit('message_received', msgObj);
    }

    if (firstStrikeWarningReason) {
      socket.emit('chat_warning', { reason: firstStrikeWarningReason });
    }

    // Track message count in this room to unlock contact/conversation save at 10 messages & reward Good Vibe
    const stats = roomStats.get(pair.roomId);
    if (stats) {
      stats.msgCount += 1;
      if (check.ok) {
        const prevClean = (stats.cleanBonus && stats.cleanBonus.get(socket.id)) || 0;
        if (prevClean < 25 && stats.cleanBonus) {
          const nextClean = prevClean + 1;
          stats.cleanBonus.set(socket.id, nextClean);
          if (nextClean % 5 === 0) adjustVibeScore(socket, 1);
        }
      }
      if (!stats.vibeAwarded && (stats.msgCount >= 10 || (now - (stats.startedAt || now) >= 120000 && stats.msgCount >= 4))) {
        stats.vibeAwarded = true;
        adjustVibeScore(socket, 4);
        if (partner) adjustVibeScore(partner, 4);
      }
      if (stats.msgCount >= 10 && !stats.unlocked) {
        stats.unlocked = true;
        socket.emit('save_unlocked', { count: stats.msgCount });
        if (partner) partner.emit('save_unlocked', { count: stats.msgCount });
      }
    }
  });

  socket.on('report_partner', () => {
    const pair = activePairs.get(socket.id);
    if (!pair) return;
    const partner = io.sockets.sockets.get(pair.partnerId);
    if (partner) {
      const pip = getClientIp(partner);
      reportedCounts.set(pip, (reportedCounts.get(pip) || 0) + 1);
      adjustVibeScore(partner, -15);
    }
    if (!blockedIds.has(socket.id)) blockedIds.set(socket.id, new Set());
    blockedIds.get(socket.id).add(pair.partnerId);
    leaveCurrentPair(socket, 'partner_left');
    socket.emit('report_confirmed');
  });

  socket.on('disconnect', () => {
    const myUid = socketToUid.get(socket.id);
    const prevOnline = myUid ? isUidVisiblyOnline(myUid) : false;
    removeFromQueue(socket.id);
    leaveCurrentPair(socket, 'partner_left');
    userMeta.delete(socket.id);
    socketToUid.delete(socket.id);
    socketVisible.delete(socket.id);
    recentSkips.delete(socket.id);
    lastMessageTime.delete(socket.id);
    blockedIds.delete(socket.id);
    if (myUid && uidToSockets.has(myUid)) {
      const set = uidToSockets.get(myUid);
      set.delete(socket.id);
      if (set.size === 0) {
        uidToSockets.delete(myUid);
      }
      if (prevOnline && !isUidVisiblyOnline(myUid)) {
        notifyWatchersOffline(myUid);
      }
    }
    broadcastOnlineCount();
  });
});

// Express fallback error handler (prevents unhandled request crashes)
app.use((err, _req, res, _next) => {
  console.error('Express error:', err && err.message ? err.message : err);
  if (!res.headersSent) {
    res.status(500).json({ ok: false, error: 'internal_error' });
  }
});

// Prevent free-tier memory buildup from long-running report tracking
setInterval(() => {
  if (reportedCounts.size > 5000) {
    reportedCounts.clear();
  }
  if (vibeScores.size > 10000) {
    vibeScores.clear();
  }
  const now = Date.now();
  for (const [k, rec] of violationRecords.entries()) {
    if (rec.blockedUntil > 0 && rec.blockedUntil + 24 * 60 * 60 * 1000 < now) {
      violationRecords.delete(k);
    }
  }
}, 6 * 60 * 60 * 1000).unref();

// Keep Node.js alive on unexpected runtime errors instead of crashing to 502
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err && err.stack ? err.stack : err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

// Graceful shutdown for clean Render redeploys/restarts
process.on('SIGTERM', () => {
  console.log('SIGTERM received — shutting down gracefully...');
  io.close(() => {
    server.close(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 5000).unref();
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Presidency Blindmatch running at http://0.0.0.0:${PORT}`);
});
