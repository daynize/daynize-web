// '증상·병원 영어' — 5개 카테고리 × 6개 = 30개 표현. 항목 형식은 repair-english-data.mjs와 같다.
// note: '<' 그 동사에서 나온 말, '연관 동사' 뜻이 이어지는 동사, '동사로도' 형태가 같은 동사, '과거형' 동작 동사.
const REL = '연관 동사';
const SAME = '동사로도';
const PAST = '과거형';
export const MEDICAL_GROUPS = [
    {
        id: 'cold', theme: 'tear', title: '열·감기·컨디션', en: 'Fever & Cold',
        items: [
            { w: 'fever', k: '열', note: REL, base: 'sweat', baseKo: '땀을 흘리다', ko: '열이 나요.', en: 'I have a fever.', p: 'f와 v 모두 윗니로 아랫입술을 살짝 물고 "피버r"로 말해요.', n: '체온이 올랐을 때 써요. 열이 펄펄 나면 a high fever라고 해요.' },
            { w: 'chills', k: '오한', note: REL, base: 'shiver', baseKo: '몸을 떨다', ko: '오한이 들어요.', en: 'I have chills.', p: '끝의 s는 [z]라 "칠즈"로 말해요.', n: '몸이 으슬으슬 떨리는 증상이에요. 보통 복수형으로 써요.' },
            { w: 'cough', k: '기침', note: SAME, base: 'cough', baseKo: '기침하다', ko: '기침이 심해요.', en: 'I have a bad cough.', p: '끝의 gh가 [f] 소리라 "커프/코프"처럼 말해요.', n: '마른기침은 a dry cough라고 해요.' },
            { w: 'sore throat', k: '목 아픔', note: REL, base: 'swallow', baseKo: '삼키다', ko: '목이 아파요.', en: 'I have a sore throat.', p: 'th는 혀끝을 살짝 물고 "쏘어r 쓰롯"처럼 말해요.', n: '목 안쪽이 따가운 증상이에요. 목덜미가 아프면 my neck hurts예요.' },
            { w: 'runny nose', k: '콧물', note: REL, base: 'sneeze', baseKo: '재채기하다', ko: '콧물이 나요.', en: 'I have a runny nose.', p: '"러니 노우즈"로, 끝소리는 [z]예요.', n: '코가 막혔을 때는 a stuffy nose라고 해요.' },
            { w: 'fatigue', k: '피로', note: REL, base: 'rest', baseKo: '쉬다', ko: '피로가 가시질 않아요.', en: "The fatigue won't go away.", p: '뒤에 힘을 줘 "퍼티-그"로 말해요.', n: '쉬어도 풀리지 않는 심한 피로예요. 가볍게 피곤할 때는 tired를 써요.' },
        ],
    },
    {
        id: 'pain', theme: 'bend', title: '통증·어지럼·시야', en: 'Pain, Dizziness & Vision',
        items: [
            { w: 'headache', k: '두통', note: REL, base: 'throb', baseKo: '욱신거리다', ko: '머리가 심하게 아파요.', en: 'I have a bad headache.', p: 'ch가 [k] 소리라 "헤데이크"처럼 이어 말해요.', n: '-ache를 붙이면 stomachache, toothache처럼 아픈 곳을 말할 수 있어요.' },
            { w: 'dizziness', k: '어지럼증', note: REL, base: 'faint', baseKo: '기절하다', ko: '어지럼증이 자꾸 생겨요.', en: 'The dizziness keeps coming back.', p: '앞에 힘을 줘 "디지니스"로 말해요.', n: '지금 어지러우면 I feel dizzy라고 하면 돼요.' },
            { w: 'chest pain', k: '가슴 통증', note: REL, base: 'hurt', baseKo: '아프다', ko: '가슴에 통증이 있어요.', en: 'I have chest pain.', p: 't를 거의 소리 내지 않고 "체슷 페인"처럼 말해요.', n: '가슴이 조이는 느낌이면 My chest feels tight라고 해요.' },
            { w: 'back pain', k: '허리 통증', note: REL, base: 'strain', baseKo: '무리해서 다치다', ko: '허리 통증이 심해요.', en: 'I have bad back pain.', p: 'ck는 터뜨리지 않고 "백 페인"으로 이어 말해요.', n: '허리는 waist가 아니라 back이에요. 허리 아래쪽은 lower back이라고 해요.' },
            { w: 'body ache', k: '몸살', note: '<', base: 'ache', baseKo: '쑤시다', ko: '온몸이 쑤셔요.', en: 'I have body aches.', p: 'ch가 [k] 소리라 "바디 에이크스"로 말해요.', n: '감기몸살처럼 온몸이 쑤실 때 보통 복수형 aches로 써요.' },
            { w: 'blurred vision', k: '흐릿한 시야', note: '<', base: 'blur', baseKo: '흐려지다', ko: '눈앞이 흐릿하게 보여요.', en: 'I have blurred vision.', p: 'v는 아랫입술을 물고, "블러r드 비전"의 s는 [ʒ]예요.', n: '초점이 안 맞아 뿌옇게 보이는 증상이에요. blurry vision이라고도 해요.' },
        ],
    },
    {
        id: 'stomach', theme: 'crack', title: '소화기·알레르기·호흡', en: 'Stomach, Allergy & Breathing',
        items: [
            { w: 'nausea', k: '메스꺼움', note: REL, base: 'gag', baseKo: '헛구역질하다', ko: '메스꺼움이 점점 심해져요.', en: 'The nausea is getting worse.', p: '앞에 힘을 줘 "노지아"처럼 말해요.', n: '토할 것 같은 느낌이에요. I feel nauseous라고도 해요.' },
            { w: 'vomiting', k: '구토', note: '<', base: 'vomit', baseKo: '토하다', ko: '어젯밤부터 계속 토해요.', en: "I've been vomiting since last night.", p: '앞에 힘을 줘 "바미팅"처럼 말해요.', n: '병원에서 쓰는 말이에요. 편하게는 throwing up이라고 해요.' },
            { w: 'diarrhea', k: '설사', note: REL, base: 'dehydrate', baseKo: '탈수시키다', ko: '설사를 해요.', en: 'I have diarrhea.', p: '가운데 힘을 줘 "다이어리-아"로 말해요.', n: '셀 수 없는 말이라 앞에 a를 붙이지 않아요.' },
            { w: 'loss of appetite', k: '식욕 부진', note: '<', base: 'lose', baseKo: '잃다', ko: '입맛이 없어요.', en: 'I have a loss of appetite.', p: 'of를 앞뒤로 이어 "로쏘 배퍼타이트"처럼 말해요.', n: '편하게는 I don\'t feel like eating이라고 해요.' },
            { w: 'shortness of breath', k: '숨참', note: REL, base: 'breathe', baseKo: '숨 쉬다', ko: '숨이 차요.', en: 'I have shortness of breath.', p: 'breath의 끝은 혀끝을 무는 [θ] 소리예요.', n: 'breath는 숨(명사), breathe는 숨 쉬다(동사)라 소리도 달라요.' },
            { w: 'itching', k: '가려움', note: '<', base: 'itch', baseKo: '가렵다', ko: '가려움이 멈추질 않아요.', en: "The itching won't stop.", p: '앞에 힘을 줘 "이칭"으로 말해요.', n: '지금 가려운 곳을 말할 때는 My arm is itchy라고 해요.' },
        ],
    },
    {
        id: 'injury', theme: 'stain', title: '일상 부상·외상', en: 'Everyday Injuries',
        items: [
            { w: 'bruise', k: '멍', note: SAME, base: 'bruise', baseKo: '멍들게 하다', ko: '팔에 멍이 들었어요.', en: 'I have a bruise on my arm.', p: 'ui가 [u:] 소리라 "브루-즈"로 말해요.', n: '부딪혀서 피부가 퍼렇게 된 상태예요.' },
            { w: 'cut', k: '베인 상처', note: SAME, base: 'cut', baseKo: '베다', ko: '손가락을 베였어요.', en: 'I have a cut on my finger.', p: 'cut on을 이어 "커론"처럼 말해요.', n: '칼이나 종이에 베인 상처예요. 긁힌 상처는 scratch라고 해요.' },
            { w: 'sprain', k: '삠·염좌', note: SAME, base: 'sprain', baseKo: '삐다', ko: '발목을 삐었어요.', en: 'I sprained my ankle.', p: '-ed가 [d]로 약하게 끝나 "스프레인드"처럼 들려요.', n: '관절을 접질린 부상이에요. 근육을 무리하게 쓴 것은 strain이에요.' },
            { w: 'burn', k: '화상', note: SAME, base: 'burn', baseKo: '데다·태우다', ko: '손을 데었어요.', en: 'I have a burn on my hand.', p: 'r을 살려 "버r언"을 한 음절로 말해요.', n: '불이나 뜨거운 물에 덴 상처예요. 햇볕에 탄 것은 sunburn이에요.' },
            { w: 'fracture', k: '골절', note: SAME, base: 'fracture', baseKo: '골절시키다', ko: '손목이 골절됐어요.', en: 'I have a fracture in my wrist.', p: '앞에 힘을 줘 "프랙처r"로 말해요.', n: '병원에서 쓰는 말이에요. 편하게는 I broke my wrist라고 해요.' },
            { w: 'swelling', k: '부기', note: '<', base: 'swell', baseKo: '붓다', ko: '부기가 가라앉질 않아요.', en: "The swelling won't go down.", p: '앞에 힘을 줘 "스웰링"으로 말해요.', n: '부은 곳을 말할 때는 My ankle is swollen이라고 해요.' },
        ],
    },
    {
        id: 'care', theme: 'worn', title: '진료·처치·처방', en: 'Checkup & Treatment',
        items: [
            { w: 'measure', k: '재다', note: PAST, baseText: 'measured', base: 'measure', ko: '혈압을 재 드릴게요.', en: "I'll measure your blood pressure.", p: '가운데 s가 부드러운 [ʒ] 소리라 "메저r"처럼 말해요.', n: '의료진이 하는 말이에요. 편하게는 take your blood pressure라고도 해요.' },
            { w: 'scan', k: '촬영하다', note: PAST, baseText: 'scanned', base: 'scan', ko: '무릎을 촬영해 봐야 해요.', en: 'We need to scan your knee.', p: '"스캔"을 한 음절로 짧게 말해요.', n: 'CT나 MRI로 몸속을 찍는 것이에요. 엑스레이는 take an X-ray라고 해요.' },
            { w: 'draw blood', k: '피를 뽑다', note: PAST, baseText: 'drew blood', base: 'draw', ko: '피를 좀 뽑을게요.', en: "I'm going to draw blood.", p: 'blood의 oo는 [ʌ]라 "쥬로 블러드"처럼 말해요.', n: '검사하려고 채혈할 때 쓰는 말이에요. 여기서 draw는 뽑아낸다는 뜻이에요.' },
            { w: 'inject', k: '주사하다', note: PAST, baseText: 'injected', base: 'inject', ko: '약을 팔에 주사할게요.', en: "I'll inject the medicine into your arm.", p: '뒤에 힘을 줘 "인젝트"로 말해요.', n: '편하게 "주사 맞다"는 get a shot이라고 해요.' },
            { w: 'bandage', k: '붕대를 감다', note: PAST, baseText: 'bandaged', base: 'bandage', ko: '상처에 붕대를 감아 드릴게요.', en: "I'll bandage the wound.", p: '앞에 힘을 줘 "밴디지"로 말해요.', n: '명사로는 붕대예요. 작은 반창고는 미국에서 Band-Aid라고 해요.' },
            { w: 'prescribe', k: '처방하다', note: PAST, baseText: 'prescribed', base: 'prescribe', ko: '약을 처방해 드릴게요.', en: "I'll prescribe some medicine.", p: '뒤에 힘을 줘 "프리스크라이브"로 말해요.', n: '처방전은 prescription이에요. 약국에 가져가는 종이를 말해요.' },
        ],
    },
];
for (const item of MEDICAL_GROUPS.flatMap((group) => group.items)) item.baseText ??= item.base;
