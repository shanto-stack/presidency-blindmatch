(() => {
  // Persistent anonymous browser ID for saved contacts & online alerts (no login needed!)
  let myUserId = localStorage.getItem('pbm_uid');
  if (!myUserId || !/^[a-zA-Z0-9_-]{8,64}$/.test(myUserId)) {
    myUserId = 'u_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    localStorage.setItem('pbm_uid', myUserId);
  }
  const isNativeApp = Boolean(
    window.Capacitor &&
    typeof window.Capacitor.isNativePlatform === 'function' &&
    window.Capacitor.isNativePlatform()
  );
  const SOCKET_SERVER_URL = isNativeApp ? 'https://presidency-blindmatch.onrender.com' : undefined;

  const socket = io(SOCKET_SERVER_URL, {
    auth: {
      userId: myUserId,
      visible: document.visibilityState === 'visible' && !document.hidden
    }
  });

  function reportVisibility() {
    const isVisible = document.visibilityState === 'visible' && !document.hidden;
    socket.emit('presence_state', { visible: isVisible });
    if (isVisible) emitSeenIfVisible();
  }
  document.addEventListener('visibilitychange', reportVisibility);
  window.addEventListener('focus', reportVisibility);
  window.addEventListener('pageshow', reportVisibility);
  window.addEventListener('pagehide', () => socket.emit('presence_state', { visible: false }));
  window.addEventListener('beforeunload', () => socket.emit('presence_state', { visible: false }));

  // i18n Dictionary (EN + বাংলা)
  const I18N = {
    en: {
      brand: 'Presidency Blindmatch',
      online: 'online',
      badge: 'Anonymous • Text Only • Zero Login',
      heroTitle: 'Presidency Blindmatch',
      heroSub: 'Meet someone completely random for a quiet, traceless text chat. No images, no phone numbers, no history — just two strangers talking.',
      genderLabel: 'Choose how you appear',
      genderMale: 'Male',
      genderFemale: 'Female',
      genderStranger: 'Stranger',
      ageLabel: 'I confirm that I am 18 years or older.',
      entryHint: 'Choose an option and check 18+ to enter.',
      startBtn: 'Start Blind Chat',
      rule1: 'Text-only timepass',
      rule2: 'No numbers or links',
      rule3: 'Vanishes when you leave',
      waitingStatus: 'Looking for a stranger...',
      waitingPanelTitle: 'Searching for a stranger...',
      waitingPanelSub: 'Hang tight! As soon as someone else joins, your chat will start automatically.',
      icebreakerLabel: 'Conversation starter',
      badgeMale: 'Male · 18+',
      badgeFemale: 'Female · 18+',
      badgeStranger: 'Stranger · 18+',
      partnerMale: 'Male',
      partnerFemale: 'Female',
      partnerStranger: 'Stranger',
      connectedStatus: 'Connected with a stranger',
      endedStatus: 'Chat ended',
      report: 'Report',
      end: 'End',
      theme: 'Theme',
      themeModalTitle: 'Chat Theme',
      themeModalSub: 'Pick a background & bubble style. Both of you will see the update!',
      sysThemeChangedMe: 'You changed the chat theme to',
      sysThemeChangedThem: 'Stranger changed the chat theme to',
      next: 'Next',
      newChat: 'New Chat',
      strangerTyping: 'Stranger is typing',
      seenLabel: 'Seen',
      inputPlaceholder: 'Say something nice...',
      reportTitle: 'Report this stranger?',
      reportDesc: 'This will immediately disconnect you and block them from matching with you again.',
      cancel: 'Cancel',
      confirmReport: 'Report & Leave',
      sysWaiting: 'Waiting for another stranger to join...',
      sysMatched: 'You are now connected to a random stranger. Say hi!',
      sysMatchedMale: 'Connected with a Male stranger. Say hi!',
      sysMatchedFemale: 'Connected with a Female stranger. Say hi!',
      sysMatchedStranger: 'Connected with a Stranger (identity hidden). Say hi!',
      sysPartnerLeft: 'Stranger has disconnected.',
      sysPartnerSkipped: 'Stranger skipped to someone else.',
      sysPartnerViolated: 'Stranger was disconnected for violating community safety rules.',
      sysYouEnded: 'You ended the conversation. All messages are gone.',
      sysReported: 'Stranger reported and blocked. Messages cleared.',
      warnNoNumbers: 'Phone numbers or digit codes are not allowed here.',
      warnNoLinks: 'Links, emails, and social handles are not allowed here.',
      warnNoMedia: 'Images and files are disabled. Text messages only!',
      warnTooFast: 'Slow down a little.',
      warnTooLong: 'Message is too long (max 500 characters).',
      warnTempBan: 'Access temporarily paused due to multiple reports.',
      midChatWarnPrefix: 'First Warning:',
      midChatWarnBody: 'Abusive words, bad language, personal info, or illegal content is strictly prohibited. Next violation will disconnect you and block you for 5 minutes.',
      banDisconnected: 'You were disconnected and temporarily blocked for ignoring the warning.',
      banNotice5m: 'You are blocked for 5 minutes due to policy violations. Next offense will result in a 1-hour block.',
      banNotice1h: 'You are blocked for 1 hour due to repeated policy violations.',
      banRemaining: 'Time remaining:',
      saveUnlockText: '10 messages reached! Save this contact or chat?',
      saveContactBtn: 'Save Contact',
      saveChatBtn: 'Save Chat',
      savePendingBtn: 'Waiting...',
      saveAcceptBtn: 'Save Back',
      saveRequestReceived: 'Stranger wants to save this contact!',
      saveRequestSent: 'Request sent! Waiting for stranger to accept...',
      sysContactSaved: 'Saved to Favorites! You can rename them or chat again when online.',
      savedContactsTitle: 'Favorites',
      savedContactsSub: 'Rename your favorites anytime and chat directly whenever they are online.',
      savedContactsEmpty: 'No favorites yet. Chat 10+ messages to save someone!',
      enableNotif: 'Enable Mobile Notifications',
      notifEnabled: 'Notifications Enabled',
      notifBlocked: 'Notifications blocked in browser settings',
      contactOnlineNow: 'is online now!',
      onlineNowLabel: 'Online now',
      offlineLabel: 'Offline',
      chatBtn: 'Chat',
      renameTitle: 'Rename favorite',
      inviteSentToast: 'Chat invite sent! Waiting for them to accept...',
      inviteOfflineToast: 'This favorite is currently offline.',
      inviteDeclinedToast: 'They are busy right now.',
      inviteTitle: 'Direct Chat Invite',
      inviteFromText: 'wants to chat with you right now!',
      acceptChat: 'Chat Now',
      decline: 'Decline',
      remove: 'Remove',
      close: 'Close',
      shareInviteBtn: 'Invite a friend',
      shareCopied: 'Link copied! Share it with friends.',
      installTitle: 'Get the Blindmatch APK',
      installSub: 'Download standalone Android app',
      installBtn: 'Download',
      installGuide: 'Downloading Presidency-Blindmatch.apk...',
      langBtn: 'বাংলা'
    },
    bn: {
      brand: 'প্রেসিডেন্সি ব্লাইন্ড ম্যাচ',
      online: 'অনলাইন',
      badge: 'অ্যানোনিমাস • শুধু টেক্সট • জিরো লগইন',
      heroTitle: 'প্রেসিডেন্সি ব্লাইন্ড ম্যাচ',
      heroSub: 'সম্পূর্ণ অচেনা একজন মানুষের সাথে নিরিবিলি আড্ডা। কোনো ছবি, ফোন নম্বর বা হিস্ট্রি নেই—শুধু দুজন স্ট্রেঞ্জারের কথা।',
      genderLabel: 'কীভাবে প্রবেশ করতে চাও?',
      genderMale: 'ছেলে',
      genderFemale: 'মেয়ে',
      genderStranger: 'স্ট্রেঞ্জার',
      ageLabel: 'হ্যাঁ, আমার বয়স ১৮ বছর বা তার বেশি।',
      entryHint: 'যেকোনো একটি অপশন সিলেক্ট করো এবং ১৮+ বয়সের ঘরে টিক চিহ্ন দাও।',
      startBtn: 'আড্ডা শুরু করুন',
      rule1: 'শুধুই টেক্সট আড্ডা',
      rule2: 'নম্বর বা লিংক নিষেধ',
      rule3: 'বের হলেই সব মুছে যাবে',
      waitingStatus: 'একজন স্ট্রেঞ্জার খোঁজা হচ্ছে...',
      waitingPanelTitle: 'একজন স্ট্রেঞ্জার খোঁজা হচ্ছে...',
      waitingPanelSub: 'একটু অপেক্ষা করো! আরেকজন জয়েন করলেই সাথে সাথে তোমাদের চ্যাট শুরু হয়ে যাবে।',
      icebreakerLabel: 'কথা শুরুর আইডিয়া',
      badgeMale: 'ছেলে · ১৮+',
      badgeFemale: 'মেয়ে · ১৮+',
      badgeStranger: 'স্ট্রেঞ্জার · ১৮+',
      partnerMale: 'ছেলে',
      partnerFemale: 'মেয়ে',
      partnerStranger: 'স্ট্রেঞ্জার',
      connectedStatus: 'একজন স্ট্রেঞ্জারের সাথে যুক্ত আছেন',
      endedStatus: 'চ্যাট শেষ হয়েছে',
      report: 'রিপোর্ট',
      end: 'শেষ',
      theme: 'থিম',
      themeModalTitle: 'চ্যাট থিম',
      themeModalSub: 'পছন্দের ব্যাকগ্রাউন্ড ও বাবল থিম বেছে নাও—দুজনেই দেখতে পাবে!',
      sysThemeChangedMe: 'তুমি চ্যাট থিম পরিবর্তন করেছো:',
      sysThemeChangedThem: 'স্ট্রেঞ্জার চ্যাট থিম পরিবর্তন করেছে:',
      next: 'পরবর্তী',
      newChat: 'নতুন চ্যাট',
      strangerTyping: 'স্ট্রেঞ্জার লিখছেন',
      seenLabel: 'সিন',
      inputPlaceholder: 'কিছু লিখুন...',
      reportTitle: 'এই স্ট্রেঞ্জারকে রিপোর্ট করবেন?',
      reportDesc: 'এটি সাথে সাথে সংযোগ বিচ্ছিন্ন করবে এবং তাকে আবার আপনার সাথে ম্যাচ হতে দেবে না।',
      cancel: 'বাতিল',
      confirmReport: 'রিপোর্ট ও বের হোন',
      sysWaiting: 'অন্য একজন স্ট্রেঞ্জার আসার অপেক্ষা করা হচ্ছে...',
      sysMatched: 'একজন অচেনা স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
      sysMatchedMale: 'একজন ছেলে স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
      sysMatchedFemale: 'একজন মেয়ে স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন। হ্যালো বলুন!',
      sysMatchedStranger: 'একজন স্ট্রেঞ্জারের সাথে যুক্ত হয়েছেন (পরিচয় গোপন)। হ্যালো বলুন!',
      sysPartnerLeft: 'স্ট্রেঞ্জার চ্যাট থেকে বেরিয়ে গেছেন।',
      sysPartnerSkipped: 'স্ট্রেঞ্জার অন্য কারও সাথে চলে গেছেন।',
      sysPartnerViolated: 'নিয়ম ভঙ্গের কারণে স্ট্রেঞ্জারকে ডিসকানেক্ট করা হয়েছে।',
      sysYouEnded: 'আপনি চ্যাট শেষ করেছেন। সব মেসেজ মুছে গেছে।',
      sysReported: 'স্ট্রেঞ্জারকে রিপোর্ট ও ব্লক করা হয়েছে।',
      warnNoNumbers: 'ফোন নম্বর বা সংখ্যার কোড পাঠানো নিষেধ।',
      warnNoLinks: 'লিংক, ইমেইল বা সোশ্যাল আইডি শেয়ার করা নিষেধ।',
      warnNoMedia: 'ছবি বা ফাইল পাঠানো বন্ধ। শুধু টেক্সট লিখুন!',
      warnTooFast: 'একটু ধীরে মেসেজ পাঠান।',
      warnTooLong: 'মেসেজটি অনেক বড় (সর্বোচ্চ ৫০০ অক্ষর)।',
      warnTempBan: 'একাধিক রিপোর্টের কারণে সাময়িকভাবে প্রবেশ বন্ধ করা হয়েছে।',
      midChatWarnPrefix: 'প্রথম সতর্কবার্তা:',
      midChatWarnBody: 'যেকোনো গালি, বাজে কথা, ব্যক্তিগত তথ্য চাওয়া/দেওয়া বা অবৈধ কথা বলা সম্পূর্ণ নিষেধ। এরপর আবার করলে চ্যাট ডিসকানেক্ট হয়ে যাবে এবং ৫ মিনিটের জন্য ব্লক থাকবেন।',
      banDisconnected: 'সতর্কবার্তা না মানায় চ্যাট ডিসকানেক্ট করা হয়েছে এবং আপনাকে সাময়িক ব্লক করা হয়েছে।',
      banNotice5m: 'নিয়ম ভঙ্গের কারণে আপনি ৫ মিনিটের জন্য ব্লক হয়েছেন। আবার করলে ১ ঘণ্টার জন্য ব্লক হবেন।',
      banNotice1h: 'বারবার নিয়ম ভঙ্গের কারণে আপনি ১ ঘণ্টার জন্য ব্লক হয়েছেন।',
      banRemaining: 'বাকি সময়:',
      saveUnlockText: '১০টি মেসেজ হয়েছে! কন্ট্যাক্ট বা চ্যাট সেভ করবে?',
      saveContactBtn: 'কন্ট্যাক্ট সেভ',
      saveChatBtn: 'চ্যাট সেভ',
      savePendingBtn: 'অপেক্ষা...',
      saveAcceptBtn: 'তুমিও সেভ করো',
      saveRequestReceived: 'স্ট্রেঞ্জার তোমার কন্ট্যাক্ট সেভ করতে চায়!',
      saveRequestSent: 'রিকোয়েস্ট পাঠানো হয়েছে! অপরজনের সম্মতির অপেক্ষা...',
      sysContactSaved: 'ফেভারিটে সেভ হয়েছে! চাইলে নাম বদলাতে বা অনলাইনে এলে সরাসরি চ্যাট করতে পারবে।',
      savedContactsTitle: 'ফেভারিটস',
      savedContactsSub: 'পছন্দমতো নাম সেভ করে রাখো এবং সে অনলাইনে এলে সরাসরি চ্যাট করো।',
      savedContactsEmpty: 'এখনো কোনো ফেভারিট নেই। ১০টি মেসেজ হলেই সেভ অপশন আসবে!',
      enableNotif: 'মোবাইল নোটিফিকেশন চালু করো',
      notifEnabled: 'নোটিফিকেশন চালু আছে',
      notifBlocked: 'ব্রাউজার সেটিংস থেকে নোটিফিকেশন ব্লক করা',
      contactOnlineNow: 'এখন অনলাইনে এসেছে!',
      onlineNowLabel: 'অনলাইনে আছে',
      offlineLabel: 'অফলাইন',
      chatBtn: 'চ্যাট',
      renameTitle: 'নাম পরিবর্তন করো',
      inviteSentToast: 'চ্যাট রিকোয়েস্ট পাঠানো হয়েছে! অপরজনের সম্মতির অপেক্ষা...',
      inviteOfflineToast: 'সে এখন অফলাইনে আছে।',
      inviteDeclinedToast: 'সে এখন ব্যস্ত আছে।',
      inviteTitle: 'সরাসরি চ্যাট রিকোয়েস্ট',
      inviteFromText: 'তোমার সাথে এখনই চ্যাট করতে চায়!',
      acceptChat: 'চ্যাট শুরু করো',
      decline: 'বাদ দাও',
      remove: 'রিমুভ',
      close: 'বন্ধ',
      shareInviteBtn: 'বন্ধুদের ইনভাইট করো',
      shareCopied: 'লিংক কপি হয়েছে! এখন বন্ধুদের শেয়ার করো।',
      installTitle: 'Blindmatch অ্যাপ (APK) ডাউনলোড করো',
      installSub: 'আলাদা অ্যান্ড্রয়েড অ্যাপ হিসেবে চালাও',
      installBtn: 'ডাউনলোড',
      installGuide: 'Presidency-Blindmatch.apk ডাউনলোড শুরু হচ্ছে...',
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
  const themeBtn = document.getElementById('themeBtn');
  const themeModal = document.getElementById('themeModal');
  const closeThemeBtn = document.getElementById('closeThemeBtn');
  const themeGrid = document.getElementById('themeGrid');
  const THEME_NAMES = {
    midnight: 'Midnight Gold',
    love: 'Love',
    dusk: 'Twilight Dusk',
    ocean: 'Deep Ocean',
    aurora: 'Aurora',
    rose: 'Velvet Rose'
  };
  let currentTheme = localStorage.getItem('pbm_chat_theme') || 'midnight';
  if (!THEME_NAMES[currentTheme]) currentTheme = 'midnight';

  function applyChatTheme(themeId) {
    if (!THEME_NAMES[themeId]) return;
    currentTheme = themeId;
    localStorage.setItem('pbm_chat_theme', themeId);
    if (chatView) chatView.setAttribute('data-theme', themeId);
    if (themeGrid) {
      themeGrid.querySelectorAll('.theme-card').forEach((card) => {
        card.classList.toggle('active', card.dataset.theme === themeId);
      });
    }
  }

  const reportModal = document.getElementById('reportModal');
  const cancelReport = document.getElementById('cancelReport');
  const confirmReport = document.getElementById('confirmReport');
  const contactsToggle = document.getElementById('contactsToggle');
  const shareTopBtn = document.getElementById('shareTopBtn');
  const shareWaitBtn = document.getElementById('shareWaitBtn');
  const contactsOnlineDot = document.getElementById('contactsOnlineDot');
  const contactsModal = document.getElementById('contactsModal');
  const closeContactsBtn = document.getElementById('closeContactsBtn');
  const enableNotifBtn = document.getElementById('enableNotifBtn');
  const contactsList = document.getElementById('contactsList');
  const saveBanner = document.getElementById('saveBanner');
  const saveBannerText = document.getElementById('saveBannerText');
  const saveContactBtn = document.getElementById('saveContactBtn');
  const saveChatTxtBtn = document.getElementById('saveChatTxtBtn');
  const onlineAlertToast = document.getElementById('onlineAlertToast');
  const inviteModal = document.getElementById('inviteModal');
  const inviteDesc = document.getElementById('inviteDesc');
  const acceptInviteBtn = document.getElementById('acceptInviteBtn');
  const declineInviteBtn = document.getElementById('declineInviteBtn');
  let pendingInviteFromUid = null;

  let sessionTranscript = [];
  let onlineContactIds = new Set();
  let alertToastTimer = null;
  let lastReceivedTs = 0;
  let lastSeenSentTs = 0;
  let lastPartnerSeenTs = 0;
  const REACTION_EMOJIS = ['❤️', '😂', '😮', '😢', '😡', '👍'];
  const messageReactions = new Map(); // msgId -> { me: string|null, them: string|null }
  let activePicker = null;
  let longPressTimer = null;

  function closeReactionPicker() {
    if (activePicker) {
      activePicker.remove();
      activePicker = null;
    }
  }

  document.addEventListener('click', (e) => {
    if (activePicker && !activePicker.contains(e.target) && !e.target.closest('.react-trigger')) {
      closeReactionPicker();
    }
  });

  function sendReaction(msgId, emoji) {
    if (state !== 'connected' || !msgId) return;
    const current = (messageReactions.get(msgId) || {}).me || null;
    const next = current === emoji ? null : emoji;
    socket.emit('react_message', { msgId, emoji: next });
    closeReactionPicker();
  }

  function renderReactionPill(msgId) {
    const row = messagesEl.querySelector(`.msg-row[data-id="${msgId}"]`);
    if (!row) return;
    let pill = row.querySelector('.reaction-pill');
    const data = messageReactions.get(msgId) || { me: null, them: null };
    const list = [data.me, data.them].filter(Boolean);
    if (list.length === 0) {
      if (pill) pill.remove();
      return;
    }
    if (!pill) {
      pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'reaction-pill';
      pill.addEventListener('click', () => {
        if (data.me) sendReaction(msgId, data.me);
      });
      const timeEl = row.querySelector('.msg-time');
      row.insertBefore(pill, timeEl);
    }
    const counts = new Map();
    list.forEach((em) => counts.set(em, (counts.get(em) || 0) + 1));
    pill.innerHTML = '';
    counts.forEach((cnt, em) => {
      const span = document.createElement('span');
      span.textContent = em;
      pill.appendChild(span);
      if (cnt > 1) {
        const num = document.createElement('span');
        num.className = 'reaction-count';
        num.textContent = String(cnt);
        pill.appendChild(num);
      }
    });
  }

  function openReactionPicker(anchorEl, msgId) {
    if (state !== 'connected' || !msgId) return;
    closeReactionPicker();
    const picker = document.createElement('div');
    picker.className = 'reaction-picker';
    const currentMe = (messageReactions.get(msgId) || {}).me || null;

    REACTION_EMOJIS.forEach((emoji) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reaction-opt' + (currentMe === emoji ? ' selected' : '');
      btn.textContent = emoji;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sendReaction(msgId, emoji);
      });
      picker.appendChild(btn);
    });

    document.body.appendChild(picker);
    activePicker = picker;

    const rect = anchorEl.getBoundingClientRect();
    const pRect = picker.getBoundingClientRect();
    let top = rect.top - pRect.height - 8;
    if (top < 12) top = rect.bottom + 8;
    let left = rect.left + (rect.width - pRect.width) / 2;
    left = Math.max(10, Math.min(left, window.innerWidth - pRect.width - 10));
    picker.style.top = `${top}px`;
    picker.style.left = `${left}px`;
  }

  function emitSeenIfVisible() {
    if (state !== 'connected') return;
    const isVisible = document.visibilityState === 'visible' && !document.hidden;
    if (!isVisible) return;
    if (lastReceivedTs > lastSeenSentTs) {
      lastSeenSentTs = lastReceivedTs;
      socket.emit('messages_seen', { upToTs: lastReceivedTs });
    }
  }

  function renderSeenIndicator() {
    const tags = messagesEl.querySelectorAll('.msg-row.me .seen-tag');
    tags.forEach((el) => el.classList.add('hidden'));
    if (!lastPartnerSeenTs) return;
    const sentRows = messagesEl.querySelectorAll('.msg-row.me');
    let targetRow = null;
    sentRows.forEach((row) => {
      const ts = Number(row.dataset.ts || 0);
      if (ts <= lastPartnerSeenTs) targetRow = row;
    });
    if (targetRow) {
      const tag = targetRow.querySelector('.seen-tag');
      if (tag) {
        tag.textContent = `✓✓ ${t('seenLabel')}`;
        tag.classList.remove('hidden');
      }
    }
  }

  function loadSavedContacts() {
    try {
      const raw = JSON.parse(localStorage.getItem('pbm_saved_contacts') || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function storeSavedContacts(list) {
    localStorage.setItem('pbm_saved_contacts', JSON.stringify(list));
  }

  function syncContactsToServer() {
    const ids = loadSavedContacts().map(c => c.userId);
    if (ids.length > 0) socket.emit('sync_contacts', ids);
  }

  function updateContactsDot() {
    const list = loadSavedContacts();
    const anyOnline = list.some(c => onlineContactIds.has(c.userId));
    if (contactsOnlineDot) contactsOnlineDot.classList.toggle('hidden', !anyOnline);
  }

  function updateNotifButton() {
    if (!enableNotifBtn) return;
    if (!('Notification' in window)) {
      enableNotifBtn.classList.add('hidden');
      return;
    }
    if (Notification.permission === 'granted') {
      enableNotifBtn.textContent = t('notifEnabled');
      enableNotifBtn.classList.add('granted');
      enableNotifBtn.disabled = true;
    } else if (Notification.permission === 'denied') {
      enableNotifBtn.textContent = t('notifBlocked');
      enableNotifBtn.classList.remove('granted');
      enableNotifBtn.disabled = true;
    } else {
      enableNotifBtn.textContent = t('enableNotif');
      enableNotifBtn.classList.remove('granted');
      enableNotifBtn.disabled = false;
    }
  }

  function showOnlineAlert(label) {
    const msg = `${label} ${t('contactOnlineNow')}`;
    if (onlineAlertToast) {
      onlineAlertToast.textContent = msg;
      onlineAlertToast.classList.remove('hidden');
      clearTimeout(alertToastTimer);
      alertToastTimer = setTimeout(() => onlineAlertToast.classList.add('hidden'), 5000);
    }
    playChime(780, 0.18);
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('Presidency Blindmatch', { body: msg });
      } catch (_) {}
    }
  }

  function renderSavedContacts() {
    if (!contactsList) return;
    updateNotifButton();
    const list = loadSavedContacts();
    contactsList.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'contacts-empty';
      empty.textContent = t('savedContactsEmpty');
      contactsList.appendChild(empty);
      return;
    }
    list.forEach((c) => {
      const isOnline = onlineContactIds.has(c.userId);
      const row = document.createElement('div');
      row.className = 'contact-row';

      const info = document.createElement('div');
      info.className = 'contact-info';
      const icon = document.createElement('span');
      icon.className = 'contact-avatar' + (c.gender === 'female' ? ' female' : c.gender === 'male' ? ' male' : '');
      icon.textContent = (c.name || '?').slice(0, 1).toUpperCase();

      const meta = document.createElement('div');
      meta.className = 'contact-meta';

      const nameRow = document.createElement('div');
      nameRow.className = 'contact-name-row';
      const name = document.createElement('div');
      name.className = 'contact-name';
      name.textContent = c.name;

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'rename-btn';
      editBtn.title = t('renameTitle');
      editBtn.setAttribute('aria-label', t('renameTitle'));
      editBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';
      editBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'rename-input';
        input.maxLength = 24;
        input.value = c.name;
        const commitRename = () => {
          const val = input.value.trim();
          if (val) {
            const updated = loadSavedContacts().map(x => x.userId === c.userId ? { ...x, name: val } : x);
            storeSavedContacts(updated);
          }
          renderSavedContacts();
        };
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') commitRename();
          if (e.key === 'Escape') renderSavedContacts();
        });
        input.addEventListener('blur', commitRename);
        nameRow.innerHTML = '';
        nameRow.appendChild(input);
        input.focus();
        input.select();
      });

      nameRow.appendChild(name);
      nameRow.appendChild(editBtn);

      const st = document.createElement('div');
      st.className = 'contact-state' + (isOnline ? ' online' : '');
      st.textContent = isOnline ? `● ${t('onlineNowLabel')}` : `○ ${t('offlineLabel')}`;
      meta.appendChild(nameRow);
      meta.appendChild(st);
      info.appendChild(icon);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'contact-actions';

      const chatBtn = document.createElement('button');
      chatBtn.type = 'button';
      chatBtn.className = 'chat-now-btn';
      chatBtn.textContent = t('chatBtn');
      chatBtn.disabled = !isOnline;
      chatBtn.addEventListener('click', () => {
        if (!isOnline) return;
        socket.emit('invite_saved_contact', { targetUid: c.userId, gender: selectedGender || 'stranger' });
        contactsModal.classList.add('hidden');
        if (onlineAlertToast) {
          onlineAlertToast.textContent = t('inviteSentToast');
          onlineAlertToast.classList.remove('hidden');
          clearTimeout(alertToastTimer);
          alertToastTimer = setTimeout(() => onlineAlertToast.classList.add('hidden'), 4200);
        }
      });

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'subtle-btn danger';
      rmBtn.textContent = t('remove');
      rmBtn.addEventListener('click', () => {
        const next = loadSavedContacts().filter(x => x.userId !== c.userId);
        storeSavedContacts(next);
        onlineContactIds.delete(c.userId);
        socket.emit('remove_saved_contact', c.userId);
        updateContactsDot();
        renderSavedContacts();
      });

      actions.appendChild(chatBtn);
      actions.appendChild(rmBtn);
      row.appendChild(info);
      row.appendChild(actions);
      contactsList.appendChild(row);
    });
  }

  function resetSaveBanner() {
    if (!saveBanner) return;
    saveBanner.classList.add('hidden');
    saveBannerText.textContent = t('saveUnlockText');
    saveContactBtn.textContent = t('saveContactBtn');
    saveContactBtn.disabled = false;
  }

  function downloadTranscript() {
    if (sessionTranscript.length === 0) return;
    const lines = sessionTranscript.map(m => `[${formatTime(m.ts)}] ${m.who === 'me' ? 'You' : 'Stranger'}: ${m.text}`);
    const blob = new Blob([`Presidency Blindmatch Chat\n---\n${lines.join('\n')}\n`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blindmatch-chat-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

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
    renderSeenIndicator();
    updateStatusBar();
  }

  function updatePartnerBadge() {
    if (!partnerGenderBadge) return;
    const show = state === 'connected' && (partnerGender === 'male' || partnerGender === 'female' || partnerGender === 'stranger');
    partnerGenderBadge.classList.toggle('hidden', !show);
    partnerGenderBadge.classList.remove('male', 'female', 'stranger');
    if (show) {
      partnerGenderBadge.classList.add(partnerGender);
      partnerGenderBadge.textContent = partnerGender === 'male'
        ? t('partnerMale')
        : partnerGender === 'female'
          ? t('partnerFemale')
          : t('partnerStranger');
    }
  }

  function updateGenderBadge() {
    if (!myGenderBadge) return;
    if (selectedGender === 'male') myGenderBadge.textContent = t('badgeMale');
    else if (selectedGender === 'female') myGenderBadge.textContent = t('badgeFemale');
    else if (selectedGender === 'stranger') myGenderBadge.textContent = t('badgeStranger');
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

  function addSystemMessage(text, variant = '') {
    const div = document.createElement('div');
    div.className = 'system-msg' + (variant === true ? ' accent' : variant ? ` ${variant}` : '');
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function formatTime(ts) {
    const d = new Date(ts || Date.now());
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function addChatBubble(who, text, ts, id) {
    const msgTs = ts || Date.now();
    const msgId = id || `m_${msgTs}`;
    const row = document.createElement('div');
    row.className = `msg-row ${who}`;
    row.dataset.ts = String(msgTs);
    row.dataset.id = msgId;

    const wrap = document.createElement('div');
    wrap.className = 'msg-bubble-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text; // safe textContent (zero XSS)

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'react-trigger';
    trigger.setAttribute('aria-label', 'React');
    trigger.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>';
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      openReactionPicker(bubble, msgId);
    });

    // Long-press on mobile & right-click / double-click on PC
    bubble.addEventListener('touchstart', () => {
      clearTimeout(longPressTimer);
      longPressTimer = setTimeout(() => openReactionPicker(bubble, msgId), 380);
    }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach((ev) => {
      bubble.addEventListener(ev, () => clearTimeout(longPressTimer), { passive: true });
    });
    bubble.addEventListener('contextmenu', (e) => {
      if (state !== 'connected') return;
      e.preventDefault();
      openReactionPicker(bubble, msgId);
    });
    bubble.addEventListener('dblclick', () => {
      openReactionPicker(bubble, msgId);
    });

    wrap.appendChild(bubble);
    wrap.appendChild(trigger);

    const time = document.createElement('div');
    time.className = 'msg-time';
    const timeText = document.createElement('span');
    timeText.textContent = formatTime(msgTs);
    time.appendChild(timeText);

    if (who === 'me') {
      const seen = document.createElement('span');
      seen.className = 'seen-tag hidden';
      seen.textContent = `✓✓ ${t('seenLabel')}`;
      time.appendChild(seen);
    }

    row.appendChild(wrap);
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
    closeReactionPicker();
    messageReactions.clear();
    clearInterval(banCountdownTimer);
    skipBtn.disabled = false;
    messagesEl.innerHTML = '';
    sessionTranscript = [];
    lastReceivedTs = 0;
    lastSeenSentTs = 0;
    lastPartnerSeenTs = 0;
    resetSaveBanner();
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

  async function shareSite() {
    const shareData = {
      title: 'Presidency Blindmatch',
      text: lang === 'bn'
        ? 'অচেনা মানুষের সাথে অ্যানোনিমাস টেক্সট আড্ডা—কোনো লগইন নেই!'
        : 'Anonymous 1-on-1 text chat — zero login, zero traces.',
      url: window.location.origin + '/'
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      if (onlineAlertToast) {
        onlineAlertToast.textContent = t('shareCopied');
        onlineAlertToast.classList.remove('hidden');
        clearTimeout(alertToastTimer);
        alertToastTimer = setTimeout(() => onlineAlertToast.classList.add('hidden'), 3200);
      }
    } catch (_) {}
  }
  if (shareTopBtn) shareTopBtn.addEventListener('click', shareSite);
  if (shareWaitBtn) shareWaitBtn.addEventListener('click', shareSite);

  if (contactsToggle) {
    contactsToggle.addEventListener('click', () => {
      syncContactsToServer();
      renderSavedContacts();
      contactsModal.classList.remove('hidden');
    });
  }
  if (closeContactsBtn) {
    closeContactsBtn.addEventListener('click', () => contactsModal.classList.add('hidden'));
  }
  if (enableNotifBtn) {
    enableNotifBtn.addEventListener('click', async () => {
      if (!('Notification' in window)) return;
      try {
        await Notification.requestPermission();
      } catch (_) {}
      updateNotifButton();
    });
  }
  if (saveContactBtn) {
    saveContactBtn.addEventListener('click', () => {
      saveContactBtn.disabled = true;
      saveContactBtn.textContent = t('savePendingBtn');
      socket.emit('request_save_contact');
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(() => updateNotifButton()).catch(() => {});
      }
    });
  }
  if (saveChatTxtBtn) {
    saveChatTxtBtn.addEventListener('click', downloadTranscript);
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyChatTheme(currentTheme);
      if (themeModal) themeModal.classList.remove('hidden');
    });
  }
  if (closeThemeBtn) {
    closeThemeBtn.addEventListener('click', () => themeModal.classList.add('hidden'));
  }
  if (themeGrid) {
    themeGrid.querySelectorAll('.theme-card').forEach((card) => {
      card.addEventListener('click', () => {
        const chosen = card.dataset.theme;
        if (!THEME_NAMES[chosen]) return;
        applyChatTheme(chosen);
        if (themeModal) themeModal.classList.add('hidden');
        if (state === 'connected') {
          socket.emit('change_theme', { theme: chosen });
        }
      });
    });
  }
  if (acceptInviteBtn) {
    acceptInviteBtn.addEventListener('click', () => {
      if (!pendingInviteFromUid) return;
      const fromUid = pendingInviteFromUid;
      pendingInviteFromUid = null;
      inviteModal.classList.add('hidden');
      document.body.classList.add('in-chat');
      landingView.classList.add('hidden');
      chatView.classList.remove('hidden');
      socket.emit('accept_direct_invite', { fromUid, gender: selectedGender || 'stranger' });
    });
  }
  if (declineInviteBtn) {
    declineInviteBtn.addEventListener('click', () => {
      if (pendingInviteFromUid) {
        socket.emit('decline_direct_invite', { fromUid: pendingInviteFromUid });
        pendingInviteFromUid = null;
      }
      inviteModal.classList.add('hidden');
    });
  }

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
    partnerGender = data && (data.partnerGender === 'male' || data.partnerGender === 'female' || data.partnerGender === 'stranger')
      ? data.partnerGender
      : null;
    document.body.classList.add('in-chat');
    landingView.classList.add('hidden');
    chatView.classList.remove('hidden');
    showWaitingView(false);
    state = 'connected';
    updateStatusBar();
    skipBtn.textContent = t('next');
    setChatEnabled(true);
    const welcomeKey = partnerGender === 'male'
      ? 'sysMatchedMale'
      : partnerGender === 'female'
        ? 'sysMatchedFemale'
        : partnerGender === 'stranger'
          ? 'sysMatchedStranger'
          : 'sysMatched';
    addSystemMessage(t(welcomeKey), true);
    playChime(740, 0.16);
  });

  socket.on('message_sent', (msg) => {
    sessionTranscript.push({ who: 'me', text: msg.text, ts: msg.ts });
    addChatBubble('me', msg.text, msg.ts, msg.id);
    renderSeenIndicator();
  });

  socket.on('message_received', (msg) => {
    typingIndicator.classList.add('hidden');
    sessionTranscript.push({ who: 'them', text: msg.text, ts: msg.ts });
    addChatBubble('them', msg.text, msg.ts, msg.id);
    playChime(520, 0.1);
    lastReceivedTs = Math.max(lastReceivedTs, Number(msg.ts) || Date.now());
    emitSeenIfVisible();
  });

  socket.on('message_reaction', ({ msgId, emoji, who }) => {
    if (!msgId || (who !== 'me' && who !== 'them')) return;
    const entry = messageReactions.get(msgId) || { me: null, them: null };
    entry[who] = emoji || null;
    messageReactions.set(msgId, entry);
    renderReactionPill(msgId);
    if (who === 'them' && emoji) playChime(660, 0.08);
  });

  socket.on('partner_seen', ({ upToTs }) => {
    if (state !== 'connected') return;
    const ts = Number(upToTs) || Date.now();
    if (ts > lastPartnerSeenTs) {
      lastPartnerSeenTs = ts;
      renderSeenIndicator();
    }
  });

  socket.on('save_unlocked', () => {
    if (state !== 'connected' || !saveBanner) return;
    resetSaveBanner();
    saveBanner.classList.remove('hidden');
    playChime(680, 0.12);
  });

  socket.on('save_request_sent', () => {
    if (!saveBanner) return;
    saveBanner.classList.remove('hidden');
    saveBannerText.textContent = t('saveRequestSent');
    saveContactBtn.disabled = true;
    saveContactBtn.textContent = t('savePendingBtn');
  });

  socket.on('save_request_received', () => {
    if (!saveBanner) return;
    saveBanner.classList.remove('hidden');
    saveBannerText.textContent = t('saveRequestReceived');
    saveContactBtn.disabled = false;
    saveContactBtn.textContent = t('saveAcceptBtn');
    playChime(700, 0.14);
  });

  socket.on('contact_saved', ({ partnerUid, partnerGender: pGender, savedAt }) => {
    if (!partnerUid) return;
    const list = loadSavedContacts();
    if (!list.some(c => c.userId === partnerUid)) {
      const sameGenderCount = list.filter(c => (c.gender || null) === (pGender || null)).length + 1;
      const gLabel = pGender === 'female' ? 'Female' : pGender === 'male' ? 'Male' : 'Stranger';
      list.push({
        userId: partnerUid,
        gender: pGender || null,
        name: `${gLabel} ${sameGenderCount}`,
        savedAt: savedAt || Date.now()
      });
      storeSavedContacts(list);
    }
    onlineContactIds.add(partnerUid);
    updateContactsDot();
    if (saveBanner) saveBanner.classList.add('hidden');
    addSystemMessage(t('sysContactSaved'), true);
    playChime(820, 0.18);
  });

  socket.on('connect', () => {
    reportVisibility();
    syncContactsToServer();
  });

  socket.on('contacts_status', ({ onlineIds }) => {
    onlineContactIds = new Set(Array.isArray(onlineIds) ? onlineIds : []);
    updateContactsDot();
    if (contactsModal && !contactsModal.classList.contains('hidden')) {
      renderSavedContacts();
    }
  });

  socket.on('saved_contact_online', ({ userId }) => {
    onlineContactIds.add(userId);
    updateContactsDot();
    const match = loadSavedContacts().find(c => c.userId === userId);
    if (match) showOnlineAlert(match.name);
    if (contactsModal && !contactsModal.classList.contains('hidden')) {
      renderSavedContacts();
    }
  });

  socket.on('saved_contact_offline', ({ userId }) => {
    onlineContactIds.delete(userId);
    updateContactsDot();
    if (contactsModal && !contactsModal.classList.contains('hidden')) {
      renderSavedContacts();
    }
  });

  socket.on('direct_chat_invite', ({ fromUid, fromGender }) => {
    if (!fromUid || !inviteModal) return;
    pendingInviteFromUid = fromUid;
    const saved = loadSavedContacts().find(c => c.userId === fromUid);
    const label = saved
      ? saved.name
      : (fromGender === 'female' ? 'Female' : fromGender === 'male' ? 'Male' : 'Stranger');
    inviteDesc.textContent = `${label} ${t('inviteFromText')}`;
    inviteModal.classList.remove('hidden');
    playChime(760, 0.18);
  });

  socket.on('invite_status', ({ ok, reason }) => {
    if (ok) return;
    const msg = reason === 'declined' ? t('inviteDeclinedToast') : t('inviteOfflineToast');
    if (onlineAlertToast) {
      onlineAlertToast.textContent = msg;
      onlineAlertToast.classList.remove('hidden');
      clearTimeout(alertToastTimer);
      alertToastTimer = setTimeout(() => onlineAlertToast.classList.add('hidden'), 3600);
    }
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

  socket.on('theme_changed', ({ theme, who }) => {
    if (!THEME_NAMES[theme]) return;
    applyChatTheme(theme);
    if (state === 'connected') {
      const prefix = who === 'me' ? t('sysThemeChangedMe') : t('sysThemeChangedThem');
      addSystemMessage(`🎨 ${prefix} ${THEME_NAMES[theme]}`, true);
    }
    if (who === 'them') playChime(620, 0.1);
  });

  socket.on('partner_disconnected', ({ reason }) => {
    partnerGender = null;
    state = 'ended';
    showWaitingView(false);
    typingIndicator.classList.add('hidden');
    setChatEnabled(false);
    updateStatusBar();
    skipBtn.textContent = t('newChat');
    const msg = reason === 'partner_skipped'
      ? t('sysPartnerSkipped')
      : reason === 'partner_violated'
        ? t('sysPartnerViolated')
        : t('sysPartnerLeft');
    addSystemMessage(msg);
  });

  socket.on('chat_warning', () => {
    if (state !== 'connected') return;
    addSystemMessage(`⚠️ ${t('midChatWarnPrefix')} ${t('midChatWarnBody')}`, 'warning');
    playChime(320, 0.2);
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

  let banCountdownTimer = null;

  socket.on('blocked_notice', (data = {}) => {
    partnerGender = null;
    state = 'ended';
    showWaitingView(false);
    typingIndicator.classList.add('hidden');
    setChatEnabled(false);
    updateStatusBar();
    skipBtn.textContent = t('newChat');

    if (data && data.reason === 'policy_ban') {
      const dur = Number(data.durationMinutes) || 5;
      let remSec = Math.max(1, Math.ceil((Number(data.remainingMs) || dur * 60000) / 1000));
      const baseMsg = dur >= 60 ? t('banNotice1h') : t('banNotice5m');
      const warnEl = addSystemMessage(`⛔ ${baseMsg}`, 'warning');
      skipBtn.disabled = true;
      clearInterval(banCountdownTimer);
      const renderCountdown = () => {
        const mins = Math.floor(remSec / 60);
        const secs = String(remSec % 60).padStart(2, '0');
        warnEl.textContent = `⛔ ${baseMsg} (${t('banRemaining')} ${mins}:${secs})`;
      };
      renderCountdown();
      banCountdownTimer = setInterval(() => {
        remSec -= 1;
        if (remSec <= 0) {
          clearInterval(banCountdownTimer);
          skipBtn.disabled = false;
          warnEl.textContent = `✅ ${t('newChat')}`;
        } else {
          renderCountdown();
        }
      }, 1000);
      playChime(240, 0.25);
      return;
    }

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
  applyChatTheme(currentTheme);
  updateEntryGate();

  // Dismiss 2.4s entry logo splash screen smoothly
  const splashEl = document.getElementById('splashScreen');
  if (splashEl) {
    setTimeout(() => {
      splashEl.classList.add('fade-out');
      setTimeout(() => splashEl.remove(), 520);
    }, 2350);
  }

  // Register PWA Service Worker immediately for app install & PWABuilder detection
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // Slide-in App Install Promo (appears briefly after splash, auto-hides after 3s)
  const installPromo = document.getElementById('installPromo');
  const installPromoBtn = document.getElementById('installPromoBtn');
  const installPromoClose = document.getElementById('installPromoClose');
  let deferredInstallPrompt = null;
  let installAutoHideTimer = null;

  function isStandaloneApp() {
    return isNativeApp || window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function hideInstallPromo() {
    if (!installPromo) return;
    clearTimeout(installAutoHideTimer);
    installPromo.classList.remove('show');
    setTimeout(() => installPromo.classList.add('hidden'), 380);
  }

  function showInstallPromoBriefly() {
    if (!installPromo || isStandaloneApp() || sessionStorage.getItem('pbm_install_shown')) return;
    sessionStorage.setItem('pbm_install_shown', '1');
    installPromo.classList.remove('hidden');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => installPromo.classList.add('show'));
    });
    installAutoHideTimer = setTimeout(hideInstallPromo, 3200);
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallPromo();
  });

  if (installPromo) {
    installPromo.addEventListener('mouseenter', () => clearTimeout(installAutoHideTimer));
    installPromo.addEventListener('touchstart', () => clearTimeout(installAutoHideTimer), { passive: true });
  }
  if (installPromoClose) {
    installPromoClose.addEventListener('click', (e) => {
      e.stopPropagation();
      hideInstallPromo();
    });
  }
  if (installPromoBtn) {
    installPromoBtn.addEventListener('click', () => {
      hideInstallPromo();
      const a = document.createElement('a');
      a.href = '/download/app.apk';
      a.download = 'Presidency-Blindmatch.apk';
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (onlineAlertToast) {
        onlineAlertToast.textContent = t('installGuide');
        onlineAlertToast.classList.remove('hidden');
        clearTimeout(alertToastTimer);
        alertToastTimer = setTimeout(() => onlineAlertToast.classList.add('hidden'), 4200);
      }
    });
  }

  setTimeout(showInstallPromoBriefly, 2750);
})();
