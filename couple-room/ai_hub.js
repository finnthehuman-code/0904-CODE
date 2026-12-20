/* ==========================================================================
   Couple Room Gemini AI Co-op Chat & Shared JP/EN AI Vocabulary Hub (ai_hub.js)
   - Official Google Gemini API (gemini-2.5-flash / gemini-2.0-flash cascade)
   - Shared Real-Time 3-Way Couple + Gemini Chat (with Remote Key Host Relay!)
   - AI-Powered Japanese & English Shared Vocabulary Book, TTS, Flashcards & Quiz
   ========================================================================== */

(() => {
  'use strict';

  const GEMINI_MODELS = [
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash'
  ];

  const STARTER_VOCAB = [
    {
      id: 'v_jp_1',
      lang: 'jp',
      word: 'ときめく',
      reading: '토키메쿠',
      meaning: '가슴이 두근거리다, 설레다',
      example: '君に会うといつも胸がときめくよ。',
      exampleKo: '너를 만나면 언제나 가슴이 설레.',
      level: '일상·커플',
      starred: true,
      mastered: false,
      addedBy: 'girl'
    },
    {
      id: 'v_jp_2',
      lang: 'jp',
      word: '懐かしい',
      reading: 'なつかしい · 나츠카시이',
      meaning: '그립다, 옛 생각이 나 정겹다',
      example: '初めて一緒に行ったカフェ、懐かしいね。',
      exampleKo: '처음 같이 갔던 카페, 정말 그립네.',
      level: 'JLPT N3',
      starred: false,
      mastered: false,
      addedBy: 'boy'
    },
    {
      id: 'v_jp_3',
      lang: 'jp',
      word: 'お会計お願いします',
      reading: 'おかいけいおねがいします · 오카이케이 오네가이시마스',
      meaning: '계산 부탁드립니다',
      example: 'すみません、お会計お願いします。カード使えますか？',
      exampleKo: '저기요, 계산 부탁드립니다. 카드 되나요?',
      level: '일본여행 필수',
      starred: true,
      mastered: false,
      addedBy: 'girl'
    },
    {
      id: 'v_jp_4',
      lang: 'jp',
      word: '木漏れ日',
      reading: 'こもれび · 코모레비',
      meaning: '나뭇잎 사이로 비치는 햇살',
      example: '木漏れ日の下を二人で散歩しよう。',
      exampleKo: '나뭇잎 사이 햇살 아래를 둘이서 산책하자.',
      level: '감성단어',
      starred: false,
      mastered: false,
      addedBy: 'boy'
    },
    {
      id: 'v_en_1',
      lang: 'en',
      word: 'serendipity',
      reading: '[ˌserənˈdɪpəti]',
      meaning: '뜻밖의 행운, 운명 같은 우연',
      example: 'Meeting you was the sweetest serendipity of my life.',
      exampleKo: '너를 만난 건 내 인생에서 가장 달콤한 행운이었어.',
      level: '감성영어',
      starred: true,
      mastered: false,
      addedBy: 'girl'
    },
    {
      id: 'v_en_2',
      lang: 'en',
      word: 'take a rain check',
      reading: '[teɪk ə reɪn tʃek]',
      meaning: '다음 기회로 미루다 (약속을 다음에 꼭 하자)',
      example: 'Can we take a rain check on dinner tonight?',
      exampleKo: '오늘 저녁 약속은 다음으로 미뤄도 될까?',
      level: '원어민 회화',
      starred: false,
      mastered: false,
      addedBy: 'boy'
    },
    {
      id: 'v_en_3',
      lang: 'en',
      word: 'on the same page',
      reading: '[ɒn ðə seɪm peɪdʒ]',
      meaning: '생각이 통하다, 의견이 일치하다',
      example: 'I love how we are always on the same page.',
      exampleKo: '우리가 늘 마음이 잘 통한다는 게 참 좋아.',
      level: '필수 숙어',
      starred: true,
      mastered: false,
      addedBy: 'girl'
    },
    {
      id: 'v_en_4',
      lang: 'en',
      word: 'Could we get the check, please?',
      reading: '[kʊd wi ɡet ðə tʃek pliːz]',
      meaning: '계산서 좀 주시겠어요?',
      example: 'Everything was delicious. Could we get the check, please?',
      exampleKo: '모두 맛있었어요. 계산서 좀 부탁드릴게요.',
      level: '해외여행 필수',
      starred: false,
      mastered: false,
      addedBy: 'boy'
    }
  ];

  let bridge = null;
  let apiKey = localStorage.getItem('couple_gemini_api_key') || '';
  let roomEncodedKey = '';

  let chatMessages = [];
  let vocabList = [];
  let isGeneratingChat = false;
  let isGeneratingVocab = false;

  // Vocab UI state
  let vocabTab = 'list'; // 'list' | 'flashcard' | 'quiz'
  let vocabLangFilter = 'all'; // 'all' | 'jp' | 'en' | 'starred'
  let smartAddLang = 'jp';
  let flashIndex = 0;
  let flashFlipped = false;
  let quizState = { current: null, streak: 0, answered: false };

  function encodeKeyForRoom(k) {
    if (!k) return '';
    try { return btoa(k.split('').reverse().join('')); } catch (_) { return ''; }
  }

  function decodeKeyFromRoom(enc) {
    if (!enc) return '';
    try { return atob(enc).split('').reverse().join(''); } catch (_) { return ''; }
  }

  function getActiveApiKey() {
    return (apiKey || decodeKeyFromRoom(roomEncodedKey) || '').trim();
  }

  function roomStorageKey(suffix) {
    const code = bridge?.getRoomCode?.() || 'couple-home';
    return `couple_${suffix}_${code}`;
  }

  function loadLocalData() {
    try {
      const savedChat = JSON.parse(localStorage.getItem(roomStorageKey('gemini_chat')) || 'null');
      chatMessages = Array.isArray(savedChat) && savedChat.length ? savedChat : [
        {
          id: 'gm_welcome',
          sender: 'gemini',
          authorName: 'Gemini AI',
          text: '안녕하세요! 우리 방 전용 제미나이 AI예요 ✨\n상단에 Google AI Studio 무료 API 키를 한 번만 연결하면, 두 분이 같은 채팅방에서 저와 실시간으로 대화하고 데이트 코스·밸런스게임·일본어/영어 단어장 자동 생성까지 함께 쓸 수 있어요!',
          time: '안내'
        }
      ];
    } catch (_) {
      chatMessages = [];
    }

    try {
      const savedVocab = JSON.parse(localStorage.getItem(roomStorageKey('ai_vocab')) || 'null');
      vocabList = Array.isArray(savedVocab) && savedVocab.length ? savedVocab : [...STARTER_VOCAB];
    } catch (_) {
      vocabList = [...STARTER_VOCAB];
    }
  }

  function saveLocalData() {
    localStorage.setItem(roomStorageKey('gemini_chat'), JSON.stringify(chatMessages.slice(-60)));
    localStorage.setItem(roomStorageKey('ai_vocab'), JSON.stringify(vocabList));
  }

  // Official Google Gemini REST API Call with Automatic Model Cascade
  async function callGeminiAPI(contents, systemInstruction, jsonSchemaMode = false) {
    const key = getActiveApiKey();
    if (!key) {
      throw new Error('NO_API_KEY');
    }

    let lastErr = null;
    for (const model of GEMINI_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
        const body = {
          contents,
          generationConfig: {
            temperature: jsonSchemaMode ? 0.5 : 0.8,
            maxOutputTokens: jsonSchemaMode ? 1600 : 900
          }
        };
        if (systemInstruction) {
          body.systemInstruction = { parts: [{ text: systemInstruction }] };
        }
        if (jsonSchemaMode) {
          body.generationConfig.responseMimeType = 'application/json';
        }

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          const msg = errJson?.error?.message || `HTTP ${res.status}`;
          if (res.status === 400 && msg.toLowerCase().includes('api key')) {
            throw new Error('INVALID_KEY: ' + msg);
          }
          lastErr = new Error(msg);
          continue;
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
        if (!text.trim()) throw new Error('Empty response');
        return text.trim();
      } catch (err) {
        if (String(err.message).startsWith('INVALID_KEY:')) throw err;
        lastErr = err;
      }
    }
    throw lastErr || new Error('Gemini API 호출에 실패했습니다.');
  }

  // Native Pronunciation TTS (Japanese ja-JP & English en-US)
  function speakText(text, langCode) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langCode === 'jp' ? 'ja-JP' : 'en-US';
      utter.rate = langCode === 'jp' ? 0.94 : 0.95;
      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = langCode === 'jp' ? 'ja' : 'en';
      const bestVoice = voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix));
      if (bestVoice) utter.voice = bestVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // ==========================================================================
  // PART 1: SHARED REAL-TIME COUPLE GEMINI CHAT
  // ==========================================================================
  function nowTimeStr() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function updateApiKeyBadges() {
    const hasKey = Boolean(getActiveApiKey());
    document.querySelectorAll('.gemini-key-status').forEach(el => {
      el.textContent = hasKey ? '🟢 Gemini API 연결됨 (커플 공유 중)' : '🔑 API 키 미연결 (상단에서 1회 입력)';
      el.classList.toggle('is-connected', hasKey);
    });
    const inp = document.getElementById('gemini-api-key-input');
    if (inp && apiKey && document.activeElement !== inp) {
      inp.value = apiKey;
    }
    const inp2 = document.getElementById('vocab-api-key-input');
    if (inp2 && apiKey && document.activeElement !== inp2) {
      inp2.value = apiKey;
    }
  }

  function saveAndSyncApiKey(rawKey) {
    const cleaned = (rawKey || '').trim();
    if (!cleaned) {
      apiKey = '';
      roomEncodedKey = '';
      localStorage.removeItem('couple_gemini_api_key');
      updateApiKeyBadges();
      bridge?.syncMeta?.();
      bridge?.showToast?.('Gemini API 키 연결을 해제했어요');
      return;
    }
    apiKey = cleaned;
    roomEncodedKey = encodeKeyForRoom(cleaned);
    localStorage.setItem('couple_gemini_api_key', cleaned);
    updateApiKeyBadges();
    bridge?.syncMeta?.();
    bridge?.sendPacket?.({ kind: 'key_sync', enc: roomEncodedKey });
    bridge?.playSfx?.('love');
    bridge?.showToast?.('✨ 제미나이 API 연결 완료! 이제 연인과 함께 AI 채팅·단어장을 바로 쓸 수 있어요');
  }

  function renderGeminiChatList() {
    const feed = document.getElementById('gemini-chat-feed');
    if (!feed) return;
    feed.textContent = '';

    chatMessages.forEach(msg => {
      const row = document.createElement('div');
      const isGemini = msg.sender === 'gemini';
      const isMine = msg.sender === bridge?.getMyRole?.();
      row.className = `ai-chat-msg ${isGemini ? 'is-gemini' : (isMine ? 'is-mine' : 'is-partner')}`;

      const head = document.createElement('div');
      head.className = 'ai-chat-head';
      const nameSpan = document.createElement('strong');
      nameSpan.textContent = isGemini ? '✨ Gemini' : (msg.authorName || '연인');
      const timeSpan = document.createElement('span');
      timeSpan.textContent = msg.time || '';
      head.append(nameSpan, timeSpan);

      const bubble = document.createElement('div');
      bubble.className = 'ai-chat-bubble';
      bubble.textContent = msg.text;

      row.append(head, bubble);
      feed.appendChild(row);
    });

    if (isGeneratingChat) {
      const loading = document.createElement('div');
      loading.className = 'ai-chat-msg is-gemini';
      loading.innerHTML = '<div class="ai-chat-head"><strong>✨ Gemini</strong><span>생각 중...</span></div><div class="ai-chat-bubble">두 분을 위한 답변을 작성하고 있어요...</div>';
      feed.appendChild(loading);
    }

    feed.scrollTop = feed.scrollHeight;
  }

  async function sendCoupleGeminiPrompt(text, askAi = true) {
    const clean = (text || '').trim();
    if (!clean) return;

    const myRole = bridge?.getMyRole?.() || 'girl';
    const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
    const userEntry = {
      id: `gcm_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      sender: myRole,
      authorName: names[myRole],
      text: clean,
      time: nowTimeStr()
    };

    chatMessages.push(userEntry);
    if (chatMessages.length > 60) chatMessages = chatMessages.slice(-60);
    saveLocalData();
    renderGeminiChatList();
    bridge?.playSfx?.('bubble');

    // Broadcast message to partner immediately
    const hasLocalOrRoomKey = Boolean(getActiveApiKey());
    bridge?.sendPacket?.({
      kind: 'chat_append',
      msg: userEntry,
      needRemoteAiRun: Boolean(askAi && !hasLocalOrRoomKey)
    });
    bridge?.syncMeta?.();

    if (!askAi) return;

    if (!hasLocalOrRoomKey) {
      if (bridge?.isPartnerOnline?.()) {
        bridge?.showToast?.('연인의 기기에 연결된 Gemini 키로 답변을 요청했어요...');
      } else {
        bridge?.showToast?.('상단 [API 키 연결] 칸에 Google AI Studio 무료 키를 입력하면 제미나이가 바로 답변해요!');
      }
      return;
    }

    await executeGeminiChatReply(myRole);
  }

  async function executeGeminiChatReply(requesterRole) {
    if (isGeneratingChat) return;
    isGeneratingChat = true;
    renderGeminiChatList();
    bridge?.sendPacket?.({ kind: 'chat_typing', active: true });

    try {
      const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };
      const ctxInfo = bridge?.getContextSummary?.() || '';
      const sysPrompt =
        `당신은 커플(${names.girl} ♥ ${names.boy})의 아늑한 가상 커플룸 안에 함께 있는 다정하고 센스 있는 AI 어시스턴트 '제미나이(Gemini)'입니다. ` +
        `현재 커플 정보: ${ctxInfo}. ` +
        `두 사람이 함께 읽는 실시간 채팅창이므로 두 사람의 이름을 다정하게 불러주며 실용적이고 따뜻하게 한국어로 답변하세요. 너무 길지 않게 핵심 위주로 보기 좋게 답하세요.`;

      // Build multi-turn context from last 10 messages
      const recent = chatMessages.filter(m => m.id !== 'gm_welcome').slice(-10);
      const contents = recent.map(m => ({
        role: m.sender === 'gemini' ? 'model' : 'user',
        parts: [{ text: m.sender === 'gemini' ? m.text : `[${m.authorName}]: ${m.text}` }]
      }));

      const replyText = await callGeminiAPI(contents, sysPrompt, false);
      const aiEntry = {
        id: `gai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        sender: 'gemini',
        authorName: 'Gemini AI',
        text: replyText,
        time: nowTimeStr()
      };

      chatMessages.push(aiEntry);
      if (chatMessages.length > 60) chatMessages = chatMessages.slice(-60);
      saveLocalData();
      bridge?.playSfx?.('love');
      bridge?.sendPacket?.({ kind: 'chat_append', msg: aiEntry, needRemoteAiRun: false });
      bridge?.syncMeta?.();
      bridge?.onGeminiRoomReply?.(replyText, requesterRole);
    } catch (err) {
      const errMsg = String(err.message || '').includes('INVALID_KEY')
        ? '입력된 Gemini API 키가 유효하지 않아요. Google AI Studio에서 키를 다시 확인해주세요.'
        : `제미나이 호출 오류: ${err.message}`;
      bridge?.showToast?.(errMsg);
    } finally {
      isGeneratingChat = false;
      bridge?.sendPacket?.({ kind: 'chat_typing', active: false });
      renderGeminiChatList();
    }
  }

  // ==========================================================================
  // PART 2: AI JAPANESE & ENGLISH SHARED COUPLE VOCABULARY BOOK
  // ==========================================================================
  function getFilteredVocab() {
    return vocabList.filter(item => {
      if (vocabLangFilter === 'jp') return item.lang === 'jp';
      if (vocabLangFilter === 'en') return item.lang === 'en';
      if (vocabLangFilter === 'starred') return Boolean(item.starred);
      return true;
    });
  }

  function renderVocabDialog() {
    updateApiKeyBadges();

    // Sync view tabs
    document.querySelectorAll('[data-vocab-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.vocabTab === vocabTab);
    });
    document.getElementById('vocab-pane-list')?.classList.toggle('hidden', vocabTab !== 'list');
    document.getElementById('vocab-pane-flashcard')?.classList.toggle('hidden', vocabTab !== 'flashcard');
    document.getElementById('vocab-pane-quiz')?.classList.toggle('hidden', vocabTab !== 'quiz');

    document.querySelectorAll('[data-vocab-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.vocabFilter === vocabLangFilter);
    });
    document.querySelectorAll('[data-smart-lang]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.smartLang === smartAddLang);
    });

    const countEl = document.getElementById('vocab-total-count');
    if (countEl) {
      const jpCnt = vocabList.filter(v => v.lang === 'jp').length;
      const enCnt = vocabList.filter(v => v.lang === 'en').length;
      countEl.textContent = `총 ${vocabList.length}단어 (🇯🇵 ${jpCnt} · 🇺🇸 ${enCnt})`;
    }

    if (vocabTab === 'list') renderVocabListPane();
    else if (vocabTab === 'flashcard') renderFlashcardPane();
    else if (vocabTab === 'quiz') renderQuizPane();
  }

  function renderVocabListPane() {
    const container = document.getElementById('vocab-cards-container');
    if (!container) return;
    container.textContent = '';

    const items = getFilteredVocab();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'helper-caption';
      empty.style.padding = '18px 6px';
      empty.textContent = '해당 조건의 단어가 없어요. 위 입력창에서 AI 자동 완성으로 새 단어를 추가해보세요!';
      container.appendChild(empty);
      return;
    }

    const names = bridge?.getNames?.() || { girl: '예솔', boy: '용관' };

    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'vocab-card' + (item.mastered ? ' is-mastered' : '');

      const top = document.createElement('div');
      top.className = 'vocab-card-top';

      const leftMeta = document.createElement('div');
      leftMeta.className = 'vocab-word-group';

      const langBadge = document.createElement('span');
      langBadge.className = `vocab-lang-tag lang-${item.lang}`;
      langBadge.textContent = item.lang === 'jp' ? '🇯🇵 JP' : '🇺🇸 EN';

      const wordStrong = document.createElement('strong');
      wordStrong.className = 'vocab-word-main';
      wordStrong.textContent = item.word;

      const ttsBtn = document.createElement('button');
      ttsBtn.type = 'button';
      ttsBtn.className = 'vocab-icon-btn';
      ttsBtn.title = '원어민 발음 듣기';
      ttsBtn.textContent = '🔊';
      ttsBtn.addEventListener('click', () => speakText(item.word, item.lang));

      leftMeta.append(langBadge, wordStrong, ttsBtn);
      if (item.reading) {
        const readSpan = document.createElement('span');
        readSpan.className = 'vocab-reading';
        readSpan.textContent = item.reading;
        leftMeta.appendChild(readSpan);
      }

      const actions = document.createElement('div');
      actions.className = 'vocab-card-actions';

      const starBtn = document.createElement('button');
      starBtn.type = 'button';
      starBtn.className = 'vocab-icon-btn' + (item.starred ? ' is-starred' : '');
      starBtn.textContent = item.starred ? '★' : '☆';
      starBtn.title = '중요 단어 별표';
      starBtn.addEventListener('click', () => {
        item.starred = !item.starred;
        saveAndSyncVocab();
      });

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'vocab-check-btn' + (item.mastered ? ' active' : '');
      doneBtn.textContent = item.mastered ? '암기완료 ✓' : '미암기';
      doneBtn.addEventListener('click', () => {
        item.mastered = !item.mastered;
        saveAndSyncVocab();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'del-mini-btn';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        vocabList = vocabList.filter(v => v.id !== item.id);
        saveAndSyncVocab();
      });

      actions.append(starBtn, doneBtn, delBtn);
      top.append(leftMeta, actions);

      const meaningDiv = document.createElement('div');
      meaningDiv.className = 'vocab-meaning';
      meaningDiv.textContent = item.meaning;

      card.append(top, meaningDiv);

      if (item.example) {
        const exBox = document.createElement('div');
        exBox.className = 'vocab-example-box';
        const exLine = document.createElement('div');
        exLine.className = 'vocab-ex-orig';
        exLine.textContent = item.example;
        exLine.addEventListener('click', () => speakText(item.example, item.lang));
        exBox.appendChild(exLine);
        if (item.exampleKo) {
          const koLine = document.createElement('div');
          koLine.className = 'vocab-ex-ko';
          koLine.textContent = item.exampleKo;
          exBox.appendChild(koLine);
        }
        card.appendChild(exBox);
      }

      const foot = document.createElement('div');
      foot.className = 'vocab-card-foot';
      foot.textContent = `${item.level || '공유단어'} · 추가: ${names[item.addedBy] || '커플'}`;
      card.appendChild(foot);

      container.appendChild(card);
    });
  }

  function renderFlashcardPane() {
    const wrap = document.getElementById('flashcard-stage');
    if (!wrap) return;
    wrap.textContent = '';

    const items = getFilteredVocab();
    if (!items.length) {
      wrap.textContent = '표시할 단어가 없습니다.';
      return;
    }
    if (flashIndex >= items.length) flashIndex = 0;
    if (flashIndex < 0) flashIndex = items.length - 1;
    const cur = items[flashIndex];

    const card = document.createElement('div');
    card.className = 'flashcard-box' + (flashFlipped ? ' is-flipped' : '');
    card.addEventListener('click', () => {
      flashFlipped = !flashFlipped;
      renderFlashcardPane();
    });

    const tag = document.createElement('span');
    tag.className = `vocab-lang-tag lang-${cur.lang}`;
    tag.textContent = `${cur.lang === 'jp' ? '🇯🇵 일본어' : '🇺🇸 영어'} · ${flashIndex + 1} / ${items.length}`;

    const mainText = document.createElement('div');
    mainText.className = 'flashcard-main';
    mainText.textContent = flashFlipped ? cur.meaning : cur.word;

    const subText = document.createElement('div');
    subText.className = 'flashcard-sub';
    subText.textContent = flashFlipped
      ? `${cur.example || ''}\n${cur.exampleKo || ''}`
      : `${cur.reading || ''} (카드를 클릭하면 뜻과 예문이 보입니다)`;

    const ttsBtn = document.createElement('button');
    ttsBtn.type = 'button';
    ttsBtn.className = 'secondary-btn';
    ttsBtn.textContent = '🔊 원어민 발음 듣기';
    ttsBtn.addEventListener('click', e => {
      e.stopPropagation();
      speakText(cur.word, cur.lang);
    });

    card.append(tag, mainText, subText, ttsBtn);
    wrap.appendChild(card);
  }

  function buildNextQuizQuestion() {
    if (vocabList.length < 2) {
      quizState.current = null;
      return;
    }
    const answer = vocabList[Math.floor(Math.random() * vocabList.length)];
    const pool = vocabList.filter(v => v.id !== answer.id).sort(() => Math.random() - 0.5).slice(0, 3);
    const fallbacks = ['약속을 취소하다', '기분이 상쾌하다', '서로 양보하다', '예약을 확인하다'];
    while (pool.length < 3) {
      pool.push({ id: 'fb_' + pool.length, meaning: fallbacks[pool.length] });
    }
    const choices = [...pool.map(p => p.meaning), answer.meaning].sort(() => Math.random() - 0.5);
    quizState.current = { item: answer, choices };
    quizState.answered = false;
  }

  function renderQuizPane() {
    const wrap = document.getElementById('vocab-quiz-stage');
    if (!wrap) return;
    wrap.textContent = '';

    if (!quizState.current) buildNextQuizQuestion();
    if (!quizState.current) {
      wrap.textContent = '단어를 2개 이상 추가하면 퀴즈를 시작할 수 있어요!';
      return;
    }

    const { item, choices } = quizState.current;

    const head = document.createElement('div');
    head.className = 'quiz-header-bar';
    head.textContent = `🔥 현재 연속 정답: ${quizState.streak}회`;

    const qBox = document.createElement('div');
    qBox.className = 'quiz-question-card';
    qBox.innerHTML = `<span class="vocab-lang-tag lang-${item.lang}">${item.lang === 'jp' ? '🇯🇵 일본어' : '🇺🇸 영어'}</span><strong>${item.word}</strong><span>${item.reading || ''}</span>`;

    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'text-chip-btn';
    speakBtn.textContent = '🔊 발음 듣기';
    speakBtn.addEventListener('click', () => speakText(item.word, item.lang));
    qBox.appendChild(speakBtn);

    const grid = document.createElement('div');
    grid.className = 'quiz-choices-grid';

    choices.forEach(choiceText => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-choice-btn';
      btn.textContent = choiceText;
      btn.addEventListener('click', () => {
        if (quizState.answered) return;
        quizState.answered = true;
        if (choiceText === item.meaning) {
          btn.classList.add('is-correct');
          quizState.streak++;
          bridge?.playSfx?.('love');
          speakText(item.word, item.lang);
          if (quizState.streak > 0 && quizState.streak % 5 === 0) {
            bridge?.onQuizMilestone?.(quizState.streak);
          }
          setTimeout(() => {
            buildNextQuizQuestion();
            renderQuizPane();
          }, 950);
        } else {
          btn.classList.add('is-wrong');
          quizState.streak = 0;
          bridge?.playSfx?.('switch');
          Array.from(grid.children).forEach(c => {
            if (c.textContent === item.meaning) c.classList.add('is-correct');
          });
          setTimeout(() => {
            buildNextQuizQuestion();
            renderQuizPane();
          }, 1450);
        }
      });
      grid.appendChild(btn);
    });

    wrap.append(head, qBox, grid);
  }

  function saveAndSyncVocab() {
    saveLocalData();
    renderVocabDialog();
    bridge?.sendPacket?.({ kind: 'vocab_replace', list: vocabList });
    bridge?.syncMeta?.();
  }

  async function aiGenerateVocabCards(queryOrTheme, lang, count = 1) {
    if (isGeneratingVocab) return;
    const key = getActiveApiKey();
    if (!key) {
      if (bridge?.isPartnerOnline?.()) {
        bridge?.sendPacket?.({ kind: 'vocab_ai_req', query: queryOrTheme, lang, count, from: bridge?.getMyRole?.() });
        bridge?.showToast?.('연인의 기기에 연결된 Gemini AI로 단어 생성을 요청했어요...');
      } else {
        bridge?.showToast?.('상단 [API 키 연결] 칸에 Gemini API 키를 입력하면 AI 자동 단어장이 작동해요! (수동 추가는 바로 가능)');
      }
      return;
    }

    isGeneratingVocab = true;
    const btn = document.getElementById('vocab-ai-add-btn');
    if (btn) { btn.disabled = true; btn.textContent = '✨ 생성 중...'; }

    try {
      const langName = lang === 'jp' ? '일본어(Japanese)' : '영어(English)';
      const readingGuide = lang === 'jp'
        ? '히라가나 읽기와 한글 발음 표기 (예: なつかしい · 나츠카시이)'
        : '발음기호 (예: [ˌserənˈdɪpəti])';

      const prompt = count === 1
        ? `입력어 "${queryOrTheme}"에 해당하는 자연스러운 ${langName} 단어/표현 카드 1개를 JSON 배열로 만들어주세요. 한국어 뜻으로 입력했으면 가장 자연스러운 ${langName} 표현으로 번역해주세요.`
        : `주제 "${queryOrTheme}"에 꼭 필요한 실용적인 ${langName} 핵심 단어·회화 표현 ${count}개를 JSON 배열로 만들어주세요.`;

      const sys =
        `반드시 순수 JSON 배열만 출력하세요. 스키마: ` +
        `[{"word":"원어 단어/표현","reading":"${readingGuide}","meaning":"한국어 뜻","example":"자연스러운 커플/일상 원어 예문","exampleKo":"예문 한국어 해석","level":"난이도 또는 상황 태그"}]`;

      const rawJson = await callGeminiAPI([{ role: 'user', parts: [{ text: prompt }] }], sys, true);
      const parsed = JSON.parse(rawJson);
      const arr = Array.isArray(parsed) ? parsed : (parsed.items || [parsed]);

      const myRole = bridge?.getMyRole?.() || 'girl';
      let addedCount = 0;
      arr.forEach(entry => {
        if (!entry || !entry.word || !entry.meaning) return;
        vocabList.unshift({
          id: `v_${lang}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          lang,
          word: String(entry.word).trim(),
          reading: String(entry.reading || '').trim(),
          meaning: String(entry.meaning).trim(),
          example: String(entry.example || '').trim(),
          exampleKo: String(entry.exampleKo || '').trim(),
          level: String(entry.level || 'AI 추천').trim(),
          starred: false,
          mastered: false,
          addedBy: myRole
        });
        addedCount++;
      });

      if (addedCount > 0) {
        bridge?.playSfx?.('love');
        bridge?.showToast?.(`✨ Gemini AI가 ${addedCount}개의 ${lang === 'jp' ? '일본어' : '영어'} 단어를 단어장에 추가했어요!`);
        saveAndSyncVocab();
      }
    } catch (err) {
      bridge?.showToast?.(`AI 단어 생성 실패: ${err.message}`);
    } finally {
      isGeneratingVocab = false;
      if (btn) { btn.disabled = false; btn.textContent = '✨ AI 자동 추가'; }
    }
  }

  // ==========================================================================
  // PUBLIC MODULE INTERFACE
  // ==========================================================================
  window.CoupleAIHub = {
    init(bridgeConfig) {
      bridge = bridgeConfig;
      loadLocalData();

      // API Key Save Forms (in both Chat and Vocab modals)
      document.getElementById('gemini-key-form')?.addEventListener('submit', e => {
        e.preventDefault();
        saveAndSyncApiKey(document.getElementById('gemini-api-key-input')?.value || '');
      });
      document.getElementById('vocab-key-form')?.addEventListener('submit', e => {
        e.preventDefault();
        saveAndSyncApiKey(document.getElementById('vocab-api-key-input')?.value || '');
      });

      // Gemini Couple Chat Form & Quick Chips
      document.getElementById('gemini-chat-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('gemini-chat-input');
        if (!inp || !inp.value.trim()) return;
        const val = inp.value.trim();
        inp.value = '';
        sendCoupleGeminiPrompt(val, true);
      });

      document.querySelectorAll('[data-gemini-prompt]').forEach(chip => {
        chip.addEventListener('click', () => {
          sendCoupleGeminiPrompt(chip.dataset.geminiPrompt, true);
        });
      });

      document.getElementById('gemini-clear-btn')?.addEventListener('click', () => {
        chatMessages = chatMessages.slice(0, 1);
        saveLocalData();
        renderGeminiChatList();
        bridge?.sendPacket?.({ kind: 'chat_clear' });
        bridge?.syncMeta?.();
      });

      // Vocab Tabs & Filters
      document.querySelectorAll('[data-vocab-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          vocabTab = btn.dataset.vocabTab;
          if (vocabTab === 'quiz') buildNextQuizQuestion();
          renderVocabDialog();
        });
      });

      document.querySelectorAll('[data-vocab-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          vocabLangFilter = btn.dataset.vocabFilter;
          flashIndex = 0;
          flashFlipped = false;
          renderVocabDialog();
        });
      });

      document.querySelectorAll('[data-smart-lang]').forEach(btn => {
        btn.addEventListener('click', () => {
          smartAddLang = btn.dataset.smartLang;
          renderVocabDialog();
        });
      });

      // AI Smart Vocab Add Form
      document.getElementById('vocab-ai-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('vocab-ai-input');
        if (!inp || !inp.value.trim()) return;
        const q = inp.value.trim();
        inp.value = '';
        aiGenerateVocabCards(q, smartAddLang, 1);
      });

      // AI Topic Pack Chips (5 words at once!)
      document.querySelectorAll('[data-vocab-pack]').forEach(chip => {
        chip.addEventListener('click', () => {
          const lang = chip.dataset.packLang || smartAddLang;
          aiGenerateVocabCards(chip.dataset.vocabPack, lang, 5);
        });
      });

      // Manual Vocab Add Form (works offline/keyless too!)
      document.getElementById('toggle-manual-vocab-btn')?.addEventListener('click', () => {
        document.getElementById('vocab-manual-form')?.classList.toggle('hidden');
      });

      document.getElementById('vocab-manual-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const wIn = document.getElementById('manual-vocab-word');
        const rIn = document.getElementById('manual-vocab-reading');
        const mIn = document.getElementById('manual-vocab-meaning');
        const eIn = document.getElementById('manual-vocab-example');
        if (!wIn?.value.trim() || !mIn?.value.trim()) return;

        vocabList.unshift({
          id: `vm_${Date.now()}`,
          lang: smartAddLang,
          word: wIn.value.trim(),
          reading: rIn?.value.trim() || '',
          meaning: mIn.value.trim(),
          example: eIn?.value.trim() || '',
          exampleKo: '',
          level: '직접 추가',
          starred: false,
          mastered: false,
          addedBy: bridge?.getMyRole?.() || 'girl'
        });
        wIn.value = '';
        if (rIn) rIn.value = '';
        mIn.value = '';
        if (eIn) eIn.value = '';
        bridge?.playSfx?.('switch');
        saveAndSyncVocab();
      });

      // Flashcard Prev / Next / Shuffle
      document.getElementById('flash-prev-btn')?.addEventListener('click', () => {
        flashIndex--;
        flashFlipped = false;
        renderFlashcardPane();
      });
      document.getElementById('flash-next-btn')?.addEventListener('click', () => {
        flashIndex++;
        flashFlipped = false;
        renderFlashcardPane();
      });
      document.getElementById('flash-shuffle-btn')?.addEventListener('click', () => {
        flashIndex = Math.floor(Math.random() * Math.max(1, getFilteredVocab().length));
        flashFlipped = false;
        renderFlashcardPane();
      });

      updateApiKeyBadges();
    },

    openGeminiChat(initialPrompt = '') {
      updateApiKeyBadges();
      renderGeminiChatList();
      const dlg = document.getElementById('gemini-dialog');
      if (dlg && !dlg.open) dlg.showModal();
      if (initialPrompt) {
        sendCoupleGeminiPrompt(initialPrompt, true);
      }
    },

    openVocabBook() {
      renderVocabDialog();
      const dlg = document.getElementById('vocab-dialog');
      if (dlg && !dlg.open) dlg.showModal();
    },

    askFromRoomBar(promptText) {
      sendCoupleGeminiPrompt(promptText, true);
    },

    reloadForRoom() {
      loadLocalData();
      renderGeminiChatList();
      renderVocabDialog();
    },

    serializeMeta() {
      return {
        encKey: roomEncodedKey || encodeKeyForRoom(apiKey),
        geminiChat: chatMessages.slice(-30),
        vocabList: vocabList.slice(0, 120)
      };
    },

    applyRemoteMeta(meta) {
      if (!meta) return;
      if (meta.encKey) {
        roomEncodedKey = meta.encKey;
        updateApiKeyBadges();
      }
      if (Array.isArray(meta.geminiChat) && meta.geminiChat.length > chatMessages.length) {
        chatMessages = meta.geminiChat;
        saveLocalData();
        if (document.getElementById('gemini-dialog')?.open) renderGeminiChatList();
      }
      if (Array.isArray(meta.vocabList) && meta.vocabList.length) {
        vocabList = meta.vocabList;
        saveLocalData();
        if (document.getElementById('vocab-dialog')?.open) renderVocabDialog();
      }
    },

    onPacket(pkt) {
      if (!pkt) return;
      if (pkt.kind === 'key_sync' && pkt.enc) {
        roomEncodedKey = pkt.enc;
        updateApiKeyBadges();
      } else if (pkt.kind === 'chat_typing') {
        isGeneratingChat = Boolean(pkt.active);
        if (document.getElementById('gemini-dialog')?.open) renderGeminiChatList();
      } else if (pkt.kind === 'chat_clear') {
        chatMessages = chatMessages.slice(0, 1);
        saveLocalData();
        renderGeminiChatList();
      } else if (pkt.kind === 'chat_append' && pkt.msg) {
        if (!chatMessages.some(m => m.id === pkt.msg.id)) {
          chatMessages.push(pkt.msg);
          saveLocalData();
          renderGeminiChatList();
        }
        // Remote Host Relay: If partner asked Gemini without a local key and I have the key, execute for both of us!
        if (pkt.needRemoteAiRun && Boolean(getActiveApiKey())) {
          executeGeminiChatReply(pkt.msg.sender);
        }
      } else if (pkt.kind === 'vocab_replace' && Array.isArray(pkt.list)) {
        vocabList = pkt.list;
        saveLocalData();
        if (document.getElementById('vocab-dialog')?.open) renderVocabDialog();
      } else if (pkt.kind === 'vocab_ai_req' && Boolean(getActiveApiKey())) {
        aiGenerateVocabCards(pkt.query, pkt.lang, pkt.count || 1);
      }
    }
  };
})();
