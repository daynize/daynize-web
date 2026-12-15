// '수리·관리 영어' — 4개 카테고리 × 6개 = 24개 동작 동사.
// w 표현, k 한국어 뜻, base 사전 연결 동사, note/baseText 카드의 동사 줄, ko/en 생활 문장,
// p 발음 안내, n 비슷한 표현과의 차이, fuzzy 음성 인식이 자주 잘못 적는 단어.
export const REPAIR_GROUPS = [
    {
        id: 'measure', theme: 'crack', title: '측정·절단·고정', en: 'Measure, Cut & Fix',
        items: [
            { w: 'measure', k: '재다', past: 'measured', ko: '벽 길이부터 재세요.', en: 'Measure the wall first.', p: '가운데 s가 부드러운 [ʒ] 소리라 "메저r"처럼 말해요.', n: '자르거나 사기 전에 길이와 치수를 재는 동작이에요.' },
            { w: 'cut', k: '자르다', past: 'cut', ko: '널빤지를 반으로 자르세요.', en: 'Cut the board in half.', p: '끝의 t는 터뜨리지 않고 "컷"으로 짧게 끊어요.', n: '톱이든 칼이든 자르는 동작에 두루 쓰고, 과거형도 cut이에요.' },
            { w: 'level', k: '수평을 맞추다', past: 'leveled', ko: '선반 수평을 맞추세요.', en: 'Level the shelf.', p: '앞에 힘을 줘 "레벌"로 말해요.', n: '기울지 않게 맞추는 동작이에요. 수평계도 level이라고 해요.' },
            { w: 'clamp', k: '클램프로 고정하다', past: 'clamped', ko: '두 조각을 클램프로 고정하세요.', en: 'Clamp the two pieces together.', p: '끝의 p는 입술만 닫아 "클램프"를 한 음절로 말해요.', n: '접착제가 마를 때까지 조임쇠로 꽉 물려 두는 동작이에요.' },
            { w: 'tighten', k: '조이다', past: 'tightened', ko: '나사를 꽉 조이세요.', en: 'Tighten the screw.', p: 'gh는 소리 내지 않고 "타이튼"으로 말해요.', n: '헐거운 것을 단단하게 조이는 동작이에요. 반대말은 loosen이에요.' },
            { w: 'loosen', k: '느슨하게 풀다', past: 'loosened', ko: '볼트를 살짝 푸세요.', en: 'Loosen the bolt.', p: 's가 [s] 소리라 "루슨"으로 말해요.', n: '완전히 빼는 것이 아니라 느슨하게 푸는 동작이에요.' },
        ],
    },
    {
        id: 'build', theme: 'bend', title: '구멍·조립·분해', en: 'Drill, Build & Take Apart',
        items: [
            { w: 'drill', k: '구멍을 뚫다', past: 'drilled', ko: '벽에 구멍을 뚫으세요.', en: 'Drill a hole in the wall.', p: 'dr을 이어 "쥬릴"처럼 말해요.', n: '전동 드릴로 구멍을 내는 동작이에요.' },
            { w: 'assemble', k: '조립하다', past: 'assembled', ko: '책장을 조립했어요.', en: 'I assembled the bookshelf.', p: '가운데 sem에 힘을 줘 "어셈블"로 말해요.', n: '부품을 맞춰 하나로 완성하는 동작이에요. 편하게는 put together라고 해요.' },
            { w: 'dismantle', k: '분해하다', past: 'dismantled', ko: '침대를 분해해야 해요.', en: 'We need to dismantle the bed.', p: '가운데 man에 힘을 줘 "디스맨틀"로 말해요.', n: '큰 물건을 부품으로 나누는 동작이에요. 편하게는 take apart라고 해요.' },
            { w: 'install', k: '설치하다', past: 'installed', ko: '에어컨을 새로 설치했어요.', en: 'We installed a new air conditioner.', p: '뒤에 힘을 줘 "인스톨"로 말해요.', n: '기기를 제자리에 달아 쓸 수 있게 하는 동작이에요. 앱 설치에도 써요.' },
            { w: 'replace', k: '교체하다', past: 'replaced', ko: '전구를 교체해야 해요.', en: 'I need to replace the light bulb.', p: '뒤에 힘을 줘 "리플레이스"로 말해요.', n: '고치는 것이 아니라 새것으로 바꾸는 동작이에요.' },
            { w: 'unclog', k: '막힌 것을 뚫다', past: 'unclogged', ko: '막힌 싱크대를 뚫어야 해요.', en: 'I need to unclog the sink.', p: '뒤에 힘을 줘 "언클로그"로 말해요.', n: '막히게 하는 clog의 반대 동작이에요.' },
        ],
    },
    {
        id: 'finish', theme: 'tear', title: '틈새·도색·연마', en: 'Seal, Paint & Sand',
        items: [
            { w: 'caulk', k: '실리콘으로 틈을 메우다', past: 'caulked', fuzzy: true, ko: '욕조 틈을 실리콘으로 메우세요.', en: 'Caulk the gap around the bathtub.', p: 'l은 소리 내지 않고 "코오크"처럼 말해요.', n: '물이 새지 않게 이음매를 말랑한 실리콘으로 막는 동작이에요.' },
            { w: 'grout', k: '줄눈을 채우다', past: 'grouted', ko: '타일 줄눈을 채우세요.', en: 'Grout the tiles.', p: '"그라우트"를 한 음절로 말하고 끝의 t는 짧게 끊어요.', n: '타일과 타일 사이를 시멘트 같은 재료로 메우는 동작이에요.' },
            { w: 'paint', k: '페인트칠하다', past: 'painted', ko: '문을 흰색으로 칠했어요.', en: 'I painted the door white.', p: 't 뒤의 -ed는 한 음절이 더 생겨 "페인티드"로 말해요.', n: 'paint 다음에 칠할 곳, 그다음에 색을 붙여 말해요.' },
            { w: 'sand', k: '사포질하다', past: 'sanded', ko: '탁자가 매끈해질 때까지 사포질하세요.', en: 'Sand the table until it’s smooth.', p: '끝의 d는 약하게 "샌드"로 말하고 the로 바로 넘어가요.', n: '명사로는 모래지만, 동사로는 표면을 매끈하게 가는 동작이에요.' },
            { w: 'patch', k: '때우다', past: 'patched', ko: '벽에 난 구멍을 때웠어요.', en: 'I patched the hole in the wall.', p: '-ed가 [t]로 짧게 끝나 "패치트"처럼 들려요.', n: '구멍이나 해진 곳에 무언가를 덧대거나 채우는 동작이에요.' },
            { w: 'wipe down', k: '싹 닦아 내다', past: 'wiped down', base: 'wipe', ko: '작업대를 싹 닦으세요.', en: 'Wipe down the workbench.', p: '두 단어를 붙이고 down에 힘을 줘 "와입 다운"으로 말해요.', n: '얼룩 한 군데가 아니라 표면 전체를 닦는 느낌이에요.' },
        ],
    },
    {
        id: 'care', theme: 'stain', title: '윤활·날세우기·점검', en: 'Oil, Sharpen & Check',
        items: [
            { w: 'lubricate', k: '기름칠하다', past: 'lubricated', ko: '경첩에 기름칠하세요.', en: 'Lubricate the hinges.', p: '앞에 힘을 줘 "루브리케이트"로 말해요.', n: '뻑뻑한 부분이 잘 움직이게 하는 동작이에요. 편하게는 oil이라고도 해요.' },
            { w: 'sharpen', k: '날을 갈다', past: 'sharpened', ko: '칼을 갈아야 해요.', en: 'I need to sharpen the knife.', p: 'r을 살려 "샤r픈"으로 말해요.', n: '칼뿐 아니라 연필을 깎을 때도 써요.' },
            { w: 'connect', k: '연결하다', past: 'connected', ko: '호스를 수도꼭지에 연결하세요.', en: 'Connect the hose to the faucet.', p: '뒤에 힘을 줘 "커넥트"로 말해요.', n: '둘을 이을 때 쓰고, 이어지는 쪽은 to로 붙여요.' },
            { w: 'unplug', k: '플러그를 뽑다', past: 'unplugged', ko: '고치기 전에 플러그를 뽑으세요.', en: 'Unplug it before you fix it.', p: 'g와 it을 이어 "언플러깃"처럼 말해요.', n: '꽂는 것은 plug in, 뽑는 것은 unplug예요.' },
            { w: 'tape', k: '테이프로 붙이다', past: 'taped', ko: '상자를 테이프로 붙이세요.', en: 'Tape the box shut.', p: '끝의 p를 가볍게 닫아 "테입"으로 말해요.', n: '뒤에 shut을 붙이면 열리지 않게 붙인다는 뜻이 돼요.' },
            { w: 'inspect', k: '점검하다', past: 'inspected', ko: '지붕을 꼼꼼히 점검했어요.', en: 'We inspected the roof carefully.', p: 't 뒤의 -ed는 한 음절이 더 생겨 "인스펙티드"로 말해요.', n: 'check보다 문제가 없는지 꼼꼼히 살펴보는 느낌이에요.' },
        ],
    },
];
for (const item of REPAIR_GROUPS.flatMap((group) => group.items)) {
    item.base ??= item.w;
    item.note = '과거형';
    item.baseText = item.past;
}
