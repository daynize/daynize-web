// 동사활용사전 데이터 + 활용 엔진.
// 기존 index.html의 rootVerbForms/rootVerbMeanings(23개)은 그대로 두고, 이 파일은
// 완전히 별도의 보조 매핑 테이블로 200개 동사 + 핵심 구동사 7개를 추가 제공한다.

// ---------- 한글 활용 엔진 (유니코드 자모 분해/합성) ----------
const CHO_COUNT = 19, JUNG_COUNT = 21, JONG_COUNT = 28;
const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const HO = 'ㅎ'.codePointAt(0) - 'ㄱ'.codePointAt(0); // 초성 인덱스 계산용 아님, 아래서 직접 인덱스 사용
const CHO_HIEUT = 18; // 초성 'ㅎ'은 19개 초성 중 마지막(인덱스 18)

function decompose(ch) {
    const code = ch.codePointAt(0) - 0xac00;
    if (code < 0 || code > 11171) return null;
    const jong = code % JONG_COUNT;
    const jung = ((code - jong) / JONG_COUNT) % JUNG_COUNT;
    const cho = ((code - jong) / JONG_COUNT - jung) / JUNG_COUNT;
    return { cho, jung, jong };
}
function compose(cho, jungCh, jongCh) {
    const jung = JUNG.indexOf(jungCh);
    const jong = JONG.indexOf(jongCh);
    return String.fromCodePoint(0xac00 + (cho * JUNG_COUNT + jung) * JONG_COUNT + jong);
}

// ---------- 불규칙 활용 판별 ----------
// 어간("작은 사업을 운영하", "케이크를 굽")의 마지막 음절로 판별한다. ㅂ은 대부분 불규칙이라
// 규칙 쪽을 예외 목록으로, ㄷ·ㅅ은 불규칙이 소수라 불규칙 쪽을 목록으로 둔다.
const B_REGULAR = new Set(['잡', '입', '접', '좁', '뽑', '씹', '업', '집', '굽히', '뵙']);
const D_IRREGULAR_ENDINGS = ['듣', '걷', '싣', '깨닫', '묻', '긷', '붇', '일컫'];
const S_IRREGULAR = new Set(['짓', '낫', '붓', '잇', '젓', '긋']);
const REU_AS_EU = new Set(['따', '치', '들']); // 따르다·치르다·들르다는 르 불규칙이 아니라 으 탈락

function lastSyllables(stem) {
    const chars = [...stem];
    const last = chars[chars.length - 1];
    const prev = chars.length > 1 ? chars[chars.length - 2] : null;
    return { chars, last, prev, d: decompose(last), pd: prev ? decompose(prev) : null };
}
function isBright(jungCh) { return jungCh === 'ㅏ' || jungCh === 'ㅗ'; }

/** 'b' | 'd' | 's' | 'reu' | 'eu' | null */
export function irregularType(stem) {
    const { last, prev, d, pd } = lastSyllables(stem);
    if (!d) return null;
    const jong = JONG[d.jong];
    if (jong === 'ㅂ' && !B_REGULAR.has(last)) return 'b';
    if (jong === 'ㄷ' && D_IRREGULAR_ENDINGS.some((e) => stem.endsWith(e))) return 'd';
    if (jong === 'ㅅ' && S_IRREGULAR.has(last)) return 's';
    if (d.jong === 0 && JUNG[d.jung] === 'ㅡ') {
        if (last === '르' && pd && !REU_AS_EU.has(prev)) return 'reu';
        return 'eu';
    }
    return null;
}
// 하위 호환: 예전 이름을 쓰던 곳을 위해 남겨 둔다.
function isDieutIrregular(stem) { return irregularType(stem) === 'd'; }

// 아/어 계열 축약이 일어나는 모음만 명시. 그 외(ㅐ,ㅔ,ㅘ 등)는 안전하게 새 음절로 붙인다.
// ㅐ·ㅔ도 '-어'와 합쳐진다(치대어→치대→치댔다, 빼어→빼→뺐다, 세어→세→셌다).
const CONTRACT_MAP = { 'ㅏ': 'ㅏ', 'ㅓ': 'ㅓ', 'ㅗ': 'ㅘ', 'ㅜ': 'ㅝ', 'ㅣ': 'ㅕ', 'ㅕ': 'ㅕ', 'ㅐ': 'ㅐ', 'ㅔ': 'ㅔ' };

/** 어간에 -아/어를 붙인 연결형(굽→구워, 걷→걸어, 짓→지어, 부르→불러, 바쁘→바빠, 하→해). */
export function infinitiveForm(stem) {
    const { chars, last, d, pd } = lastSyllables(stem);
    if (!d) return stem + '어';
    const head = chars.slice(0, -1).join('');
    const jungCh = JUNG[d.jung];
    const bare = compose(d.cho, jungCh, '');
    switch (irregularType(stem)) {
        case 'b': return head + bare + ((last === '돕' || last === '곱') ? '와' : '워');
        case 'd': return head + compose(d.cho, jungCh, 'ㄹ') + (isBright(jungCh) ? '아' : '어');
        case 's': return head + bare + (isBright(jungCh) ? '아' : '어');
        case 'reu': {
            const bright = isBright(JUNG[pd.jung]);
            return chars.slice(0, -2).join('') + compose(pd.cho, JUNG[pd.jung], 'ㄹ') + (bright ? '라' : '러');
        }
        case 'eu': {
            const bright = pd ? isBright(JUNG[pd.jung]) : false;
            return head + compose(d.cho, bright ? 'ㅏ' : 'ㅓ', '');
        }
        default: break;
    }
    if (d.jong !== 0) return stem + (isBright(jungCh) ? '아' : '어');
    if (d.cho === CHO_HIEUT && jungCh === 'ㅏ') return head + compose(d.cho, 'ㅐ', '');
    const target = CONTRACT_MAP[jungCh];
    if (!target) return stem + (isBright(jungCh) ? '아' : '어');
    return head + compose(d.cho, target, '');
}

/** 과거형(-았/었): 연결형의 마지막 음절에 받침 ㅆ을 더한다(구워→구웠, 불러→불렀). */
export function pastStem(stem) {
    const inf = infinitiveForm(stem);
    const chars = [...inf];
    const d = decompose(chars[chars.length - 1]);
    if (!d) return inf + '었';
    chars[chars.length - 1] = compose(d.cho, JUNG[d.jung], 'ㅆ');
    return chars.join('');
}

/** 모음(으)로 시작하는 어미 앞의 어간 모양: ㅂ→우(구우), ㄷ→ㄹ(걸), ㅅ 탈락(지). 그 외엔 그대로.
 *  두 번째 값은 "받침이 남아 '으'를 붙여야 하는가". */
function stemBeforeEu(stem) {
    const { chars, d } = lastSyllables(stem);
    const head = chars.slice(0, -1).join('');
    const type = irregularType(stem);
    if (type === 'b') return [head + compose(d.cho, JUNG[d.jung], '') + '우', false];
    if (type === 'd') return [head + compose(d.cho, JUNG[d.jung], 'ㄹ'), true];
    if (type === 's') return [head + compose(d.cho, JUNG[d.jung], ''), true];
    return [stem, null];
}

/** -(으)ㄹ 계열 어미(굽→구울 뻔, 걷→걸을 뻔, 짓→지을 뻔, 만들→만들 뻔, 가→갈 뻔). */
export function withRieulOrEul(rawStem, consonantSuffix, vowelSuffix) {
    const [stem, needsEu] = stemBeforeEu(rawStem);
    if (needsEu === true) return stem + consonantSuffix;
    const { chars, d } = lastSyllables(stem);
    if (!d) return stem + consonantSuffix;
    if (d.jong === 0) {
        chars[chars.length - 1] = compose(d.cho, JUNG[d.jung], 'ㄹ');
        return chars.join('') + vowelSuffix;
    }
    if (JONG[d.jong] === 'ㄹ') return stem + vowelSuffix;
    return stem + consonantSuffix;
}

/** -는(관형형). ㄹ 받침은 떨어진다. 불규칙 동사는 -는 앞에서 바뀌지 않는다(굽는, 듣는, 짓는). */
export function neunForm(stem) {
    const { chars, d } = lastSyllables(stem);
    if (d && JONG[d.jong] === 'ㄹ') {
        chars[chars.length - 1] = compose(d.cho, JUNG[d.jung], '');
        return chars.join('') + '는';
    }
    return stem + '는';
}

/** -(으)ㄴ(과거 관형형): 굽→구운, 걷→걸은, 짓→지은, 만들→만든, 가→간. */
export function nEunForm(rawStem) {
    const [stem, needsEu] = stemBeforeEu(rawStem);
    if (needsEu === true) return stem + '은';
    const { chars, d } = lastSyllables(stem);
    if (!d) return stem + '은';
    if (d.jong === 0 || JONG[d.jong] === 'ㄹ') {
        chars[chars.length - 1] = compose(d.cho, JUNG[d.jung], 'ㄴ');
        return chars.join('');
    }
    return stem + '은';
}

export function koStem(gloss) {
    const primary = gloss.split('·')[0];
    return primary.endsWith('다') ? primary.slice(0, -1) : primary;
}

// 거의 모든 패턴은 주어를 "그는"/"나는"(토픽 조사 '는') 그대로 쓰지만, "설마 ~했을까?"처럼
// 되묻는 문장이나 "하마터면 ~할 뻔했어"처럼 주어를 강조하는 문장은 주격 조사 '가'(내가/그가)가
// 자연스럽다. 이 두 경우에만 pattern.koSubject로 오버라이드한다.
function toGaSubject(subjectKo) {
    return subjectKo === '나는' ? '내가' : '그가';
}

// 과거형 발음 안내: 검색한 동사의 실제 과거형을 보고 -ed가 [t]/[d]/[ɪd] 중 무엇인지 알려준다.
function pastTenseLiaison(f) {
    const [base, , past] = f;
    const regular = past === `${base}d` || past === `${base}ed` || /ied$/.test(past) || past === `${base}${base.slice(-1)}ed`;
    if (!regular) return `"${past}"는 -ed가 붙지 않는 불규칙 과거형이라, 원형 ${base}와 소리가 다른 점을 통째로 기억해 말해요.`;
    if (/[td]$/.test(base.replace(/e$/, ''))) return `"${past}"처럼 원형이 t/d 소리로 끝나면 -ed가 "이드"로 한 음절 더 붙어요.`;
    if (/(?:p|k|s|sh|ch|f|x|ce|ke|pe|se)$/.test(base)) return `"${past}"의 -ed는 앞소리가 무성음이라 "트"처럼 짧고 약하게 끝나요.`;
    return `"${past}"의 -ed는 앞소리가 유성음이라 "드"처럼 약하게, 거의 삼키듯 끝나요.`;
}

// ---------- 19가지 한국어 말끝 패턴 ----------
// forms = [base, 3인칭단수, 과거, 과거분사, -ing]
export const PATTERN_GROUPS = [
    { id: 1, title: '사실의 시간' },
    { id: 2, title: '능력과 의무' },
    { id: 3, title: '추측과 후회 (어른의 감정)' },
    { id: 4, title: '습관과 입장 전환' },
];

export const PATTERNS = [
    {
        id: 1, group: 1, koLabel: '지금 ~하고 있어', grammarTag: '현재진행: is/are + V-ing',
        ko: (stem) => `${stem}고 있어.`,
        en: (f) => [{ t: 'engine', v: 'is' }, { t: 'verb', v: f[4] }],
        liaison: (f) => `"is ${f[4]}"는 is의 z를 ${f[4]}에 바로 붙여 한 덩어리로 말하고, -ing의 g는 거의 들리지 않게 "-잉"으로 가볍게 끝내요.`,
        nuance: '바로 지금, 눈앞에서 벌어지고 있는 일을 말할 때 씁니다.',
    },
    {
        id: 2, group: 1, koLabel: '~했다', grammarTag: '단순과거: V-past',
        ko: (stem) => `${pastStem(stem)}다.`,
        en: (f) => [{ t: 'verb', v: f[2] }],
        liaison: (f) => pastTenseLiaison(f),
        nuance: '이미 끝난 과거의 한 사건을 담담하게 말할 때 씁니다.',
    },
    {
        id: 3, group: 1, koLabel: '예전부터 ~해 왔어 / 해본 적 있어', grammarTag: '현재완료: has/have + V-pp',
        ko: (stem) => `${nEunForm(stem)} 적 있어.`,
        en: (f) => [{ t: 'engine', v: 'has' }, { t: 'verb', v: f[3] }],
        liaison: (f) => `"has ${f[3]}"에서 has는 힘을 빼 "(해)즈"처럼 짧게 줄이고, 끝소리 z를 ${f[3]}에 바로 붙여 한 덩어리로 말해요.`,
        nuance: '과거부터 지금까지 쌓인 경험이나 상태를 말할 때 씁니다.',
    },
    {
        id: 4, group: 1, koLabel: '~할 거야', grammarTag: '계획/의지: will / be going to + V',
        ko: (stem) => `${withRieulOrEul(stem, '을 거야', ' 거야')}.`,
        en: (f) => [{ t: 'engine', v: 'will' }, { t: 'verb', v: f[0] }],
        liaison: (f) => `"will ${f[0]}"에서 will은 짧게 "월/을"처럼 줄여 ${f[0]}에 바로 붙이고, 강세는 ${f[0]}에 둬요. 대화에선 I'll(아일)로 더 자주 줄여요.`,
        nuance: '앞으로 할 일이나 확실한 계획을 말할 때 씁니다.',
    },
    {
        id: 5, group: 2, koLabel: '~할 수 있어', grammarTag: '능력/가능: can + V',
        ko: (stem) => `${withRieulOrEul(stem, '을 수 있어', ' 수 있어')}.`,
        en: (f) => [{ t: 'engine', v: 'can' }, { t: 'verb', v: f[0] }],
        liaison: (f) => `평서문의 can은 힘을 빼고 "큰/컨"처럼 짧게 줄여 "can ${f[0]}"을 한 덩어리로 말해요. 강세는 can이 아니라 ${f[0]}에 둬요.`,
        nuance: '지금 가진 능력이나 가능성을 말할 때 씁니다.',
    },
    {
        id: 6, group: 2, koLabel: '~해야만 해', grammarTag: '의무/필요: has/have to + V',
        ko: (stem) => `${infinitiveForm(stem)}야만 해.`,
        en: (f) => [{ t: 'engine', v: 'has to' }, { t: 'verb', v: f[0] }],
        liaison: '"has to"는 "해즈 투"가 아니라 s와 t가 뭉쳐 "해스터"처럼 들려요.',
        nuance: '선택의 여지 없이 반드시 해야 하는 일을 말할 때 씁니다.',
    },
    {
        id: 7, group: 2, koLabel: '~할 필요 없어', grammarTag: '불필요: don\'t/doesn\'t have to + V',
        ko: (stem) => `${withRieulOrEul(stem, '을 필요 없어', ' 필요 없어')}.`,
        en: (f) => [{ t: 'engine', v: "doesn't have to" }, { t: 'verb', v: f[0] }],
        liaison: '"doesn\'t have to"는 h가 약해지며 "더즌 해프터"처럼 to와 뭉쳐 들려요.',
        nuance: '꼭 하지 않아도 괜찮다는 뜻을 전할 때 씁니다.',
    },
    {
        id: 8, group: 2, koLabel: '~하는 게 낫겠어', grammarTag: '충고: had better + V',
        ko: (stem) => `${neunForm(stem)} 게 낫겠어.`,
        en: (f) => [{ t: 'engine', v: 'had better' }, { t: 'verb', v: f[0] }],
        liaison: '"had better"는 "해드 베터"가 아니라 가운데 t가 부드러운 r 소리로 바뀌어 "해드베러"처럼 들려요.',
        nuance: '상대를 위한 조언이나 경고성 권유를 할 때 씁니다.',
    },
    {
        id: 9, group: 3, koLabel: '~할지도 몰라 [50%]', grammarTag: '현재/미래 추측: may/might + V',
        ko: (stem) => `${withRieulOrEul(stem, '을지도 몰라', '지도 몰라')}.`,
        en: (f) => [{ t: 'engine', v: 'might' }, { t: 'verb', v: f[0] }],
        liaison: (f) => `"might ${f[0]}"에서 might의 끝 t는 거의 소리 내지 않고 "마잇"처럼 짧게 끊은 뒤 바로 ${f[0]}로 넘어가요.`,
        nuance: '절반 정도의 확신으로 미래를 추측할 때 씁니다.',
    },
    {
        id: 10, group: 3, koLabel: '~했을지도 몰라 [30~50%]', grammarTag: '과거 추측: may/might have + V-pp',
        ko: (stem) => `${pastStem(stem)}을지도 몰라.`,
        en: (f) => [{ t: 'engine', v: 'might have' }, { t: 'verb', v: f[3] }],
        liaison: '"might have"는 "마이트 해브"가 아니라 "마이러브"처럼 가볍게 줄어들어요.',
        nuance: '과거에 그랬을 수도 있다고 조심스레 추측할 때 씁니다.',
    },
    {
        id: 11, group: 3, koLabel: '~했어야 했는데! (할걸)', grammarTag: '후회: should have + V-pp',
        ko: (stem) => `${pastStem(stem)}어야 했는데.`,
        en: (f) => [{ t: 'engine', v: 'should have' }, { t: 'verb', v: f[3] }],
        liaison: '원어민은 "슈드 해브"가 아니라 "슈더브(슈다)"처럼 should have를 한 단어처럼 이어 말해요.',
        nuance: '하지 않은 일을 아쉬워하며 후회할 때 씁니다.',
    },
    {
        // '-지' 연결어미는 모든 어간(ㄷ 불규칙 포함)에 받침·모음 상관없이 그대로 붙는
        // 자음 시작 어미라 활용 예외가 전혀 없다 — 가장 안전하게 '부정 후회'를 표현하는 형태.
        id: 17, group: 3, koLabel: '~안 했어야 했는데 (괜히 했어)', grammarTag: '후회(부정): shouldn\'t have + V-pp',
        ko: (stem) => `${stem}지 말았어야 했는데.`,
        en: (f) => [{ t: 'engine', v: "shouldn't have" }, { t: 'verb', v: f[3] }],
        liaison: '원어민은 "슈든트 해브"를 딱딱 끊지 않고 "슈든터브(슈드나)"처럼 부드럽게 이어 말해요.',
        nuance: '이미 저지른 일을 후회하며 "괜히 했어"라고 자책할 때 씁니다.',
    },
    {
        id: 12, group: 3, koLabel: '~할 수도 있었는데', grammarTag: '과거 여지: could have + V-pp',
        ko: (stem) => `${withRieulOrEul(stem, '을 수도 있었는데', ' 수도 있었는데')}.`,
        en: (f) => [{ t: 'engine', v: 'could have' }, { t: 'verb', v: f[3] }],
        liaison: '"could have"는 "쿠드 해브"보다 "쿠더브"처럼 짧고 가볍게 들려요.',
        nuance: '그럴 수도 있었지만 결국 하지 않은 가능성을 말할 때 씁니다.',
    },
    {
        id: 13, group: 3, koLabel: '~했음에 틀림없어 [95%]', grammarTag: '강한 확신: must have + V-pp',
        ko: (stem) => `${pastStem(stem)}음에 틀림없어.`,
        en: (f) => [{ t: 'engine', v: 'must have' }, { t: 'verb', v: f[3] }],
        liaison: '"must have"는 t가 거의 사라지며 "머스터브"처럼 이어져요.',
        nuance: '거의 확신에 가까운 강한 추측을 말할 때 씁니다.',
    },
    {
        id: 14, group: 3, koLabel: '~했을 리가 없어 [0%]', grammarTag: '단호한 부정: can\'t have + V-pp',
        ko: (stem) => `${pastStem(stem)}을 리가 없어.`,
        en: (f) => [{ t: 'engine', v: "can't have" }, { t: 'verb', v: f[3] }],
        liaison: '"can\'t have"는 t를 분명히 끊어 발음해야 can have와 구별돼요.',
        nuance: '그럴 리가 없다고 딱 잘라 부정할 때 씁니다.',
    },
    {
        id: 18, group: 3, koLabel: '설마 ~했을까? (반문/의심)', grammarTag: '반문: Could + 주어 + have + V-pp?',
        koQualifier: '설마 ',
        koSubject: toGaSubject,
        ko: (stem) => `${pastStem(stem)}을까?`,
        // 의문문 어순(Could가 맨 앞, 주어가 중간)이라 기본 "주어+엔진+동사" 조립으로는 못 만든다.
        buildEn: (f, subjectEn, completion) => [
            { t: 'engine', v: 'Could' },
            { t: 'subject', v: subjectEn === 'I' ? 'I' : subjectEn.toLowerCase() },
            { t: 'engine', v: 'have' },
            { t: 'verb', v: f[3] },
            { t: 'plain', v: `${completion}?` },
        ],
        liaison: '"Could ... have"는 끊어 말하지 않고 "쿠다이해브"처럼 주어까지 한 호흡에 이어 말해요.',
        nuance: '설마 그랬을까 싶어 믿기지 않는 마음으로 스스로에게 되물을 때 씁니다.',
    },
    {
        id: 19, group: 3, koLabel: '하마터면 ~할 뻔했어 (아찔/근접)', grammarTag: '아찔한 근접: almost + V-past',
        koQualifier: '하마터면 ',
        koSubject: toGaSubject,
        ko: (stem) => `${withRieulOrEul(stem, '을 뻔했어', ' 뻔했어')}.`,
        en: (f) => [{ t: 'engine', v: 'almost' }, { t: 'verb', v: f[2] }],
        liaison: (f) => `"almost"의 끝 t는 거의 삼키듯 "올모스"로 짧게 끝내고, 강세는 과거형 ${f[2]}에 실어 "almost ${f[2]}"를 한 호흡에 말해요.`,
        nuance: '하마터면 그렇게 될 뻔했던 아찔한 순간을 돌아보며 가슴을 쓸어내릴 때 씁니다.',
    },
    {
        id: 15, group: 4, koLabel: '예전엔 ~하곤 했어', grammarTag: '과거 습관: used to + V',
        ko: (stem) => `${stem}곤 했어.`,
        en: (f) => [{ t: 'engine', v: 'used to' }, { t: 'verb', v: f[0] }],
        liaison: '"used to"는 d가 거의 사라지고 to와 뭉쳐 "유스터"처럼 들려요.',
        nuance: '지금은 아니지만 예전엔 그랬던 습관을 떠올릴 때 씁니다.',
    },
    {
        id: 16, group: 4, koLabel: '~하게 됐어 (결국 그렇게 됨)', grammarTag: '결과: ended up + V-ing',
        ko: (stem) => `${stem}게 됐어.`,
        // 예전엔 "got + V-pp"(수동)로 만들었는데, 뒤에 목적어가 붙는 타동사는
        // "I got refused the request."처럼 비문이 되고 get은 "got gotten"이 됐다.
        // 한국어 "~하게 됐어"의 실제 뜻(의도와 달리 결국 그렇게 됨)은 "ended up + V-ing"가
        // 자동사·타동사·get 모두에 문법적으로 안전하게 대응한다.
        en: (f) => [{ t: 'engine', v: 'ended up' }, { t: 'verb', v: f[4] }],
        liaison: '"ended up"은 d와 u가 이어져 "엔디덥"처럼 한 덩어리로 들려요.',
        nuance: '처음부터 그럴 생각은 아니었지만 상황이 흘러 결국 그렇게 되었음을 말할 때 씁니다.',
    },
];

// ---------- 무료 체험 5개 ----------
export const FREE_VERBS = new Set(['get', 'make', 'take', 'arrive', 'make it']);

// ---------- 200개 핵심 동사 ----------
// b: 기본형, f: [기본형,3인칭단수,과거,과거분사,-ing], k: 한국어 뜻(표제어용), c: 예문 완성구(He [VERB] c.),
// ck: c와 정확히 호응하는 예문 전용 한국어 구절("작은 사업을 운영하다") — 19패턴 한국어 문장은 이걸로 만든다.
export const VERB_ENTRIES = [
    { b: 'get', f: ['get', 'gets', 'got', 'gotten', 'getting'], k: '얻다·받다·상태가 되다', c: 'a promotion' , ck: '승진하다' },
    { b: 'make', f: ['make', 'makes', 'made', 'made', 'making'], k: '만들다·하게 하다', c: 'a plan' , ck: '계획을 세우다' },
    { b: 'take', f: ['take', 'takes', 'took', 'taken', 'taking'], k: '가져가다·받아들이다·시간이 걸리다', c: 'a short break' , ck: '잠깐 쉬다' },
    { b: 'arrive', f: ['arrive', 'arrives', 'arrived', 'arrived', 'arriving'], k: '도착하다', c: 'on time' , ck: '제시간에 도착하다' },
    { b: 'care', f: ['care', 'cares', 'cared', 'cared', 'caring'], k: '신경쓰다·돌보다', c: 'about his health' , ck: '자기 건강을 신경 쓰다' },
    { b: 'bring', f: ['bring', 'brings', 'brought', 'brought', 'bringing'], k: '가져오다·데려오다', c: 'his laptop' , ck: '노트북을 가져오다' },
    { b: 'catch', f: ['catch', 'catches', 'caught', 'caught', 'catching'], k: '붙잡다·알아듣다', c: 'the last train' , ck: '막차를 타다' },
    { b: 'check', f: ['check', 'checks', 'checked', 'checked', 'checking'], k: '확인하다·점검하다', c: 'his email' , ck: '이메일을 확인하다' },
    { b: 'clear', f: ['clear', 'clears', 'cleared', 'cleared', 'clearing'], k: '치우다·분명해지다', c: 'the table' , ck: '식탁을 치우다' },
    { b: 'come', f: ['come', 'comes', 'came', 'come', 'coming'], k: '오다', c: 'home early' , ck: '일찍 집에 오다' },
    { b: 'give', f: ['give', 'gives', 'gave', 'given', 'giving'], k: '주다·건네다', c: 'him a hand' , ck: '그 사람을 도와주다' },
    { b: 'keep', f: ['keep', 'keeps', 'kept', 'kept', 'keeping'], k: '계속 유지하다·간직하다', c: 'his promise' , ck: '약속을 지키다' },
    { b: 'hold', f: ['hold', 'holds', 'held', 'held', 'holding'], k: '쥐다·잡고 있다·유지하다', c: 'the door open' , ck: '문을 잡아 주다' },
    { b: 'put', f: ['put', 'puts', 'put', 'put', 'putting'], k: '놓다·두다', c: 'the keys on the table' , ck: '열쇠를 식탁 위에 두다' },
    { b: 'run', f: ['run', 'runs', 'ran', 'run', 'running'], k: '달리다·운영하다', c: 'a small business' , ck: '작은 사업을 운영하다' },
    { b: 'set', f: ['set', 'sets', 'set', 'set', 'setting'], k: '설정하다·정해두다', c: 'a new goal' , ck: '새 목표를 세우다' },
    { b: 'stand', f: ['stand', 'stands', 'stood', 'stood', 'standing'], k: '서다·입장을 지키다', c: 'by his decision' , ck: '자기 결정을 고수하다' },
    { b: 'turn', f: ['turn', 'turns', 'turned', 'turned', 'turning'], k: '돌다·방향을 바꾸다', c: 'left at the corner' , ck: '모퉁이에서 왼쪽으로 돌다' },
    { b: 'look', f: ['look', 'looks', 'looked', 'looked', 'looking'], k: '보다·~하게 보이다', c: 'tired these days' , ck: '요즘 피곤해 보이다' },
    { b: 'feel', f: ['feel', 'feels', 'felt', 'felt', 'feeling'], k: '느끼다', c: 'nervous about the test' , ck: '시험 때문에 긴장하다' },
    { b: 'pass', f: ['pass', 'passes', 'passed', 'passed', 'passing'], k: '지나가다·건네주다·통과하다', c: 'the exam' , ck: '시험에 통과하다' },
    { b: 'drop', f: ['drop', 'drops', 'dropped', 'dropped', 'dropping'], k: '떨어뜨리다·그만두다', c: 'the subject' , ck: '그 얘기를 그만두다' },
    { b: 'go', f: ['go', 'goes', 'went', 'gone', 'going'], k: '가다', c: 'to the gym' , ck: '헬스장에 가다' },
    { b: 'pick', f: ['pick', 'picks', 'picked', 'picked', 'picking'], k: '집다·고르다', c: 'a good restaurant' , ck: '괜찮은 식당을 고르다' },
    { b: 'be', f: ['be', 'is', 'was', 'been', 'being'], k: '~이다·있다', c: 'very busy' , ck: '아주 바쁘다' },
    { b: 'have', f: ['have', 'has', 'had', 'had', 'having'], k: '가지다·경험하다', c: 'a good reason' , ck: '그럴 만한 이유가 있다' },
    { b: 'do', f: ['do', 'does', 'did', 'done', 'doing'], k: '하다', c: 'his best' , ck: '최선을 다하다' },
    { b: 'say', f: ['say', 'says', 'said', 'said', 'saying'], k: '말하다', c: 'sorry' , ck: '미안하다고 말하다' },
    { b: 'see', f: ['see', 'sees', 'saw', 'seen', 'seeing'], k: '보다·이해하다', c: 'the difference' , ck: '차이를 알아보다' },
    { b: 'know', f: ['know', 'knows', 'knew', 'known', 'knowing'], k: '알다', c: 'the answer' , ck: '답을 알다' },
    { b: 'think', f: ['think', 'thinks', 'thought', 'thought', 'thinking'], k: '생각하다', c: 'about it carefully' , ck: '그것에 대해 신중히 생각하다' },
    { b: 'want', f: ['want', 'wants', 'wanted', 'wanted', 'wanting'], k: '원하다', c: 'a change' , ck: '변화를 원하다' },
    { b: 'use', f: ['use', 'uses', 'used', 'used', 'using'], k: '사용하다', c: 'a new method' , ck: '새로운 방법을 쓰다' },
    { b: 'find', f: ['find', 'finds', 'found', 'found', 'finding'], k: '찾다·알게 되다', c: 'a solution' , ck: '해결책을 찾다' },
    { b: 'tell', f: ['tell', 'tells', 'told', 'told', 'telling'], k: '말해주다·알려주다', c: 'the truth' , ck: '사실대로 말하다' },
    { b: 'ask', f: ['ask', 'asks', 'asked', 'asked', 'asking'], k: '물어보다·부탁하다', c: 'a favor' , ck: '부탁하다' },
    { b: 'work', f: ['work', 'works', 'worked', 'worked', 'working'], k: '일하다·작동하다', c: 'late tonight' , ck: '오늘 밤 늦게까지 일하다' },
    { b: 'seem', f: ['seem', 'seems', 'seemed', 'seemed', 'seeming'], k: '~처럼 보이다', c: 'confident' , ck: '자신감 있어 보이다' },
    { b: 'leave', f: ['leave', 'leaves', 'left', 'left', 'leaving'], k: '떠나다·남겨두다', c: 'the office early' , ck: '일찍 퇴근하다' },
    { b: 'call', f: ['call', 'calls', 'called', 'called', 'calling'], k: '전화하다·부르다', c: 'his mother' , ck: '어머니에게 전화하다' },
    { b: 'try', f: ['try', 'tries', 'tried', 'tried', 'trying'], k: '시도하다·애쓰다', c: 'a new approach' , ck: '새로운 방식을 시도하다' },
    { b: 'need', f: ['need', 'needs', 'needed', 'needed', 'needing'], k: '필요하다', c: 'more time' , ck: '시간이 더 필요하다' },
    { b: 'become', f: ['become', 'becomes', 'became', 'become', 'becoming'], k: '~이 되다', c: 'a better listener' , ck: '더 잘 들어주는 사람이 되다' },
    { b: 'show', f: ['show', 'shows', 'showed', 'shown', 'showing'], k: '보여주다', c: 'real improvement' , ck: '확실히 나아진 모습을 보여주다' },
    { b: 'hear', f: ['hear', 'hears', 'heard', 'heard', 'hearing'], k: '듣다', c: 'the good news' , ck: '좋은 소식을 듣다' },
    { b: 'play', f: ['play', 'plays', 'played', 'played', 'playing'], k: '놀다·연기하다·연주하다', c: 'an important role' , ck: '중요한 역할을 하다' },
    { b: 'move', f: ['move', 'moves', 'moved', 'moved', 'moving'], k: '움직이다·이사하다', c: 'to a new city' , ck: '새 도시로 이사하다' },
    { b: 'live', f: ['live', 'lives', 'lived', 'lived', 'living'], k: '살다', c: 'a simple life' , ck: '소박하게 살다' },
    { b: 'believe', f: ['believe', 'believes', 'believed', 'believed', 'believing'], k: '믿다', c: 'in himself' , ck: '자기 자신을 믿다' },
    { b: 'happen', f: ['happen', 'happens', 'happened', 'happened', 'happening'], k: '일어나다·발생하다', c: 'for a reason' , ck: '다 이유가 있어서 일어나다' },
    { b: 'write', f: ['write', 'writes', 'wrote', 'written', 'writing'], k: '쓰다', c: 'a short note' , ck: '짧은 메모를 쓰다' },
    { b: 'provide', f: ['provide', 'provides', 'provided', 'provided', 'providing'], k: '제공하다', c: 'useful feedback' , ck: '유용한 피드백을 주다' },
    { b: 'sit', f: ['sit', 'sits', 'sat', 'sat', 'sitting'], k: '앉다', c: 'near the window' , ck: '창가에 앉다' },
    { b: 'lose', f: ['lose', 'loses', 'lost', 'lost', 'losing'], k: '잃다·지다', c: 'his temper' , ck: '화를 내다' },
    { b: 'pay', f: ['pay', 'pays', 'paid', 'paid', 'paying'], k: '지불하다', c: 'the bill' , ck: '계산하다' },
    { b: 'meet', f: ['meet', 'meets', 'met', 'met', 'meeting'], k: '만나다', c: 'the deadline' , ck: '마감을 맞추다' },
    { b: 'include', f: ['include', 'includes', 'included', 'included', 'including'], k: '포함하다', c: 'more details' , ck: '세부 내용을 더 넣다' },
    { b: 'continue', f: ['continue', 'continues', 'continued', 'continued', 'continuing'], k: '계속하다', c: 'the conversation' , ck: '대화를 이어가다' },
    { b: 'learn', f: ['learn', 'learns', 'learned', 'learned', 'learning'], k: '배우다', c: 'from his mistakes' , ck: '실수에서 배우다' },
    { b: 'change', f: ['change', 'changes', 'changed', 'changed', 'changing'], k: '바뀌다·바꾸다', c: 'his mind' , ck: '마음을 바꾸다' },
    { b: 'lead', f: ['lead', 'leads', 'led', 'led', 'leading'], k: '이끌다·앞서다', c: 'the project' , ck: '그 프로젝트를 이끌다' },
    { b: 'understand', f: ['understand', 'understands', 'understood', 'understood', 'understanding'], k: '이해하다', c: 'the situation' , ck: '상황을 이해하다' },
    { b: 'watch', f: ['watch', 'watches', 'watched', 'watched', 'watching'], k: '지켜보다', c: 'the news' , ck: '뉴스를 보다' },
    { b: 'follow', f: ['follow', 'follows', 'followed', 'followed', 'following'], k: '따르다·뒤따르다', c: 'the instructions' , ck: '지시를 따르다' },
    { b: 'stop', f: ['stop', 'stops', 'stopped', 'stopped', 'stopping'], k: '멈추다', c: 'making excuses' , ck: '변명을 그만하다' },
    { b: 'create', f: ['create', 'creates', 'created', 'created', 'creating'], k: '만들어내다', c: 'a new habit' , ck: '새 습관을 만들다' },
    { b: 'speak', f: ['speak', 'speaks', 'spoke', 'spoken', 'speaking'], k: '말하다·이야기하다', c: 'his mind' , ck: '자기 생각을 말하다' },
    { b: 'read', f: ['read', 'reads', 'read', 'read', 'reading'], k: '읽다', c: 'the contract' , ck: '계약서를 읽다' },
    { b: 'allow', f: ['allow', 'allows', 'allowed', 'allowed', 'allowing'], k: '허락하다', c: 'more time' , ck: '시간을 더 주다' },
    { b: 'add', f: ['add', 'adds', 'added', 'added', 'adding'], k: '넣다·더하다·추가하다', c: 'a little salt', ck: '소금을 조금 넣다' },
    { b: 'spend', f: ['spend', 'spends', 'spent', 'spent', 'spending'], k: '시간을 쓰다·돈을 쓰다', c: 'too much time' , ck: '시간을 너무 많이 쓰다' },
    { b: 'grow', f: ['grow', 'grows', 'grew', 'grown', 'growing'], k: '자라다·성장하다', c: 'more confident' , ck: '더 자신감이 생기다' },
    { b: 'open', f: ['open', 'opens', 'opened', 'opened', 'opening'], k: '열다', c: 'a new store' , ck: '새 가게를 열다' },
    { b: 'walk', f: ['walk', 'walks', 'walked', 'walked', 'walking'], k: '걸어가다', c: 'to work' , ck: '걸어서 출근하다' },
    { b: 'win', f: ['win', 'wins', 'won', 'won', 'winning'], k: '이기다', c: 'the argument' , ck: '말싸움에서 이기다' },
    { b: 'offer', f: ['offer', 'offers', 'offered', 'offered', 'offering'], k: '제안하다·제공하다', c: 'a few suggestions' , ck: '몇 가지 제안을 하다' },
    { b: 'remember', f: ['remember', 'remembers', 'remembered', 'remembered', 'remembering'], k: '기억하다', c: 'the password' , ck: '비밀번호를 기억하다' },
    { b: 'love', f: ['love', 'loves', 'loved', 'loved', 'loving'], k: '사랑하다', c: 'his new routine' , ck: '새로운 일과를 아주 좋아하다' },
    { b: 'consider', f: ['consider', 'considers', 'considered', 'considered', 'considering'], k: '고려하다', c: 'other options' , ck: '다른 방법을 고려하다' },
    { b: 'appear', f: ['appear', 'appears', 'appeared', 'appeared', 'appearing'], k: '나타나다·~처럼 보이다', c: 'calm' , ck: '침착해 보이다' },
    { b: 'buy', f: ['buy', 'buys', 'bought', 'bought', 'buying'], k: '사다', c: 'a new phone' , ck: '새 휴대폰을 사다' },
    { b: 'wait', f: ['wait', 'waits', 'waited', 'waited', 'waiting'], k: '기다리다', c: 'for the results' , ck: '결과를 기다리다' },
    { b: 'serve', f: ['serve', 'serves', 'served', 'served', 'serving'], k: '음식을 내다·봉사하다', c: 'dinner to the guests', ck: '손님들에게 저녁을 내다' },
    { b: 'die', f: ['die', 'dies', 'died', 'died', 'dying'], k: '죽다', c: 'of old age' , ck: '노환으로 죽다' },
    { b: 'send', f: ['send', 'sends', 'sent', 'sent', 'sending'], k: '보내다', c: 'a quick message' , ck: '짧은 메시지를 보내다' },
    { b: 'expect', f: ['expect', 'expects', 'expected', 'expected', 'expecting'], k: '예상하다·기대하다', c: 'a quick reply' , ck: '빠른 답장을 기대하다' },
    { b: 'build', f: ['build', 'builds', 'built', 'built', 'building'], k: '짓다·세우다', c: 'a strong habit' , ck: '좋은 습관을 들이다' },
    { b: 'stay', f: ['stay', 'stays', 'stayed', 'stayed', 'staying'], k: '머물다', c: 'positive' , ck: '긍정적인 태도를 유지하다' },
    { b: 'fall', f: ['fall', 'falls', 'fell', 'fallen', 'falling'], k: '떨어지다·넘어지다', c: 'behind schedule' , ck: '일정보다 뒤처지다' },
    { b: 'cut', f: ['cut', 'cuts', 'cut', 'cut', 'cutting'], k: '자르다', c: 'the bread in half', ck: '빵을 반으로 자르다' },
    { b: 'reach', f: ['reach', 'reaches', 'reached', 'reached', 'reaching'], k: '도달하다·연락하다', c: 'a decision' , ck: '결론을 내리다' },
    { b: 'kill', f: ['kill', 'kills', 'killed', 'killed', 'killing'], k: '죽이다', c: 'the engine' , ck: '시동을 끄다' },
    { b: 'remain', f: ['remain', 'remains', 'remained', 'remained', 'remaining'], k: '그대로 남다', c: 'calm' , ck: '침착함을 유지하다' },
    { b: 'suggest', f: ['suggest', 'suggests', 'suggested', 'suggested', 'suggesting'], k: '제안하다', c: 'a better plan' , ck: '더 나은 계획을 제안하다' },
    { b: 'raise', f: ['raise', 'raises', 'raised', 'raised', 'raising'], k: '올리다·기르다', c: 'an important point' , ck: '중요한 점을 짚다' },
    { b: 'sell', f: ['sell', 'sells', 'sold', 'sold', 'selling'], k: '팔다', c: 'the old car' , ck: '오래된 차를 팔다' },
    { b: 'require', f: ['require', 'requires', 'required', 'required', 'requiring'], k: '필요로 하다', c: 'more practice' , ck: '연습이 더 필요하다' },
    { b: 'report', f: ['report', 'reports', 'reported', 'reported', 'reporting'], k: '보고하다', c: 'the problem' , ck: '그 문제를 보고하다' },
    { b: 'decide', f: ['decide', 'decides', 'decided', 'decided', 'deciding'], k: '결정하다', c: 'quickly' , ck: '빨리 결정하다' },
    { b: 'pull', f: ['pull', 'pulls', 'pulled', 'pulled', 'pulling'], k: '끌다·당기다', c: 'the door open' , ck: '문을 당겨서 열다' },
    { b: 'break', f: ['break', 'breaks', 'broke', 'broken', 'breaking'], k: '깨다·고장나다', c: 'the habit' , ck: '그 습관을 버리다' },
    { b: 'explain', f: ['explain', 'explains', 'explained', 'explained', 'explaining'], k: '설명하다', c: 'the process' , ck: '과정을 설명하다' },
    { b: 'hope', f: ['hope', 'hopes', 'hoped', 'hoped', 'hoping'], k: '희망하다', c: 'for the best' , ck: '잘되기를 바라다' },
    { b: 'develop', f: ['develop', 'develops', 'developed', 'developed', 'developing'], k: '발전시키다·개발하다', c: 'a new skill' , ck: '새 기술을 익히다' },
    { b: 'carry', f: ['carry', 'carries', 'carried', 'carried', 'carrying'], k: '들고 가다·나르다', c: 'too much stress' , ck: '스트레스를 너무 많이 안고 살다' },
    { b: 'receive', f: ['receive', 'receives', 'received', 'received', 'receiving'], k: '받다', c: 'a warm welcome' , ck: '따뜻한 환영을 받다' },
    { b: 'agree', f: ['agree', 'agrees', 'agreed', 'agreed', 'agreeing'], k: '동의하다', c: 'with the plan' , ck: '그 계획에 동의하다' },
    { b: 'support', f: ['support', 'supports', 'supported', 'supported', 'supporting'], k: '지지하다·지원하다', c: 'the new policy' , ck: '새 정책을 지지하다' },
    { b: 'hit', f: ['hit', 'hits', 'hit', 'hit', 'hitting'], k: '치다·때리다', c: 'the target' , ck: '목표를 달성하다' },
    { b: 'produce', f: ['produce', 'produces', 'produced', 'produced', 'producing'], k: '생산하다', c: 'good results' , ck: '좋은 결과를 내다' },
    { b: 'eat', f: ['eat', 'eats', 'ate', 'eaten', 'eating'], k: '먹다', c: 'a light lunch' , ck: '점심을 가볍게 먹다' },
    { b: 'cover', f: ['cover', 'covers', 'covered', 'covered', 'covering'], k: '덮다·다루다', c: 'the basics' , ck: '기초를 다루다' },
    { b: 'draw', f: ['draw', 'draws', 'drew', 'drawn', 'drawing'], k: '그리다·끌어내다', c: 'a quick sketch' , ck: '간단히 스케치를 그리다' },
    { b: 'choose', f: ['choose', 'chooses', 'chose', 'chosen', 'choosing'], k: '선택하다', c: 'the simple option' , ck: '간단한 쪽을 고르다' },
    { b: 'cause', f: ['cause', 'causes', 'caused', 'caused', 'causing'], k: '원인이 되다·일으키다', c: 'some confusion' , ck: '혼란을 일으키다' },
    { b: 'point', f: ['point', 'points', 'pointed', 'pointed', 'pointing'], k: '가리키다·지적하다', c: 'to the chart' , ck: '차트를 가리키다' },
    { b: 'listen', f: ['listen', 'listens', 'listened', 'listened', 'listening'], k: '귀 기울여 듣다', c: 'carefully' , ck: '귀 기울여 듣다' },
    { b: 'realize', f: ['realize', 'realizes', 'realized', 'realized', 'realizing'], k: '깨닫다', c: 'the mistake' , ck: '실수를 깨닫다' },
    { b: 'place', f: ['place', 'places', 'placed', 'placed', 'placing'], k: '두다·배치하다', c: 'the order' , ck: '주문하다' },
    { b: 'close', f: ['close', 'closes', 'closed', 'closed', 'closing'], k: '닫다', c: 'the deal' , ck: '계약을 성사시키다' },
    { b: 'teach', f: ['teach', 'teaches', 'taught', 'taught', 'teaching'], k: '가르치다', c: 'the class' , ck: '수업을 가르치다' },
    { b: 'cry', f: ['cry', 'cries', 'cried', 'cried', 'crying'], k: '울다·소리치다', c: 'for help' , ck: '도와달라고 외치다' },
    { b: 'fight', f: ['fight', 'fights', 'fought', 'fought', 'fighting'], k: '싸우다', c: 'for his rights' , ck: '자기 권리를 위해 싸우다' },
    { b: 'push', f: ['push', 'pushes', 'pushed', 'pushed', 'pushing'], k: '밀다', c: 'himself too hard' , ck: '자신을 너무 몰아붙이다' },
    { b: 'reduce', f: ['reduce', 'reduces', 'reduced', 'reduced', 'reducing'], k: '줄이다', c: 'the risk' , ck: '위험을 줄이다' },
    { b: 'remove', f: ['remove', 'removes', 'removed', 'removed', 'removing'], k: '제거하다', c: 'the old file' , ck: '오래된 파일을 지우다' },
    { b: 'visit', f: ['visit', 'visits', 'visited', 'visited', 'visiting'], k: '방문하다', c: 'his parents' , ck: '부모님을 찾아가다' },
    { b: 'compare', f: ['compare', 'compares', 'compared', 'compared', 'comparing'], k: '비교하다', c: 'the two options' , ck: '두 가지 방법을 비교하다' },
    { b: 'join', f: ['join', 'joins', 'joined', 'joined', 'joining'], k: '함께하다·가입하다', c: 'the meeting' , ck: '회의에 참석하다' },
    { b: 'start', f: ['start', 'starts', 'started', 'started', 'starting'], k: '시작하다', c: 'the engine' , ck: '시동을 걸다' },
    { b: 'deal', f: ['deal', 'deals', 'dealt', 'dealt', 'dealing'], k: '다루다·거래하다', c: 'with the issue' , ck: '그 문제를 처리하다' },
    { b: 'discuss', f: ['discuss', 'discusses', 'discussed', 'discussed', 'discussing'], k: '논의하다', c: 'the budget' , ck: '예산을 논의하다' },
    { b: 'plan', f: ['plan', 'plans', 'planned', 'planned', 'planning'], k: '계획하다', c: 'the trip' , ck: '여행을 계획하다' },
    { b: 'design', f: ['design', 'designs', 'designed', 'designed', 'designing'], k: '설계하다·디자인하다', c: 'a new logo' , ck: '새 로고를 디자인하다' },
    { b: 'present', f: ['present', 'presents', 'presented', 'presented', 'presenting'], k: '제시하다·발표하다', c: 'the final report' , ck: '최종 보고서를 발표하다' },
    { b: 'improve', f: ['improve', 'improves', 'improved', 'improved', 'improving'], k: '개선하다·나아지다', c: 'his English' , ck: '영어 실력을 키우다' },
    { b: 'fail', f: ['fail', 'fails', 'failed', 'failed', 'failing'], k: '실패하다', c: 'the first attempt' , ck: '첫 시도에 실패하다' },
    { b: 'admit', f: ['admit', 'admits', 'admitted', 'admitted', 'admitting'], k: '인정하다', c: 'his mistake' , ck: '자기 실수를 인정하다' },
    { b: 'note', f: ['note', 'notes', 'noted', 'noted', 'noting'], k: '주목하다·적어두다', c: 'the change' , ck: '변화를 눈여겨보다' },
    { b: 'treat', f: ['treat', 'treats', 'treated', 'treated', 'treating'], k: '대하다·치료하다', c: 'everyone fairly' , ck: '모두를 공정하게 대하다' },
    { b: 'record', f: ['record', 'records', 'recorded', 'recorded', 'recording'], k: '기록하다·녹음하다', c: 'the meeting' , ck: '회의를 녹음하다' },
    { b: 'repeat', f: ['repeat', 'repeats', 'repeated', 'repeated', 'repeating'], k: '반복하다', c: 'the instructions' , ck: '지시 사항을 다시 말하다' },
    { b: 'enter', f: ['enter', 'enters', 'entered', 'entered', 'entering'], k: '들어가다·입력하다', c: 'the room quietly' , ck: '조용히 방에 들어가다' },
    { b: 'settle', f: ['settle', 'settles', 'settled', 'settled', 'settling'], k: '해결하다·정착하다', c: 'the dispute' , ck: '분쟁을 해결하다' },
    { b: 'invite', f: ['invite', 'invites', 'invited', 'invited', 'inviting'], k: '초대하다', c: 'a few friends' , ck: '친구 몇 명을 초대하다' },
    { b: 'worry', f: ['worry', 'worries', 'worried', 'worried', 'worrying'], k: '걱정하다', c: 'about the future' , ck: '미래를 걱정하다' },
    { b: 'imagine', f: ['imagine', 'imagines', 'imagined', 'imagined', 'imagining'], k: '상상하다', c: 'a better outcome' , ck: '더 나은 결과를 상상하다' },
    { b: 'manage', f: ['manage', 'manages', 'managed', 'managed', 'managing'], k: '관리하다·해내다', c: 'the whole team' , ck: '팀 전체를 관리하다' },
    { b: 'apply', f: ['apply', 'applies', 'applied', 'applied', 'applying'], k: '신청하다·적용하다', c: 'for the position' , ck: '그 자리에 지원하다' },
    { b: 'succeed', f: ['succeed', 'succeeds', 'succeeded', 'succeeded', 'succeeding'], k: '성공하다', c: 'in the end' , ck: '결국 성공하다' },
    { b: 'arrange', f: ['arrange', 'arranges', 'arranged', 'arranged', 'arranging'], k: '정리하다·준비하다', c: 'a meeting' , ck: '회의를 잡다' },
    { b: 'exist', f: ['exist', 'exists', 'existed', 'existed', 'existing'], k: '존재하다', c: 'for a good reason' , ck: '그럴 만한 이유가 있어서 존재하다' },
    { b: 'describe', f: ['describe', 'describes', 'described', 'described', 'describing'], k: '묘사하다·설명하다', c: 'the scene' , ck: '그 장면을 묘사하다' },
    { b: 'determine', f: ['determine', 'determines', 'determined', 'determined', 'determining'], k: '결정하다·알아내다', c: 'the cause' , ck: '원인을 밝혀내다' },
    { b: 'identify', f: ['identify', 'identifies', 'identified', 'identified', 'identifying'], k: '확인하다·알아보다', c: 'the problem' , ck: '문제를 찾아내다' },
    { b: 'recognize', f: ['recognize', 'recognizes', 'recognized', 'recognized', 'recognizing'], k: '알아보다·인정하다', c: 'his effort' , ck: '상대의 노력을 인정하다' },
    { b: 'achieve', f: ['achieve', 'achieves', 'achieved', 'achieved', 'achieving'], k: '이루다·달성하다', c: 'his goal' , ck: '목표를 이루다' },
    { b: 'affect', f: ['affect', 'affects', 'affected', 'affected', 'affecting'], k: '영향을 주다', c: 'his mood' , ck: '기분에 영향을 주다' },
    { b: 'avoid', f: ['avoid', 'avoids', 'avoided', 'avoided', 'avoiding'], k: '피하다', c: 'eye contact' , ck: '눈을 피하다' },
    { b: 'encourage', f: ['encourage', 'encourages', 'encouraged', 'encouraged', 'encouraging'], k: '격려하다·부추기다', c: 'young learners' , ck: '어린 학습자들을 격려하다' },
    { b: 'establish', f: ['establish', 'establishes', 'established', 'established', 'establishing'], k: '세우다·설립하다', c: 'a new routine' , ck: '새로운 일과를 만들다' },
    { b: 'examine', f: ['examine', 'examines', 'examined', 'examined', 'examining'], k: '검토하다·진찰하다', c: 'the evidence' , ck: '증거를 검토하다' },
    { b: 'introduce', f: ['introduce', 'introduces', 'introduced', 'introduced', 'introducing'], k: '소개하다·도입하다', c: 'himself first' , ck: '먼저 자기소개를 하다' },
    { b: 'involve', f: ['involve', 'involves', 'involved', 'involved', 'involving'], k: '포함하다·관련되다', c: 'the whole family' , ck: '온 가족을 참여시키다' },
    { b: 'perform', f: ['perform', 'performs', 'performed', 'performed', 'performing'], k: '수행하다·공연하다', c: 'the task well' , ck: '일을 잘 해내다' },
    { b: 'promote', f: ['promote', 'promotes', 'promoted', 'promoted', 'promoting'], k: '홍보하다·승진시키다', c: 'the new product' , ck: '신제품을 홍보하다' },
    { b: 'publish', f: ['publish', 'publishes', 'published', 'published', 'publishing'], k: '출판하다·발표하다', c: 'the results' , ck: '결과를 발표하다' },
    { b: 'refer', f: ['refer', 'refers', 'referred', 'referred', 'referring'], k: '언급하다·참조하다', c: 'to the manual' , ck: '설명서를 참고하다' },
    { b: 'reflect', f: ['reflect', 'reflects', 'reflected', 'reflected', 'reflecting'], k: '반영하다·비추다', c: 'on the past year' , ck: '지난 1년을 되돌아보다' },
    { b: 'represent', f: ['represent', 'represents', 'represented', 'represented', 'representing'], k: '대표하다·나타내다', c: 'the company' , ck: '회사를 대표하다' },
    { b: 'select', f: ['select', 'selects', 'selected', 'selected', 'selecting'], k: '선정하다', c: 'the right word' , ck: '알맞은 단어를 고르다' },
    { b: 'separate', f: ['separate', 'separates', 'separated', 'separated', 'separating'], k: '분리하다', c: 'fact from opinion' , ck: '사실과 의견을 구분하다' },
    { b: 'translate', f: ['translate', 'translates', 'translated', 'translated', 'translating'], k: '번역하다', c: 'the sentence' , ck: '그 문장을 번역하다' },
    { b: 'update', f: ['update', 'updates', 'updated', 'updated', 'updating'], k: '갱신하다', c: 'the schedule' , ck: '일정을 업데이트하다' },
    { b: 'warn', f: ['warn', 'warns', 'warned', 'warned', 'warning'], k: '경고하다', c: 'him in advance' , ck: '상대에게 미리 경고하다' },
    { b: 'protect', f: ['protect', 'protects', 'protected', 'protected', 'protecting'], k: '보호하다', c: 'his privacy' , ck: '사생활을 지키다' },
    { b: 'prevent', f: ['prevent', 'prevents', 'prevented', 'prevented', 'preventing'], k: '막다·예방하다', c: 'the problem' , ck: '문제를 막다' },
    { b: 'promise', f: ['promise', 'promises', 'promised', 'promised', 'promising'], k: '약속하다', c: 'to call back' , ck: '다시 전화하겠다고 약속하다' },
    { b: 'reveal', f: ['reveal', 'reveals', 'revealed', 'revealed', 'revealing'], k: '드러내다', c: 'the surprise' , ck: '깜짝 선물을 공개하다' },
    { b: 'reject', f: ['reject', 'rejects', 'rejected', 'rejected', 'rejecting'], k: '거절하다', c: 'the first offer' , ck: '첫 제안을 거절하다' },
    { b: 'recover', f: ['recover', 'recovers', 'recovered', 'recovered', 'recovering'], k: '회복하다', c: 'quickly' , ck: '빨리 회복하다' },
    { b: 'refuse', f: ['refuse', 'refuses', 'refused', 'refused', 'refusing'], k: '거절하다', c: 'the request' , ck: '그 요청을 거절하다' },
    { b: 'resolve', f: ['resolve', 'resolves', 'resolved', 'resolved', 'resolving'], k: '해결하다', c: 'the conflict' , ck: '갈등을 해결하다' },
    { b: 'restore', f: ['restore', 'restores', 'restored', 'restored', 'restoring'], k: '복구하다', c: 'the old photo' , ck: '오래된 사진을 복원하다' },
    { b: 'review', f: ['review', 'reviews', 'reviewed', 'reviewed', 'reviewing'], k: '검토하다·복습하다', c: 'the contract' , ck: '계약서를 검토하다' },
    { b: 'satisfy', f: ['satisfy', 'satisfies', 'satisfied', 'satisfied', 'satisfying'], k: '만족시키다', c: 'the customer' , ck: '고객을 만족시키다' },
    { b: 'forget', f: ['forget', 'forgets', 'forgot', 'forgotten', 'forgetting'], k: '잊다', c: 'the password' , ck: '비밀번호를 잊어버리다' },
    { b: 'forgive', f: ['forgive', 'forgives', 'forgave', 'forgiven', 'forgiving'], k: '용서하다', c: 'the mistake' , ck: '그 실수를 용서하다' },
    { b: 'begin', f: ['begin', 'begins', 'began', 'begun', 'beginning'], k: '시작하다', c: 'a new chapter' , ck: '새로운 장을 시작하다' },
    { b: 'drive', f: ['drive', 'drives', 'drove', 'driven', 'driving'], k: '운전하다·몰다', c: 'to the countryside' , ck: '시골로 차를 몰고 가다' },
    { b: 'ride', f: ['ride', 'rides', 'rode', 'ridden', 'riding'], k: '타다', c: 'his bike to work' , ck: '자전거로 출근하다' },
    { b: 'rise', f: ['rise', 'rises', 'rose', 'risen', 'rising'], k: '오르다·일어나다', c: 'early every day' , ck: '매일 일찍 일어나다' },
    { b: 'wear', f: ['wear', 'wears', 'wore', 'worn', 'wearing'], k: '입다·착용하다', c: 'a warm coat' , ck: '따뜻한 코트를 입다' },
    { b: 'sing', f: ['sing', 'sings', 'sang', 'sung', 'singing'], k: '노래하다', c: 'a familiar song' , ck: '익숙한 노래를 부르다' },
    { b: 'swim', f: ['swim', 'swims', 'swam', 'swum', 'swimming'], k: '수영하다', c: 'every morning' , ck: '매일 아침 수영하다' },
    { b: 'fly', f: ['fly', 'flies', 'flew', 'flown', 'flying'], k: '날다·비행기로 가다', c: 'to Jeju next week' , ck: '다음 주에 제주로 날아가다' },
    { b: 'hide', f: ['hide', 'hides', 'hid', 'hidden', 'hiding'], k: '숨다·숨기다', c: 'the truth' , ck: '진실을 숨기다' },
    { b: 'throw', f: ['throw', 'throws', 'threw', 'thrown', 'throwing'], k: '던지다', c: 'a small party' , ck: '작은 파티를 열다' },
    { b: 'wake', f: ['wake', 'wakes', 'woke', 'woken', 'waking'], k: '잠에서 깨다', c: 'at six every day' , ck: '매일 6시에 잠에서 깨다' },
    { b: 'steal', f: ['steal', 'steals', 'stole', 'stolen', 'stealing'], k: '훔치다', c: 'the show' , ck: '주목을 독차지하다' },
];

// ---------- 핵심 구동사 7개 (brief 지정) ----------
export const PHRASAL_ENTRIES = [
    { b: 'make it', f: ['make it', 'makes it', 'made it', 'made it', 'making it'], k: '해내다·시간 맞춰 가다', c: 'to the meeting on time' , ck: '회의에 제시간에 도착하다' },
    { b: 'show up', f: ['show up', 'shows up', 'showed up', 'shown up', 'showing up'], k: '나타나다·모습을 보이다', c: 'late again' , ck: '또 늦게 나타나다' },
    { b: 'turn down', f: ['turn down', 'turns down', 'turned down', 'turned down', 'turning down'], k: '거절하다·소리를 낮추다', c: 'the job offer' , ck: '그 일자리 제안을 거절하다' },
    { b: 'figure out', f: ['figure out', 'figures out', 'figured out', 'figured out', 'figuring out'], k: '알아내다·이해하다', c: 'the problem' , ck: '그 문제를 알아내다' },
    { b: 'put off', f: ['put off', 'puts off', 'put off', 'put off', 'putting off'], k: '미루다·연기하다', c: 'the appointment' , ck: '약속을 미루다' },
    { b: 'get over', f: ['get over', 'gets over', 'got over', 'gotten over', 'getting over'], k: '극복하다·이겨내다', c: 'the shock' , ck: '충격을 이겨내다' },
    { b: 'look into', f: ['look into', 'looks into', 'looked into', 'looked into', 'looking into'], k: '조사하다·알아보다', c: 'the matter' , ck: '그 일을 알아보다' },
];

export const ALL_ENTRIES = [...VERB_ENTRIES, ...PHRASAL_ENTRIES];
export const POPULAR_CHIPS = ['get', 'make', 'take', 'give', 'arrive', 'make it', 'show up', 'turn down'];

export function isFree(base) {
    return FREE_VERBS.has(base);
}

export function buildSentence(entry, pattern, subjectKo = '그는', subjectEn = 'He') {
    if (entry.subject) [subjectKo, , subjectEn] = entry.subject;
    // 한국어 문장은 영어 예문(c)과 짝을 이루는 ck("작은 사업을 운영하다")로 만든다. 표제어 뜻 k의
    // 첫 항목("달리다")을 쓰면 "He is running a small business"가 "그는 달리고 있어"가 돼 버린다.
    // ck가 없는 외부 사전 동사는 예문(c)도 비어 있으므로 k만으로 만들어도 서로 어긋나지 않는다.
    const stem = koStem(entry.ck || entry.k);
    const koEnding = pattern.ko(stem); // 패턴마다 바뀌는 "말끝" 부분 전체(동사+어미)
    const completion = entry.c ? ` ${entry.c}` : '';
    // 대부분의 패턴은 "주어+엔진+동사+완성어+마침표" 기본 어순을 그대로 쓰지만, "Could ~ have ~?"
    // 처럼 주어가 문장 중간에 끼어드는 의문문 어순은 pattern.buildEn으로 완전히 새로 조립한다.
    const enParts = pattern.buildEn
        ? pattern.buildEn(entry.f, subjectEn, completion)
        : [{ t: 'subject', v: `${subjectEn} ` }, ...pattern.en(entry.f), { t: 'plain', v: `${completion}.` }];
    // 완성어(c)가 비어 있는 동사(외부 사전 동사 등)는 마침표/물음표만 남은 조각이 생기는데, 화면에서
    // 조각들을 공백으로 이어 붙이면 "He is baking ."이 된다 — 그 문장부호를 앞 조각 끝에 직접 붙인다.
    const tail = enParts[enParts.length - 1];
    if (enParts.length > 1 && tail.t === 'plain' && /^\s*[.?]$/.test(tail.v)) {
        enParts.pop();
        const prev = enParts[enParts.length - 1];
        enParts[enParts.length - 1] = { ...prev, v: prev.v.trimEnd() + tail.v.trim() };
    }
    const gaSubject = entry.subject ? entry.subject[1] : toGaSubject(subjectKo);
    const resolvedSubjectKo = pattern.koSubject ? gaSubject : subjectKo;
    const koQualifier = pattern.koQualifier || '';
    return {
        koPrefix: `${koQualifier}${resolvedSubjectKo ? `${resolvedSubjectKo} ` : ''}`,
        koEnding,
        enParts,
        liaison: typeof pattern.liaison === 'function' ? pattern.liaison(entry.f) : pattern.liaison,
        nuance: pattern.nuance,
    };
}

// ---------- 1인칭("I") 고정 변형 (3초 순발력 스피킹 퀴즈 전용) ----------
// buildSentence()가 이미 임의의 주어를 받으므로 새 템플릿 엔진은 필요 없다 — 조동사
// 패턴(will/can/might/might have/should have/shouldn't have/could have/must have/
// can't have/had better/used to/got)은 주어가 바뀌어도 형태가 그대로다. 오직 be/have
// 동사 자체가 주어에 따라 바뀌는 4개 패턴(현재진행 is, 현재완료 has, 의무 has to,
// 불필요 doesn't have to)만 1인칭형으로 바꿔주면 된다.
const FIRST_PERSON_ENGINE_OVERRIDES = {
    is: 'am',
    has: 'have',
    'has to': 'have to',
    "doesn't have to": "don't have to",
};

export function buildFirstPersonSentence(entry, pattern) {
    if (entry.subject) return buildSentence(entry, pattern); // 비·눈 등은 'I'로 말할 수 없다
    const base = buildSentence(entry, pattern, '나는', 'I');
    const enParts = base.enParts.map((part) => {
        if (part.t === 'engine' && FIRST_PERSON_ENGINE_OVERRIDES[part.v]) {
            return { ...part, v: FIRST_PERSON_ENGINE_OVERRIDES[part.v] };
        }
        return part;
    });
    return { ...base, enParts };
}

export function searchEntries(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_ENTRIES.filter((entry) => {
        if (entry.b.toLowerCase().includes(q)) return true;
        if (entry.k.includes(query.trim())) return true;
        return entry.f.some((form) => form.toLowerCase().includes(q));
    });
}

// ---------- 외부 사전에서 찾은, 207개 밖의 동사를 위한 5형태 자동 생성 엔진 ----------
// 207개 + 아래 보조 불규칙 표에 없는 동사는 영어 규칙 변화 알고리즘으로 생성한다.
// 2음절 이상이면서 끝음절에 강세가 있어 자음이 중복되는 경우(예: admit→admitted)는
// 이미 VERB_ENTRIES/IRREGULAR_FALLBACK_VERBS에 있는 단어라면 정확히 처리되지만,
// 둘 다에 없는 낯선 다음절 동사는 자음 중복을 적용하지 않는 쪽으로 보수적으로 생성한다
// (open→opened처럼 과잉 중복을 피하는 것이 admit류 소수 예외보다 안전하기 때문).
const IRREGULAR_FALLBACK_VERBS = {
    arise: ['arises', 'arose', 'arisen', 'arising'],
    awake: ['awakes', 'awoke', 'awoken', 'awaking'],
    bear: ['bears', 'bore', 'borne', 'bearing'],
    beat: ['beats', 'beat', 'beaten', 'beating'],
    bend: ['bends', 'bent', 'bent', 'bending'],
    bet: ['bets', 'bet', 'bet', 'betting'],
    bid: ['bids', 'bid', 'bid', 'bidding'],
    bind: ['binds', 'bound', 'bound', 'binding'],
    bite: ['bites', 'bit', 'bitten', 'biting'],
    bleed: ['bleeds', 'bled', 'bled', 'bleeding'],
    blow: ['blows', 'blew', 'blown', 'blowing'],
    breed: ['breeds', 'bred', 'bred', 'breeding'],
    burst: ['bursts', 'burst', 'burst', 'bursting'],
    cast: ['casts', 'cast', 'cast', 'casting'],
    cling: ['clings', 'clung', 'clung', 'clinging'],
    cost: ['costs', 'cost', 'cost', 'costing'],
    creep: ['creeps', 'crept', 'crept', 'creeping'],
    dig: ['digs', 'dug', 'dug', 'digging'],
    drink: ['drinks', 'drank', 'drunk', 'drinking'],
    feed: ['feeds', 'fed', 'fed', 'feeding'],
    flee: ['flees', 'fled', 'fled', 'fleeing'],
    fling: ['flings', 'flung', 'flung', 'flinging'],
    forbid: ['forbids', 'forbade', 'forbidden', 'forbidding'],
    freeze: ['freezes', 'froze', 'frozen', 'freezing'],
    grind: ['grinds', 'ground', 'ground', 'grinding'],
    hang: ['hangs', 'hung', 'hung', 'hanging'],
    hurt: ['hurts', 'hurt', 'hurt', 'hurting'],
    lay: ['lays', 'laid', 'laid', 'laying'],
    lend: ['lends', 'lent', 'lent', 'lending'],
    let: ['lets', 'let', 'let', 'letting'],
    light: ['lights', 'lit', 'lit', 'lighting'],
    mean: ['means', 'meant', 'meant', 'meaning'],
    mistake: ['mistakes', 'mistook', 'mistaken', 'mistaking'],
    quit: ['quits', 'quit', 'quit', 'quitting'],
    rid: ['rids', 'rid', 'rid', 'ridding'],
    ring: ['rings', 'rang', 'rung', 'ringing'],
    seek: ['seeks', 'sought', 'sought', 'seeking'],
    sew: ['sews', 'sewed', 'sewn', 'sewing'],
    shake: ['shakes', 'shook', 'shaken', 'shaking'],
    shed: ['sheds', 'shed', 'shed', 'shedding'],
    shoot: ['shoots', 'shot', 'shot', 'shooting'],
    shrink: ['shrinks', 'shrank', 'shrunk', 'shrinking'],
    shut: ['shuts', 'shut', 'shut', 'shutting'],
    sink: ['sinks', 'sank', 'sunk', 'sinking'],
    slay: ['slays', 'slew', 'slain', 'slaying'],
    sleep: ['sleeps', 'slept', 'slept', 'sleeping'],
    slide: ['slides', 'slid', 'slid', 'sliding'],
    sling: ['slings', 'slung', 'slung', 'slinging'],
    slit: ['slits', 'slit', 'slit', 'slitting'],
    spin: ['spins', 'spun', 'spun', 'spinning'],
    spit: ['spits', 'spat', 'spat', 'spitting'],
    split: ['splits', 'split', 'split', 'splitting'],
    spread: ['spreads', 'spread', 'spread', 'spreading'],
    spring: ['springs', 'sprang', 'sprung', 'springing'],
    stick: ['sticks', 'stuck', 'stuck', 'sticking'],
    sting: ['stings', 'stung', 'stung', 'stinging'],
    program: ['programs', 'programmed', 'programmed', 'programming'],
    quiz: ['quizzes', 'quizzed', 'quizzed', 'quizzing'],
    stink: ['stinks', 'stank', 'stunk', 'stinking'],
    strike: ['strikes', 'struck', 'struck', 'striking'],
    string: ['strings', 'strung', 'strung', 'stringing'],
    strive: ['strives', 'strove', 'striven', 'striving'],
    swear: ['swears', 'swore', 'sworn', 'swearing'],
    sweep: ['sweeps', 'swept', 'swept', 'sweeping'],
    swing: ['swings', 'swung', 'swung', 'swinging'],
    tear: ['tears', 'tore', 'torn', 'tearing'],
    unclog: ['unclogs', 'unclogged', 'unclogged', 'unclogging'],
    unplug: ['unplugs', 'unplugged', 'unplugged', 'unplugging'],
    swell: ['swells', 'swelled', 'swollen', 'swelling'],
    'wear out': ['wears out', 'wore out', 'worn out', 'wearing out'],
    weave: ['weaves', 'wove', 'woven', 'weaving'],
    weep: ['weeps', 'wept', 'wept', 'weeping'],
    wind: ['winds', 'wound', 'wound', 'winding'],
    withdraw: ['withdraws', 'withdrew', 'withdrawn', 'withdrawing'],
    wring: ['wrings', 'wrung', 'wrung', 'wringing'],
    prefer: ['prefers', 'preferred', 'preferred', 'preferring'],
    regret: ['regrets', 'regretted', 'regretted', 'regretting'],
};

// 단모음+단자음으로 끝나는 '1음절' 단어만 자음 중복 대상으로 본다(과잉 중복 방지).
function needsDoubling(word) {
    if (word.length < 3) return false;
    const last = word[word.length - 1];
    const mid = word[word.length - 2];
    const prev = word[word.length - 3];
    const isVowel = (ch) => 'aeiou'.includes(ch);
    if (isVowel(last) || 'wxy'.includes(last) || !isVowel(mid) || isVowel(prev)) return false;
    return (word.match(/[aeiou]+/g) || []).length === 1;
}

function regularConjugate(base) {
    let thirdPerson;
    if (/(?:s|sh|ch|x|z|o)$/.test(base)) thirdPerson = `${base}es`;
    else if (/[^aeiou]y$/.test(base)) thirdPerson = `${base.slice(0, -1)}ies`;
    else thirdPerson = `${base}s`;

    let past;
    if (/[^aeiou]y$/.test(base)) past = `${base.slice(0, -1)}ied`;
    else if (base.endsWith('e')) past = `${base}d`;
    else if (needsDoubling(base)) past = `${base}${base.slice(-1)}ed`;
    else past = `${base}ed`;

    let ing;
    if (base.endsWith('ie')) ing = `${base.slice(0, -2)}ying`;
    else if (base.endsWith('e') && !base.endsWith('ee') && !base.endsWith('oe')) ing = `${base.slice(0, -1)}ing`;
    else if (needsDoubling(base)) ing = `${base}${base.slice(-1)}ing`;
    else ing = `${base}ing`;

    return [base, thirdPerson, past, past, ing];
}

/** 207개 핵심 동사 + 보조 불규칙표에서 먼저 찾고, 없으면 규칙 변화로 5형태를 생성한다. */
export function conjugateEnglishVerb(rawBase) {
    const base = rawBase.trim().toLowerCase();
    const known = ALL_ENTRIES.find((entry) => entry.b === base);
    if (known) return known.f;
    const irregular = IRREGULAR_FALLBACK_VERBS[base];
    if (irregular) return [base, ...irregular];
    return regularConjugate(base);
}

// 207개 밖이지만 자주 검색되는 동사의 한국어 뜻. 외부 번역기(MyMemory)는 "to celebrate"를
// "축하하기 위해"처럼 목적절로 옮기거나 단어만 주면 엉뚱한 뜻("세상에 알리다")을 주는 일이
// 많아서, 자주 쓰는 동사는 사람이 다듬은 뜻을 먼저 쓴다. 첫 항목(· 앞)이 19패턴 문장 어간이 된다.
export const EXTRA_KO_MEANINGS = {
    celebrate: '축하하다·기념하다', refuse: '거절하다·거부하다', apologize: '사과하다',
    recommend: '추천하다·권하다', encourage: '격려하다·권장하다', negotiate: '협상하다',
    adopt: '채택하다·입양하다', admire: '존경하다·감탄하다', appreciate: '감사하다·진가를 알아보다',
    complain: '불평하다·항의하다', confirm: '확인하다·확정하다', consider: '고려하다',
    convince: '설득하다·확신시키다', criticize: '비판하다', deliver: '배달하다·전달하다',
    deny: '부인하다·거부하다', doubt: '의심하다',
    earn: '벌다·얻다', establish: '설립하다·확립하다', estimate: '추정하다·견적을 내다',
    forgive: '용서하다', hesitate: '망설이다', ignore: '무시하다',
    imagine: '상상하다', improve: '개선하다·나아지다', insist: '고집하다·주장하다',
    invest: '투자하다', invite: '초대하다', mention: '언급하다',
    persuade: '설득하다', postpone: '미루다·연기하다', praise: '칭찬하다',
    predict: '예측하다', protect: '보호하다',
    recover: '회복하다', reduce: '줄이다', regret: '후회하다',
    reject: '거절하다·거부하다', relax: '쉬다·긴장을 풀다', remind: '상기시키다',
    replace: '교체하다·대신하다', resign: '사임하다', respect: '존중하다',
    respond: '응답하다·대응하다', retire: '은퇴하다', satisfy: '만족시키다',
    struggle: '애쓰다·고군분투하다', suggest: '제안하다', surprise: '놀라게 하다',
    survive: '살아남다', tolerate: '참다·용인하다', warn: '경고하다',
    worry: '걱정하다', hire: '고용하다', fire: '해고하다', cancel: '취소하다',
    bake: '굽다', cook: '요리하다', dance: '춤추다', paint: '칠하다·그리다', climb: '오르다·등반하다',
    ski: '스키를 타다', wash: '씻다·빨다', clean: '청소하다', fix: '고치다', travel: '여행하다',
    study: '공부하다', jog: '조깅하다', order: '주문하다', borrow: '빌리다',
    // 주방영어(kitchen-english.html)에서 넘어오는 조리 동사
    peel: '껍질을 벗기다', slice: '얇게 썰다', chop: '썰다·다지다', dice: '깍둑썰기하다',
    mince: '곱게 다지다', grate: '강판에 갈다', bread: '빵가루를 입히다', pour: '붓다',
    mix: '섞다', stir: '휘젓다', whisk: '거품기로 젓다', beat: '세게 젓다·풀다·이기다',
    blend: '블렌더로 갈다·섞다', knead: '반죽하다', spread: '펴 바르다·퍼지다', layer: '층층이 쌓다',
    level: '평평하게 하다', boil: '끓이다', simmer: '약불로 은근히 끓이다', steam: '찌다',
    fry: '튀기다·볶다', 'sauté': '센 불에 살짝 볶다', scramble: '휘저어 익히다·허둥대다', melt: '녹이다·녹다',
    roast: '오븐에 굽다', grill: '그릴에 굽다', broil: '윗불로 굽다', pinch: '꼬집다·한 꼬집 넣다',
    sprinkle: '뿌리다', season: '양념하다·간을 하다', marinate: '양념에 재우다', drain: '물기를 빼다',
    taste: '맛을 보다', dip: '찍다·담그다',
    // 명사로 더 익숙하지만 동사로도 흔히 쓰는 단어. 번역기는 'to water'를 '물에'처럼 명사로 옮기고,
    // 외부 사전은 phone·sign 등에 동사 예문을 주지 않아 희귀 용법과 구별되지 않으므로 직접 정해 둔다.
    water: '물을 주다',
    rain: '비가 오다',
    snow: '눈이 오다',
    thunder: '천둥이 치다',
    rust: '녹슬다',
    email: '이메일을 보내다',
    text: '문자를 보내다',
    phone: '전화하다',
    mail: '우편으로 보내다',
    book: '예약하다',
    dust: '먼지를 털다',
    hammer: '망치로 박다',
    google: '구글로 검색하다',
    photograph: '사진을 찍다',
    film: '촬영하다',
    camp: '캠핑하다',
    park: '주차하다',
    fish: '낚시하다',
    brush: '솔질하다·빗다',
    comb: '빗다',
    iron: '다림질하다',
    vacuum: '진공청소기로 청소하다',
    mop: '대걸레로 닦다',
    ship: '배송하다',
    sail: '항해하다',
    surf: '서핑하다',
    plant: '심다',
    label: '라벨을 붙이다',
    stamp: '도장을 찍다',
    sign: '서명하다',
    name: '이름을 짓다',
    list: '목록으로 적다',
    rate: '평가하다',
    score: '득점하다',
    shop: '쇼핑하다',
    bill: '청구하다',
    cash: '현금으로 바꾸다',
    charge: '충전하다·청구하다',
    hack: '해킹하다',
    code: '코딩하다',
    program: '프로그래밍하다',
    blog: '블로그에 글을 쓰다',
    tweet: '트윗하다',
    zip: '지퍼를 잠그다',
    lock: '잠그다',
    screw: '나사로 고정하다',
    harvest: '수확하다',
    smoke: '담배를 피우다',
    toast: '굽다·건배하다',
    microwave: '전자레인지에 데우다',
    bike: '자전거를 타다',
    race: '경주하다',
    exercise: '운동하다',
    coach: '지도하다',
    train: '훈련하다',
    guide: '안내하다',
    pilot: '조종하다',
    nurse: '간호하다',
    judge: '판단하다·심사하다',
    experience: '경험하다',
    influence: '영향을 주다',
    benefit: '혜택을 보다',
    risk: '위험을 무릅쓰다',
    question: '의문을 품다',
    answer: '대답하다',
    whistle: '휘파람을 불다',
    hum: '흥얼거리다',
    smile: '미소 짓다',
    frown: '얼굴을 찌푸리다',
    cough: '기침하다',
    sneeze: '재채기하다',
    yawn: '하품하다',
    sweat: '땀을 흘리다',
    dream: '꿈꾸다',
    nap: '낮잠 자다',
    scratch: '긁다',
    tape: '테이프로 붙이다',
    glue: '풀로 붙이다',
    picture: '떠올리다·상상하다',
    mirror: '그대로 따라 하다',
    // 상태·손상 영어(damage-english.html)에서 넘어오는 동사
    crack: '금이 가게 하다·깨다',
    chip: '이가 나가게 하다',
    shatter: '산산조각 내다',
    smash: '박살 내다',
    crush: '짓누르다·으스러뜨리다',
    dent: '찌그러뜨리다',
    bend: '구부리다·휘다',
    warp: '뒤틀리다',
    loosen: '느슨하게 하다',
    tear: '찢다',
    rip: '북 찢다',
    puncture: '구멍을 내다·펑크 내다',
    snag: '걸려서 올이 나가게 하다',
    fray: '올이 풀리다·해지다',
    stain: '얼룩지게 하다',
    fade: '색이 바래다',
    wrinkle: '구기다·주름지게 하다',
    crease: '접힌 자국을 내다',
    shrink: '줄어들다',
    bleach: '표백하다',
    'wear out': '닳게 하다·낡다',
    mat: '엉겨 붙다',
    pill: '보풀이 일다',
    tarnish: '변색되다',
    stick: '달라붙다·붙이다',
    clog: '막다',
    leak: '새다',
    mold: '곰팡이가 피다',
    soak: '흠뻑 적시다·담그다',
    // 수리·관리 영어, 증상·병원 영어에서 넘어오는 동사
    measure: '재다·측정하다',
    clamp: '클램프로 고정하다',
    tighten: '조이다',
    drill: '구멍을 뚫다',
    assemble: '조립하다',
    dismantle: '분해하다',
    install: '설치하다',
    unclog: '막힌 것을 뚫다',
    caulk: '틈을 메우다',
    grout: '줄눈을 채우다',
    sand: '사포질하다',
    patch: '때우다',
    wipe: '닦다',
    lubricate: '기름칠하다',
    sharpen: '날을 갈다',
    connect: '연결하다',
    unplug: '플러그를 뽑다',
    inspect: '점검하다',
    shiver: '몸을 떨다',
    swallow: '삼키다',
    rest: '쉬다',
    throb: '욱신거리다',
    faint: '기절하다',
    hurt: '다치게 하다·아프다',
    strain: '무리해서 다치다',
    ache: '쑤시다·아프다',
    blur: '흐려지다',
    gag: '헛구역질하다',
    vomit: '토하다',
    dehydrate: '탈수시키다·건조하다',
    breathe: '숨 쉬다',
    itch: '근질거리다·가렵다',
    bruise: '멍들게 하다',
    sprain: '삐다',
    burn: '태우다·데다',
    fracture: '골절시키다',
    swell: '붓다',
    scan: '촬영하다·스캔하다',
    inject: '주사하다',
    bandage: '붕대를 감다',
    prescribe: '처방하다',
    relieve: '안심시키다·덜어 주다',
    overwhelm: '압도하다',
    resent: '분하게 여기다',
    trust: '믿다·신뢰하다',
    rely: '의지하다',
    welcome: '환영하다·맞이하다',
    handle: '다루다·처리하다',
    rush: '서두르다',
    reward: '보상하다',
    bore: '지루하게 하다',
    trick: '속이다',
    exhaust: '지치게 하다',
    distract: '산만하게 하다·방해하다',
    refresh: '상쾌하게 하다',
    compose: '가다듬다·작곡하다',
    like: '좋아하다',
    waste: '낭비하다',
    prefer: '선호하다·더 좋아하다',
    sleep: '자다',
    skip: '건너뛰다·빠지다',
    step: '물러나다·발을 딛다',
    mind: '꺼리다·신경 쓰다',
    lend: '빌려주다',
    spare: '내주다·아끼다',
    fill: '채우다',
    switch: '바꾸다·교환하다',
    miss: '놓치다·그리워하다',
    match: '맞추다·일치하다',
    overlook: '간과하다·놓치다',
    refund: '환불하다',
    wrap: '포장하다·마무리하다',
    touch: '만지다·건드리다',
    reschedule: '일정을 다시 잡다',
};

// 자주 검색되는 외부 동사에도 내장 동사처럼 영어 완성어(c)와 그와 호응하는 한국어 구절(ck)을 붙인다.
export const EXTRA_EXAMPLES = {
    bake: ['a cake', '케이크를 굽다'], cook: ['dinner for his family', '가족을 위해 저녁을 요리하다'],
    dance: ['at the party', '파티에서 춤추다'], paint: ['the wall', '벽을 칠하다'],
    climb: ['the mountain', '그 산을 오르다'], ski: ['every winter', '겨울마다 스키를 타다'],
    wash: ['the dishes', '설거지하다'], clean: ['his room', '방을 청소하다'],
    fix: ['the printer', '프린터를 고치다'], travel: ['abroad', '해외로 여행하다'],
    study: ['for the exam', '시험공부를 하다'], jog: ['in the park', '공원에서 조깅하다'],
    order: ['a pizza', '피자를 주문하다'], borrow: ['some money', '돈을 좀 빌리다'],
    celebrate: ['his birthday', '생일을 축하하다'], apologize: ['for the delay', '늦어서 사과하다'],
    cancel: ['the meeting', '회의를 취소하다'],
    // 주방영어 조리 동사 — 주방영어 페이지 예문과 같은 장면
    peel: ['the potatoes', '감자 껍질을 벗기다'], slice: ['the onion thinly', '양파를 얇게 썰다'],
    chop: ['the carrots', '당근을 썰다'], dice: ['the tofu', '두부를 깍둑썰기하다'],
    mince: ['the garlic', '마늘을 곱게 다지다'], grate: ['some cheese', '치즈를 강판에 갈다'],
    bread: ['the pork cutlets', '돈가스에 빵가루를 입히다'], pour: ['the milk into the bowl', '우유를 그릇에 붓다'],
    mix: ['the flour and sugar', '밀가루와 설탕을 섞다'], stir: ['the soup slowly', '국을 천천히 젓다'],
    whisk: ['the cream', '크림을 거품기로 젓다'], beat: ['two eggs', '달걀 두 개를 풀다'],
    blend: ['a banana smoothie', '바나나 스무디를 갈다'], knead: ['the dough', '반죽을 치대다'],
    spread: ['butter on the toast', '토스트에 버터를 바르다'], layer: ['the pasta and sauce', '파스타와 소스를 층층이 쌓다'],
    level: ['the flour with a knife', '칼로 밀가루를 평평하게 깎다'], boil: ['the water', '물을 끓이다'],
    simmer: ['the soup', '국을 은근히 끓이다'], steam: ['the dumplings', '만두를 찌다'],
    fry: ['the chicken', '닭고기를 튀기다'], 'sauté': ['the mushrooms', '버섯을 살짝 볶다'],
    scramble: ['the eggs', '달걀을 휘저어 익히다'], melt: ['the chocolate', '초콜릿을 녹이다'],
    roast: ['a whole chicken', '닭을 통째로 굽다'], grill: ['the steak', '스테이크를 굽다'],
    broil: ['the fish', '생선을 굽다'], pinch: ['some salt into the pot', '냄비에 소금을 한 꼬집 넣다'],
    sprinkle: ['sesame seeds on top', '위에 깨를 뿌리다'], season: ['the meat', '고기에 간을 하다'],
    marinate: ['the beef', '소고기를 양념에 재우다'], drain: ['the noodles', '면의 물기를 빼다'],
    taste: ['the sauce', '소스 맛을 보다'], dip: ['the fries in ketchup', '감자튀김을 케첩에 찍다'], hire: ['a new assistant', '새 비서를 고용하다'],
    invite: ['a few friends', '친구 몇 명을 초대하다'], postpone: ['the trip', '여행을 미루다'],
    water: ['the plants', '화분에 물을 주다'],
    rain: ['all day', '하루 종일 비가 오다'],
    snow: ['all night', '밤새 눈이 오다'],
    thunder: ['all night', '밤새 천둥이 치다'],
    email: ['the client', '고객에게 이메일을 보내다'],
    text: ['a friend', '친구에게 문자를 보내다'],
    phone: ['the office', '사무실에 전화하다'],
    mail: ['the package', '소포를 우편으로 보내다'],
    book: ['a table', '자리를 예약하다'],
    dust: ['the shelves', '선반의 먼지를 털다'],
    hammer: ['the nail', '못을 망치로 박다'],
    google: ['the address', '주소를 구글로 검색하다'],
    photograph: ['the building', '건물 사진을 찍다'],
    film: ['the scene', '그 장면을 촬영하다'],
    camp: ['by the lake', '호숫가에서 캠핑하다'],
    park: ['the car', '차를 주차하다'],
    fish: ['in the river', '강에서 낚시하다'],
    brush: ['the dog', '강아지 털을 솔질하다'],
    comb: ['his hair', '머리를 빗다'],
    iron: ['the shirt', '셔츠를 다림질하다'],
    vacuum: ['the living room', '거실을 진공청소기로 청소하다'],
    mop: ['the floor', '바닥을 대걸레로 닦다'],
    ship: ['the order', '주문품을 배송하다'],
    sail: ['to the island', '섬으로 항해하다'],
    surf: ['at the beach', '해변에서 서핑하다'],
    plant: ['a tree', '나무를 심다'],
    label: ['the boxes', '상자에 라벨을 붙이다'],
    stamp: ['the document', '서류에 도장을 찍다'],
    sign: ['the contract', '계약서에 서명하다'],
    name: ['the puppy', '강아지 이름을 짓다'],
    list: ['the items', '항목을 목록으로 적다'],
    rate: ['the movie', '영화를 평가하다'],
    score: ['a goal', '골을 넣다'],
    shop: ['for shoes', '신발을 사러 다니다'],
    bill: ['the customer', '고객에게 청구하다'],
    cash: ['the check', '수표를 현금으로 바꾸다'],
    charge: ['the phone', '휴대폰을 충전하다'],
    hack: ['the system', '시스템을 해킹하다'],
    code: ['the app', '앱을 코딩하다'],
    program: ['the robot', '로봇을 프로그래밍하다'],
    blog: ['about food', '음식에 대해 블로그에 글을 쓰다'],
    tweet: ['the news', '그 소식을 트윗하다'],
    zip: ['the jacket', '재킷 지퍼를 잠그다'],
    lock: ['the door', '문을 잠그다'],
    screw: ['the shelf to the wall', '선반을 벽에 나사로 고정하다'],
    harvest: ['the rice', '벼를 수확하다'],
    smoke: ['outside', '밖에서 담배를 피우다'],
    toast: ['the bread', '빵을 굽다'],
    microwave: ['the soup', '국을 전자레인지에 데우다'],
    bike: ['to work', '자전거를 타고 출근하다'],
    race: ['in the final', '결승에서 경주하다'],
    exercise: ['every morning', '매일 아침 운동하다'],
    coach: ['the team', '팀을 지도하다'],
    train: ['for the marathon', '마라톤을 대비해 훈련하다'],
    guide: ['the visitors', '방문객을 안내하다'],
    pilot: ['the plane', '비행기를 조종하다'],
    nurse: ['the patient', '환자를 간호하다'],
    judge: ['the contest', '대회를 심사하다'],
    experience: ['the same problem', '같은 문제를 경험하다'],
    influence: ['the decision', '결정에 영향을 주다'],
    benefit: ['from the change', '그 변화로 혜택을 보다'],
    risk: ['everything', '모든 것을 걸다'],
    question: ['the decision', '그 결정에 의문을 품다'],
    answer: ['the question', '질문에 대답하다'],
    whistle: ['a tune', '휘파람으로 노래를 불다'],
    hum: ['a song', '노래를 흥얼거리다'],
    smile: ['at the baby', '아기에게 미소 짓다'],
    frown: ['at the news', '그 소식에 얼굴을 찌푸리다'],
    cough: ['all night', '밤새 기침하다'],
    sneeze: ['loudly', '크게 재채기하다'],
    yawn: ['in the meeting', '회의 중에 하품하다'],
    sweat: ['a lot', '땀을 많이 흘리다'],
    dream: ['about the future', '미래를 꿈꾸다'],
    nap: ['on the sofa', '소파에서 낮잠 자다'],
    scratch: ['the car', '차를 긁다'],
    tape: ['the box', '상자를 테이프로 붙이다'],
    glue: ['the pieces together', '조각들을 풀로 붙이다'],
    picture: ['the scene', '그 장면을 떠올리다'],
    mirror: ['his movements', '움직임을 그대로 따라 하다'],
    // 상태·손상 영어(damage-english.html)에서 넘어오는 동사
    crack: ['the glass', '유리컵에 금이 가게 하다'],
    chip: ['the plate', '접시 이가 나가게 하다'],
    shatter: ['the window', '창문을 산산조각 내다'],
    smash: ['the phone', '휴대폰을 박살 내다'],
    crush: ['the box', '상자를 짓누르다'],
    dent: ['the car door', '차 문을 찌그러뜨리다'],
    bend: ['the spoon', '숟가락을 구부리다'],
    loosen: ['the screw', '나사를 느슨하게 하다'],
    tear: ['the paper', '종이를 찢다'],
    rip: ['the envelope', '봉투를 북 찢다'],
    puncture: ['the tire', '타이어에 구멍을 내다'],
    snag: ['the sweater', '스웨터 올이 나가게 하다'],
    stain: ['the shirt', '셔츠를 얼룩지게 하다'],
    wrinkle: ['the dress', '원피스를 구기다'],
    crease: ['the paper', '종이에 접힌 자국을 내다'],
    bleach: ['the towels', '수건을 표백하다'],
    'wear out': ['the shoes', '신발을 닳게 하다'],
    stick: ['to the pan', '프라이팬에 달라붙다'],
    clog: ['the drain', '배수구를 막다'],
    soak: ['the towel', '수건을 흠뻑 적시다'],
    // 수리·관리 영어, 증상·병원 영어에서 넘어오는 동사
    measure: ['the wall', '벽 길이를 재다'],
    clamp: ['the boards', '널빤지를 클램프로 고정하다'],
    tighten: ['the screw', '나사를 조이다'],
    drill: ['a hole', '구멍을 뚫다'],
    assemble: ['the bookshelf', '책장을 조립하다'],
    dismantle: ['the bed', '침대를 분해하다'],
    install: ['the air conditioner', '에어컨을 설치하다'],
    unclog: ['the sink', '막힌 싱크대를 뚫다'],
    caulk: ['the bathtub', '욕조 틈을 메우다'],
    grout: ['the tiles', '타일 줄눈을 채우다'],
    sand: ['the table', '탁자를 사포질하다'],
    patch: ['the hole', '구멍을 때우다'],
    wipe: ['the workbench', '작업대를 닦다'],
    lubricate: ['the hinges', '경첩에 기름칠하다'],
    sharpen: ['the knife', '칼을 갈다'],
    connect: ['the hose', '호스를 연결하다'],
    unplug: ['the toaster', '토스터 플러그를 뽑다'],
    inspect: ['the roof', '지붕을 점검하다'],
    shiver: ['in the cold', '추위에 몸을 떨다'],
    swallow: ['the pill', '알약을 삼키다'],
    rest: ['at home', '집에서 쉬다'],
    faint: ['in the heat', '더위에 기절하다'],
    hurt: ['his back', '허리를 다치다'],
    strain: ['a muscle', '근육을 무리해서 다치다'],
    gag: ['at the smell', '냄새에 헛구역질하다'],
    vomit: ['all night', '밤새 토하다'],
    dehydrate: ['the fruit', '과일을 건조하다'],
    breathe: ['deeply', '깊게 숨 쉬다'],
    itch: ['all day', '하루 종일 근질거리다'],
    bruise: ['his arm', '팔에 멍이 들다'],
    sprain: ['his ankle', '발목을 삐다'],
    burn: ['the toast', '토스트를 태우다'],
    fracture: ['his wrist', '손목이 골절되다'],
    swell: ['up', '부어오르다'],
    scan: ['the document', '문서를 스캔하다'],
    inject: ['the medicine', '약을 주사하다'],
    bandage: ['the wound', '상처에 붕대를 감다'],
    prescribe: ['some medicine', '약을 처방하다'],
    relieve: ['the patient', '환자를 안심시키다'],
    overwhelm: ['the audience', '관객을 압도하다'],
    resent: ['the decision', '그 결정을 분하게 여기다'],
    trust: ['the doctor', '의사를 믿다'],
    rely: ['on the team', '팀에 의지하다'],
    welcome: ['the guests', '손님들을 환영하다'],
    handle: ['the problem', '그 문제를 다루다'],
    rush: ['to work', '서둘러 출근하다'],
    reward: ['the winner', '우승자에게 보상하다'],
    bore: ['the audience', '관객을 지루하게 하다'],
    trick: ['the guard', '경비원을 속이다'],
    exhaust: ['the players', '선수들을 지치게 하다'],
    distract: ['the driver', '운전자를 산만하게 하다'],
    refresh: ['the guests', '손님들을 상쾌하게 하다'],
    compose: ['a song', '노래를 작곡하다'],
    like: ['this song', '이 노래를 좋아하다'],
    waste: ['time', '시간을 낭비하다'],
    prefer: ['tea', '차를 더 좋아하다'],
    sleep: ['well', '잘 자다'],
    skip: ['the meeting', '회의를 건너뛰다'],
    step: ['back', '뒤로 물러나다'],
    mind: ['the noise', '소음을 신경 쓰다'],
    lend: ['her some money', '그녀에게 돈을 빌려주다'],
    spare: ['some time', '시간을 내주다'],
    fill: ['the glass', '잔을 채우다'],
    switch: ['seats', '자리를 바꾸다'],
    miss: ['the bus', '버스를 놓치다'],
    match: ['the colors', '색을 맞추다'],
    overlook: ['the mistake', '실수를 간과하다'],
    refund: ['the money', '돈을 환불하다'],
    wrap: ['the gift', '선물을 포장하다'],
    touch: ['the screen', '화면을 만지다'],
    reschedule: ['the meeting', '회의 일정을 다시 잡다'],
};

// 사람이 주어가 될 수 없는 동사의 주어([한국어, 한국어 주격, 영어]). "He is raining / 그는 비가 오고 있어"를 막는다.
const NON_PERSON_SUBJECTS = {
    rain: ['', '', 'It'], snow: ['', '', 'It'], thunder: ['', '', 'It'],
    rust: ['그것은', '그것이', 'It'],
    warp: ['그것은', '그것이', 'It'],
    fray: ['그것은', '그것이', 'It'],
    fade: ['그것은', '그것이', 'It'],
    shrink: ['그것은', '그것이', 'It'],
    mat: ['그것은', '그것이', 'It'],
    pill: ['그것은', '그것이', 'It'],
    tarnish: ['그것은', '그것이', 'It'],
    stick: ['그것은', '그것이', 'It'],
    leak: ['그것은', '그것이', 'It'],
    mold: ['그것은', '그것이', 'It'],
    throb: ['그것은', '그것이', 'It'],
    ache: ['그것은', '그것이', 'It'],
    blur: ['그것은', '그것이', 'It'],
    itch: ['그것은', '그것이', 'It'],
    swell: ['그것은', '그것이', 'It'],
};

/** 외부 사전 응답(항목 배열)에서 동사 여부와 대표 영영 뜻을 고른다.
 *  - rust·water처럼 어원이 다르면 동사 뜻이 두 번째 항목(data[1])에 따로 오므로 모든 항목을 훑는다.
 *  - 이 사전은 apple("사과처럼 되다")·desk 같은 순수 명사에도 희귀한 동사 뜻을 달아 둔다. 명사가 먼저
 *    나오는 단어는 동사 뜻에 실제 예문이 하나라도 있을 때만 동사로 인정한다. */
export function readDictionaryMeanings(word, entries) {
    const meanings = (Array.isArray(entries) ? entries : []).flatMap((entry) => entry?.meanings || []);
    const verbDefinitions = meanings.filter((m) => m.partOfSpeech === 'verb').flatMap((m) => m.definitions || []);
    const lower = word.trim().toLowerCase();
    const isVerb = Object.hasOwn(EXTRA_KO_MEANINGS, lower)
        || ALL_ENTRIES.some((entry) => entry.b === lower)
        || meanings[0]?.partOfSpeech === 'verb'
        || verbDefinitions.some((d) => d.example);
    const firstText = (definitions) => definitions.find((d) => d.definition)?.definition || '';
    const anyDefinition = firstText(meanings.flatMap((m) => m.definitions || []));
    return { isVerb, englishDef: (isVerb && firstText(verbDefinitions)) || anyDefinition };
}

/** 외부 사전에서 가져온 동사를 16종 변형 엔진에 바로 연결하기 위한 합성 entry.
 *  한국어 뜻을 번역할 방법이 없으므로 '그것을 [영어원형]하다' 틀을 쓴다 — 마지막 음절이
 *  한글 '하'로 끝나 기존 하다-동사 활용 엔진이 그대로, 정확하게 작동한다. */
export function buildExternalEntry(base, koreanMeaning) {
    const lower = base.trim().toLowerCase();
    // 207개(+구동사 7개) 내장 데이터에 이미 있는 동사라면, 외부 번역기가 뭘 돌려줬든
    // 상관없이 직접 다듬어 둔 한국어 뜻을 항상 우선한다(예: try는 "시도해 보기" 같은
    // 번역 결과 대신 내장된 "시도하다·애쓰다"를 그대로 쓴다).
    const known = ALL_ENTRIES.find((entry) => entry.b === lower);
    const curated = EXTRA_KO_MEANINGS[lower];
    const k = known ? known.k
        : curated || (koreanMeaning && koreanMeaning.trim() ? koreanMeaning.trim() : `${lower}하다`);
    // 목적어('그것을'/'it')를 억지로 붙이지 않는다 — 모든 동사가 자동사/타동사인지
    // 알 수 없으므로, 어떤 동사에도 안전한 '주어+동사'만으로 16가지 패턴을 조립한다.
    const [c, ck] = known ? [known.c, known.ck] : (EXTRA_EXAMPLES[lower] || ['', undefined]);
    const subject = NON_PERSON_SUBJECTS[lower];
    return { b: lower, f: conjugateEnglishVerb(lower), k, c, ...(ck ? { ck } : {}), ...(subject ? { subject } : {}) };
}
