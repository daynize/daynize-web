// '상태·손상 영어' — 6개 카테고리 × 6개 = 36개 상태 표현.
// w 상태 표현, k 한국어 뜻, base/baseKo 연결 동사, dict 동사활용사전에서 찾을 동사(생략하면 base),
// rel: true 는 그 동사에서 나온 말이 아니라 뜻이 이어지는 '연관 동사'(loose·full of holes·soggy),
// ko/en 생활 문장, p 발음 안내, n 비슷한 표현과의 차이(퀴즈 카드 뒷면).
export const DAMAGE_GROUPS = [
    {
        id: 'crack', title: '깨짐·부서짐', en: 'Cracked & Broken',
        items: [
            { w: 'cracked', k: '금이 간', base: 'crack', baseKo: '금이 가다', ko: '컵에 금이 갔어요.', en: 'The cup is cracked.', p: '-ed가 [t]로 짧게 끝나 "크랙트"처럼 들려요.', n: '조각나지는 않고 금만 간 상태예요.' },
            { w: 'chipped', k: '이가 나간', base: 'chip', baseKo: '이가 나가다', ko: '접시 이가 나갔어요.', en: 'The plate is chipped.', p: '-ed가 [t]로 짧게 끝나 "칩트"처럼 들려요.', n: '가장자리에서 작은 조각만 떨어져 나간 상태예요.' },
            { w: 'shattered', k: '산산조각 난', base: 'shatter', baseKo: '산산조각 나다', ko: '창문이 산산조각 났어요.', en: 'The window is shattered.', p: '가운데 tt가 부드러워져 "섀러드"처럼 들려요.', n: '유리처럼 수많은 조각으로 깨진 상태예요.' },
            { w: 'smashed', k: '박살 난', base: 'smash', baseKo: '박살 내다', ko: '휴대폰 화면이 박살 났어요.', en: 'My phone screen is smashed.', p: '-ed가 [t]로 짧게 끝나 "스매쉬트"처럼 들려요.', n: '센 충격을 받아 심하게 부서진 느낌이에요.' },
            { w: 'broken', k: '부러진·고장 난', base: 'break', baseKo: '부러지다·고장 나다', ko: '의자 다리가 부러졌어요.', en: 'The chair leg is broken.', p: '앞의 "브로우"에 힘을 주고 -ken은 "큰"으로 약하게 말해요.', n: '부러진 것, 깨진 것, 고장 난 것에 두루 쓰는 가장 넓은 말이에요.' },
            { w: 'crushed', k: '짓눌린', base: 'crush', baseKo: '짓누르다', ko: '상자가 완전히 짓눌렸어요.', en: 'The box is crushed.', p: '-ed가 [t]로 짧게 끝나 "크러쉬트"처럼 들려요.', n: '위나 옆에서 눌려 모양이 무너진 상태예요.' },
        ],
    },
    {
        id: 'bend', title: '찌그러짐·휘어짐·긁힘', en: 'Dented, Bent & Scratched',
        items: [
            { w: 'dented', k: '찌그러진', base: 'dent', baseKo: '찌그러뜨리다', ko: '캔이 찌그러졌어요.', en: 'The can is dented.', p: 't 뒤의 -ed는 한 음절이 더 생겨 "덴티드"로 말해요.', n: '부딪혀서 표면이 움푹 들어간 상태예요.' },
            { w: 'bent', k: '휘어진', base: 'bend', baseKo: '휘다·구부리다', ko: '숟가락이 휘었어요.', en: 'The spoon is bent.', p: '끝의 t는 터뜨리지 않고 "벤트"를 짧게 끊어요.', n: '곧아야 할 것이 구부러진 상태예요.' },
            { w: 'scratched', k: '긁힌', base: 'scratch', baseKo: '긁다', ko: '안경알에 흠집이 났어요.', en: 'My glasses are scratched.', p: '-ed가 [t]로 짧게 끝나 "스크래치트"처럼 들려요.', n: '표면에 긁힌 줄이 남은 상태예요.' },
            { w: 'rusty', k: '녹슨', base: 'rust', baseKo: '녹슬다', ko: '자물쇠가 녹슬었어요.', en: 'The lock is rusty.', p: '앞에 힘을 줘 "러스티"로 말해요.', n: '쇠붙이에 붉은 녹이 생긴 상태예요. 오래 안 써서 무뎌진 실력에도 써요.' },
            { w: 'warped', k: '뒤틀린', base: 'warp', baseKo: '뒤틀리다', ko: '나무 도마가 뒤틀렸어요.', en: 'The cutting board is warped.', p: '-ed가 [t]로 짧게 끝나 "워r프트"처럼 들려요.', n: '열이나 습기 때문에 판판하던 면이 뒤틀린 상태예요.' },
            { w: 'loose', k: '헐거운', base: 'loosen', baseKo: '느슨하게 하다', rel: true, ko: '나사가 헐거워졌어요.', en: 'The screw is loose.', p: '끝이 [s]라서 "루스"예요. lose(루즈)와 구별해요.', n: '꽉 조여 있어야 할 것이 흔들리는 상태예요.' },
        ],
    },
    {
        id: 'tear', title: '구멍·찢어짐·올 풀림', en: 'Torn, Holed & Frayed',
        items: [
            { w: 'torn', k: '찢어진', base: 'tear', baseKo: '찢다', ko: '책장이 찢어졌어요.', en: 'The page is torn.', p: 'r을 살려 "토언"을 한 음절로 말해요.', n: '종이나 천이 찢어진 상태를 두루 말해요.' },
            { w: 'ripped', k: '북 찢어진', base: 'rip', baseKo: '북 찢다', ko: '바지가 북 찢어졌어요.', en: 'My pants are ripped.', p: '-ed가 [t]로 짧게 끝나 "립트"처럼 들려요.', n: 'torn보다 한 번에 세게 찢어진 느낌이 강해요.' },
            { w: 'punctured', k: '펑크 난', base: 'puncture', baseKo: '구멍을 내다', ko: '타이어에 펑크가 났어요.', en: 'The tire is punctured.', p: '앞에 힘을 줘 "펑크처r드"로 말해요.', n: '뾰족한 것에 찔려 작은 구멍이 난 상태예요.' },
            { w: 'snagged', k: '걸려서 올이 나간', base: 'snag', baseKo: '걸려서 올이 나가게 하다', ko: '스웨터 올이 걸려서 나갔어요.', en: 'My sweater is snagged.', p: '-ed가 [d]로 약하게 끝나 "스내그드"처럼 들려요.', n: '뾰족한 데 걸려 실 한 가닥이 튀어나온 상태예요.' },
            { w: 'frayed', k: '올이 풀린·해진', base: 'fray', baseKo: '올이 풀리다', ko: '밧줄 끝이 해졌어요.', en: 'The rope is frayed.', p: '-ed가 [d]로 약하게 끝나 "프레이드"처럼 들려요.', n: '닳아서 끝부분의 실이 풀려 나온 상태예요.' },
            { w: 'full of holes', k: '구멍투성이인', base: 'wear out', baseKo: '닳게 하다', rel: true, ko: '양말이 구멍투성이예요.', en: 'My socks are full of holes.', p: 'full과 of를 이어 "풀러브 호울즈"처럼 말해요.', n: '구멍이 여러 개 난 상태예요. 하나면 have a hole이라고 해요.' },
        ],
    },
    {
        id: 'stain', title: '얼룩·색 바램·구겨짐', en: 'Stained, Faded & Wrinkled',
        items: [
            { w: 'stained', k: '얼룩진', base: 'stain', baseKo: '얼룩지게 하다', ko: '셔츠에 얼룩이 졌어요.', en: 'The shirt is stained.', p: '-ed가 [d]로 약하게 끝나 "스테인드"처럼 들려요.', n: '커피나 잉크가 배어 잘 안 지워지는 상태예요.' },
            { w: 'faded', k: '색이 바랜', base: 'fade', baseKo: '색이 바래다', ko: '청바지 색이 바랬어요.', en: 'My jeans are faded.', p: 'd 뒤의 -ed는 한 음절이 더 생겨 "페이디드"로 말해요.', n: '햇빛이나 세탁 때문에 색이 서서히 옅어진 상태예요.' },
            { w: 'wrinkled', k: '쭈글쭈글 구겨진', base: 'wrinkle', baseKo: '구기다', ko: '원피스가 쭈글쭈글 구겨졌어요.', en: 'My dress is wrinkled.', p: 'w는 소리 내지 않고 "링클드"로 말해요.', n: '천 여기저기에 잔주름이 진 상태예요.' },
            { w: 'creased', k: '접힌 자국이 난', base: 'crease', baseKo: '접힌 자국을 내다', ko: '종이에 접힌 자국이 났어요.', en: 'The paper is creased.', p: '-ed가 [t]로 짧게 끝나 "크리스트"처럼 들려요.', n: '접혔던 자리를 따라 선이 남은 상태예요.' },
            { w: 'shrunk', k: '줄어든', base: 'shrink', baseKo: '줄어들다', ko: '스웨터가 줄어들었어요.', en: 'My sweater has shrunk.', p: 'shr를 한 번에 이어 "슈렁크"로 말해요.', n: '옷이 줄었을 때는 is보다 has shrunk가 자연스러워요.' },
            { w: 'bleached', k: '하얗게 탈색된', base: 'bleach', baseKo: '표백하다', ko: '수건이 하얗게 탈색됐어요.', en: 'The towel is bleached.', p: '-ed가 [t]로 짧게 끝나 "블리치트"처럼 들려요.', n: '표백제나 강한 햇빛에 색이 빠진 상태예요.' },
        ],
    },
    {
        id: 'worn', title: '낡음·보풀·변색', en: 'Worn, Pilled & Tarnished',
        items: [
            { w: 'worn out', k: '다 닳은', base: 'wear out', baseKo: '닳게 하다', ko: '신발이 다 닳았어요.', en: 'My shoes are worn out.', p: 'n과 out을 이어 "워r나웃"처럼 말해요.', n: '오래 써서 더는 쓰기 어려운 상태예요. 사람이 녹초가 됐을 때도 써요.' },
            { w: 'matted', k: '엉겨 붙은', base: 'mat', baseKo: '엉겨 붙다', ko: '강아지 털이 엉겨 붙었어요.', en: "The dog's fur is matted.", p: 't 뒤의 -ed는 한 음절이 더 생겨 "매리드"처럼 들려요.', n: '털이나 머리카락이 뭉쳐 빗기 힘든 상태예요.' },
            { w: 'pilled', k: '보풀이 인', base: 'pill', baseKo: '보풀이 일다', ko: '가디건에 보풀이 일었어요.', en: 'My cardigan is pilled.', p: '-ed가 [d]로 약하게 끝나 "필드"처럼 들려요.', n: '니트 표면에 작은 털뭉치가 생긴 상태예요.' },
            { w: 'peeling', k: '벗겨지고 있는', base: 'peel', baseKo: '벗겨지다·벗기다', ko: '벽 페인트가 벗겨지고 있어요.', en: 'The paint is peeling.', p: '"피일링"처럼 앞을 길게 말해요.', n: '페인트나 벽지, 피부가 얇게 일어나는 상태예요.' },
            { w: 'tarnished', k: '까맣게 변색된', base: 'tarnish', baseKo: '변색되다', ko: '은반지가 까맣게 변색됐어요.', en: 'The silver ring is tarnished.', p: '-ed가 [t]로 짧게 끝나 "타r니쉬트"처럼 들려요.', n: '은이나 놋쇠가 윤기를 잃은 상태예요. 붉은 녹은 rusty예요.' },
            { w: 'drained', k: '방전된', base: 'drain', baseKo: '다 빠져나가게 하다', ko: '배터리가 다 방전됐어요.', en: 'The battery is drained.', p: '-ed가 [d]로 약하게 끝나 "드레인드"처럼 들려요.', n: '남은 힘이 다 빠진 상태예요. 기운이 다 빠진 사람에게도 써요.' },
        ],
    },
    {
        id: 'dirty', title: '오염·물샘·막힘', en: 'Sticky, Leaking & Clogged',
        items: [
            { w: 'sticky', k: '끈적거리는', base: 'stick', baseKo: '달라붙다', ko: '식탁이 끈적거려요.', en: 'The table is sticky.', p: '앞에 힘을 줘 "스띠키"처럼 말해요.', n: '주스나 시럽이 묻어 손이 들러붙는 상태예요.' },
            { w: 'clogged', k: '막힌', base: 'clog', baseKo: '막다', ko: '배수구가 막혔어요.', en: 'The drain is clogged.', p: '-ed가 [d]로 약하게 끝나 "클로그드"처럼 들려요.', n: '찌꺼기가 쌓여 물이 안 내려가는 상태예요.' },
            { w: 'leaking', k: '물이 새는', base: 'leak', baseKo: '새다', ko: '수도꼭지에서 물이 새요.', en: 'The faucet is leaking.', p: '"리이킹"처럼 앞을 길게 말해요.', n: '지금도 물이나 가스가 새고 있는 상태예요.' },
            { w: 'moldy', k: '곰팡이가 핀', base: 'mold', baseKo: '곰팡이가 피다', ko: '빵에 곰팡이가 폈어요.', en: 'The bread is moldy.', p: '앞에 힘을 줘 "모울디"로 말해요.', n: '음식이나 벽에 곰팡이가 생긴 상태예요.' },
            { w: 'dusty', k: '먼지가 쌓인', base: 'dust', baseKo: '먼지를 털다', ko: '선반에 먼지가 쌓였어요.', en: 'The shelf is dusty.', p: '앞에 힘을 줘 "더스티"로 말해요.', n: '먼지가 뽀얗게 앉은 상태예요. 동사 dust는 반대로 먼지를 턴다는 뜻이에요.' },
            { w: 'soggy', k: '눅눅해진', base: 'soak', baseKo: '흠뻑 적시다', rel: true, ko: '시리얼이 눅눅해졌어요.', en: 'The cereal is soggy.', p: '앞에 힘을 줘 "싸기"처럼 말해요.', n: '물기를 먹어 흐물흐물해진 상태예요.' },
        ],
    },
];

export const DAMAGE_ITEMS = DAMAGE_GROUPS.flatMap((group) => group.items);
