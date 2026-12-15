// '감정·성격 영어' — 5개 카테고리 × 6개 = 30개 형용사. 항목 형식은 repair-english-data.mjs와 같다.
// note: '<' 그 동사에서 나온 말, '연관 동사' 뜻이 이어지는 동사.
const REL = '연관 동사';
export const EMOTION_GROUPS = [
    {
        id: 'mood', theme: 'tear', title: '미묘한 기분·속마음', en: 'Subtle Feelings',
        items: [
            { w: 'relieved', k: '안도하는', note: '<', base: 'relieve', baseKo: '안심시키다', ko: '검사 결과를 듣고 마음이 놓였어요.', en: 'I was relieved to hear the test results.', p: '뒤에 힘을 줘 "릴리-브드"로 말해요.', n: '걱정하던 일이 풀려 "휴" 하고 마음이 놓일 때 써요. happy보다 "다행이다"에 가까워요.' },
            { w: 'overwhelmed', k: '벅찬·압도된', note: '<', base: 'overwhelm', baseKo: '압도하다', ko: '일이 너무 많아서 벅차요.', en: "I'm overwhelmed with work.", p: 'whelm에 힘을 줘 "오우버r웰름드"로 말해요.', n: '감당할 수 있는 양을 넘었다는 느낌이에요. 감동으로 벅찰 때도 쓸 수 있어요.' },
            { w: 'resentful', k: '분하고 서운한', note: '<', base: 'resent', baseKo: '분하게 여기다', ko: '저 혼자 일을 다 해서 서운하고 분해요.', en: 'I feel resentful about doing all the work.', p: 's가 [z] 소리라 "리젠트플"로 말해요.', n: '부당하다는 생각에 오래 쌓인 서운함이에요. 순간 욱하는 것은 angry예요.' },
            { w: 'guilty', k: '죄책감 드는', note: REL, base: 'apologize', baseKo: '사과하다', ko: '약속을 잊어버려서 죄책감이 들어요.', en: 'I feel guilty about forgetting our plans.', p: 'u는 소리 내지 않고 "길티"로 말해요.', n: '잘못했거나 못 챙겨 줘서 마음이 무거울 때 써요. 법정에서는 "유죄인"이라는 뜻이에요.' },
            { w: 'content', k: '자족하는', note: REL, base: 'satisfy', baseKo: '만족시키다', ko: '저는 지금 제 삶에 만족해요.', en: "I'm content with my life.", p: '뒤에 힘을 줘 "컨텐트"로 말해요. 앞에 힘을 주면 "내용물"이 돼요.', n: '더 바라는 것 없이 지금으로 충분하다는 잔잔한 만족이에요.' },
            { w: 'uneasy', k: '마음이 찝찝한', note: REL, base: 'worry', baseKo: '걱정하다', ko: '이 거래는 왠지 찝찝해요.', en: 'I feel uneasy about this deal.', p: '가운데 힘을 줘 "어니-지"로, s는 [z] 소리예요.', n: '뭐라 말하기는 어렵지만 마음이 편치 않을 때 써요.' },
        ],
    },
    {
        id: 'character', theme: 'stain', title: '사람의 성품·태도', en: 'Character & Attitude',
        items: [
            { w: 'thoughtful', k: '사려 깊은', note: '<', base: 'think', baseKo: '생각하다', ko: '제 친구는 정말 사려 깊어요.', en: 'My friend is really thoughtful.', p: 'th는 혀끝을 살짝 물고 "쏘-트플"로 말해요.', n: '상대에게 필요한 것을 미리 헤아리는 사람이에요. kind보다 세심한 느낌이에요.' },
            { w: 'genuine', k: '진정성 있는', note: REL, base: 'trust', baseKo: '믿다', ko: '그는 진정성 있는 사람이에요.', en: "He's a genuine person.", p: '앞에 힘을 줘 "제뉴인"으로 말해요.', n: '겉과 속이 같은, 꾸밈없는 사람에게 써요. 물건에 쓰면 "진품인"이에요.' },
            { w: 'stubborn', k: '고집 센', note: REL, base: 'insist', baseKo: '고집하다', ko: '우리 아빠는 고집이 세요.', en: 'My dad is stubborn.', p: '앞에 힘을 줘 "스떠번"으로 말해요.', n: '남의 말을 잘 듣지 않는다는 뜻이에요. 좋은 뜻의 "의지가 강한"은 determined예요.' },
            { w: 'reliable', k: '믿음직한', note: '<', base: 'rely', baseKo: '의지하다', ko: '제 동료는 믿음직해요.', en: 'My coworker is reliable.', p: '가운데 힘을 줘 "릴라이어블"로 말해요.', n: '맡기면 꼭 해내는 사람이에요. 고장 없이 잘 되는 차나 기계에도 써요.' },
            { w: 'humble', k: '겸손한', note: REL, base: 'respect', baseKo: '존중하다', ko: '그녀는 성공한 뒤에도 겸손했어요.', en: 'She stayed humble after her success.', p: '앞에 힘을 줘 "험블"로 말해요.', n: '잘났어도 내세우지 않는 태도예요. 칭찬에 쑥스러워하는 것은 modest에 가까워요.' },
            { w: 'picky', k: '까다로운', note: '<', base: 'pick', baseKo: '고르다', ko: '우리 아이는 입맛이 까다로워요.', en: 'My kid is a picky eater.', p: '"피키"로, picky eater를 이어 "피키 이-러r"처럼 말해요.', n: '이것저것 가려서 마음에 드는 것만 고르는 사람이에요.' },
        ],
    },
    {
        id: 'social', theme: 'crack', title: '관계·사회생활 온도', en: 'Social Temperature',
        items: [
            { w: 'awkward', k: '어색한', note: REL, base: 'hesitate', baseKo: '망설이다', ko: '침묵이 어색했어요.', en: 'The silence was awkward.', p: '앞에 힘을 줘 "오-쿼r드"로 말해요.', n: '분위기가 뻘쭘하거나 행동이 서툴 때 모두 써요.' },
            { w: 'distant', k: '거리감 느껴지는', note: REL, base: 'avoid', baseKo: '피하다', ko: '요즘 친구한테 거리감이 느껴져요.', en: 'My friend seems distant these days.', p: '앞에 힘을 줘 "디스턴트"로 말해요.', n: '예전보다 마음이 멀어진 느낌이에요. 처음부터 쌀쌀맞은 사람은 cold라고 해요.' },
            { w: 'welcoming', k: '반갑게 맞아주는', note: '<', base: 'welcome', baseKo: '환영하다', ko: '이웃들이 아주 반갑게 맞아 줬어요.', en: 'The neighbors were very welcoming.', p: '앞에 힘을 줘 "웰커밍"으로 말해요.', n: '낯선 사람도 편하게 해 주는 태도예요. 사람뿐 아니라 분위기나 장소에도 써요.' },
            { w: 'supportive', k: '든든히 응원하는', note: '<', base: 'support', baseKo: '지지하다', ko: '가족이 저를 든든하게 응원해 줘요.', en: 'My family is very supportive.', p: '가운데 힘을 줘 "써포-r티브"로 말해요.', n: '힘들 때 곁에서 믿고 밀어주는 태도예요. 돈보다 마음의 응원을 말할 때 많이 써요.' },
            { w: 'pushy', k: '강요하는·극성맞은', note: '<', base: 'push', baseKo: '밀다', ko: '판매원이 너무 강요했어요.', en: 'The salesperson was too pushy.', p: 'u는 짧게 "푸시"로 말해요.', n: '원하는 대로 하라고 자꾸 들이미는 사람이에요. 부정적인 말이에요.' },
            { w: 'tactful', k: '눈치 있고 센스 있는', note: REL, base: 'handle', baseKo: '다루다', ko: '그녀는 센스 있게 거절했어요.', en: 'She was tactful when she said no.', p: '앞에 힘을 줘 "택트플"로 말해요.', n: '상대 기분이 상하지 않게 말을 잘 고르는 능력이에요. 단순히 예의 바른 polite보다 한 수 위예요.' },
        ],
    },
    {
        id: 'situation', theme: 'bend', title: '일·상황에 대한 평가', en: 'Work & Situations',
        items: [
            { w: 'hectic', k: '눈코 뜰 새 없이 바쁜', note: REL, base: 'rush', baseKo: '서두르다', ko: '오늘은 눈코 뜰 새 없이 바빴어요.', en: 'Today was hectic.', p: '앞에 힘을 줘 "헥틱"으로 말해요.', n: '사람이 아니라 하루·일정·직장이 정신없을 때 써요. 내가 바쁠 때는 I\'m busy예요.' },
            { w: 'rewarding', k: '보람찬', note: '<', base: 'reward', baseKo: '보상하다', ko: '가르치는 일은 보람차요.', en: 'Teaching is rewarding.', p: '가운데 힘을 줘 "리워-r딩"으로 말해요.', n: '힘들어도 마음에 남는 것이 있을 때 써요. 내가 뿌듯하다고 할 때는 I feel proud라고 해요.' },
            { w: 'tedious', k: '지루하고 진 빠지는', note: REL, base: 'bore', baseKo: '지루하게 하다', ko: '서류 작업은 지루하고 진이 빠져요.', en: 'The paperwork is tedious.', p: '앞에 힘을 줘 "티-디어스"로 말해요.', n: '길고 반복되어 지치는 일에 써요. boring보다 "언제 끝나나" 하는 느낌이 강해요.' },
            { w: 'promising', k: '전망이 밝은', note: '<', base: 'promise', baseKo: '약속하다', ko: '새 프로젝트는 전망이 밝아 보여요.', en: 'The new project looks promising.', p: '앞에 힘을 줘 "프라미싱"으로 말해요.', n: '앞으로 잘될 것 같은 일이나 사람에게 써요.' },
            { w: 'tricky', k: '까다롭고 애매한', note: '<', base: 'trick', baseKo: '속이다', ko: '이 질문은 까다롭네요.', en: 'This question is tricky.', p: 'tr을 붙여 "츄리키"처럼 말해요.', n: '쉬워 보여도 함정이 있거나 다루기 애매할 때 써요. 그냥 어려운 것은 difficult예요.' },
            { w: 'worthwhile', k: '가치 있는', note: REL, base: 'invest', baseKo: '투자하다', ko: '그 긴 여행은 가치가 있었어요.', en: 'The long trip was worthwhile.', p: 'th는 혀끝을 살짝 물고 "워r쓰와일"로 말해요.', n: '들인 시간과 노력이 아깝지 않다는 뜻이에요.' },
        ],
    },
    {
        id: 'energy', theme: 'worn', title: '피로·컨디션·정신 상태', en: 'Energy & Mind',
        items: [
            { w: 'exhausted', k: '녹초가 된', note: '<', base: 'exhaust', baseKo: '지치게 하다', ko: '완전히 녹초가 됐어요.', en: "I'm completely exhausted.", p: 'h는 소리 내지 않고 "이그조-스티드"로 말해요.', n: 'tired보다 훨씬 센 말이에요. 남은 힘이 하나도 없을 때 써요.' },
            { w: 'burnt out', k: '번아웃 온', note: '<', baseText: 'burn out', base: 'burn', baseKo: '다 타 버리다', fuzzy: true, ko: '저 번아웃이 온 것 같아요.', en: "I think I'm burnt out.", p: 't를 이어 "버r은타웃"처럼 말해요.', n: '오래 무리해서 의욕까지 사라진 상태예요. burned out이라고도 해요.' },
            { w: 'restless', k: '안절부절못하는', note: '<', base: 'rest', baseKo: '쉬다', ko: '밤새 안절부절못했어요.', en: 'I felt restless all night.', p: '가운데 t는 거의 들리지 않게 "레슬리스"로 말해요.', n: '몸이나 마음이 가만히 있지 못하는 상태예요. 잠을 뒤척인 밤은 a restless night이에요.' },
            { w: 'distracted', k: '정신이 산만한', note: '<', base: 'distract', baseKo: '산만하게 하다', ko: '핸드폰 때문에 자꾸 정신이 산만해져요.', en: 'I get distracted by my phone.', p: '가운데 힘을 줘 "디스츄랙티드"로 말해요.', n: '다른 것에 주의를 빼앗겨 집중이 안 될 때 써요.' },
            { w: 'refreshed', k: '개운한', note: '<', base: 'refresh', baseKo: '상쾌하게 하다', ko: '낮잠을 자고 나니 개운해요.', en: 'I feel refreshed after a nap.', p: '-ed가 [t] 소리라 "리프레시트"로 끝나요.', n: '잠이나 샤워, 휴식으로 기운이 돌아온 느낌이에요.' },
            { w: 'composed', k: '침착한', note: '<', base: 'compose', baseKo: '가다듬다', ko: '그는 면접 내내 침착했어요.', en: 'He stayed composed during the interview.', p: '뒤에 힘을 줘 "컴포우즈드"로 말해요.', n: '속은 떨려도 겉으로 흐트러지지 않는 모습이에요. 원래 차분한 느낌은 calm이에요.' },
        ],
    },
];
for (const item of EMOTION_GROUPS.flatMap((group) => group.items)) item.baseText ??= item.base;
