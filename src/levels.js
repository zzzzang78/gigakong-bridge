// ===== 단계 데이터 =====
function _M(m, p, q) { return { m: m, p: p, q: q }; }
function _chain(m, pts) { var r = []; for (var i = 0; i < pts.length - 1; i++) r.push(_M(m, pts[i], pts[i + 1])); return r; }
function _deck(W) { var pts = []; for (var x = 0; x <= W; x += 2) pts.push([x, 0]); return _chain('road', pts); }
function _sym(list, W) {
  var all = list.concat(list.map(function (d) { return _M(d.m, [W - d.p[0], d.p[1]], [W - d.q[0], d.q[1]]); }));
  var seen = {}, out = [];
  all.forEach(function (d) { var k = [d.p + '', d.q + ''].sort().join('|'); if (!seen[k]) { seen[k] = 1; out.push(d); } });
  return out;
}

var LEVELS = [
  {
    id: 1, client: { img: 'toto', name: '토토', place: '토끼골 개울', req: '학교 가는 길에 폭 40m 개울이 있어. 자동차가 건널 수 있는 짧은 다리를 놓아 줄래?', note: '' }, title: '첫 번째 다리', sub: '40m 개울', scene: 'forest', real: '옛날 나무다리나 지붕 틀에서 볼 수 있는 <b>삼각형 틀(킹포스트 트러스)</b>이 바로 이 모양이야.', W: 4, water: -4, yMin: -3, yMax: 3,
    anchors: [[0, 0], [4, 0]], vehicle: 'car', budget: 20000, star2: 17000, star3: 15000,
    intro: '안녕! 난 기가콩이야. 이 짧은 계곡에 자동차가 건널 다리를 놓아 줘. 먼저 <b>도로</b>로 길을 잇고, <b>나무</b>로 받쳐 봐!',
    hint: '도로만 놓으면 가운데가 축 처져서 끊어져. 나무로 <b>삼각형</b>을 만들어 받쳐 봐!',
    concept: '삼각형은 모양이 잘 변하지 않아서 다리를 튼튼하게 해 줘!',
    quiz: { type: 'click', want: 'T', text: '차가 지나갈 때 <b>당기는 힘(인장)</b>을 받은 부재는 어디일까? 하나를 클릭해 봐!' },
    solution: _deck(4).concat([_M('wood', [0, 0], [2, 1]), _M('wood', [2, 1], [4, 0]), _M('wood', [2, 0], [2, 1])])
  },
  {
    id: 2, client: { img: 'gomgom', name: '곰곰', place: '곰곰 숲 산책로', req: '60m 계곡에 누가 사각형으로 다리 틀을 만들어 뒀는데… 바람만 불어도 흔들흔들해. 무너지지 않게 고쳐 줘!', note: '사각형 다리 틀이 이미 놓여 있음' }, title: '찌그러지는 사각형', sub: '60m 계곡', scene: 'forest', real: '철교나 육교 옆면을 보면 사각형마다 <b>대각선</b>이 들어 있어. 찌그러지지 않게 하려는 거야.', W: 6, water: -4, yMin: -3, yMax: 3,
    anchors: [[0, 0], [6, 0]], vehicle: 'car', budget: 40000, star2: 36000, star3: 31000,
    prebuilt: _deck(6).concat([_M('wood', [0, 0], [0, 2]), _M('wood', [2, 0], [2, 2]), _M('wood', [4, 0], [4, 2]), _M('wood', [6, 0], [6, 2])],
      _chain('wood', [[0, 2], [2, 2], [4, 2], [6, 2]])),
    intro: '누가 사각형으로 다리를 만들어 놨어. 일단 그대로 <b>시험하기</b>를 눌러 볼래? 어떻게 될까?',
    hint: '사각형은 옆으로 쉽게 찌그러져. 대각선을 넣어 사각형을 <b>삼각형 두 개</b>로 나눠 봐!',
    concept: '사각형은 쉽게 찌그러지지만, 대각선을 넣어 삼각형으로 나누면 단단해져!',
    quiz: { type: 'click', want: 'C', text: '이번엔 <b>누르는 힘(압축)</b>을 받은 부재를 찾아 클릭해 봐!' },
    quiz2: { type: 'countMembers' },
    solution: _deck(6).concat(_chain('wood', [[0, 0], [1, 2], [2, 0], [3, 2], [4, 0], [5, 2], [6, 0]]), _chain('wood', [[1, 2], [3, 2], [5, 2]]))
  },
  {
    id: 3, client: { img: 'nyangnyang', name: '냥냥', place: '고양이 도서관 앞 계곡', req: '도서관 가는 길이 80m 계곡으로 끊겼어. 재료는 적게, 다리는 튼튼하게! 부탁해.', note: '' }, title: '트러스 만들기', sub: '80m 계곡', scene: 'hills', real: '서울 <b>성수대교</b>는 삼각형을 이어 붙인 <b>트러스교</b>야. 한강 다리 중 처음으로 교각 사이를 120m나 띄웠대.', W: 8, water: -5, yMin: -4, yMax: 4,
    anchors: [[0, 0], [8, 0]], vehicle: 'car', budget: 50000, star2: 45000, star3: 40000,
    intro: '계곡이 더 넓어졌어! 삼각형 하나로는 부족해. 삼각형을 <b>여러 개 이어 붙여</b> 볼까?',
    hint: '위쪽에 절점을 몇 개 찍고, 도로와 지그재그로 이어서 삼각형을 줄줄이 만들어 봐.',
    concept: '삼각형을 이어 붙인 구조가 트러스야. 트러스교는 적은 재료로 넓은 곳을 건널 수 있어!',
    quiz2: { type: 'degree' },
    quiz: { type: 'choice', text: '트러스교에 삼각형을 쓰는 가장 큰 까닭은?', options: ['보기에 멋있어서', '힘을 받아도 모양이 잘 변하지 않아서', '재료가 많이 들어서'], answer: 1 },
    solution: _sym(_deck(8).concat([_M('wood', [0, 0], [2, 2]), _M('wood', [2, 0], [2, 2]), _M('wood', [2, 2], [4, 2]), _M('wood', [2, 2], [4, 0]), _M('wood', [4, 0], [4, 2])]), 8)
  },
  {
    id: 4, client: { img: 'dog_neighbor', name: '강아지 이웃', place: '멍멍 마을 큰 계곡', req: '120m짜리 계곡이에요. 옆 마을은 나무로만 지었다가 무너졌대요. 어디를 튼튼하게 해야 할까요?', note: '' }, title: '나무만으로는 부족해', sub: '120m 계곡', scene: 'mountain', real: '<b>성수대교</b>(트러스교)처럼 긴 트러스는 힘을 많이 받는 곳에 <b>강철</b>을 써.', W: 12, water: -6, yMin: -5, yMax: 5,
    anchors: [[0, 0], [12, 0]], vehicle: 'car', budget: 100000, star2: 94000, star3: 87000,
    intro: '120m나 되는 계곡이야! 트러스를 만들고, 시험해서 <b>진하게 물든 부재</b>를 찾아 봐.',
    hint: '힘을 많이 받는 부재(진한 빨강·파랑)만 <b>강철</b>로 바꾸면 돈을 아낄 수 있어. 강철은 비싸지만 튼튼해!',
    concept: '트러스에서 위쪽 부재는 주로 압축, 아래쪽 부재는 주로 인장을 받아. 힘이 큰 곳에 강한 재료를 써!',
    quiz: { type: 'click', want: 'MAX', text: '이 다리에서 <b>가장 큰 힘</b>을 받은 부재는 어디였을까? 클릭해 봐!' },
    solution: _sym(_deck(12).concat([_M('steel', [0, 0], [2, 2]), _M('wood', [2, 0], [2, 2]), _M('steel', [2, 2], [4, 2]), _M('wood', [2, 2], [4, 0]), _M('wood', [4, 0], [4, 2]), _M('steel', [4, 2], [6, 2]), _M('wood', [4, 2], [6, 0]), _M('wood', [6, 0], [6, 2])]), 12)
  },
  {
    id: 5, client: { img: 'grandma', name: '할머니 원숭이', place: '시장 가는 강', req: '강 건너 시장에 가야 하는데 강이 160m나 되는구나. 가운데 단단한 바위가 있으니 잘 이용해 보렴.', note: '강 가운데 바위 위에 지점 2개 · 콘크리트 사용 가능' }, title: '바위 위의 교각', sub: '160m 강 · 교각', scene: 'village', real: '한강의 <b>반포대교·양화대교</b>는 교각 위에 보를 얹은 <b>거더교</b>야. 교각은 보통 <b>콘크리트</b>로 만들어.', W: 16, water: -6, yMin: -5, yMax: 5,
    anchors: [[0, 0], [16, 0], [7, -2], [9, -2]], rocks: [{ x1: 7, x2: 9, top: -2 }], allowed: ['road', 'wood', 'steel', 'cable', 'concrete'], vehicle: 'car', budget: 100000, star2: 90000, star3: 82000,
    intro: '강 가운데에 단단한 <b>바위</b>가 있어! 바위 위 지점에서 <b>교각(기둥)</b>을 세우면 다리를 받칠 수 있어. 이번엔 <b>콘크리트</b>도 쓸 수 있어!',
    hint: '바위 위 지점 두 개에서 도로까지 기둥을 세워 봐. 그러면 한 칸이 짧아져서 훨씬 쉬워져! 기둥은 누르는 힘을 받으니 <b>콘크리트</b>가 싸고 튼튼해.',
    concept: '거더교는 교각 위에 보(거더)를 얹은 다리야. 교각이 다리의 무게를 땅으로 전달해!',
    quiz: { type: 'choice', text: '교각(기둥)은 주로 어떤 힘을 받았을까?', options: ['압축 (누르는 힘)', '인장 (당기는 힘)'], answer: 0 },
    solution: _sym(_deck(16).concat(_chain('wood', [[0, 0], [1, 2], [2, 0], [3, 2], [4, 0], [5, 2], [6, 0]]), _chain('wood', [[1, 2], [3, 2], [5, 2]]),
      [_M('concrete', [7, -2], [6, 0]), _M('concrete', [7, -2], [8, 0])]), 16)
  },
  {
    id: 6, client: { img: 'owl_teacher', name: '부엉이 선생님', place: '부엉이 학교 견학로', req: '120m 계곡인데 아래쪽 절벽이 아주 단단한 바위란다. 그 힘을 잘 쓰면 적은 돈으로도 지을 수 있지.', note: '절벽 아래쪽(30m 밑)에 지점' }, title: '단단한 절벽과 아치', sub: '120m 계곡 · 아치', scene: 'mountain', real: '한강의 <b>한강대교</b>와 <b>방화대교</b>, <b>서강대교</b>에서 아치 모양을 볼 수 있어.', W: 12, water: -7, yMin: -6, yMax: 5,
    anchors: [[0, 0], [12, 0], [0, -3], [12, -3]], vehicle: 'car', budget: 90000, star2: 75000, star3: 62000,
    intro: '이번 계곡은 아래쪽 절벽이 아주 단단해. 아래 지점에서 <b>무지개처럼 휜 아치</b>를 만들어 봐!',
    hint: '아래 지점에서 가운데로 올라가는 곡선을 만들고, 아치와 도로를 짧은 기둥으로 이어 줘. 대각선도 잊지 마!',
    concept: '아치교는 무게를 아치를 따라 양쪽 땅으로 전달해. 아치는 주로 압축을 받아!',
    quiz: { type: 'choice', text: '아치 부재는 주로 어떤 힘을 받을까?', options: ['인장 (당기는 힘)', '압축 (누르는 힘)', '아무 힘도 안 받아'], answer: 1 },
    solution: _sym(_deck(12).concat([_M('wood', [0, -3], [2, -2]), _M('wood', [2, -2], [4, -1]), _M('wood', [4, -1], [6, -1]), _M('wood', [2, -2], [2, 0]), _M('wood', [4, -1], [4, 0]), _M('wood', [6, -1], [6, 0]), _M('wood', [0, 0], [2, -2]), _M('wood', [2, 0], [4, -1]), _M('wood', [4, 0], [6, -1])]), 12)
  },
  {
    id: 7, client: { img: 'dad', name: '아빠 원숭이', place: '큰 강 출근길', req: '200m 큰 강에 주탑 두 개는 세워 뒀단다. 케이블로 도로를 매달아 줄 수 있겠니?', note: '주탑 꼭대기(60m 높이)에 지점' }, title: '케이블로 매달기', sub: '200m 강 · 사장교', scene: 'city', real: '한강의 <b>올림픽대교</b>는 우리나라 첫 콘크리트 <b>사장교</b>야. 주탑에서 케이블이 부채처럼 뻗어 있어.', W: 20, water: -6, yMin: -5, yMax: 7,
    anchors: [[0, 0], [20, 0], [5, 6], [15, 6]], towers: [{ x: 5, top: 6 }, { x: 15, top: 6 }], vehicle: 'car', budget: 150000, star2: 135000, star3: 122000,
    intro: '200m짜리 강이야! 높은 <b>주탑</b> 꼭대기에 지점이 있어. <b>케이블</b>로 도로를 매달아 봐!',
    hint: '케이블은 당기는 힘만 버텨. 주탑 꼭대기에서 도로의 절점까지 케이블을 비스듬히 여러 개 이어 봐(사장교).',
    concept: '현수교·사장교는 케이블의 당기는 힘(인장)으로 다리를 매달아. 아주 넓은 곳에 써!',
    quiz: { type: 'choice', text: '케이블이 견딜 수 있는 힘은?', options: ['인장 (당기는 힘)만', '압축 (누르는 힘)만', '둘 다'], answer: 0 },
    solution: _sym(_deck(20).concat([_M('cable', [5, 6], [2, 0]), _M('cable', [5, 6], [4, 0]), _M('cable', [5, 6], [6, 0]), _M('cable', [5, 6], [8, 0])]), 20)
  },
  {
    id: 8, client: { img: 'hedgehog_shop', name: '고슴도치 가게 주인', place: '가게 배달길', req: '3톤 트럭으로 물건을 배달해야 해요. 그런데 예산이 빠듯해서… 튼튼하고 싸게 부탁해요!', note: '3톤 트럭 · 아래쪽 절벽 지점' }, title: '무거운 트럭 대작전', sub: '100m · 적은 예산', scene: 'village', real: '실제 다리도 <b>설계 하중</b>(얼마나 무거운 차가 지나갈지)을 먼저 정하고 설계해.', W: 10, water: -7, yMin: -6, yMax: 5,
    anchors: [[0, 0], [10, 0], [0, -3], [10, -3]], vehicle: 'truck', budget: 85000, star2: 82000, star3: 79000,
    intro: '마지막 도전! 자동차보다 3배 무거운 <b>트럭</b>이 와. 예산은 적어. 지금까지 배운 걸 모두 써 봐!',
    hint: '트러스는 예산이 모자랄 수 있어. 단단한 아래 절벽을 이용한 <b>아치</b>는 어때? 힘이 큰 곳만 강철로!',
    concept: '재료의 성질과 힘의 방향을 생각하면 적은 예산으로도 튼튼한 다리를 만들 수 있어!',
    quiz: { type: 'click', want: 'T', text: '트럭이 지날 때 <b>인장(당기는 힘)</b>을 받은 부재를 찾아 클릭해 봐!' },
    solution: _sym(_deck(10).concat([_M('steel', [0, -3], [1, -2]), _M('steel', [1, -2], [3, -1]), _M('wood', [3, -1], [5, -1]), _M('steel', [1, -2], [2, 0]), _M('wood', [0, 0], [1, -2]), _M('wood', [3, -1], [2, 0]), _M('steel', [3, -1], [4, 0]), _M('wood', [5, -1], [4, 0]), _M('wood', [5, -1], [6, 0])]), 10)
  }
  ,{
    id: 9, client: { img: 'mom', name: '엄마 원숭이', place: '강철 창고가 빈 날', req: '얘야, 오늘 창고에 강철이 하나도 없대. 나무만으로 140m 계곡을 건널 수 있을까?', note: '강철 사용 불가 · 깊은 절벽 지점' }, bonus: true, label: 'B1', title: '강철이 바닥났어!', sub: '보너스 · 나무만으로 140m', scene: 'mountain', real: '옛날 돌다리 <b>홍예교(무지개다리)</b>도 아치 덕분에 약한 재료로 버텼어.', W: 14, water: -8, yMin: -7, yMax: 5,
    anchors: [[0, 0], [14, 0], [0, -4], [14, -4]], allowed: ['road', 'wood', 'cable'], vehicle: 'car', budget: 95000, star2: 91000, star3: 86000,
    intro: '창고에 <b>강철이 하나도 없어!</b> 나무만으로 140m 계곡을 건너야 해. 아래쪽 단단한 절벽을 잘 써 봐!',
    hint: '아치는 주로 누르는 힘(압축)을 받아서, 약한 나무도 여러 개 나눠 맡으면 버틸 수 있어. 깊은 지점에서 아치를 시작해 봐.',
    concept: '같은 재료라도 구조를 바꾸면 훨씬 넓은 곳을 건널 수 있어. 구조가 재료만큼 중요해!',
    quiz: { type: 'choice', text: '약한 나무로도 넓은 계곡을 건널 수 있었던 까닭은?', options: ['나무가 사실 강철보다 튼튼해서', '아치 구조가 힘을 여러 부재로 나눠 땅으로 전달해서', '차가 가벼워져서'], answer: 1 },
    solution: _sym(_deck(14).concat(_chain('wood', [[0, -4], [2, -3], [4, -2], [6, -2], [7, -2]]), [_M('wood', [2, -3], [2, 0]), _M('wood', [4, -2], [4, 0]), _M('wood', [6, -2], [6, 0]), _M('cable', [0, 0], [2, -3]), _M('wood', [2, 0], [4, -2]), _M('wood', [4, 0], [6, -2]), _M('wood', [6, 0], [7, -2]), _M('wood', [7, -2], [7, 0])]), 14)
  },
  {
    id: 10, client: { img: 'turtle_counselor', name: '거북이 심사위원', place: '국가 교량 공모전', req: '공모전 심사위원입니다. 240m 강을 3톤 트럭이 안전하게 건너는 다리를 설계해 오세요.', note: '3톤 트럭 · 주탑 꼭대기(70m 높이)에 지점 · 주탑 자리에는 점 불가' }, bonus: true, label: 'B2', title: '거대한 강의 트럭', sub: '보너스 · 240m 사장교', scene: 'city', real: '<b>서해대교</b>는 주탑 사이가 470m, <b>인천대교</b>는 800m나 되는 사장교야.', W: 24, water: -6, yMin: -5, yMax: 8,
    anchors: [[0, 0], [24, 0], [6, 7], [18, 7]], towers: [{ x: 6, top: 7 }, { x: 18, top: 7 }], vehicle: 'truck', budget: 210000, star2: 200000, star3: 190000,
    intro: '보너스! 240m 강을 <b>3톤 트럭</b>이 건너야 해. 주탑과 케이블을 써서 튼튼하게 매달아 봐!',
    hint: '주탑 자리(가운데 기둥)에는 절점을 놓을 수 없어. 도로를 주탑 옆으로 피해서 잇고, 케이블을 촘촘하게 걸어 봐.',
    concept: '서해대교 같은 사장교는 주탑에서 뻗은 케이블이 도로를 여러 곳에서 당겨 무거운 차도 버티게 해!',
    quiz: { type: 'click', want: 'T', text: '트럭이 지날 때 <b>인장(당기는 힘)</b>을 받은 부재를 찾아 클릭해 봐!' },
    solution: _sym(_chain('road', [[0, 0], [2, 0], [4, 0], [5, 0], [7, 0], [9, 0], [11, 0], [13, 0], [15, 0], [17, 0], [19, 0], [20, 0], [22, 0], [24, 0]]).concat([[2, 0], [4, 0], [5, 0], [7, 0], [9, 0], [11, 0]].map(function (p) { return _M('cable', [6, 7], p); })), 24)
  },
  {
    id: 11, client: { img: 'nyangnyang', name: '냥냥', place: '언덕 위 고양이 마을', req: '우리 마을은 건너편이 20m 더 높은 언덕이야. 오르막 다리를 놓아 줄래? 아래 절벽은 단단해.', note: '오른쪽이 20m 높음 · 콘크리트 사용 가능 · 케이블 불가' }, bonus: true, label: 'B3', title: '오르막 다리', sub: '보너스 · 120m 오르막', scene: 'hills',
    real: '산이 많은 우리나라는 골짜기를 건너는 <b>콘크리트 아치교</b>가 많아. 아치는 누르는 힘만 받으니까 콘크리트와 잘 맞아.',
    W: 12, hL: 0, hR: 2, water: -7, yMin: -6, yMax: 5,
    anchors: [[0, 0], [12, 2], [0, -3], [12, -1]], allowed: ['road', 'wood', 'steel', 'concrete'], vehicle: 'car', budget: 85000, star2: 78000, star3: 72000,
    intro: '건너편이 <b>20m 더 높아!</b> 도로를 비스듬히 올려서 <b>오르막 다리</b>를 만들어 봐. 새 재료 <b>콘크리트</b>도 있어!',
    hint: '콘크리트는 <b>누르는 힘(압축)</b>엔 아주 강하지만 <b>당기는 힘(인장)</b>엔 약해. 아래 지점에서 콘크리트 <b>아치</b>와 기둥을 세우고, 당겨지는 대각선은 나무나 강철로!',
    concept: '재료마다 잘 버티는 힘이 달라. 콘크리트는 압축, 케이블은 인장, 강철은 둘 다!',
    quiz: { type: 'choice', text: '콘크리트를 쓰기 가장 좋은 부재는?', options: ['당기는 힘을 받는 대각선', '누르는 힘을 받는 아치와 기둥', '차가 다니는 도로'], answer: 1 },
    solution: _chain('road', [[0, 0], [2, 1], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2]]).concat(
      _chain('concrete', [[0, -3], [2, -1], [4, 0], [6, 0], [8, 0], [10, 0], [12, -1]]),
      [[2, -1, 2, 1], [4, 0, 4, 2], [6, 0, 6, 2], [8, 0, 8, 2], [10, 0, 10, 2]].map(function (k) { return _M('concrete', [k[0], k[1]], [k[2], k[3]]); }),
      [_M('wood', [0, 0], [2, -1]), _M('wood', [2, 1], [4, 0]), _M('wood', [4, 2], [6, 0]), _M('wood', [6, 0], [8, 2]), _M('steel', [8, 0], [10, 2]), _M('steel', [10, 0], [12, 2])])
  },
  {
    id: 12, client: { img: 'hedgehog_shop', name: '고슴도치 가게 주인', place: '바닷가 항구', req: '항구 건너 주유소에 기름을 배달해야 해요. 5톤 탱크로리가 180m 바닷길을 건너야 해요!', note: '5톤 탱크로리 · 바다 속 바위 2곳에 지점 · 콘크리트 사용 가능' }, bonus: true, label: 'B4', title: '탱크로리 바닷길', sub: '보너스 · 180m 바다', scene: 'beach',
    real: '<b>서해대교</b>는 대부분이 <b>콘크리트</b> 교각과 콘크리트 상자형 보로 된 다리야. 바다 위 긴 다리에 많이 쓰여.',
    W: 18, water: -6, yMin: -5, yMax: 5,
    anchors: [[0, 0], [18, 0], [5, -2], [7, -2], [11, -2], [13, -2]], rocks: [{ x1: 5, x2: 7, top: -2 }, { x1: 11, x2: 13, top: -2 }], allowed: ['road', 'wood', 'steel', 'cable', 'concrete'], vehicle: 'tanker', budget: 85000, star2: 80000, star3: 74000,
    intro: '이번엔 <b>5톤 탱크로리</b>야! 바다 속 바위 두 곳에 <b>교각</b>을 세워서 다리를 여러 칸으로 나눠 봐.',
    hint: '교각은 무거운 차를 받쳐 <b>누르는 힘</b>을 크게 받아. 나무는 부러지고 강철은 비싸… <b>콘크리트 교각</b>은 어때?',
    concept: '교각을 세워 다리를 여러 칸으로 나누면 한 칸이 짧아져서, 무거운 차도 적은 돈으로 버틸 수 있어!',
    quiz: { type: 'click', want: 'C', text: '탱크로리가 지날 때 <b>압축(누르는 힘)</b>을 받은 부재를 찾아 클릭해 봐!' },
    solution: _sym(_deck(18).concat([_M('concrete', [5, -2], [4, 0]), _M('concrete', [5, -2], [6, 0]), _M('concrete', [7, -2], [6, 0]), _M('concrete', [7, -2], [8, 0])],
      _chain('wood', [[0, 0], [1, 2], [2, 0], [3, 2], [4, 0]]), [_M('wood', [1, 2], [3, 2])]), 18)
  }
];
var TUTORIAL = {
  id: 0, tutorial: true, label: 'T', title: '따라 하기 연습', sub: '조작법 배우기', W: 4, water: -4, yMin: -3, yMax: 3,
  anchors: [[0, 0], [4, 0]], vehicle: 'car', budget: 20000, star2: 17000, star3: 15000,
  intro: '따라 하기 연습을 시작하자!', hint: '노란 점선을 따라 끌어 봐!'
};
if (typeof module !== 'undefined') module.exports = LEVELS;
