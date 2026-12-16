// '상황 해결 기능 영어' — 4개 카테고리 × 9개 = 36개 기본 동사.
// w 동사, k 핵심 기능 뉘앙스, past 과거형, ko/en 예문 1(5초 말하기에도 쓰임), ko2/en2 예문 2,
// p 발음 안내, n 비슷한 표현과의 차이, chunk 예문 속 형태가 원형과 달라 채점에 따로 쓰는 조각.
export const FUNCTIONAL_GROUPS = [
    {
        id: 'decline', theme: 'crack', title: '정중한 거절 & 선 긋기', en: 'Decline & Set Boundaries',
        items: [
            { w: 'pass', k: '정중히 사양하다', past: 'passed', ko: '오늘 저녁 디저트는 사양할게요.', en: "I'll pass on dessert tonight.", ko2: '이번에는 사양해야 할 것 같아요.', en2: "I think I'll have to pass this time.", p: 'pass on을 이어 "패쏜"처럼 말해요.', n: 'No보다 훨씬 부드러운 거절이에요. 사양하는 것은 on으로 붙여요.' },
            { w: 'make', k: '일정을 맞추다 / 참석하다', past: 'made', ko: '내일은 못 갈 것 같아요.', en: "I won't be able to make it tomorrow.", ko2: '다른 날로 잡을 수 있을까요?', en2: 'Can we make it another day?', p: 'make it을 이어 "메이킷"처럼 말해요.', n: 'make it은 약속에 시간 맞춰 간다는 뜻이에요. can\'t come보다 정중하게 들려요.' },
            { w: 'hold', k: '보류하다 / 잠시 멈추다', past: 'held', ko: '그 결정은 잠시 보류합시다.', en: "Let's hold off on that decision.", ko2: '제 자리 잠깐만 맡아 주시겠어요?', en2: 'Could you hold my spot for a minute?', p: 'hold off on을 이어 "홀도폰"처럼 말해요.', n: 'hold off는 취소가 아니라 잠시 미뤄 두자는 뜻이에요.' },
            { w: 'skip', k: '건너뛰다 / 빠지다', past: 'skipped', ko: '오늘 회의는 빠지려고요.', en: "I'm going to skip the meeting today.", ko2: '격식은 생략하시죠.', en2: "Let's skip the formalities.", p: 's 뒤의 k는 된소리에 가까워 "스낍"처럼 들려요.', n: '못 가는 것이 아니라 일부러 건너뛴다는 느낌이에요.' },
            { w: 'take', k: '감당하다 / 받아들이다', past: 'took', ko: '지금은 일을 더 맡을 수 없어요.', en: "I can't take on any more work right now.", ko2: '오해하지 말고 들어 주세요.', en2: "Please don't take it the wrong way.", p: 'take on을 이어 "테이콘"처럼 말해요.', n: 'take on은 일이나 책임을 떠맡는다는 뜻이에요.' },
            { w: 'keep', k: '유지하다 / 선을 지키다', past: 'kept', ko: '단순하게 가시죠.', en: "Let's keep things simple.", ko2: '이건 우리끼리만 알고 있으면 좋겠어요.', en2: "I'd like to keep this between us.", p: '"키-입"처럼 길게 말하고 끝의 p는 입술만 닫아요.', n: 'keep 다음에 대상과 상태를 차례로 붙이면 그 상태를 지키자는 뜻이 돼요.' },
            { w: 'drop', k: '그만두다 / 화제를 접다', past: 'dropped', ko: '그 얘기는 이제 그만하죠.', en: "Let's just drop the subject.", ko2: '주말 계획을 접어야 했어요.', en2: 'I had to drop my plans for the weekend.', p: 'dr을 이어 "쥬랍"처럼 말해요.', n: '불편한 화제를 단호하게 끝낼 때 써요. 화난 말투로 하면 세게 들려요.' },
            { w: 'leave', k: '그대로 두다 / 빠지다', past: 'left', ko: '저는 이 일에서 빼 주세요.', en: 'Leave me out of this, please.', ko2: '오늘은 거기까지만 하죠.', en2: "Let's leave it at that for today.", p: '"리-브"를 길게 말해요. 짧으면 live처럼 들려요.', n: 'leave me out of는 나를 끌어들이지 말라고 선을 긋는 말이에요.' },
            { w: 'step', k: '물러나다 / 한발 빼다', past: 'stepped', ko: '저는 이 프로젝트에서 한발 물러나야겠어요.', en: 'I need to step back from this project.', ko2: '잠깐 옆으로 비켜서시죠.', en2: "Let's step aside for a moment.", p: 's 뒤의 t는 된소리에 가까워 "스뗍"처럼 들려요.', n: 'quit은 완전히 그만두는 것, step back은 역할을 줄이고 거리를 두는 거예요.' },
        ],
    },
    {
        id: 'ask', theme: 'bend', title: '부탁 & 허락 구하기', en: 'Ask & Get Permission',
        items: [
            { w: 'mind', k: '꺼리다 / 괜찮으시겠어요?', past: 'minded', ko: '창문 좀 열어 주시겠어요?', en: 'Would you mind opening the window?', ko2: '여기 앉아도 괜찮을까요?', en2: 'Do you mind if I sit here?', p: '끝의 d를 약하게 "마인드"로 말해요.', n: '꺼리는지 묻는 말이라, 괜찮다면 Yes가 아니라 Not at all이라고 답해요.' },
            { w: 'give', k: '도움을 주다 / 기회를 주다', past: 'gave', ko: '이것 좀 도와주시겠어요?', en: 'Could you give me a hand with this?', ko2: '확인할 시간을 잠깐만 주세요.', en2: 'Give me a second to check.', p: 'give me를 이어 "깁미"처럼 말해요.', n: 'give me a hand는 help me보다 가볍고 친근한 부탁이에요.' },
            { w: 'lend', k: '빌려주다 / 힘을 보태다', past: 'lent', ko: '펜 좀 잠깐 빌려주시겠어요?', en: 'Can you lend me your pen for a second?', ko2: '제 얘기 좀 들어 주시겠어요?', en2: 'Could you lend an ear?', p: '혀끝을 윗니 뒤에 대고 "렌드"로 말해요.', n: 'lend는 빌려주는 것, borrow는 빌리는 거예요. 방향이 반대예요.' },
            { w: 'spare', k: '시간·여유를 내주다', past: 'spared', ko: '잠깐 시간 좀 내주실 수 있나요?', en: 'Do you have a minute to spare?', ko2: '몇 분만 내주실 수 있을까요?', en2: 'Can you spare a few minutes?', p: 's 뒤의 p는 된소리에 가까워 "스뻬어r"처럼 들려요.', n: 'give와 달리 남는 여유를 나눠 달라는 뜻이라 상대의 부담을 덜어 줘요.' },
            { w: 'cover', k: '대신 맡아주다 / 처리하다', past: 'covered', ko: '금요일 근무 좀 대신해 주시겠어요?', en: 'Could you cover my shift on Friday?', ko2: '이번에는 제가 계산할게요.', en2: "I'll cover the bill this time.", p: 'v는 아랫입술을 살짝 물고 "커버r"로 말해요.', n: '빈자리를 메우거나 비용을 대신 낼 때 모두 써요.' },
            { w: 'walk', k: '차근차근 안내하다', past: 'walked', ko: '순서를 차근차근 알려 주시겠어요?', en: 'Can you walk me through the steps?', ko2: '문까지 바래다드릴게요.', en2: 'Let me walk you to the door.', p: 'l은 소리 내지 않고 "워-크"로 말해요.', n: 'explain은 설명하는 것, walk me through는 한 단계씩 같이 짚어 주는 거예요.' },
            { w: 'check', k: '확인해 주다', past: 'checked', ko: '합계를 다시 한번 확인해 주시겠어요?', en: 'Could you double-check the total?', ko2: '매니저에게 확인해 볼게요.', en2: 'Let me check with my manager.', p: '끝의 ck는 터뜨리지 않고 "첵"으로 짧게 끊어요.', n: '사람에게 물어 확인할 때는 check with를 써요.' },
            { w: 'run', k: '검토해 주다 / 잠깐 다녀오다', past: 'ran', ko: '아이디어 하나 들어 봐 주실래요?', en: 'Can I run an idea by you?', ko2: '잠깐 볼일 좀 보고 와야 해요.', en2: 'I need to run a quick errand.', p: 'run an idea를 이어 "러너나이디어"처럼 말해요.', n: 'run 무엇 by 누구는 결정하기 전에 가볍게 의견을 묻는 말이에요.' },
            { w: 'fill', k: '빈자리를 채워주다 / 상황을 알려주다', past: 'filled', ko: '무슨 일이 있었는지 알려 주시겠어요?', en: 'Can you fill me in on what happened?', ko2: '내일 저 대신 자리 좀 채워 주시겠어요?', en2: 'Could you fill in for me tomorrow?', p: '윗니로 아랫입술을 살짝 물고 짧게 "필"로 말해요.', n: 'fill me in은 내가 놓친 내용을, fill in for me는 내 자리를 채워 달라는 말이에요.' },
        ],
    },
    {
        id: 'complain', theme: 'tear', title: '컴플레인 & 교환·환불 요구', en: 'Complaints & Refunds',
        items: [
            { w: 'work', k: '제대로 작동하다', past: 'worked', ko: '에어컨이 제대로 작동하지 않아요.', en: "The air conditioner isn't working properly.", ko2: '이 쿠폰이 계산할 때 적용되지 않았어요.', en2: "This coupon didn't work at checkout.", p: 'r을 살려 "워r크"로 말해요. 혀를 안 말면 walk처럼 들려요.', n: "broken은 아예 고장 난 것, isn't working properly는 작동이 이상하다는 말이라 더 차분해요." },
            { w: 'charge', k: '요금을 청구하다 / 과금하다', past: 'charged', ko: '이게 두 번 청구된 것 같아요.', en: 'I think I was charged twice for this.', ko2: '배달비는 따로 받으시나요?', en2: 'Do you charge extra for delivery?', p: '"챠r지"로 말하고, 과거형은 끝에 d를 약하게 붙여요.', n: 'I was charged처럼 말하면 상대를 탓하지 않고 사실만 전할 수 있어요.' },
            { w: 'switch', k: '바꾸다 / 교환하다', past: 'switched', ko: '좀 더 조용한 자리로 바꿀 수 있을까요?', en: 'Could we switch to a quieter table?', ko2: '이걸 더 큰 사이즈로 바꾸고 싶어요.', en2: "I'd like to switch this for a larger size.", p: '"스위치"를 한 음절처럼 빠르게 이어 말해요.', n: '새로 갈 곳은 to로, 바꿔 받을 물건은 for로 붙여요.' },
            { w: 'miss', k: '빠뜨리다 / 누락하다', past: 'missed', ko: '제 주문에서 하나가 빠졌어요.', en: 'You missed an item in my order.', ko2: '내릴 곳을 지나친 것 같아요.', en2: 'I think we missed our stop.', p: 'missed an을 이어 "미스턴"처럼 말해요.', n: '더 부드럽게 말하려면 앞에 I think를 붙여요.' },
            { w: 'match', k: '일치하다', past: 'matched', ko: '영수증이 메뉴판 가격과 달라요.', en: "The receipt doesn't match the menu price.", ko2: '이 두 부품은 서로 안 맞아요.', en2: "These two parts don't match.", p: '입을 크게 벌려 "매치"로 말해요.', n: '"틀렸다"고 따지는 대신 두 가지가 서로 다르다고 짚는 말이에요.' },
            { w: 'overlook', k: '놓치다 / 간과하다', past: 'overlooked', ko: '제 요청이 누락된 것 같아요.', en: 'It looks like my request was overlooked.', ko2: '옆면의 흠집도 놓치지 말고 봐 주세요.', en2: "Please don't overlook the scratch on the side.", p: '뒤의 look에 힘을 줘 "오우버r룩"으로 말해요.', n: 'ignore는 일부러 무시한 것, overlook은 실수로 못 본 거예요.' },
            { w: 'fix', k: '고치다 / 문제를 해결하다', past: 'fixed', ko: '이 문제는 언제쯤 해결되나요?', en: 'How soon can you fix this issue?', ko2: '청구 오류부터 바로잡죠.', en2: "Let's fix the billing error right away.", p: 'f는 아랫입술을 살짝 물고 "픽스"로 말해요.', n: '물건뿐 아니라 요금 오류 같은 문제를 바로잡을 때도 써요.' },
            { w: 'refund', k: '환불하다', past: 'refunded', ko: '차액을 제 카드로 환불해 주시겠어요?', en: 'Could you refund the difference to my card?', ko2: '이거 환불받고 싶어요.', en2: "I'd like to have this refunded, please.", p: '동사는 뒤에 힘을 줘 "리펀드"로 말해요.', n: '명사로 get a refund라고도 해요. 교환은 exchange예요.' },
            { w: 'handle', k: '처리하다 / 응대하다', past: 'handled', chunk: 'handl', ko: '여기 고객 불만은 누가 담당하시나요?', en: 'Who is handling customer complaints here?', ko2: '제가 바로 처리할게요.', en2: "I'll handle this right away.", p: '앞에 힘을 줘 "핸들"로 말해요. handling은 "핸들링"이에요.', n: 'fix는 고쳐서 해결하는 것, handle은 맡아서 처리하는 거예요.' },
        ],
    },
    {
        id: 'schedule', theme: 'stain', title: '일정 조율 & 대화 마무리', en: 'Reschedule & Wrap Up',
        items: [
            { w: 'push', k: '일정을 뒤로 미루다', past: 'pushed', ko: '회의를 한 시간 미룰 수 있을까요?', en: 'Can we push the meeting back by an hour?', ko2: '이건 다음 주로 미루죠.', en2: "Let's push this to next week.", p: '입술을 둥글게 모아 "푸쉬"로 짧게 말해요.', n: 'push back은 뒤로 미루는 것, move up은 앞당기는 거예요.' },
            { w: 'move', k: '앞당기다 / 옮기다', past: 'moved', ko: '예약을 오후 2시로 앞당길 수 있을까요?', en: 'Could we move our appointment up to 2 PM?', ko2: '다음 주제로 넘어가죠.', en2: "Let's move on to the next topic.", p: '"무-브"로 길게 말하고 끝에 아랫입술을 살짝 물어요.', n: '일정에서 up은 더 이른 시간으로 당긴다는 뜻이에요.' },
            { w: 'wrap', k: '마무리하다', past: 'wrapped', ko: '오늘은 이만 마무리하죠.', en: "Let's wrap things up for today.", ko2: '이거 마무리하는 데 5분만 주세요.', en2: 'I need five minutes to wrap this up.', p: 'w는 소리 내지 않고 "랩"으로 말해요.', n: 'finish는 끝내는 것, wrap up은 정리하며 매듭짓는 느낌이에요.' },
            { w: 'catch', k: '나중에 다시 이야기하다', past: 'caught', ko: '이번 주 안에 다시 얘기해요.', en: "Let's catch up later this week.", ko2: '내일 아침에 다시 봐요.', en2: "I'll catch you tomorrow morning.", p: 'catch up을 이어 "캐첩"처럼 말해요.', n: 'catch up은 그동안 밀린 이야기를 나누자는 말이에요.' },
            { w: 'touch', k: '연락을 취하다 / 짚고 넘어가다', past: 'touched', ko: '월요일에 다시 연락드릴게요.', en: "I'll touch base with you on Monday.", ko2: '그 문제는 잠깐 짚고 넘어갔어요.', en2: 'We briefly touched on that issue.', p: 'ou가 [ʌ] 소리라 "터치"로 말해요.', n: 'touch base는 진행 상황을 짧게 확인하려고 연락한다는 뜻이에요.' },
            { w: 'confirm', k: '확정하다 / 확인하다', past: 'confirmed', ko: '예약 확인하려고 전화드렸어요.', en: "I'm calling to confirm my reservation.", ko2: '이메일로 날짜를 확정해 주세요.', en2: 'Please confirm the date by email.', p: '뒤에 힘을 줘 "컨펌"으로 말해요.', n: 'check는 맞는지 살펴보는 것, confirm은 확실하게 못 박는 거예요.' },
            { w: 'cancel', k: '취소하다', past: 'canceled', ko: '오늘 밤 예약을 취소해야 해요.', en: 'I need to cancel my booking for tonight.', ko2: '안개 때문에 항공편이 취소됐어요.', en2: 'The flight was canceled due to fog.', p: '앞에 힘을 줘 "캔슬"로 말해요.', n: '아예 없애는 거예요. 미루기만 할 때는 postpone이나 push back을 써요.' },
            { w: 'reschedule', k: '일정을 다시 잡다', past: 'rescheduled', ko: '목요일 오후로 다시 잡을 수 있을까요?', en: 'Can we reschedule for Thursday afternoon?', ko2: '일이 생겨서 일정을 다시 잡아야 해요.', en2: 'Something came up, so I have to reschedule.', p: '가운데 힘을 줘 "리스케쥴"로 말해요.', n: '취소만 하는 cancel보다, 다시 만나고 싶다는 뜻이 담겨 정중해요.' },
            { w: 'reach', k: '연락이 닿다', past: 'reached', ko: '어느 번호로 연락드리면 가장 좋을까요?', en: "What's the best number to reach you at?", ko2: '고객센터에 계속 연락해 봤는데 닿지 않아요.', en2: "I've been trying to reach customer service.", p: '"뤼-치"처럼 입술을 모았다가 길게 말해요.', n: 'call은 전화를 거는 것, reach는 실제로 연락이 닿는 거예요.' },
        ],
    },
];
for (const item of FUNCTIONAL_GROUPS.flatMap((group) => group.items)) {
    item.base ??= item.w;
    item.note = '과거형';
    item.baseText = item.past;
}
