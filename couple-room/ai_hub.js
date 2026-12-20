/* ==========================================================================
   Couple Room Gemini AI Co-op Chat & Intuitive JP/EN Vocabulary Book (ai_hub.js v2)
   - Single Unified Language Switcher (🇯🇵 일본어 단어장 <-> 🇺🇸 영어 단어장)
   - 60 Curated Built-in Cards (30 JP + 30 EN) across Travel, Dining, Couple & Core
   - Works 100% Out-of-the-Box + Optional Gemini AI Auto-Complete & Theme Generation
   ========================================================================== */

(() => {
  'use strict';

  const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];

  // 60 Rich Curated Japanese (30) & English (30) Expressions across categories: 'travel' | 'couple' | 'core'
  const CURATED_LIBRARY = [
    // ================= JAPANESE (30) =================
    // Travel & Dining (여행·식당)
    { id: 'jp_t1', lang: 'jp', cat: 'travel', word: 'お会計お願いします', reading: 'おかいけい おねがいします (오카이케이 오네가이시마스)', meaning: '계산 부탁드립니다', example: 'すみません、お会計お願いします。', exampleKo: '저기요, 계산 부탁드립니다.', level: '여행필수' },
    { id: 'jp_t2', lang: 'jp', cat: 'travel', word: 'おすすめは何ですか？', reading: 'おすすめは なんですか (오스스메와 난데스카)', meaning: '추천 메뉴는 무엇인가요?', example: 'ここで一番のおすすめは何ですか？', exampleKo: '여기서 제일 추천하는 메뉴는 뭔가요?', level: '식당회화' },
    { id: 'jp_t3', lang: 'jp', cat: 'travel', word: '予約した〜です', reading: 'よやくした〜です (요야쿠시타 ~데스)', meaning: '예약한 ~입니다', example: '7時に予約したキムです。二人です。', exampleKo: '7시에 예약한 김입니다. 두 명이에요.', level: '식당·호텔' },
    { id: 'jp_t4', lang: 'jp', cat: 'travel', word: '写真を撮ってもらえますか？', reading: 'しゃしんを とって もらえますか (샤신오 톳테 모라에마스카)', meaning: '사진 좀 찍어주시겠어요?', example: 'すみません、二人で写真を撮ってもらえますか？', exampleKo: '실례지만 저희 둘 사진 좀 찍어주실 수 있나요?', level: '여행필수' },
    { id: 'jp_t5', lang: 'jp', cat: 'travel', word: '袋はいりません', reading: 'ふくろは いりません (후쿠로와 이리마센)', meaning: '봉투는 필요 없어요', example: '大丈夫です、袋はいりません。', exampleKo: '괜찮아요, 봉투는 안 주셔도 돼요.', level: '편의점' },
    { id: 'jp_t6', lang: 'jp', cat: 'travel', word: '持ち帰りでお願いします', reading: 'もちかえりで おねがいします (모치카에리데 오네가이시마스)', meaning: '포장(테이크아웃)으로 부탁드려요', example: 'カフェラテ二つ、持ち帰りでお願いします。', exampleKo: '카페라떼 두 잔 테이크아웃으로 부탁해요.', level: '카페회화' },
    { id: 'jp_t7', lang: 'jp', cat: 'travel', word: '免税できますか？', reading: 'めんぜい できますか (멘제이 데키마스카)', meaning: '면세(택스리펀) 되나요?', example: 'パスポートがありますが、免税できますか？', exampleKo: '여권이 있는데 면세 가능한가요?', level: '쇼핑필수' },
    { id: 'jp_t8', lang: 'jp', cat: 'travel', word: '荷物を預かってもらえますか？', reading: 'にもつを あずかって もらえますか (니모츠오 아즈캇테 모라에마스카)', meaning: '짐을 맡아주실 수 있나요?', example: 'チェックイン前に荷物を預かってもらえますか？', exampleKo: '체크인 전에 짐을 맡길 수 있을까요?', level: '호텔필수' },
    { id: 'jp_t9', lang: 'jp', cat: 'travel', word: '生ビール二つください', reading: 'なまびーる ふたつ ください (나마비루 후타츠 쿠다사이)', meaning: '생맥주 두 잔 주세요', example: 'とりあえず生ビール二つください！', exampleKo: '일단 생맥주 두 잔 주세요!', level: '이자카야' },
    { id: 'jp_t10', lang: 'jp', cat: 'travel', word: '駅までどのくらいかかりますか？', reading: 'えきまで どのくらい かかりますか (에키마데 도노쿠라이 카카리마스카)', meaning: '역까지 얼마나 걸리나요?', example: '歩いて駅までどのくらいかかりますか？', exampleKo: '걸어서 역까지 얼마나 걸리나요?', level: '길찾기' },

    // Couple & Daily (일상·커플)
    { id: 'jp_c1', lang: 'jp', cat: 'couple', word: 'ときめく', reading: '토키메쿠', meaning: '가슴이 두근거리다, 설레다', example: '君に会うといつも胸がときめくよ。', exampleKo: '너를 만나면 언제나 가슴이 설레.', level: '커플표현' },
    { id: 'jp_c2', lang: 'jp', cat: 'couple', word: '会いたい', reading: 'あいたい (아이타이)', meaning: '보고 싶어', example: '今日も一日お疲れ様。早く会いたいな。', exampleKo: '오늘 하루도 고생했어. 빨리 보고 싶다.', level: '커플표현' },
    { id: 'jp_c3', lang: 'jp', cat: 'couple', word: '大好きだよ', reading: 'だいすきだよ (다이스키다요)', meaning: '정말 많이 좋아해', example: 'いつもそばにいてくれてありがとう。大好きだよ。', exampleKo: '늘 곁에 있어 줘서 고마워. 정말 좋아해.', level: '커플표현' },
    { id: 'jp_c4', lang: 'jp', cat: 'couple', word: 'お疲れ様', reading: 'おつかれさま (오츠카레사마)', meaning: '오늘도 수고했어, 고생 많았어', example: 'お仕事お疲れ様！ゆっくり休んでね。', exampleKo: '일하느라 고생했어! 푹 쉬어.', level: '일상인사' },
    { id: 'jp_c5', lang: 'jp', cat: 'couple', word: '楽しみ！', reading: 'たのしみ (타노시미)', meaning: '기대돼! 설렌다!', example: '週末のデート、すごく楽しみ！', exampleKo: '주말 데이트 너무 기대돼!', level: '일상회화' },
    { id: 'jp_c6', lang: 'jp', cat: 'couple', word: 'おやすみ、いい夢見てね', reading: 'おやすみ、いいゆめみてね (오야스미 이이유메 미테네)', meaning: '잘 자, 좋은 꿈 꿔', example: 'また明日ね。おやすみ、いい夢見てね。', exampleKo: '내일 또 봐. 잘 자고 좋은 꿈 꿔.', level: '커플표현' },
    { id: 'jp_c7', lang: 'jp', cat: 'couple', word: 'お腹すいた', reading: 'おなか すいた (오나카 스이타)', meaning: '배고프다', example: 'お腹すいたね。美味しいもの食べに行こう！', exampleKo: '배고프다. 맛있는 거 먹으러 가자!', level: '일상회화' },
    { id: 'jp_c8', lang: 'jp', cat: 'couple', word: '気をつけて帰ってね', reading: 'きをつけて かえってね (키오츠케테 카엣테네)', meaning: '조심히 들어가', example: '夜遅いから、気をつけて帰ってね。', exampleKo: '밤이 늦었으니까 조심히 들어가.', level: '커플표현' },
    { id: 'jp_c9', lang: 'jp', cat: 'couple', word: 'お揃い', reading: 'おそろい (오소로이)', meaning: '커플템, 맞춰 입음', example: 'お揃いのパジャマ、すごく可愛いね。', exampleKo: '맞춰 입은 커플 잠옷 진짜 귀엽다.', level: '커플표현' },
    { id: 'jp_c10', lang: 'jp', cat: 'couple', word: '仲良し', reading: 'なかよし (나카요시)', meaning: '사이좋음, 단짝', example: 'これからもずっと仲良しでいようね。', exampleKo: '앞으로도 계속 사이좋게 지내자.', level: '일상·감성' },

    // Core & JLPT (필수·감성단어)
    { id: 'jp_k1', lang: 'jp', cat: 'core', word: '懐かしい', reading: 'なつかしい (나츠카시이)', meaning: '그립다, 정겹다', example: '初めて行ったカフェ、懐かしいね。', exampleKo: '처음 갔던 카페, 정말 그립네.', level: 'JLPT N3' },
    { id: 'jp_k2', lang: 'jp', cat: 'core', word: '木漏れ日', reading: 'こもれび (코모레비)', meaning: '나뭇잎 사이로 비치는 햇살', example: '木漏れ日の下を二人で歩いた。', exampleKo: '나뭇잎 햇살 아래를 둘이서 걸었다.', level: '감성어휘' },
    { id: 'jp_k3', lang: 'jp', cat: 'core', word: '相変わらず', reading: 'あいかわらず (아이카와라즈)', meaning: '여전히, 변함없이', example: '相変わらず優しいね。', exampleKo: '여전히 다정하구나.', level: 'JLPT N2' },
    { id: 'jp_k4', lang: 'jp', cat: 'core', word: 'せっかく', reading: '셋카쿠', meaning: '모처럼, 기왕에', example: 'せっかくの休日だから出かけよう。', exampleKo: '모처럼의 휴일이니까 놀러 나가자.', level: 'JLPT N3' },
    { id: 'jp_k5', lang: 'jp', cat: 'core', word: 'ぴったり', reading: '핏타리', meaning: '딱 맞다, 찰떡이다', example: 'このコート、君にぴったりだね！', exampleKo: '이 코트 너한테 완전 찰떡이다!', level: 'JLPT N3' },
    { id: 'jp_k6', lang: 'jp', cat: 'core', word: 'うっかり', reading: '웃카리', meaning: '깜빡하고, 무심코', example: 'うっかり傘を忘れてしまった。', exampleKo: '깜빡하고 우산을 두고 와버렸다.', level: 'JLPT N3' },
    { id: 'jp_k7', lang: 'jp', cat: 'core', word: 'ほっとする', reading: '홋토스루', meaning: '안심하다, 마음이 놓이다', example: '君の声を聞くとほっとするよ。', exampleKo: '네 목소리를 들으면 마음이 놓여.', level: '필수동사' },
    { id: 'jp_k8', lang: 'jp', cat: 'core', word: '羨ましい', reading: 'うらやましい (우라야마시이)', meaning: '부럽다', example: 'みんなが羨ましいって言うよ。', exampleKo: '다들 부럽다고 말해.', level: 'JLPT N3' },
    { id: 'jp_k9', lang: 'jp', cat: 'core', word: '丁寧', reading: 'ていねい (테이네이)', meaning: '정중함, 꼼꼼함', example: '丁寧な説明ありがとうございます。', exampleKo: '친절하고 꼼꼼한 설명 감사합니다.', level: 'JLPT N4' },
    { id: 'jp_k10', lang: 'jp', cat: 'core', word: 'きっかけ', reading: '킷카케', meaning: '계기, 시작점', example: '二人が出会ったきっかけは何ですか？', exampleKo: '두 사람이 만나게 된 계기가 뭔가요?', level: 'JLPT N3' },

    // ================= ENGLISH (30) =================
    // Travel & Dining (여행·식당)
    { id: 'en_t1', lang: 'en', cat: 'travel', word: 'Could we get the check, please?', reading: '[kʊd wi ɡet ðə tʃek pliːz]', meaning: '계산서 좀 부탁드릴게요', example: 'Everything was great. Could we get the check, please?', exampleKo: '모두 맛있었어요. 계산서 부탁드릴게요.', level: '여행필수' },
    { id: 'en_t2', lang: 'en', cat: 'travel', word: 'Table for two, please.', reading: '[ˈteɪbl fɔːr tuː pliːz]', meaning: '두 명 자리 부탁해요', example: 'Hi! A table for two by the window, please.', exampleKo: '안녕하세요! 창가 쪽 두 명 자리 부탁드려요.', level: '식당필수' },
    { id: 'en_t3', lang: 'en', cat: 'travel', word: 'Can I get this to go?', reading: '[kæn aɪ ɡet ðɪs tə ɡoʊ]', meaning: '이거 포장(테이크아웃) 될까요?', example: 'Can I get two iced lattes to go, please?', exampleKo: '아이스 라떼 두 잔 테이크아웃으로 주실래요?', level: '카페회화' },
    { id: 'en_t4', lang: 'en', cat: 'travel', word: 'Could you take a picture of us?', reading: '[kʊd ju teɪk ə ˈpɪktʃər əv ʌs]', meaning: '저희 사진 좀 찍어주시겠어요?', example: 'Excuse me, could you take a picture of us?', exampleKo: '실례지만 저희 사진 한 장만 찍어주실 수 있나요?', level: '여행필수' },
    { id: 'en_t5', lang: 'en', cat: 'travel', word: 'We have a reservation under Kim.', reading: '[rɛzərˈveɪʃən ˈʌndər kɪm]', meaning: 'Kim 이름으로 예약했어요', example: 'Good evening, we have a reservation under Kim for 7 PM.', exampleKo: '안녕하세요, 저녁 7시에 김 이름으로 예약했습니다.', level: '호텔·식당' },
    { id: 'en_t6', lang: 'en', cat: 'travel', word: 'Can we leave our bags here?', reading: '[kæn wi liːv aʊər bæɡz hɪr]', meaning: '짐을 여기에 맡겨도 될까요?', example: 'We are early for check-in. Can we leave our bags here?', exampleKo: '체크인 전인데 짐을 좀 맡길 수 있을까요?', level: '호텔필수' },
    { id: 'en_t7', lang: 'en', cat: 'travel', word: 'What do you recommend?', reading: '[wʌt du ju ˌrekəˈmend]', meaning: '어떤 걸 추천하시나요?', example: 'It is our first time here. What do you recommend?', exampleKo: '여긴 처음인데 어떤 메뉴를 추천하시나요?', level: '식당회화' },
    { id: 'en_t8', lang: 'en', cat: 'travel', word: 'Is tax refund available?', reading: '[ɪz tæks ˈriːfʌnd əˈveɪləbl]', meaning: '택스 리펀(면세 환급) 가능한가요?', example: 'I have my passport. Is tax refund available?', exampleKo: '여권이 있는데 면세 환급이 되나요?', level: '쇼핑필수' },
    { id: 'en_t9', lang: 'en', cat: 'travel', word: 'Keep the change.', reading: '[kiːp ðə tʃeɪndʒ]', meaning: '거스름돈은 괜찮아요 (팁으로 드릴게요)', example: 'Thank you for the ride! Keep the change.', exampleKo: '태워주셔서 감사해요! 잔돈은 괜찮습니다.', level: '택시·식당' },
    { id: 'en_t10', lang: 'en', cat: 'travel', word: 'How far is it on foot?', reading: '[haʊ fɑːr ɪz ɪt ɒn fʊt]', meaning: '걸어서 얼마나 걸리나요?', example: 'How far is the beach from here on foot?', exampleKo: '여기서 해변까지 걸어서 얼마나 걸리나요?', level: '길찾기' },

    // Couple & Daily (일상·커플)
    { id: 'en_c1', lang: 'en', cat: 'couple', word: 'on the same page', reading: '[ɒn ðə seɪm peɪdʒ]', meaning: '마음이 통하다, 생각이 같다', example: 'I love how we are always on the same page.', exampleKo: '우리가 늘 마음이 잘 통한다는 게 참 좋아.', level: '커플표현' },
    { id: 'en_c2', lang: 'en', cat: 'couple', word: 'butterflies in my stomach', reading: '[ˈbʌtərflaɪz ɪn maɪ ˈstʌmək]', meaning: '가슴이 두근두근 설레다', example: 'You still give me butterflies in my stomach.', exampleKo: '넌 아직도 나를 두근거리게 만들어.', level: '커플표현' },
    { id: 'en_c3', lang: 'en', cat: 'couple', word: 'You made my day!', reading: '[ju meɪd maɪ deɪ]', meaning: '덕분에 오늘 하루가 정말 행복해졌어!', example: 'Thank you for the sweet note. You made my day!', exampleKo: '다정한 쪽지 고마워. 덕분에 오늘 하루가 행복해졌어!', level: '일상·애정' },
    { id: 'en_c4', lang: 'en', cat: 'couple', word: 'mean the world to me', reading: '[miːn ðə wɜːrld tə mi]', meaning: '나에게 세상 무엇보다 소중하다', example: 'You mean the world to me, always.', exampleKo: '넌 언제나 나에게 세상에서 제일 소중한 사람이야.', level: '커플표현' },
    { id: 'en_c5', lang: 'en', cat: 'couple', word: 'count on me', reading: '[kaʊnt ɒn mi]', meaning: '나만 믿어, 내게 의지해', example: 'Whenever you have a hard day, you can count on me.', exampleKo: '힘든 날엔 언제든 나한테 기대도 돼.', level: '커플표현' },
    { id: 'en_c6', lang: 'en', cat: 'couple', word: 'grab a bite', reading: '[ɡræb ə baɪt]', meaning: '간단히 맛있는 거 먹으러 가다', example: 'Are you hungry? Let us go grab a bite!', exampleKo: '배고프지? 맛있는 거 먹으러 가자!', level: '일상회화' },
    { id: 'en_c7', lang: 'en', cat: 'couple', word: 'call it a day', reading: '[kɔːl ɪt ə deɪ]', meaning: '오늘 일과를 마무리하고 쉬다', example: 'You worked hard. Let us call it a day and relax.', exampleKo: '고생 많았어. 오늘은 이만 마무리하고 푹 쉬자.', level: '원어민회화' },
    { id: 'en_c8', lang: 'en', cat: 'couple', word: 'sleep tight', reading: '[sliːp taɪt]', meaning: '푹 잘 자, 좋은 꿈 꿔', example: 'Good night, sleep tight! See you tomorrow.', exampleKo: '잘 자, 푹 자고 내일 만나!', level: '커플인사' },
    { id: 'en_c9', lang: 'en', cat: 'couple', word: 'head over heels', reading: '[hed ˈoʊvər hiːlz]', meaning: '푹 빠지다, 흠뻑 사랑에 빠지다', example: 'I fell head over heels in love with you.', exampleKo: '난 너에게 완전히 푹 빠져버렸어.', level: '커플숙어' },
    { id: 'en_c10', lang: 'en', cat: 'couple', word: 'I am down for that!', reading: '[aɪ æm daʊn fɔːr ðæt]', meaning: '나 완전 좋지! 콜!', example: 'Late-night movie and popcorn? I am down for that!', exampleKo: '심야 영화에 팝콘? 나 완전 콜이지!', level: '일상슬랭' },

    // Core & Idioms (필수·감성어휘)
    { id: 'en_k1', lang: 'en', cat: 'core', word: 'serendipity', reading: '[ˌserənˈdɪpəti]', meaning: '뜻밖의 행운, 운명적 우연', example: 'Meeting you was pure serendipity.', exampleKo: '너를 만난 건 순수한 운명 같은 행운이었어.', level: '감성어휘' },
    { id: 'en_k2', lang: 'en', cat: 'core', word: 'take a rain check', reading: '[teɪk ə reɪn tʃek]', meaning: '약속을 다음 기회로 미루다', example: 'Can we take a rain check on coffee today?', exampleKo: '오늘 커피 약속은 다음으로 미뤄도 될까?', level: '필수숙어' },
    { id: 'en_k3', lang: 'en', cat: 'core', word: 'under the weather', reading: '[ˈʌndər ðə ˈweðər]', meaning: '몸 컨디션이 좀 안 좋다', example: 'I am feeling a bit under the weather today.', exampleKo: '오늘 몸 컨디션이 살짝 안 좋네.', level: '필수숙어' },
    { id: 'en_k4', lang: 'en', cat: 'core', word: 'play it by ear', reading: '[pleɪ ɪt baɪ ɪr]', meaning: '상황 봐서 즉흥적으로 정하다', example: 'We do not need a strict plan—let us play it by ear!', exampleKo: '빡빡한 계획 없이 가서 상황 봐서 정하자!', level: '원어민회화' },
    { id: 'en_k5', lang: 'en', cat: 'core', word: 'worth the wait', reading: '[wɜːrθ ðə weɪt]', meaning: '기다린 보람이 있다', example: 'This pasta was totally worth the wait!', exampleKo: '이 파스타는 기다린 보람이 완전 있네!', level: '일상표현' },
    { id: 'en_k6', lang: 'en', cat: 'core', word: 'second to none', reading: '[ˈsekənd tə nʌn]', meaning: '두말할 것 없이 최고인', example: 'Your cooking is truly second to none.', exampleKo: '네 요리 실력은 진짜 최고야.', level: '토익·회화' },
    { id: 'en_k7', lang: 'en', cat: 'core', word: 'lose track of time', reading: '[luːz træk əv taɪm]', meaning: '시간 가는 줄 모르다', example: 'Whenever we talk, I completely lose track of time.', exampleKo: '우리끼리 수다 떨면 시간 가는 줄 모르겠어.', level: '필수숙어' },
    { id: 'en_k8', lang: 'en', cat: 'core', word: 'make up one’s mind', reading: '[meɪk ʌp wʌnz maɪnd]', meaning: '마음을 정하다, 결정하다', example: 'Have you made up your mind on what to wear?', exampleKo: '오늘 뭐 입을지 결정했어?', level: '필수숙어' },
    { id: 'en_k9', lang: 'en', cat: 'core', word: 'nostalgia', reading: '[nəˈstældʒə]', meaning: '향수, 지난날에 대한 그리움', example: 'This song brings back warm nostalgia.', exampleKo: '이 노래를 들으면 따뜻한 추억이 떠올라.', level: '필수어휘' },
    { id: 'en_k10', lang: 'en', cat: 'core', word: 'spontaneous', reading: '[spɒnˈteɪniəs]', meaning: '즉흥적인, 자발적인', example: 'Let us go on a spontaneous night drive!', exampleKo: '우리 즉흥 밤 드라이브 가자!', level: '토익·회화' }
  ];

  let bridge = null;
  let apiKey = localStorage.getItem('couple_gemini_api_key') || '';
  let roomEncodedKey = '';

  let chatMessages = [];
  let vocabList = [];
  let isGeneratingChat = false;
  let isGeneratingVocab = false;

  // Clean Unified Vocab State: ONE active language ('jp' | 'en')!
  let activeLang = 'jp'; // 'jp' | 'en'
  let vocabMode = 'list'; // 'list' | 'flashcard' | 'quiz'
  let activeCat = 'all'; // 'all' | 'travel' | 'couple' | 'core' | 'starred' | 'unmastered'
  let searchQuery = '';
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

  function mergeWithCuratedLibrary(existing) {
    const list = Array.isArray(existing) ? [...existing] : [];
    const seenWords = new Set(list.map(x => `${x.lang}:${(x.word || '').trim().toLowerCase()}`));
    CURATED_LIBRARY.forEach(item => {
      const key = `${item.lang}:${item.word.trim().toLowerCase()}`;
      if (!seenWords.has(key)) {
        list.push({ ...item, starred: false, mastered: false, addedBy: 'system' });
        seenWords.add(key);
      }
    });
    return list;
  }

  function loadLocalData() {
    try {
      const savedChat = JSON.parse(localStorage.getItem(roomStorageKey('gemini_chat')) || 'null');
      chatMessages = Array.isArray(savedChat) && savedChat.length ? savedChat : [
        {
          id: 'gm_welcome',
          sender: 'gemini',
          authorName: 'Gemini AI',
          text: '안녕하세요! 우리 방 전용 제미나이 AI예요 ✨\n상단 [API 키 설정]에 Google AI Studio 무료 키를 한 번만 연결하면, 두 분이 같은 채팅방에서 저와 실시간으로 대화할 수 있어요!',
          time: '안내'
        }
      ];
    } catch (_) {
      chatMessages = [];
    }

    try {
      const savedVocab = JSON.parse(localStorage.getItem(roomStorageKey('ai_vocab_v2')) || localStorage.getItem(roomStorageKey('ai_vocab')) || 'null');
      vocabList = mergeWithCuratedLibrary(savedVocab);
    } catch (_) {
      vocabList = mergeWithCuratedLibrary([]);
    }
    saveLocalData();
  }

  function saveLocalData() {
    localStorage.setItem(roomStorageKey('gemini_chat'), JSON.stringify(chatMessages.slice(-60)));
    localStorage.setItem(roomStorageKey('ai_vocab_v2'), JSON.stringify(vocabList));
  }

  async function callGeminiAPI(contents, systemInstruction, jsonSchemaMode = false) {
    const key = getActiveApiKey();
    if (!key) throw new Error('NO_API_KEY');

    let lastErr = null;
    for (const model of GEMINI_MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
        const body = {
          contents,
          generationConfig: {
            temperature: jsonSchemaMode ? 0.55 : 0.8,
            maxOutputTokens: jsonSchemaMode ? 1600 : 900
          }
        };
        if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };
        if (jsonSchemaMode) body.generationConfig.responseMimeType = 'application/json';

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          const msg = errJson?.error?.message || `HTTP ${res.status}`;
          if (res.status === 400 && msg.toLowerCase().includes('api key')) throw new Error('INVALID_KEY: ' + msg);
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
    throw lastErr || new Error('Gemini API 호출 실패');
  }

  function speakText(text, langCode) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langCode === 'jp' ? 'ja-JP' : 'en-US';
      utter.rate = 0.94;
      const voices = window.speechSynthesis.getVoices();
      const bestVoice = voices.find(v => v.lang.toLowerCase().startsWith(langCode === 'jp' ? 'ja' : 'en'));
      if (bestVoice) utter.voice = bestVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // ==========================================================================
  // PART 1: GEMINI COUPLE CHAT
  // ==========================================================================
  function nowTimeStr() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function updateApiKeyBadges() {
    const hasKey = Boolean(getActiveApiKey());
    document.querySelectorAll('.gemini-key-status').forEach(el => {
      el.textContent = hasKey ? '🟢 Gemini AI 연결됨' : '🔑 Gemini API 키 설정 (선택)';
      el.classList.toggle('is-connected', hasKey);
    });
    ['gemini-api-key-input', 'vocab-api-key-input'].forEach(id => {
      const inp = document.getElementById(id);
      if (inp && apiKey && document.activeElement !== inp) inp.value = apiKey;
    });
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
    bridge?.showToast?.('✨ Gemini API 연결 완료! 우리 방 두 사람 모두 바로 사용할 수 있어요');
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
      loading.innerHTML = '<div class="ai-chat-head"><strong>✨ Gemini</strong><span>작성 중...</span></div><div class="ai-chat-bubble">답변을 생각하고 있어요...</div>';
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

    const hasKey = Boolean(getActiveApiKey());
    bridge?.sendPacket?.({ kind: 'chat_append', msg: userEntry, needRemoteAiRun: Boolean(askAi && !hasKey) });
    bridge?.syncMeta?.();

    if (!askAi) return;
    if (!hasKey) {
      if (bridge?.isPartnerOnline?.()) bridge?.showToast?.('연인 기기에 연결된 Gemini 키로 답변을 요청했어요...');
      else bridge?.showToast?.('상단 [Gemini API 키 설정]에서 무료 키를 연결하면 즉시 답변해드려요!');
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
        `당신은 커플(${names.girl} ♥ ${names.boy})의 커플룸 안에 함께 있는 다정하고 센스 있는 AI 어시스턴트 '제미나이'입니다. ` +
        `현재 정보: ${ctxInfo}. 두 사람이 함께 보는 실시간 채팅이므로 친근하고 보기 좋게 한국어로 답변하세요.`;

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
      bridge?.showToast?.(`제미나이 호출 오류: ${err.message}`);
    } finally {
      isGeneratingChat = false;
      bridge?.sendPacket?.({ kind: 'chat_typing', active: false });
      renderGeminiChatList();
    }
  }

  // ==========================================================================
  // PART 2: STREAMLINED, INTUITIVE JAPANESE & ENGLISH VOCABULARY BOOK
  // ==========================================================================
  function getLangVocab() {
    const q = searchQuery.trim().toLowerCase();
    return vocabList.filter(item => {
      if (item.lang !== activeLang) return false;
      if (activeCat === 'starred' && !item.starred) return false;
      if (activeCat === 'unmastered' && item.mastered) return false;
      if (['travel', 'couple', 'core'].includes(activeCat) && item.cat !== activeCat) return false;
      if (q) {
        const hay = `${item.word} ${item.reading || ''} ${item.meaning} ${item.example || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderVocabDialog() {
    updateApiKeyBadges();

    const jpTotal = vocabList.filter(v => v.lang === 'jp').length;
    const enTotal = vocabList.filter(v => v.lang === 'en').length;

    // 1. Single Main Top Language Switcher!
    const jpBtn = document.getElementById('vocab-switch-jp');
    const enBtn = document.getElementById('vocab-switch-en');
    if (jpBtn) {
      jpBtn.classList.toggle('active', activeLang === 'jp');
      jpBtn.textContent = `🇯🇵 일본어 단어장 (${jpTotal})`;
    }
    if (enBtn) {
      enBtn.classList.toggle('active', activeLang === 'en');
      enBtn.textContent = `🇺🇸 영어 단어장 (${enTotal})`;
    }

    // Update dynamic placeholder based on activeLang
    const wordIn = document.getElementById('vocab-quick-word');
    const meanIn = document.getElementById('vocab-quick-meaning');
    if (wordIn) {
      wordIn.placeholder = activeLang === 'jp'
        ? '일본어 단어 (또는 한국어 뜻만 적고 ✨AI완성)'
        : '영어 단어/숙어 (또는 한국어 뜻만 적고 ✨AI완성)';
    }
    if (meanIn) {
      meanIn.placeholder = '한국어 뜻 (직접 추가 시 입력)';
    }

    // 2. Mode Switcher (목록 / 플래시카드 / 퀴즈)
    document.querySelectorAll('[data-vocab-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.vocabMode === vocabMode);
    });
    document.getElementById('vocab-pane-list')?.classList.toggle('hidden', vocabMode !== 'list');
    document.getElementById('vocab-pane-flashcard')?.classList.toggle('hidden', vocabMode !== 'flashcard');
    document.getElementById('vocab-pane-quiz')?.classList.toggle('hidden', vocabMode !== 'quiz');

    // 3. Category Filter Chips
    document.querySelectorAll('[data-vocab-cat]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.vocabCat === activeCat);
    });

    if (vocabMode === 'list') renderVocabListPane();
    else if (vocabMode === 'flashcard') renderFlashcardPane();
    else if (vocabMode === 'quiz') renderQuizPane();
  }

  function renderVocabListPane() {
    const container = document.getElementById('vocab-cards-container');
    if (!container) return;
    container.textContent = '';

    const items = getLangVocab();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'helper-caption';
      empty.style.padding = '22px 8px';
      empty.textContent = '조건에 맞는 단어가 없어요. 다른 카테고리를 누르거나 위에서 새 단어를 추가해보세요!';
      container.appendChild(empty);
      return;
    }

    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'vocab-card' + (item.mastered ? ' is-mastered' : '');

      const top = document.createElement('div');
      top.className = 'vocab-card-top';

      const leftMeta = document.createElement('div');
      leftMeta.className = 'vocab-word-group';

      const wordStrong = document.createElement('strong');
      wordStrong.className = 'vocab-word-main';
      wordStrong.textContent = item.word;

      const ttsBtn = document.createElement('button');
      ttsBtn.type = 'button';
      ttsBtn.className = 'vocab-icon-btn';
      ttsBtn.title = '발음 듣기';
      ttsBtn.textContent = '🔊';
      ttsBtn.addEventListener('click', () => speakText(item.word, item.lang));

      leftMeta.append(wordStrong, ttsBtn);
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
      starBtn.addEventListener('click', () => {
        item.starred = !item.starred;
        saveAndSyncVocab();
      });

      const doneBtn = document.createElement('button');
      doneBtn.type = 'button';
      doneBtn.className = 'vocab-check-btn' + (item.mastered ? ' active' : '');
      doneBtn.textContent = item.mastered ? '외움 ✓' : '미암기';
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
        exBox.title = '클릭하면 예문 발음을 읽어드려요';
        exBox.addEventListener('click', () => speakText(item.example, item.lang));

        const exOrig = document.createElement('div');
        exOrig.className = 'vocab-ex-orig';
        exOrig.textContent = item.example;
        exBox.appendChild(exOrig);

        if (item.exampleKo) {
          const exKo = document.createElement('div');
          exKo.className = 'vocab-ex-ko';
          exKo.textContent = item.exampleKo;
          exBox.appendChild(exKo);
        }
        card.appendChild(exBox);
      }

      container.appendChild(card);
    });
  }

  function renderFlashcardPane() {
    const wrap = document.getElementById('flashcard-stage');
    if (!wrap) return;
    wrap.textContent = '';

    const items = getLangVocab();
    if (!items.length) {
      wrap.textContent = '현재 필터에 단어가 없어요.';
      return;
    }
    if (flashIndex >= items.length) flashIndex = 0;
    if (flashIndex < 0) flashIndex = items.length - 1;
    const cur = items[flashIndex];

    const card = document.createElement('div');
    card.className = 'flashcard-box';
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
      : `${cur.reading || ''}\n(카드를 터치하면 한국어 뜻과 예문이 나옵니다)`;

    const ttsBtn = document.createElement('button');
    ttsBtn.type = 'button';
    ttsBtn.className = 'secondary-btn';
    ttsBtn.textContent = '🔊 발음 듣기';
    ttsBtn.addEventListener('click', e => {
      e.stopPropagation();
      speakText(cur.word, cur.lang);
    });

    card.append(tag, mainText, subText, ttsBtn);
    wrap.appendChild(card);
  }

  function buildNextQuizQuestion() {
    const langItems = vocabList.filter(v => v.lang === activeLang);
    if (langItems.length < 4) {
      quizState.current = null;
      return;
    }
    const answer = langItems[Math.floor(Math.random() * langItems.length)];
    const distractors = langItems
      .filter(v => v.id !== answer.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(v => v.meaning);
    const choices = [...distractors, answer.meaning].sort(() => Math.random() - 0.5);
    quizState.current = { item: answer, choices };
    quizState.answered = false;
  }

  function renderQuizPane() {
    const wrap = document.getElementById('vocab-quiz-stage');
    if (!wrap) return;
    wrap.textContent = '';

    if (!quizState.current || quizState.current.item.lang !== activeLang) buildNextQuizQuestion();
    if (!quizState.current) {
      wrap.textContent = '퀴즈를 출제할 단어가 부족합니다.';
      return;
    }

    const { item, choices } = quizState.current;

    const head = document.createElement('div');
    head.className = 'quiz-header-bar';
    head.textContent = `${activeLang === 'jp' ? '🇯🇵 일본어' : '🇺🇸 영어'} 퀴즈 · 🔥 연속 정답 ${quizState.streak}회`;

    const qBox = document.createElement('div');
    qBox.className = 'quiz-question-card';
    const st = document.createElement('strong');
    st.textContent = item.word;
    const rd = document.createElement('span');
    rd.textContent = item.reading || '';
    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'text-chip-btn';
    speakBtn.textContent = '🔊 발음 듣기';
    speakBtn.addEventListener('click', () => speakText(item.word, item.lang));
    qBox.append(st, rd, speakBtn);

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
          if (quizState.streak > 0 && quizState.streak % 5 === 0) bridge?.onQuizMilestone?.(quizState.streak);
          setTimeout(() => { buildNextQuizQuestion(); renderQuizPane(); }, 900);
        } else {
          btn.classList.add('is-wrong');
          quizState.streak = 0;
          bridge?.playSfx?.('switch');
          Array.from(grid.children).forEach(c => { if (c.textContent === item.meaning) c.classList.add('is-correct'); });
          setTimeout(() => { buildNextQuizQuestion(); renderQuizPane(); }, 1400);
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

  async function aiGenerateVocabCards(queryOrTheme, count = 1) {
    if (isGeneratingVocab) return;
    const lang = activeLang;
    const key = getActiveApiKey();
    if (!key) {
      if (bridge?.isPartnerOnline?.()) {
        bridge?.sendPacket?.({ kind: 'vocab_ai_req', query: queryOrTheme, lang, count });
        bridge?.showToast?.('연인 기기의 Gemini AI로 단어 생성을 요청했어요...');
      } else {
        bridge?.showToast?.('AI 자동 생성을 쓰려면 상단 [Gemini API 키 설정]에 키를 넣거나, 옆 칸에 한국어 뜻을 적어 [+ 추가]를 눌러주세요!');
      }
      return;
    }

    isGeneratingVocab = true;
    const aiBtn = document.getElementById('vocab-ai-complete-btn');
    if (aiBtn) { aiBtn.disabled = true; aiBtn.textContent = '생성 중...'; }

    try {
      const langName = lang === 'jp' ? '일본어' : '영어';
      const readHint = lang === 'jp' ? '히라가나와 한글발음' : '발음기호';
      const prompt = count === 1
        ? `"${queryOrTheme}"에 대한 자연스러운 ${langName} 단어/회화 카드 1개를 JSON 배열로 만들어주세요.`
        : `"${queryOrTheme}" 주제의 실용적인 ${langName} 핵심 표현 ${count}개를 기존과 겹치지 않게 JSON 배열로 만들어주세요.`;
      const sys = `순수 JSON 배열만 출력: [{"word":"원어","reading":"${readHint}","meaning":"한국어 뜻","example":"원어 예문","exampleKo":"한국어 해석","cat":"travel 또는 couple 또는 core"}]`;

      const raw = await callGeminiAPI([{ role: 'user', parts: [{ text: prompt }] }], sys, true);
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : [parsed];

      let added = 0;
      arr.forEach(e => {
        if (!e?.word || !e?.meaning) return;
        vocabList.unshift({
          id: `vai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          lang,
          cat: ['travel', 'couple', 'core'].includes(e.cat) ? e.cat : 'core',
          word: String(e.word).trim(),
          reading: String(e.reading || '').trim(),
          meaning: String(e.meaning).trim(),
          example: String(e.example || '').trim(),
          exampleKo: String(e.exampleKo || '').trim(),
          level: 'AI 생성',
          starred: false,
          mastered: false,
          addedBy: bridge?.getMyRole?.() || 'girl'
        });
        added++;
      });

      if (added > 0) {
        activeCat = 'all';
        bridge?.playSfx?.('love');
        bridge?.showToast?.(`✨ ${langName} 표현 ${added}개가 추가되었어요!`);
        saveAndSyncVocab();
      }
    } catch (err) {
      bridge?.showToast?.(`AI 생성 오류: ${err.message}`);
    } finally {
      isGeneratingVocab = false;
      if (aiBtn) { aiBtn.disabled = false; aiBtn.textContent = '✨ AI완성'; }
    }
  }

  window.CoupleAIHub = {
    init(bridgeConfig) {
      bridge = bridgeConfig;
      loadLocalData();

      document.getElementById('gemini-key-form')?.addEventListener('submit', e => {
        e.preventDefault();
        saveAndSyncApiKey(document.getElementById('gemini-api-key-input')?.value || '');
      });
      document.getElementById('vocab-key-form')?.addEventListener('submit', e => {
        e.preventDefault();
        saveAndSyncApiKey(document.getElementById('vocab-api-key-input')?.value || '');
      });

      document.getElementById('gemini-chat-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('gemini-chat-input');
        if (!inp?.value.trim()) return;
        const val = inp.value.trim();
        inp.value = '';
        sendCoupleGeminiPrompt(val, true);
      });

      document.querySelectorAll('[data-gemini-prompt]').forEach(chip => {
        chip.addEventListener('click', () => sendCoupleGeminiPrompt(chip.dataset.geminiPrompt, true));
      });

      document.getElementById('gemini-clear-btn')?.addEventListener('click', () => {
        chatMessages = chatMessages.slice(0, 1);
        saveLocalData();
        renderGeminiChatList();
        bridge?.sendPacket?.({ kind: 'chat_clear' });
        bridge?.syncMeta?.();
      });

      // Unified Single Top Language Switcher!
      document.getElementById('vocab-switch-jp')?.addEventListener('click', () => {
        activeLang = 'jp';
        flashIndex = 0; flashFlipped = false; quizState.current = null;
        bridge?.playSfx?.('switch');
        renderVocabDialog();
      });
      document.getElementById('vocab-switch-en')?.addEventListener('click', () => {
        activeLang = 'en';
        flashIndex = 0; flashFlipped = false; quizState.current = null;
        bridge?.playSfx?.('switch');
        renderVocabDialog();
      });

      document.querySelectorAll('[data-vocab-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          vocabMode = btn.dataset.vocabMode;
          if (vocabMode === 'quiz') buildNextQuizQuestion();
          renderVocabDialog();
        });
      });

      document.querySelectorAll('[data-vocab-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.vocabCat;
          flashIndex = 0; flashFlipped = false;
          renderVocabDialog();
        });
      });

      document.getElementById('vocab-search-input')?.addEventListener('input', e => {
        searchQuery = e.target.value || '';
        renderVocabListPane();
      });

      // Direct Fast Add OR AI Complete
      document.getElementById('vocab-quick-add-form')?.addEventListener('submit', e => {
        e.preventDefault();
        const wIn = document.getElementById('vocab-quick-word');
        const mIn = document.getElementById('vocab-quick-meaning');
        const wVal = wIn?.value.trim() || '';
        const mVal = mIn?.value.trim() || '';
        if (!wVal) return;

        if (mVal) {
          vocabList.unshift({
            id: `vq_${Date.now()}`,
            lang: activeLang,
            cat: ['travel', 'couple', 'core'].includes(activeCat) ? activeCat : 'core',
            word: wVal,
            reading: '',
            meaning: mVal,
            example: '',
            exampleKo: '',
            level: '직접 추가',
            starred: false,
            mastered: false,
            addedBy: bridge?.getMyRole?.() || 'girl'
          });
          wIn.value = '';
          mIn.value = '';
          bridge?.playSfx?.('switch');
          saveAndSyncVocab();
        } else if (getActiveApiKey()) {
          wIn.value = '';
          aiGenerateVocabCards(wVal, 1);
        } else {
          mIn?.focus();
          bridge?.showToast?.('오른쪽 칸에 한국어 뜻을 입력하고 [+ 추가]를 누르거나, Gemini 키를 연결해 AI 자동완성을 써보세요!');
        }
      });

      document.getElementById('vocab-ai-complete-btn')?.addEventListener('click', () => {
        const wIn = document.getElementById('vocab-quick-word');
        const q = wIn?.value.trim() || '';
        if (!q) {
          // Generate 5 fresh words for current activeLang & category!
          const topic = activeLang === 'jp' ? '실생활과 일본 여행에서 가장 많이 쓰는 필수 일본어 표현' : '실생활과 해외여행에서 가장 많이 쓰는 원어민 영어 표현';
          aiGenerateVocabCards(topic, 5);
        } else {
          wIn.value = '';
          aiGenerateVocabCards(q, 1);
        }
      });

      document.getElementById('flash-prev-btn')?.addEventListener('click', () => { flashIndex--; flashFlipped = false; renderFlashcardPane(); });
      document.getElementById('flash-next-btn')?.addEventListener('click', () => { flashIndex++; flashFlipped = false; renderFlashcardPane(); });
      document.getElementById('flash-shuffle-btn')?.addEventListener('click', () => {
        flashIndex = Math.floor(Math.random() * Math.max(1, getLangVocab().length));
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
      if (initialPrompt) sendCoupleGeminiPrompt(initialPrompt, true);
    },

    openVocabBook() {
      renderVocabDialog();
      const dlg = document.getElementById('vocab-dialog');
      if (dlg && !dlg.open) dlg.showModal();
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
        vocabList: vocabList.filter(v => v.addedBy !== 'system').slice(0, 80)
      };
    },

    applyRemoteMeta(meta) {
      if (!meta) return;
      if (meta.encKey) { roomEncodedKey = meta.encKey; updateApiKeyBadges(); }
      if (Array.isArray(meta.geminiChat) && meta.geminiChat.length > chatMessages.length) {
        chatMessages = meta.geminiChat;
        saveLocalData();
        if (document.getElementById('gemini-dialog')?.open) renderGeminiChatList();
      }
      if (Array.isArray(meta.vocabList) && meta.vocabList.length) {
        vocabList = mergeWithCuratedLibrary([...meta.vocabList, ...vocabList]);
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
        if (pkt.needRemoteAiRun && Boolean(getActiveApiKey())) {
          executeGeminiChatReply(pkt.msg.sender);
        }
      } else if (pkt.kind === 'vocab_replace' && Array.isArray(pkt.list)) {
        vocabList = mergeWithCuratedLibrary(pkt.list);
        saveLocalData();
        if (document.getElementById('vocab-dialog')?.open) renderVocabDialog();
      } else if (pkt.kind === 'vocab_ai_req' && Boolean(getActiveApiKey())) {
        activeLang = pkt.lang || 'jp';
        aiGenerateVocabCards(pkt.query, pkt.count || 1);
      }
    }
  };
})();
