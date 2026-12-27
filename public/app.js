(() => {
  const socket = io();

  // i18n Dictionary (EN + বাংলা)
  const I18N = {
    en: {
      brand: 'Presidency Blindmatch',
      online: 'online',
      badge: 'Anonymous • Text Only • Zero Login',
      heroTitle: 'Presidency Blindmatch',
      heroSub: 'Meet someone completely random for a quiet, traceless text chat. No images, no phone numbers, no history — just two strangers talking.',
      genderLabel: 'Are you male or female?',
      genderMale: 'Male',
      genderFemale: 'Female',
      ageLabel: 'I confirm that I am 18 years or older.',
      entryHint: 'Select male or female and check 18+ to enter.',
      startBtn: 'Start Blind Chat',
      rule1: 'Text-only timepass',
      rule2: 'No numbers or links',
      rule3: 'Vanishes when you leave',
      waitingStatus: 'Looking for a stranger...',
      waitingPanelTitle: 'Searching for a stranger...',
      waitingPanelSub: 'Hang tight! As soon as someone else joins, your chat will start automatically.',
      icebreakerLabel: 'Conversation starter',
      badgeMale: '👦 Male • 18+',
      badgeFemale: '👧 Female • 18+',
      partnerMale: '👦 Male',
      partnerFemale: '👧 Female',
      connectedStatus: 'Connected with a stranger',
      endedStatus: 'Chat ended',
      report: 'Report',
      end: 'End',
      next: 'Next',
      newChat: 'New Chat',
      strangerTyping: 'Stranger is typing',
      inputPlaceholder: 'Say something nice...',
      reportTitle: 'Report this stranger?',
      reportDesc: 'This will immediately disconnect you and block them from matching with you again.',
      cancel: 'Cancel',
      confirmReport: 'Report & Leave',
      sysWaiting: 'Waiting for another stranger to join...',
      sysMatched: 'You are now connected to a random stranger. Say hi!',
      sysMatchedMale: 'Connected with a Male stranger. Say hi!',
      sysMatchedFemale: 'Connected with a Female stranger. Say hi!',
      sysPartnerLeft: 'Stranger has disconnected.',
      sysPartnerSkipped: 'Stranger skipped to someone else.',
      sysYouEnded: 'You ended the conversation. All messages are gone.',
      sysReported: 'Stranger reported and blocked. Messages cleared.',
      warnNoNumbers: 'Phone numbers or digit codes are not allowed here.',
      warnNoLinks: 'Links, emails, and social handles are not allowed here.',
      warnNoMedia: 'Images and files are disabled. Text messages only!',
      warnTooFast: 'Slow down a little.',
      warnTooLong: 'Message is too long (max 500 characters).',
      warnTempBan: 'Access temporarily paused due to multiple reports.',
      langBtn: 'বাংলা'
    },
    bn: {
      brand: 'প্রেসিডেন্সি ব্লাইন্ড ম্যাচ',
      online: 'অনলাইন',
      badge: 'অ্যানোনিমাস • শুধু টেক্সট • জিরো লগইন',
      heroTitle: 'প্রেসিডেন্সি ব্লাইন্ড ম্যাচ',
      heroSub: 'সম্পূর্ণ অচেনা একজন মানুষের সাথে নিরিবিলি আড্ডা। কোনো ছবি, ফোন নম্বর বা হিস্ট্রি নেই—শুধু দুজন স্ট্রেঞ্জারের কথা।',
      genderLabel: 'তুমি ছেলে না মেয়ে?',
      genderMale: 'ছেলে',
      genderFemale: 'মেয়ে',
      ageLabel: 'হ্যাঁ, আমার বয়স ১৮ বছর বা তার বেশি।',
      entryHint: 'প্রবেশ করতে ছেলে বা মেয়ে সিলেক্ট করো এবং ১৮+ বয়সের ঘরে টিক চিহ্ন দাও।',
      startBtn: 'আড্ডা শুরু করুন',
      rule1: 'শুধুই টেক্সট আড্ডা',
      rule2: 'নম্বর বা লিংক নিষেধ',
      rule3: 'বের হলেই সব মুছে যাবে',
      waitingStatus: 'একজন স্ট্রেঞ্জার খোঁজা হচ্ছে...',
      waitingPanelTitle: 'একজন স্ট্রেঞ্জার খোঁজা হচ্ছে...',
      waitingPanelSub: 'একটু অপেক্ষা করো! আরেকজন জয়েন করলেই সাথে সাথে তোমাদের চ্যাট শুরু হয়ে যাবে।',
      icebreakerLabel: 'কথা শুরুর আইডিয়া',
      badgeMale: '👦 ছেলে • ১৮+',
      badgeFemale: '👧 মেয়ে • ১৮+',
      partnerMale: '👦 ছেলে',
      partnerFemale: '👧 মেয়ে',
      connectedStatus: 'একজন স্ট্রেঞ্জারের সাথে যুক্ত আছেন',
      endedStatus: 'চ্যাট শেষ হয়েছে',
      report: 'রিপোর্ট',
      end: 'শেষ',
      next: 'পরবর্তী',
      newChat: 'নতুন চ্যাট',
      strangerTyping: 'স্ট্রেঞ্জার লিখছেন',
      inputPlaceholder: 'কিছু লিখুন...',
      reportTitle: 'এই স্ট্রেঞ্জারকে রিপোর্ট করবেন?',
      reportDesc: 'এটি সাথে সাথে সংযোগ বিচ্ছিন্ন করবে এবং তাকে আবার আপনার সাথে ম্যাচ হতে দেবে না।',
      cancel: 'বাতিল',
      confirmReport: 'রিপোর্ট ও বের হোন',
      sysWaiting: 'অন্য একজন স্ট্রেঞ্জার আসার অপেক্ষা করা হচ্ছে...',
      sysMatched: 'একজন অচেনা স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
      sysMatchedMale: 'একজন ছেলে স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
      sysMatchedFemale: 'একজন মেয়ে স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
      sysPartnerLeft: 'স্ট্রেঞ্জার চ্যাট থেকে বেরিয়ে গেছেন।',
      sysPartnerSkipped: 'স্ট্রেঞ্জার অন্য কারও সাথে চলে গেছেন।',
      sysYouEnded: 'আপনি চ্যাট শেষ করেছেন। সব মেসেজ মুছে গেছে।',
      sysReported: 'স্ট্রেঞ্জারকে রিপোর্ট ও ব্লক করা হয়েছে।',
      warnNoNumbers: 'ফোন নম্বর বা সংখ্যার কোড পাঠানো নিষেধ।',
      warnNoLinks: 'লিংক, ইমেইল বা সোশ্যাল আইডি শেয়ার করা নিষেধ।',
      warnNoMedia: 'ছবি বা ফাইল পাঠানো বন্ধ। শুধু টেক্সট লিখুন!',
      warnTooFast: 'একটু ধীরে মেসেজ পাঠান।',
      warnTooLong: 'মেসেজটি অনেক বড় (সর্বোচ্চ ৫০০ অক্ষর)।',
      warnTempBan: 'একাধিক রিপোর্টের কারণে সাময়িকভাবে প্রবেশ বন্ধ করা হয়েছে।',
      langBtn: 'EN'
    }
  };

  const ICEBREAKERS = {
    en: [
      '"Hi! What’s on your mind today?"',
      '"Late night scrolling or just bored?"',
      '"If you could travel anywhere right now, where?"',
      '"Tea or coffee — and why?"',
      '"What song is stuck in your head lately?"'
    ],
    bn: [
      '"হাই! আজকে মন-মেজাজ কেমন?"',
      '"ঘুম আসছে না নাকি এমনিতেই বোরড লাগছে?"',
      '"চা নাকি কফি—কোনটা বেশি পছন্দ?"',
      '"এখন কোন গানটা বারবার শুনছো?"',
      '"আজকের দিনটা কেমন কাটলো?"'
    ]
  };
  let iceIdx = 0;
  let iceTimer = null;

  let lang = localStorage.getItem('pbm_lang') === 'bn' ? 'bn' : 'en';
  let soundOn = true;
  let state = 'landing'; // landing | waiting | connected | ended
  let selectedGender = null; // 'male' | 'female'
  let partnerGender = null;  // 'male' | 'female' | null
  let typingTimeout = null;
  let toastTimeout = null;
  let audioCtx = null;

  // DOM refs
  const landingView = document.getElementById('landingView');
  const chatView = document.getElementById('chatView');
  const onlineCount = document.getElementById('onlineCount');
  const soundToggle = document.getElementById('soundToggle');
  const soundOnIcon = document.getElementById('soundOnIcon');
  const soundOffIcon = document.getElementById('soundOffIcon');
  const langToggle = document.getElementById('langToggle');
  const genderBtns = document.querySelectorAll('.gender-btn');
  const ageConfirm = document.getElementById('ageConfirm');
  const entryHint = document.getElementById('entryHint');
  const startBtn = document.getElementById('startBtn');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const partnerGenderBadge = document.getElementById('partnerGenderBadge');
  const reportBtn = document.getElementById('reportBtn');
  const stopBtn = document.getElementById('stopBtn');
  const messagesEl = document.getElementById('messages');
  const waitingPanel = document.getElementById('waitingPanel');
  const waitingOnlineCount = document.getElementById('waitingOnlineCount');
  const myGenderBadge = document.getElementById('myGenderBadge');
  const icebreakerText = document.getElementById('icebreakerText');
  const typingIndicator = document.getElementById('typingIndicator');
  const warningToast = document.getElementById('warningToast');
  const chatForm = document.getElementById('chatForm');
  const skipBtn = document.getElementById('skipBtn');
  const msgInput = document.getElementById('msgInput');
  const sendBtn = document.getElementById('sendBtn');
  const reportModal = document.getElementById('reportModal');
  const cancelReport = document.getElementById('cancelReport');
  const confirmReport = document.getElementById('confirmReport');

  function t(key) {
    return I18N[lang][key] || I18N.en[key] || key;
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    langToggle.textContent = t('langBtn');
    skipBtn.textContent = state === 'ended' ? t('newChat') : t('next');
    updateGenderBadge();
    updatePartnerBadge();
    updateIcebreaker();
    updateStatusBar();
  }

  function updatePartnerBadge() {
    if (!partnerGenderBadge) return;
    const show = state === 'connected' && (partnerGender === 'male' || partnerGender === 'female');
    partnerGenderBadge.classList.toggle('hidden', !show);
    partnerGenderBadge.classList.remove('male', 'female');
    if (show) {
      partnerGenderBadge.classList.add(partnerGender);
      partnerGenderBadge.textContent = partnerGender === 'male' ? t('partnerMale') : t('partnerFemale');
    }
  }

  function updateGenderBadge() {
    if (!myGenderBadge) return;
    if (selectedGender === 'male') myGenderBadge.textContent = t('badgeMale');
    else if (selectedGender === 'female') myGenderBadge.textContent = t('badgeFemale');
    else myGenderBadge.textContent = '18+';
  }

  function updateIcebreaker() {
    if (!icebreakerText) return;
    const list = ICEBREAKERS[lang] || ICEBREAKERS.en;
    icebreakerText.textContent = list[iceIdx % list.length];
  }

  function showWaitingView(show) {
    if (!waitingPanel) return;
    waitingPanel.classList.toggle('hidden', !show);
    messagesEl.classList.toggle('hidden', show);
    if (show) {
      updateGenderBadge();
      updateIcebreaker();
      clearInterval(iceTimer);
      iceTimer = setInterval(() => {
        iceIdx = (iceIdx + 1) % (ICEBREAKERS[lang] || ICEBREAKERS.en).length;
        updateIcebreaker();
      }, 4200);
    } else {
      clearInterval(iceTimer);
      iceTimer = null;
    }
  }

  function updateStatusBar() {
    statusDot.className = 'status-dot ' + (state === 'connected' ? 'connected' : state === 'waiting' ? 'waiting' : 'ended');
    if (state === 'connected') statusText.textContent = t('connectedStatus');
    else if (state === 'waiting') statusText.textContent = t('waitingStatus');
    else statusText.textContent = t('endedStatus');
    updatePartnerBadge();
    reportBtn.classList.toggle('hidden', state !== 'connected');
  }

  // Subtle Web Audio chime
  function playChime(freq = 640, dur = 0.14) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function showWarning(msg) {
    warningToast.textContent = msg;
    warningToast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => warningToast.classList.add('hidden'), 3200);
  }

  function addSystemMessage(text, isAccent = false) {
    const div = document.createElement('div');
    div.className = 'system-msg' + (isAccent ? ' accent' : '');
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function formatTime(ts) {
    const d = new Date(ts || Date.now());
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addChatBubble(who, text, ts) {
    const row = document.createElement('div');
    row.className = `msg-row ${who}`;

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text; // safe textContent (zero XSS)

    const time = document.createElement('div');
    time.className = 'msg-time';
    time.textContent = formatTime(ts);

    row.appendChild(bubble);
    row.appendChild(time);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setChatEnabled(enabled) {
    msgInput.disabled = !enabled;
    sendBtn.disabled = !enabled;
    if (enabled) msgInput.focus();
  }

  function clearConversation() {
    messagesEl.innerHTML = '';
    typingIndicator.classList.add('hidden');
    warningToast.classList.add('hidden');
  }

  function enterChatAndMatch() {
    if (!selectedGender || !ageConfirm.checked) return;
    document.body.classList.add('in-chat');
    landingView.classList.add('hidden');
    chatView.classList.remove('hidden');
    clearConversation();
    state = 'waiting';
    showWaitingView(true);
    updateStatusBar();
    skipBtn.textContent = t('next');
    setChatEnabled(false);
    socket.emit('find_stranger', { gender: selectedGender, ageVerified: true });
  }

  function updateEntryGate() {
    const canEnter = Boolean(selectedGender && ageConfirm.checked);
    startBtn.disabled = !canEnter;
    startBtn.classList.toggle('hidden', !canEnter);
    entryHint.classList.toggle('hidden', canEnter);
  }

  // Block image/file pasting & dropping — strictly text-only!
  msgInput.addEventListener('paste', (e) => {
    const items = (e.clipboardData || {}).items || [];
    for (const item of items) {
      if (item.kind === 'file') {
        e.preventDefault();
        showWarning(t('warnNoMedia'));
        return;
      }
    }
  });
  chatView.addEventListener('dragover', (e) => e.preventDefault());
  chatView.addEventListener('drop', (e) => {
    e.preventDefault();
    showWarning(t('warnNoMedia'));
  });

  // UI Events
  langToggle.addEventListener('click', () => {
    lang = lang === 'en' ? 'bn' : 'en';
    localStorage.setItem('pbm_lang', lang);
    applyLang();
  });

  soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundOnIcon.classList.toggle('hidden', !soundOn);
    soundOffIcon.classList.toggle('hidden', soundOn);
  });

  genderBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      genderBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      selectedGender = btn.dataset.gender;
      playChime(500, 0.06);
      updateEntryGate();
    });
  });

  ageConfirm.addEventListener('change', () => {
    updateEntryGate();
  });

  startBtn.addEventListener('click', () => {
    if (!selectedGender || !ageConfirm.checked) return;
    playChime(560, 0.1);
    enterChatAndMatch();
  });

  skipBtn.addEventListener('click', () => {
    clearConversation();
    state = 'waiting';
    showWaitingView(true);
    updateStatusBar();
    skipBtn.textContent = t('next');
    setChatEnabled(false);
    socket.emit('skip_stranger');
  });

  stopBtn.addEventListener('click', () => {
    document.body.classList.remove('in-chat');
    showWaitingView(false);
    socket.emit('stop_chat');
    clearConversation();
    state = 'landing';
    chatView.classList.add('hidden');
    landingView.classList.remove('hidden');
  });

  reportBtn.addEventListener('click', () => reportModal.classList.remove('hidden'));
  cancelReport.addEventListener('click', () => reportModal.classList.add('hidden'));
  confirmReport.addEventListener('click', () => {
    reportModal.classList.add('hidden');
    socket.emit('report_partner');
  });

  // Typing indicator emitter
  msgInput.addEventListener('input', () => {
    if (state !== 'connected') return;
    socket.emit('typing', msgInput.value.trim().length > 0);
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => socket.emit('typing', false), 1400);
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state !== 'connected') return;
    const text = msgInput.value.trim();
    if (!text) return;
    socket.emit('send_message', { text });
    socket.emit('typing', false);
    msgInput.value = '';
  });

  // Socket.io listeners
  socket.on('online_count', (n) => {
    onlineCount.textContent = String(n);
    if (waitingOnlineCount) waitingOnlineCount.textContent = String(n);
  });

  socket.on('waiting', () => {
    partnerGender = null;
    state = 'waiting';
    showWaitingView(true);
    updateStatusBar();
    setChatEnabled(false);
  });

  socket.on('matched', (data = {}) => {
    clearConversation();
    partnerGender = data && (data.partnerGender === 'male' || data.partnerGender === 'female')
      ? data.partnerGender
      : null;
    showWaitingView(false);
    state = 'connected';
    updateStatusBar();
    skipBtn.textContent = t('next');
    setChatEnabled(true);
    const welcomeKey = partnerGender === 'male'
      ? 'sysMatchedMale'
      : partnerGender === 'female'
        ? 'sysMatchedFemale'
        : 'sysMatched';
    addSystemMessage(t(welcomeKey), true);
    playChime(740, 0.16);
  });

  socket.on('message_sent', (msg) => {
    addChatBubble('me', msg.text, msg.ts);
  });

  socket.on('message_received', (msg) => {
    typingIndicator.classList.add('hidden');
    addChatBubble('them', msg.text, msg.ts);
    playChime(520, 0.1);
  });

  socket.on('partner_typing', (isTyping) => {
    if (state !== 'connected') return;
    typingIndicator.classList.toggle('hidden', !isTyping);
  });

  socket.on('message_blocked', ({ reason }) => {
    const map = {
      no_numbers: 'warnNoNumbers',
      no_links: 'warnNoLinks',
      too_fast: 'warnTooFast',
      too_long: 'warnTooLong'
    };
    showWarning(t(map[reason] || 'warnNoNumbers'));
  });

  socket.on('partner_disconnected', ({ reason }) => {
    partnerGender = null;
    state = 'ended';
    showWaitingView(false);
    typingIndicator.classList.add('hidden');
    setChatEnabled(false);
    updateStatusBar();
    skipBtn.textContent = t('newChat');
    addSystemMessage(reason === 'partner_skipped' ? t('sysPartnerSkipped') : t('sysPartnerLeft'));
  });

  socket.on('report_confirmed', () => {
    clearConversation();
    partnerGender = null;
    showWaitingView(false);
    state = 'ended';
    setChatEnabled(false);
    updateStatusBar();
    skipBtn.textContent = t('newChat');
    addSystemMessage(t('sysReported'));
  });

  socket.on('blocked_notice', () => {
    partnerGender = null;
    state = 'ended';
    showWaitingView(false);
    setChatEnabled(false);
    updateStatusBar();
    showWarning(t('warnTempBan'));
  });

  socket.on('entry_required', () => {
    document.body.classList.remove('in-chat');
    partnerGender = null;
    showWaitingView(false);
    clearConversation();
    state = 'landing';
    chatView.classList.add('hidden');
    landingView.classList.remove('hidden');
    updateEntryGate();
  });

  applyLang();
  updateEntryGate();
})();
