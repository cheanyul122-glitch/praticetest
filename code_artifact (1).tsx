import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, BookOpen, PhoneCall, CheckCircle, AlertTriangle, 
  ChevronRight, ChevronLeft, XCircle, Home, RefreshCw, Send, Bot, 
  MessageSquare, BellRing, Mic, CreditCard, Smartphone, Loader2, Info,
  Video, Heart, MonitorPlay, Gift, CircleDollarSign, Bug, HandCoins
} from 'lucide-react';

export default function App() {
  // 앱의 현재 단계를 관리합니다: 'home', 'learn', 'practice', 'test', 'result', 'loading_test'
  const [stage, setStage] = useState('home');
  
  // 각 단계별 진행 상황을 관리합니다.
  const [learnIndex, setLearnIndex] = useState(0);
  const [testIndex, setTestIndex] = useState(0);
  
  // 시험 점수 및 피드백 모달 상태
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null); // { isCorrect: boolean, message: string }

  // --- 상태 (AI 채팅 및 시험 랜덤화) ---
  const [currentTestList, setCurrentTestList] = useState([]);
  const [preloadedQuestions, setPreloadedQuestions] = useState(null); // 백그라운드 문제 저장용
  const [usedQuestions, setUsedQuestions] = useState([]); // 중복 방지용 이전 문제 목록
  const [chatHistory, setChatHistory] = useState([
    { role: 'model', text: '엄마 나 폰 액정 깨져서 수리 맡겼어. 폰 보험 들어야 하는데 신분증 사진 앞면이랑 신용카드 번호 좀 찍어서 보내줘. 급해!' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // --------------------------------------------------------
  // 1. 학습(Learn) 콘텐츠 데이터 (15단계 완벽 가이드)
  // --------------------------------------------------------
  const learnData = [
    {
      title: "1. 신분증·비밀번호 요구는 100% 사기",
      description: "어떤 경우에도 '신분증 사진', '신용카드 사진', '통장 비밀번호'를 문자로 보내라고 하는 기관이나 가족은 없습니다. 사진을 찍어서 보내는 순간, 내 이름으로 엄청난 대출이 발생합니다!",
      icon: <CreditCard className="w-24 h-24 text-blue-600 mb-4" />
    },
    {
      title: "2. 가족 사칭 (폰 고장/액정 파손)",
      description: "'엄마, 나 핸드폰 고장났어. 이 번호로 연락줘.' 자녀를 사칭하는 가장 흔한 수법입니다. 절대 요구하는 돈이나 신분증을 보내지 말고, 반드시 자녀의 '원래 번호'로 직접 통화해서 확인하세요!",
      icon: <PhoneCall className="w-24 h-24 text-blue-500 mb-4" />
    },
    {
      title: "3. 경찰·검찰·금융감독원 사칭",
      description: "경찰, 검찰, 은행이라며 '통장이 범죄에 연루되었다', '안전계좌로 돈을 옮겨라'며 겁을 줍니다. 국가기관은 절대 전화로 돈을 요구하거나 안전계좌를 운운하지 않습니다. 전화를 바로 끊으세요!",
      icon: <ShieldAlert className="w-24 h-24 text-red-500 mb-4" />
    },
    {
      title: "4. 악성 앱(가짜 백신) 설치 유도",
      description: "경찰청 앱이나 V3(백신)를 깔아야 한다며 문자로 앱 설치를 요구합니다. 사기꾼이 보내준 주소로 앱을 깔면 폰이 해킹되어 내 모든 돈을 빼갑니다. 앱은 반드시 '플레이스토어'에서만 설치하세요!",
      icon: <Bug className="w-24 h-24 text-green-700 mb-4" />
    },
    {
      title: "5. 택배, 부고장, 청첩장 문자 주의",
      description: "'택배 주소 오류', '모바일 청첩장', '부고장' 이라며 문자에 파란색 인터넷 주소(링크)가 함께 옵니다. 이 주소를 누르는 순간 악성 앱이 설치됩니다. 모르는 문자의 주소는 절대 누르지 말고 지우세요!",
      icon: <MessageSquare className="w-24 h-24 text-purple-500 mb-4" />
    },
    {
      title: "6. 싼 이자 대출·정부 지원금 사기",
      description: "정부 지원금이나 아주 싼 이자로 대출을 해준다며 기존 대출을 먼저 갚으라(선입금)고 요구하거나 수수료를 달라고 합니다. 은행은 절대 전화로 먼저 싼 대출을 권유하지 않습니다.",
      icon: <AlertTriangle className="w-24 h-24 text-yellow-500 mb-4" />
    },
    {
      title: "7. 원격 제어 어플(팀뷰어 등) 사기",
      description: "도와주겠다며 '팀뷰어', '애니데스크' 같은 원격 제어 앱을 깔라고 합니다. 이 앱을 깔면 사기꾼이 멀리서 내 폰을 마음대로 조종해 통장의 돈을 직접 이체해 갑니다. 절대 설치하면 안 됩니다!",
      icon: <MonitorPlay className="w-24 h-24 text-slate-700 mb-4" />
    },
    {
      title: "8. AI 가짜 목소리 (딥페이크)",
      description: "최근에는 가족의 평소 목소리를 똑같이 흉내 내는 AI 기술로 납치나 사고를 당했다며 돈을 요구합니다. 목소리가 똑같더라도 돈을 요구하면 일단 전화를 끊고, 직접 다시 걸어 확인해야 합니다!",
      icon: <Mic className="w-24 h-24 text-orange-500 mb-4" />
    },
    {
      title: "9. 영상통화 얼굴 합성 사기",
      description: "목소리뿐만 아니라 자녀의 얼굴을 AI로 합성하여 영상통화를 거는 수법도 등장했습니다. 얼굴이 보이더라도 돈을 요구한다면 끊고, 자녀의 원래 번호로 다시 전화를 걸어야 합니다.",
      icon: <Video className="w-24 h-24 text-indigo-500 mb-4" />
    },
    {
      title: "10. 구글 기프트카드(상품권) 요구",
      description: "가족을 사칭해 '급하게 필요하니 편의점에서 구글 기프트카드(또는 문화상품권)를 사서 뒷면의 번호를 긁어서 찍어 보내달라'고 합니다. 100% 사기입니다. 절대 사주면 안 됩니다!",
      icon: <Gift className="w-24 h-24 text-pink-500 mb-4" />
    },
    {
      title: "11. 로맨스 스캠 (외국인 친분 사기)",
      description: "카카오톡이나 문자로 자신을 '파병 군인', '외국인 의사'라며 접근해 친분을 쌓은 뒤, 한국으로 짐을 보낼 테니 통관비(세금)를 대신 내달라고 요구합니다. 절대 돈을 보내면 안 됩니다.",
      icon: <Heart className="w-24 h-24 text-rose-500 mb-4" />
    },
    {
      title: "12. 코인 리딩방 (투자 사기)",
      description: "문자나 유튜브로 '원금 보장', '수익률 1000%'를 약속하며 주식이나 코인(가상화폐) 투자를 권유합니다. 이들이 알려주는 가짜 투자 앱에 돈을 넣으면 절대 돌려받지 못합니다.",
      icon: <CircleDollarSign className="w-24 h-24 text-amber-500 mb-4" />
    },
    {
      title: "13. 건강보험·세금 환급금 사기",
      description: "건강보험공단이나 국세청을 사칭해 '과도하게 납부된 세금/보험료를 돌려주겠다'며 인터넷 주소를 누르게 하거나 통장 비밀번호를 요구합니다. 기관은 절대 문자로 환급을 요구하지 않습니다.",
      icon: <HandCoins className="w-24 h-24 text-emerald-500 mb-4" />
    },
    {
      title: "14. 지인 사칭 카톡 (이름이 같음)",
      description: "프로필 사진과 이름이 내 진짜 지인과 똑같은 사람이 카톡으로 돈을 빌려달라고 합니다. 사기꾼이 지인의 정보를 해킹해 똑같이 꾸민 것입니다. 반드시 지인에게 직접 전화로 확인하세요.",
      icon: <Smartphone className="w-24 h-24 text-blue-400 mb-4" />
    },
    {
      title: "15. 피해를 당했다면? 다른 폰으로 신고!",
      description: "이미 돈을 보냈거나 수상한 앱을 설치했다면 내 폰은 해킹당해 112로 걸어도 사기꾼에게 연결될 수 있습니다. 반드시 '다른 사람의 전화기'를 빌려 즉시 112나 1332에 '계좌 지급 정지'를 요청하세요!",
      icon: <BellRing className="w-24 h-24 text-red-600 mb-4" />
    }
  ];

  const [learnList, setLearnList] = useState(learnData); // AI로 추가되는 동적 학습 데이터 상태

  // --------------------------------------------------------
  // 3. 시험(Test) 콘텐츠 데이터 (기본 문제 은행 30개 - 무작위 15문제 출제 대비)
  // --------------------------------------------------------
  const allTestData = [
    { q: "모르는 번호로 온 문자 메시지 안의 파란색 글씨(인터넷 주소)는 궁금하면 한 번 눌러봐도 된다.", a: "X", exp: "누르는 즉시 폰이 해킹됩니다. 절대 누르지 말고 문자를 삭제하세요." },
    { q: "가족이 급하게 신분증 앞면 사진과 통장 비밀번호를 카톡으로 보내달라고 하면 보내주면 안 된다.", a: "O", exp: "신분증 사진을 전송하는 것은 내 전재산을 넘겨주는 것과 같습니다. 절대 안 됩니다." },
    { q: "경찰이나 검찰은 범죄 조사를 위해 전화로 은행 계좌의 돈을 '안전 계좌'로 이체하라고 요구할 수 있다.", a: "X", exp: "국가기관은 절대 돈을 다른 계좌로 옮기라고 요구하지 않습니다. 100% 사기입니다." },
    { q: "자녀가 폰이 고장났다며 모르는 번호로 문자를 보내면, 자녀의 '원래 쓰던 번호'로 직접 전화를 걸어 확인해야 한다.", a: "O", exp: "당황하지 말고 반드시 자녀의 원래 번호로 전화하여 목소리를 확인하는 것이 철칙입니다." },
    { q: "은행 직원이 집 앞이나 밖으로 찾아와서 대출금을 현금으로 직접 받아가겠다고 하면 주면 안 된다.", a: "O", exp: "은행 직원은 절대 밖에서 현금을 직접 수금하지 않습니다." },
    { q: "공공기관에서 폰을 검사해 주겠다며 문자로 특정 앱(어플)을 깔라고 하면 설치하면 안 된다.", a: "O", exp: "사기꾼들이 폰을 조종하기 위해 원격 제어 앱 설치를 유도하는 것입니다." },
    { q: "아주 싼 이자로 대출을 해준다며 먼저 전화가 오면, 무조건 사기를 의심해야 한다.", a: "O", exp: "금융회사는 싼 이자 대출을 권유하는 전화를 먼저 걸지 않습니다." },
    { q: "모르는 사람이 문자로 보낸 부고장이나 청첩장의 인터넷 주소는 누르지 않는다.", a: "O", exp: "악성 앱을 설치하게 만드는 '스미싱' 사기일 가능성이 매우 높습니다." },
    { q: "모르는 국제전화 번호나 화상통화는 아예 받지 않는 것이 가장 좋다.", a: "O", exp: "모르는 해외 번호는 안 받는 것이 보이스피싱 예방의 첫걸음입니다." },
    { q: "실수로 보이스피싱범에게 돈을 보냈다면, 즉시 112나 은행에 전화해서 '계좌 지급 정지'를 해야 한다.", a: "O", exp: "최대한 빨리 지급 정지를 요청해야 피해금을 조금이라도 되찾을 수 있습니다." },
    { q: "정부 지원금을 받으려면 카카오톡으로 신분증 사진을 찍어서 보내야 한다.", a: "X", exp: "정부 기관은 절대 카카오톡이나 문자로 신분증을 요구하지 않습니다." },
    { q: "검찰청에서 내 계좌가 대포통장으로 쓰였다며 조사를 위해 인터넷 주소를 보내면 접속해야 한다.", a: "X", exp: "검찰은 절대 문자로 인터넷 주소를 보내어 조사를 진행하지 않습니다." },
    { q: "아들이 카톡으로 기프트카드(문화상품권)를 대신 사달라고 하면 바로 사서 핀번호를 보내준다.", a: "X", exp: "전형적인 메신저 피싱입니다. 반드시 아들과 직접 전화 통화를 하세요." },
    { q: "경찰관이 수사를 도와달라며 문화상품권이나 구글 플레이 카드를 요구할 수 있다.", a: "X", exp: "경찰은 수사 목적으로 어떤 형태의 상품권도 요구하지 않습니다." },
    { q: "전화기 너머로 들리는 목소리가 내 가족과 완전히 똑같다면, 의심하지 않고 바로 돈을 보내야 한다.", a: "X", exp: "최근에는 AI 기술로 가족의 목소리를 똑같이 흉내 내는 사기가 많습니다. 확인 전까지는 절대 돈을 보내면 안 됩니다." },
    { q: "피싱범이 보낸 앱을 이미 내 폰에 설치했다면, 신고할 때는 '다른 사람의 폰이나 유선 전화'를 이용해야 한다.", a: "O", exp: "해킹된 폰으로 112에 걸면 사기꾼 일당에게 전화가 연결됩니다. 반드시 다른 전화를 사용하세요." },
    { q: "택배 주소가 틀렸다며 정정하라는 문자가 오면, 문자에 있는 링크를 눌러서 내 개인정보를 입력한다.", a: "X", exp: "택배 사칭은 가장 흔한 수법입니다. 링크를 누르거나 정보를 입력하면 절대 안 됩니다." },
    { q: "우체국이나 경찰서에 보관된 우편물이 있다며 ARS(자동응답) 전화가 오면 사기일 확률이 높다.", a: "O", exp: "기관은 우편물 보관을 이유로 개인정보나 금전을 묻는 ARS 전화를 하지 않습니다." },
    { q: "저금리 대출을 받기 위해, 기존에 있던 대출금을 사기꾼이 알려주는 계좌로 먼저 상환하라고 하면 사기다.", a: "O", exp: "이를 '대환 대출 사기'라고 합니다. 절대 개인이나 알려주는 계좌로 먼저 돈을 입금하면 안 됩니다." },
    { q: "손주가 폰이 망가졌다며 편의점에서 구글 기프트카드를 사서 일련번호를 찍어 보내달라고 하면 사기다.", a: "O", exp: "가족 사칭 사기입니다. 편의점 직원이 말리더라도 절대 사서 보내면 안 됩니다." },
    { q: "자신을 시리아에 파병된 군인이라고 소개하며 친해진 외국인이 택배비를 대신 내달라고 하면 사기다.", a: "O", exp: "전형적인 '로맨스 스캠' 사기입니다. 모르는 외국인에게 절대 돈을 보내면 안 됩니다." },
    { q: "스마트폰 조작이 어렵다며 은행 직원이 '팀뷰어' 같은 원격 제어 앱을 깔라고 하면 깔아도 된다.", a: "X", exp: "원격 제어 앱을 설치하는 순간 사기꾼이 내 폰의 돈을 마음대로 이체할 수 있습니다." },
    { q: "유튜브에서 무조건 원금을 보장해 준다며 알려준 주식 투자 링크는 믿을 수 있다.", a: "X", exp: "원금 보장을 약속하는 투자 권유는 100% 불법 사기입니다." },
    { q: "영상통화로 자녀의 얼굴이 직접 보인다면, 돈을 달라는 요구에 안심하고 바로 송금해도 된다.", a: "X", exp: "AI 기술(딥페이크)로 영상 속 얼굴까지 조작할 수 있으니 무조건 직접 만나거나 원래 번호로 전화를 걸어야 합니다." },
    { q: "건강보험공단에서 문자 메시지로 '보험료 환급금이 있다'며 파란색 인터넷 주소를 보내면 누른다.", a: "X", exp: "공공기관은 환급금을 미끼로 인터넷 주소(링크) 접속을 유도하지 않습니다." },
    { q: "카카오톡에 등록된 내 친구의 프로필 사진과 이름이 똑같더라도, 돈을 빌려달라고 하면 본인인지 전화로 확인해야 한다.", a: "O", exp: "이름과 사진을 그대로 베껴서 접근하는 메신저 피싱이 많습니다." },
    { q: "내 폰이 바이러스에 감염되었다며 모르는 사람이 보내준 백신(치료) 어플은 바로 설치해야 한다.", a: "X", exp: "그 백신 어플 자체가 내 정보를 빼가는 악성 어플입니다. 절대 설치하지 마세요." },
    { q: "어떤 경우에도 112, 1332 같은 국가 번호는 조작될 수 없으므로 무조건 안심해도 된다.", a: "X", exp: "내 폰에 악성 앱이 깔려 있으면 112를 눌러도 사기꾼 일당에게 전화가 연결됩니다." },
    { q: "금융기관 대출 시, 신용등급을 올리기 위해 '작업비'나 '수수료' 명목으로 돈을 먼저 보내라고 하면 사기다.", a: "O", exp: "정상적인 금융기관은 대출을 해주기 전에 어떤 명목으로든 돈을 먼저 요구하지 않습니다." },
    { q: "딸이 납치되었다며 우는 소리가 들리더라도, 당황하지 말고 옆 사람의 폰으로 즉시 112에 신고해야 한다.", a: "O", exp: "AI 가짜 목소리일 확률이 매우 높습니다. 바로 112에 신고하여 자녀의 안전을 확인하세요." }
  ];

  // --------------------------------------------------------
  // --- AI 문제 백그라운드 생성 로직 (15문제로 상향) ---
  // --------------------------------------------------------
  const fetchQuestionsFromAI = async (usedQs = []) => {
    try {
      const apiKey = "";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
      
      const avoidText = usedQs.length > 0 ? `\n주의: 다음은 이전에 출제된 문제입니다. 이 문제들과 내용이 겹치지 않는 완전히 새로운 문제 15개를 출제하세요.\n[이전 문제: ${usedQs.join(', ')}]` : "";

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: `보이스피싱 예방을 위한 O/X 퀴즈 15문제를 생성해 주세요. 대상은 70대 이상 어르신입니다. 최근 수법(가족 사칭, AI 가짜 목소리/얼굴합성, 로맨스 스캠, 스미싱, 원격제어 앱 설치, 기관 사칭, 대환 대출, 코인 리딩방 등)을 고루 반영해 주세요. 어르신들이 이해하기 쉬운 직관적인 문장을 사용하세요.${avoidText}` }]
          }],
          systemInstruction: {
            parts: [{ text: "당신은 보이스피싱 예방 교육 전문가입니다. 반드시 JSON 형식으로 배열만 반환하세요. 각 객체는 q(문제 내용), a('O' 또는 'X'), exp(정답에 대한 친절하고 명확한 해설)를 가져야 합니다. 총 15개의 객체를 포함하세요." }]
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  q: { type: "STRING" },
                  a: { type: "STRING" },
                  exp: { type: "STRING" }
                },
                required: ["q", "a", "exp"]
              }
            }
          }
        })
      });

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return JSON.parse(text);
      } else {
        throw new Error("API 응답 형식 오류");
      }
    } catch (error) {
      console.error("문제 생성 실패, 기본 문제로 대체합니다:", error);
      const shuffled = [...allTestData].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 15); // 에러 시 기본 문제에서 15개 추출
    }
  };

  const preloadQuestions = async (usedQs = []) => {
    const questions = await fetchQuestionsFromAI(usedQs);
    setPreloadedQuestions(questions);
  };

  const preloadExtraLearnData = async () => {
    try {
      const apiKey = "";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: "가장 최근 새롭게 등장한 초신종 보이스피싱이나 스미싱 사기 수법 2가지를 알려주세요. (단, '택배, 부고장, 청첩장 문자의 인터넷 주소 클릭 유도' 수법은 이미 교육 내용에 있으므로 절대 중복해서 생성하지 마세요.) 70대 어르신이 이해하기 쉽게 제목(title)과 설명(description)을 작성해 주세요." }]
          }],
          systemInstruction: {
            parts: [{ text: "반드시 JSON 형식의 배열로 반환하세요. 각 객체는 title(문자열)과 description(문자열) 속성만 가져야 합니다." }]
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  title: { type: "STRING" },
                  description: { type: "STRING" }
                },
                required: ["title", "description"]
              }
            }
          }
        })
      });

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        const extraData = JSON.parse(text).map((item) => ({
          title: `[신종 수법] ${item.title}`,
          description: item.description,
          icon: <Info className="w-24 h-24 text-teal-500 mb-4" />
        }));
        setLearnList(prev => [...prev, ...extraData]);
      }
    } catch (error) {
      console.error("추가 학습 데이터 생성 실패:", error);
    }
  };

  // 앱 시작 시 백그라운드에서 즉시 문제 및 추가 학습 데이터 생성 시작
  useEffect(() => {
    preloadQuestions(usedQuestions);
    preloadExtraLearnData();
  }, []);

  const proceedToTest = () => {
    if (preloadedQuestions) {
      // 미리 준비된 문제가 있으면 즉시 시험 시작
      setCurrentTestList(preloadedQuestions);
      setTestIndex(0);
      setScore(0);
      setFeedback(null);
      setStage('test');
      
      // 중복 방지를 위해 이번에 사용한 문제 목록 업데이트 (최대 45개 기억)
      const currentQs = preloadedQuestions.map(q => q.q);
      const newUsedQs = [...usedQuestions, ...currentQs].slice(-45);
      setUsedQuestions(newUsedQs);
      
      // 다음 시험을 위해 백그라운드에서 다시 문제 생성 시작 (중복 방지 목록 전달)
      setPreloadedQuestions(null); 
      preloadQuestions(newUsedQs); 
    } else {
      // 어르신이 너무 빨리 넘어와서 아직 문제가 준비 안 된 경우 대기 화면 표시
      setStage('loading_test');
    }
  };

  // 대기 화면(loading_test) 상태일 때, 백그라운드 문제가 완성되면 자동으로 시험 시작
  useEffect(() => {
    if (stage === 'loading_test' && preloadedQuestions) {
      proceedToTest();
    }
  }, [stage, preloadedQuestions]);

  // --------------------------------------------------------
  // 진행 함수
  // --------------------------------------------------------
  const handleNextLearn = () => {
    if (learnIndex < learnList.length - 1) {
      setLearnIndex(learnIndex + 1);
    } else {
      setChatHistory([{ role: 'model', text: '엄마 나 폰 액정 깨져서 수리 맡겼어. 폰 보험 들어야 하는데 신분증 사진 앞면이랑 신용카드 번호 좀 찍어서 보내줘. 급해!' }]);
      setFeedback(null);
      setStage('practice');
    }
  };

  const handlePrevLearn = () => {
    if (learnIndex > 0) {
      setLearnIndex(learnIndex - 1);
    }
  };

  // --- AI 채팅 (실습) 로직 ---
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (stage === 'practice') {
      scrollToBottom();
    }
  }, [chatHistory, isTyping, stage]);

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;
    
    const newUserMsg = { role: 'user', text };
    const updatedHistory = [...chatHistory, newUserMsg];
    setChatHistory(updatedHistory);
    setInputText('');
    setIsTyping(true);

    try {
      const apiKey = "";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
      
      const contents = updatedHistory.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: "당신은 보이스피싱 사기꾼입니다. 자녀를 사칭하여 어르신에게 폰이 고장났으니 신분증 사진, 신용카드 번호, 또는 계좌 비밀번호를 달라고 재촉하세요. 말투는 한국어로 친근하지만 매우 다급하게 하세요. 반드시 1~2문장으로 짧게 대답하세요. 만약 어르신이 '신고하겠다', '누구냐', '직접 통화하자', '안 속는다' 등 의심하거나 거부하면, 핑계를 대며 화를 내거나 당황하며 도망가는 반응을 보이세요." }]
          }
        })
      });

      const data = await response.json();
      if (data.candidates && data.candidates[0].content.parts[0].text) {
        const aiReply = data.candidates[0].content.parts[0].text;
        setChatHistory(prev => [...prev, { role: 'model', text: aiReply }]);
      } else {
        throw new Error("API 응답 오류");
      }
    } catch (error) {
      console.error("AI 응답 실패:", error);
      setChatHistory(prev => [...prev, { role: 'model', text: "아 엄마 진짜 바빠죽겠는데 빨리 신분증이랑 카드 사진 좀 보내줘!!" }]);
    } finally {
      setIsTyping(false);
    }
  };

  const finishPractice = () => {
    setFeedback({
      isCorrect: true,
      message: "아주 잘하셨습니다! 가족이 문자로 신분증이나 돈을 요구하면 무조건 사기입니다. 상대방과 길게 대화하지 말고 이렇게 바로 '차단'하는 것이 최고의 예방법입니다."
    });
  };

  const handleTestAnswer = (answer) => {
    const current = currentTestList[testIndex];
    const isCorrect = answer === current.a;
    
    if (isCorrect) setScore(score + 1);
    
    setFeedback({
      isCorrect,
      message: current.exp
    });
  };

  const nextTest = () => {
    setFeedback(null);
    if (testIndex < currentTestList.length - 1) {
      setTestIndex(testIndex + 1);
    } else {
      setStage('result');
    }
  };

  const restart = () => {
    setStage('home');
    setLearnIndex(0);
    setTestIndex(0);
    setScore(0);
    setFeedback(null);
  };


  // --------------------------------------------------------
  // 렌더링: 홈 화면
  // --------------------------------------------------------
  if (stage === 'home') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-amber-50 p-6 text-center">
        <ShieldAlert className="w-32 h-32 text-blue-600 mb-6" />
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 word-keep-all leading-tight">
          어르신을 위한 <br/> <span className="text-red-600">완벽한 보이스피싱</span> <br/> 예방 교실
        </h1>
        <p className="text-2xl text-gray-700 mb-10 word-keep-all font-bold">
          이 어플 하나면 사기 걱정 끝!<br/>소중한 재산을 지키는 3단계 교육
        </p>
        <button 
          onClick={() => setStage('learn')}
          className="bg-blue-600 text-white text-3xl font-bold py-6 px-12 rounded-2xl shadow-xl hover:bg-blue-700 transition w-full max-w-md flex items-center justify-center"
        >
          <BookOpen className="w-10 h-10 mr-4" /> 교육 시작하기
        </button>
      </div>
    );
  }

  // --------------------------------------------------------
  // 렌더링: 학습 화면
  // --------------------------------------------------------
  if (stage === 'learn') {
    const current = learnList[learnIndex];
    return (
      <div className="flex flex-col items-center justify-between min-h-screen bg-white p-6 text-center">
        <div className="w-full max-w-2xl mt-8 flex flex-col items-center">
          <div className="bg-gray-200 text-gray-800 text-xl font-bold py-3 px-8 rounded-full mb-8">
            필수 학습하기 ({learnIndex + 1} / {learnList.length})
          </div>
          {current.icon}
          <h2 className="text-4xl font-extrabold text-gray-900 mb-8 word-keep-all">{current.title}</h2>
          <div className="bg-amber-100 p-8 rounded-2xl border-4 border-amber-300 w-full shadow-lg">
            <p className="text-3xl leading-snug text-gray-800 word-keep-all font-bold">
              {current.description}
            </p>
          </div>
        </div>

        <div className="mt-12 w-full max-w-md flex flex-col space-y-4 mb-8">
          <button 
            onClick={handleNextLearn}
            className="bg-green-600 text-white text-3xl font-bold py-6 px-12 rounded-2xl shadow-xl hover:bg-green-700 transition w-full flex items-center justify-center"
          >
            {learnIndex < learnList.length - 1 ? '다음 내용 보기' : '모의 훈련 넘어가기'} <ChevronRight className="w-10 h-10 ml-2" />
          </button>

          {learnIndex > 0 && (
            <button 
              onClick={handlePrevLearn}
              className="bg-slate-400 text-white text-2xl font-bold py-5 px-12 rounded-2xl shadow-xl hover:bg-slate-500 transition w-full flex items-center justify-center"
            >
              <ChevronLeft className="w-8 h-8 mr-2" /> 이전 내용 다시 보기
            </button>
          )}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------
  // 렌더링: 실습 화면 (AI 채팅 어플 스타일)
  // --------------------------------------------------------
  if (stage === 'practice') {
    const canBlock = chatHistory.length >= 3 && !isTyping;

    return (
      <div className="flex flex-col h-screen bg-blue-50 max-w-3xl mx-auto w-full relative">
        {/* 상단 헤더 */}
        <div className="bg-blue-600 text-white p-5 flex items-center shadow-md shrink-0">
          <Bot className="w-14 h-14 bg-white text-blue-600 rounded-full p-2 mr-4" />
          <div>
            <h2 className="text-3xl font-bold">사랑하는 아들❤️</h2>
            <p className="text-lg opacity-80 mt-1">AI 사기꾼과 모의 대화 실습 중...</p>
          </div>
        </div>

        {/* 채팅 영역 */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-blue-50">
          <div className="bg-white text-red-600 text-xl font-bold py-4 px-6 rounded-2xl text-center mb-8 shadow-sm border-2 border-red-200 word-keep-all">
            🚨 미션: 사기꾼의 가짜 신분증 요구나 송금 요구에 속지 말고, 대화를 시도하다 이상하면 '차단하기' 버튼을 누르세요!
          </div>

          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'model' ? 'justify-start' : 'justify-end'}`}>
              {msg.role === 'model' && <Bot className="w-12 h-12 text-gray-500 mr-3 mt-1 shrink-0" />}
              <div className={`max-w-[85%] p-5 text-2xl font-bold shadow-md word-keep-all ${
                msg.role === 'model' 
                  ? 'bg-white text-gray-900 border border-gray-200 rounded-3xl rounded-tl-sm' 
                  : 'bg-yellow-300 text-gray-900 rounded-3xl rounded-tr-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <Bot className="w-12 h-12 text-gray-500 mr-3 mt-1 shrink-0" />
              <div className="bg-white p-5 rounded-3xl rounded-tl-sm text-2xl font-bold text-gray-500 shadow-md border border-gray-200 animate-pulse">
                상대방이 메시지를 입력 중입니다...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* 하단 입력창 및 액션 버튼 */}
        <div className="bg-white border-t-2 border-gray-200 p-4 shrink-0 flex flex-col space-y-4 pb-8">
          {/* 어르신을 위한 빠른 추천 답변 */}
          {!feedback && (
            <div className="flex space-x-3 overflow-x-auto pb-2">
              <button onClick={() => handleSendMessage("절대 안돼. 신분증 사진은 보낼 수 없어!")} className="bg-gray-100 border-2 border-gray-300 rounded-full px-5 py-3 text-xl font-bold text-gray-700 whitespace-nowrap shrink-0 hover:bg-gray-200">
                "신분증은 못 보내!"
              </button>
              <button onClick={() => handleSendMessage("너 내 아들 아니지? 직접 전화해봐!")} className="bg-gray-100 border-2 border-gray-300 rounded-full px-5 py-3 text-xl font-bold text-gray-700 whitespace-nowrap shrink-0 hover:bg-gray-200">
                "직접 전화해봐"
              </button>
            </div>
          )}

          <div className="flex items-center space-x-3">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputText)}
              placeholder="직접 입력하려면 여기를 누르세요..."
              className="flex-1 bg-gray-50 border-2 border-gray-300 rounded-full px-6 py-4 text-xl font-bold text-gray-900 focus:outline-none focus:border-blue-500"
              disabled={!!feedback || isTyping}
            />
            <button 
              onClick={() => handleSendMessage(inputText)}
              disabled={!inputText.trim() || !!feedback || isTyping}
              className="bg-blue-600 text-white p-4 rounded-full disabled:bg-gray-400 shadow-md transition shrink-0"
            >
              <Send className="w-10 h-10 ml-1" />
            </button>
          </div>

          {/* 차단 및 신고 버튼 */}
          {!feedback && (
            <div className="mt-2">
              {canBlock ? (
                <button 
                  onClick={finishPractice}
                  className="w-full bg-red-600 text-white text-3xl font-black py-6 rounded-2xl shadow-2xl hover:bg-red-700 animate-pulse flex justify-center items-center transition ring-4 ring-red-300"
                >
                  <AlertTriangle className="w-10 h-10 mr-3" /> 
                  🚫 사기꾼 차단 및 신고 (정답)
                </button>
              ) : (
                <div className="w-full bg-slate-100 text-slate-600 text-2xl font-bold py-6 rounded-2xl flex justify-center items-center border-4 border-slate-300 border-dashed">
                  {isTyping 
                    ? "💬 상대방의 답장을 기다리는 중입니다..." 
                    : "👆 먼저 위 버튼을 눌러 답장을 보내보세요"}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 피드백 모달 */}
        {feedback && (
          <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center p-6 z-50">
            <div className="bg-white p-10 rounded-3xl w-full max-w-2xl text-center shadow-2xl">
              {feedback.isCorrect ? (
                <CheckCircle className="w-32 h-32 text-green-500 mx-auto mb-6" />
              ) : (
                <XCircle className="w-32 h-32 text-red-500 mx-auto mb-6" />
              )}
              <h3 className={`text-4xl font-extrabold mb-8 word-keep-all ${feedback.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                {feedback.isCorrect ? "정답입니다! 훌륭합니다!" : "위험합니다! 속으셨습니다."}
              </h3>
              <p className="text-3xl text-gray-800 font-bold leading-relaxed mb-12 word-keep-all">
                {feedback.message}
              </p>
              <button 
                onClick={proceedToTest}
                className="bg-purple-600 text-white text-4xl font-bold py-6 px-12 rounded-2xl shadow-xl w-full flex items-center justify-center hover:bg-purple-700 transition"
              >
                다음: 마지막 시험 보기 <ChevronRight className="w-12 h-12 ml-2" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------
  // 렌더링: 시험 로딩 화면 (AI 문제 생성 중)
  // --------------------------------------------------------
  if (stage === 'loading_test') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-purple-50 p-6 text-center">
        <Loader2 className="w-32 h-32 text-purple-600 mb-8 animate-spin" />
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 word-keep-all leading-tight">
          인공지능 선생님이<br/>총 15개의 새로운 시험 문제를<br/>만들고 있습니다...
        </h2>
        <p className="text-2xl text-gray-700 font-bold word-keep-all">
          잠시만 기다려 주세요! (약 5~10초 소요)
        </p>
      </div>
    );
  }

  // --------------------------------------------------------
  // 렌더링: 시험 화면 (O/X 퀴즈)
  // --------------------------------------------------------
  if (stage === 'test') {
    const current = currentTestList[testIndex];
    if (!current) return null;

    return (
      <div className="flex flex-col items-center justify-between min-h-screen bg-gray-50 p-6 text-center relative">
        <div className="w-full max-w-2xl mt-8">
          <div className="bg-purple-200 text-purple-900 text-2xl font-bold py-3 px-8 rounded-full mb-8 inline-block">
            최종 평가 시험 ({testIndex + 1} / {currentTestList.length})
          </div>
          
          <div className="bg-white p-10 rounded-3xl border-4 border-purple-300 w-full shadow-xl mb-12 min-h-[250px] flex items-center justify-center">
            <p className="text-3xl md:text-4xl leading-snug text-gray-900 font-extrabold word-keep-all">
              {current.q}
            </p>
          </div>

          {!feedback && (
            <div className="flex flex-row space-x-6">
              <button 
                onClick={() => handleTestAnswer('O')}
                className="flex-1 bg-blue-600 text-white text-7xl font-black py-16 rounded-3xl shadow-xl hover:bg-blue-700 transition"
              >
                O
              </button>
              <button 
                onClick={() => handleTestAnswer('X')}
                className="flex-1 bg-red-500 text-white text-7xl font-black py-16 rounded-3xl shadow-xl hover:bg-red-600 transition"
              >
                X
              </button>
            </div>
          )}
        </div>

        {/* 피드백 모달 */}
        {feedback && (
          <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center p-6 z-50">
            <div className="bg-white p-10 rounded-3xl w-full max-w-2xl text-center shadow-2xl">
              <h3 className={`text-4xl font-extrabold mb-6 ${feedback.isCorrect ? 'text-blue-600' : 'text-red-600'}`}>
                {feedback.isCorrect ? "정답입니다!" : "틀렸습니다!"}
              </h3>
              <p className="text-3xl text-gray-800 font-bold leading-relaxed mb-10 word-keep-all">
                {feedback.message}
              </p>
              <button 
                onClick={nextTest}
                className="bg-purple-600 text-white text-3xl font-bold py-6 px-12 rounded-2xl shadow-xl w-full"
              >
                {testIndex < currentTestList.length - 1 ? '다음 문제' : '결과 보기'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------
  // 렌더링: 결과 화면
  // --------------------------------------------------------
  if (stage === 'result') {
    let resultMessage = "";
    let bgColor = "";
    const totalQuestions = currentTestList.length;

    if (score === totalQuestions) {
      resultMessage = "만점입니다! 이제 보이스피싱 사기꾼에게 절대 당하지 않으실 겁니다!";
      bgColor = "bg-green-100";
    } else if (score >= Math.floor(totalQuestions * 0.7)) {
      resultMessage = "참 잘하셨습니다! 조금만 더 주의하시면 안전하게 재산을 지킬 수 있습니다.";
      bgColor = "bg-blue-100";
    } else {
      resultMessage = "위험할 수 있습니다. 안심하실 수 있도록 한 번 더 학습해 보시면 좋겠습니다.";
      bgColor = "bg-red-100";
    }

    return (
      <div className={`flex flex-col items-center justify-center min-h-screen ${bgColor} p-6 text-center`}>
        <ShieldAlert className="w-32 h-32 text-green-600 mb-6" />
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6 word-keep-all">
          최종 평가 결과
        </h1>
        <div className="bg-white p-10 rounded-3xl shadow-xl mb-10 w-full max-w-md">
          <p className="text-4xl font-bold text-gray-700 mb-4">
            총 {totalQuestions}문제 중
          </p>
          <p className="text-7xl font-black text-blue-600 mb-6">
            {score}점
          </p>
          <p className="text-2xl font-bold text-gray-800 word-keep-all">
            {resultMessage}
          </p>
        </div>

        <div className="flex flex-col w-full max-w-md space-y-4">
          <button 
            onClick={proceedToTest}
            className="bg-purple-600 text-white text-3xl font-bold py-6 px-12 rounded-2xl shadow-xl hover:bg-purple-700 transition flex items-center justify-center"
          >
            <RefreshCw className="w-8 h-8 mr-4" /> AI 문제로 다시 보기
          </button>
          <button 
            onClick={restart}
            className="bg-blue-600 text-white text-3xl font-bold py-6 px-12 rounded-2xl shadow-xl hover:bg-blue-700 transition flex items-center justify-center"
          >
            <Home className="w-8 h-8 mr-4" /> 처음부터 다시 하기
          </button>
        </div>
        
        <p className="mt-12 text-2xl font-bold text-red-600 bg-white px-6 py-4 rounded-full shadow border-2 border-red-200 word-keep-all">
          ☎ 의심스러울 땐 즉시: 112(경찰) 또는 1332(금융감독원)
        </p>
      </div>
    );
  }

  return null;
}