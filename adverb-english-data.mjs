// '말맛·뉘앙스 부사' — 4개 카테고리 × 6개 = 24개 부사. 항목 형식은 repair-english-data.mjs와 같다.
// baseText: 부사가 문장에 들어가는 자리, base: 예문에 나온 동사(동사활용사전으로 연결).
const FORM = '문장 틀';
export const ADVERB_GROUPS = [
    {
        id: 'honest', theme: 'crack', title: '솔직함·본심 꺼내기', en: 'Speaking Your Mind',
        items: [
            { w: 'honestly', k: '솔직히 말해서', note: FORM, baseText: 'Honestly, + 문장', base: 'like', ko: '솔직히 말해서 마음에 안 들어요.', en: "Honestly, I don't like it.", p: 'h는 소리 내지 않고 "아니스틀리"로 말해요.', n: '속마음을 꺼내기 전에 가장 편하게 쓰는 말이에요.' },
            { w: 'frankly', k: '터놓고 말하면', note: FORM, baseText: 'Frankly, + 문장', base: 'waste', ko: '터놓고 말하면 시간 낭비예요.', en: "Frankly, it's a waste of time.", p: 'f로 시작해 "프랭클리"로 말해요.', n: 'honestly보다 직설적이에요. 듣기 불편할 수 있는 말을 할 때 써요.' },
            { w: 'apparently', k: '듣자 하니·보아하니', note: FORM, baseText: 'Apparently, + 문장', base: 'close', ko: '듣자 하니 그 가게가 문을 닫았대요.', en: 'Apparently, the store closed.', p: '가운데 힘을 줘 "어패런틀리"로 말해요.', n: '직접 확인하지 않고 전해 들은 이야기라는 신호예요. "~래요"의 느낌이에요.' },
            { w: 'technically', k: '엄밀히 따지면', note: FORM, baseText: 'Technically, + 문장', base: 'break', ko: '엄밀히 따지면 규칙을 어긴 거예요.', en: 'Technically, you broke the rule.', p: 'ch가 [k] 소리라 "테크니클리"로 말해요.', n: '"실제 느낌은 달라도 규정대로 보면"이라는 뉘앙스예요.' },
            { w: 'basically', k: '기본적으로·요약하자면', note: FORM, baseText: 'Basically, + 문장', base: 'start', ko: '요약하자면 처음부터 다시 해야 해요.', en: 'Basically, we have to start over.', p: 's가 [s] 소리라 "베이시클리"로 말해요.', n: '복잡한 이야기를 핵심만 간추릴 때 써요.' },
            { w: 'personally', k: '개인적으로는', note: FORM, baseText: 'Personally, + 문장', base: 'prefer', ko: '개인적으로는 파란색이 더 좋아요.', en: 'Personally, I prefer the blue one.', p: '앞에 힘을 줘 "퍼r스널리"로 말해요.', n: '내 취향일 뿐이라고 선을 그어 의견을 부드럽게 만들어요.' },
        ],
    },
    {
        id: 'soft', theme: 'stain', title: '완곡함·부드러운 거절', en: 'Softening Your Words',
        items: [
            { w: 'barely', k: '간신히·거의 ~않는', note: FORM, baseText: 'barely + 동사', base: 'catch', ko: '버스를 간신히 탔어요.', en: 'I barely caught the bus.', p: '"베얼리"로 말해요. 앞의 b를 또렷하게 내요.', n: '겨우 되기는 됐다는 뜻이에요. 조금만 어긋났어도 안 됐을 상황이에요.' },
            { w: 'hardly', k: '도저히 ~아닌', note: FORM, baseText: 'can hardly + 동사', base: 'hear', ko: '말소리가 거의 안 들려요.', en: 'I can hardly hear you.', p: 'd를 약하게 "하r들리"로 말해요.', n: '이미 "거의 ~않다"는 뜻이라 not을 또 쓰지 않아요. hard(열심히)와 전혀 다른 말이에요.' },
            { w: 'slightly', k: '약간·살짝', note: FORM, baseText: '동사 + slightly', base: 'rise', ko: '가격이 살짝 올랐어요.', en: 'The price rose slightly.', p: 'gh는 소리 내지 않고 "슬라이틀리"로 말해요.', n: 'a little보다 단정한 말이라 회사에서도 잘 어울려요.' },
            { w: 'somewhat', k: '어느 정도는', note: FORM, baseText: 'somewhat + 동사', base: 'agree', ko: '어느 정도는 동의해요.', en: 'I somewhat agree.', p: '앞에 힘을 줘 "썸왓"으로 말해요.', n: '전부 찬성은 아니라는 것을 부드럽게 알려요. 완곡하게 반대할 때 좋아요.' },
            { w: 'mostly', k: '대체로', note: FORM, baseText: 'mostly + 동사', base: 'work', ko: '저는 대체로 집에서 일해요.', en: 'I mostly work from home.', p: 't를 약하게 "모우슬리"처럼 말해요.', n: '예외가 조금 있다는 여지를 남겨요. almost(거의 다 된)와 헷갈리지 마세요.' },
            { w: 'occasionally', k: '가끔씩', note: FORM, baseText: 'occasionally + 동사', base: 'watch', ko: '저는 가끔 혼자 영화를 봐요.', en: 'I occasionally watch movies alone.', p: 's가 [ʒ] 소리라 "어케이저널리"로 말해요.', n: 'sometimes보다 드물게, 생각날 때 한 번씩 한다는 느낌이에요.' },
        ],
    },
    {
        id: 'strong', theme: 'tear', title: '강조·확신·놀라움', en: 'Emphasis & Certainty',
        items: [
            { w: 'definitely', k: '틀림없이·무조건', note: FORM, baseText: 'will definitely + 동사', base: 'come', ko: '꼭 다시 올게요.', en: "I'll definitely come back.", p: '앞에 힘을 줘 "데피니틀리"로 말해요.', n: '"무조건!"이라는 확신이에요. 혼자 Definitely!라고 대답해도 돼요.' },
            { w: 'literally', k: '말 그대로·진짜로', note: FORM, baseText: 'literally + 동사', base: 'sleep', ko: '진짜로 한숨도 못 잤어요.', en: "I literally didn't sleep at all.", p: 't를 굴려 "리러럴리"처럼 말해요.', n: '원래는 "글자 그대로"인데, 대화에서는 "진짜로"처럼 강조할 때 많이 써요.' },
            { w: 'desperately', k: '간절히·몹시', note: FORM, baseText: 'desperately + 동사', base: 'need', ko: '휴가가 간절히 필요해요.', en: 'I desperately need a vacation.', p: '앞에 힘을 줘 "데스퍼럿틀리"로 말해요.', n: 'really보다 훨씬 절박해요. need, want와 자주 함께 써요.' },
            { w: 'genuinely', k: '진심으로', note: FORM, baseText: 'genuinely + 동사', base: 'appreciate', ko: '도와주셔서 진심으로 감사해요.', en: 'I genuinely appreciate your help.', p: '앞에 힘을 줘 "제뉴인리"로 말해요.', n: '인사치레가 아니라는 것을 전할 때 써요. really보다 진정성이 느껴져요.' },
            { w: 'remarkably', k: '놀라울 정도로', note: FORM, baseText: 'remarkably + 형용사·부사', base: 'learn', ko: '그녀는 놀라울 정도로 빨리 배워요.', en: 'She learns remarkably fast.', p: '가운데 힘을 줘 "리마r커블리"로 말해요.', n: '기대보다 훨씬 뛰어나다는 칭찬이에요. very보다 격이 있어요.' },
            { w: 'utterly', k: '완전히·전적으로', note: FORM, baseText: 'utterly + 동사', base: 'fail', ko: '그 계획은 완전히 실패했어요.', en: 'The plan utterly failed.', p: 'tt를 굴려 "어럴리"처럼 말해요.', n: 'completely보다 세고, fail·ridiculous처럼 부정적인 말과 잘 어울려요.' },
        ],
    },
    {
        id: 'flow', theme: 'bend', title: '시간·흐름·반전', en: 'Time & Flow',
        items: [
            { w: 'eventually', k: '결국에는', note: FORM, baseText: 'eventually + 동사', base: 'find', ko: '우리는 결국 답을 찾았어요.', en: 'We eventually found the answer.', p: '가운데 힘을 줘 "이벤츄얼리"로 말해요.', n: '시간이 걸렸지만 마침내 그렇게 됐다는 뜻이에요.' },
            { w: 'gradually', k: '서서히·점차', note: FORM, baseText: 'be gradually + 동사ing', base: 'get', ko: '날씨가 서서히 따뜻해지고 있어요.', en: "It's gradually getting warmer.", p: '앞에 힘을 줘 "그래쥬얼리"로 말해요.', n: '조금씩, 눈치채지 못하게 변할 때 써요. suddenly의 반대말이에요.' },
            { w: 'meanwhile', k: '그동안에·한편', note: FORM, baseText: 'Meanwhile, + 문장', base: 'make', ko: '그동안 저는 저녁을 준비할게요.', en: "Meanwhile, I'll make dinner.", p: '앞에 힘을 줘 "미-인와일"로 말해요.', n: '두 가지 일이 같은 시간에 일어날 때 장면을 넘겨 주는 말이에요.' },
            { w: 'suddenly', k: '갑자기', note: FORM, baseText: 'Suddenly, + 문장', base: 'go', ko: '갑자기 불이 나갔어요.', en: 'Suddenly, the lights went out.', p: '앞에 힘을 줘 "써든리"로 말해요.', n: '예상하지 못한 일이 훅 일어날 때 써요. 맨 앞에 두면 이야기가 극적으로 들려요.' },
            { w: 'frequently', k: '자주', note: FORM, baseText: 'frequently + 동사', base: 'visit', ko: '저는 그 카페에 자주 가요.', en: 'I frequently visit that cafe.', p: '앞에 힘을 줘 "프리-퀀틀리"로 말해요.', n: 'often과 같은 뜻인데 조금 더 격식 있는 말이에요.' },
            { w: 'lately', k: '요즘 들어', note: FORM, baseText: "haven't + 과거분사 ~ lately", base: 'sleep', ko: '요즘 들어 잠을 잘 못 자요.', en: "I haven't slept well lately.", p: '"레이틀리"로 말해요.', n: 'late(늦게)와 다른 말이에요. 최근 계속되는 상태라 have + 과거분사와 잘 써요.' },
        ],
    },
];
