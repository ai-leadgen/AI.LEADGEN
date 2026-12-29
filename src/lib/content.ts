export const languages = ['繁體中文', '简体中文', 'English', '日本語', '한국어'] as const;
export type Language = 0 | 1 | 2 | 3 | 4;
const text = (zh: string, cn: string, en: string, ja: string, ko: string) => [zh, cn, en, ja, ko] as const;
export const copy = {
 brand: text('AI 獲客神隊友','AI 获客神队友','Your AI sales teammate','AI 営業パートナー','AI 영업 파트너'),
 radar: text('買家雷達','买家雷达','Buyer radar','買い手レーダー','구매자 레이더'),
 video: text('短影音腳本','短视频脚本','Video scripts','動画台本','영상 스크립트'),
 pricing: text('方案與定價','方案与定价','Plans & pricing','プランと料金','플랜 및 가격'),
 install: text('安裝 App','安装 App','Install app','アプリを追加','앱 설치'),
 login: text('會員 / 管理員登入','会员 / 管理员登录','Member / Admin login','会員 / 管理者ログイン','회원 / 관리자 로그인'),
 eyebrow: text('讓 AI 找買家，讓你專心成交','让 AI 找买家，让你专心成交','LESS PROSPECTING. MORE CLOSING.','買い手探しは AI に。あなたは成約に集中。','고객 발굴은 AI에게. 당신은 계약에 집중.'),
 headline1: text('每天花 10 分鐘複製貼上','每天花 10 分钟复制粘贴','10 minutes a day.','毎日 10 分、コピーするだけ。','하루 10분, 복사하고 붙여넣기.'),
 headline2: text('只要成交 1 單','只要成交 1 单','One deal is all it takes.','たった 1 件の成約で、','단 한 건의 계약으로'),
 headline3: text('就賺回整年系統費','就赚回整年系统费','A whole year, paid for.','年間のシステム費用を回収。','1년 이용료를 회수하세요.'),
 intro: text('告別盲目開發。AI 為你找到正在尋求解決方案的買家，\n搭配精準切入分析與顧問式話術，讓每一次對話更靠近成交。','告别盲目开发。AI 为你找到正在寻求解决方案的买家，\n搭配精准切入分析与顾问式话术，让每一次对话更靠近成交。','Stop chasing cold leads. Find buyers already looking for solutions,\nwith intelligent insights and value-first messages that start real conversations.','見込み客探しに迷う必要はありません。解決策を求める買い手と、\n洞察に基づいた価値ある会話を始めましょう。','무작위 영업은 이제 그만. 해결책을 찾는 고객과\n정확한 분석 및 가치 중심 메시지로 대화를 시작하세요.'),
 cta: text('免費查看今日買家','免费查看今日买家','Explore today’s buyers','今日の買い手を無料で見る','오늘의 구매자 무료 확인'),
 cta2: text('探索 VIP 方案','探索 VIP 方案','Explore VIP plans','VIP プランを見る','VIP 플랜 살펴보기'),
 noCard: text('免信用卡','无需信用卡','No credit card needed','カード登録不要','카드 등록 불필요'),
 five: text('5 筆完整免費名單','5 条完整免费名单','5 complete leads, free','5 件の無料リード','완전한 무료 리드 5개'),
 market: text('支援全球 5 大語系','支持全球 5 大语言','5 languages. Global reach.','5 言語で世界へ','5개 언어, 글로벌 영업'),
 live: text('雲端 24H 自動運作中','云端 24H 自动运行中','Cloud radar runs 24/7','クラウドが 24 時間稼働','클라우드 24시간 운영'),
 todayCount: text('今日已為全球業務過濾出','今日已为全球业务筛选出','High-intent buyers identified today:','本日の高意欲な買い手：','오늘 발견된 구매 의향 고객:'),
 buyers: text('筆高意願買家','条高意愿买家','buyers','件','명'),
 sample: text('展示資料','演示数据','DEMO DATA','デモデータ','데모 데이터'),
 trusted: text('專為高效成交而生','专为高效成交而生','BUILT FOR PEOPLE WHO CLOSE','成約を生み出すプロのために','성과를 만드는 전문가를 위해'),
 insurance: text('保險顧問','保险顾问','Insurance advisors','保険アドバイザー','보험 컨설턴트'),
 sales: text('直銷菁英','直销精英','Direct sales professionals','販売のプロ','직접 판매 전문가'),
 business: text('中小企業主','中小企业主','Small business owners','中小企業オーナー','중소기업 대표'),
 financial: text('財務規劃師','财务规划师','Financial planners','ファイナンシャルプランナー','재무 설계사'),
 daily: text('今日高意願買家','今日高意愿买家','Today’s high-intent buyers','今日の高意欲な買い手','오늘의 구매 의향 고객'),
 dailySub: text('找對人、說對話。你的下一筆成交，從這裡開始。','找对人、说对话。你的下一笔成交，从这里开始。','The right people. The right words. Your next deal starts here.','適切な相手に、適切な言葉を。次の成約はここから。','맞는 고객에게 맞는 말로. 다음 계약은 여기서 시작됩니다.'),
 updated: text('今日更新','今日更新','Updated today','本日更新','오늘 업데이트'),
 all: text('全部買家','全部买家','All buyers','すべて','전체 고객'),
 finance: text('理財規劃','理财规划','Financial planning','資産形成','재무 계획'),
 hustle: text('副業創業','副业创业','Side hustles','副業・起業','부업 및 창업'),
 owners: text('企業主','企业主','Business owners','企業オーナー','기업 대표'),
 search: text('搜尋需求、關鍵字…','搜索需求、关键词…','Search needs or keywords…','ニーズやキーワードを検索…','니즈 또는 키워드 검색…'),
 intent: text('成交意願','成交意愿','Buyer intent','購買意欲','구매 의향'),
 insight: text('切入點分析','切入点分析','Your opportunity','アプローチ分析','접근 포인트 분석'),
 opener: text('顧問式破冰話術','顾问式破冰话术','Value-first icebreaker','相談型の会話メッセージ','컨설팅형 대화 메시지'),
 clone: text('一鍵複製話術','一键复制话术','Copy icebreaker','メッセージをコピー','메시지 복사'),
 copied: text('已複製','已复制','Copied','コピーしました','복사됨'),
 unlock: text('解鎖更多高意願買家','解锁更多高意愿买家','Your next deal is waiting','次の成約が待っています','다음 계약이 기다립니다'),
 lockSub: text('升級 VIP，解鎖今日全部買家\n與短影音獲客系統','升级 VIP，解锁今日全部买家\n与短视频获客系统','Unlock every buyer and the\nshort-video lead generation toolkit.','VIP で全リードと\n動画集客ツールを解放。','VIP로 모든 고객과\n숏폼 영상 도구를 이용하세요.'),
 unlockCta: text('升級 VIP 解鎖','升级 VIP 解锁','Unlock with VIP','VIP で解放','VIP로 잠금 해제'),
 count: text('筆買家名單','条买家名单','buyer leads','件のリード','개 고객 리드'),
 videoTitle: text('把專業，變成下一支爆款短影音。','把专业，变成下一条爆款短视频。','Turn your expertise into your next great video.','専門知識を、次の動画へ。','전문 지식을 다음 영상으로.'),
 videoSub: text('30 秒吸睛開場、價值內容與行動呼籲，讓對的買家主動找到你。','30 秒吸睛开场、价值内容与行动号召，让对的买家主动找到你。','A 30-second hook, value-packed story, and a clear call to action.','30 秒のフック、価値ある内容、行動を促す言葉。','30초 훅, 가치 있는 내용, 명확한 행동 유도.'),
 generator: text('開啟腳本工作室','打开脚本工作室','Open script studio','台本スタジオを開く','스크립트 스튜디오 열기'),
 studio: text('短影音腳本工作室','短视频脚本工作室','Short-video script studio','動画台本スタジオ','숏폼 스크립트 스튜디오'),
 industry: text('你的產業或主題','你的行业或主题','Your industry or topic','業種・テーマ','업종 또는 주제'),
 industryHint: text('例如：保險、健康、副業','例如：保险、健康、副业','e.g. Insurance, health, side hustles','例：保険、健康、副業','예: 보험, 건강, 부업'),
 generate: text('一鍵生成吸睛短影音腳本','一键生成吸睛短视频脚本','Generate a 30-second script','30 秒の台本を作成','30초 스크립트 생성'),
 template: text('模板示範 · 非即時 AI 生成','模板演示 · 非实时 AI 生成','Template demo · not live AI generation','テンプレートデモ · リアルタイム AI ではありません','템플릿 데모 · 실시간 AI 생성 아님'),
 hook: text('黃金前 3 秒 · 口播開場','黄金前 3 秒 · 口播开场','Golden first 3 seconds · spoken hook','最初の 3 秒 · フック','첫 3초 · 훅'),
 body: text('主體內容 · 3–25 秒','主体内容 · 3–25 秒','Body · 3–25s','本編 · 3–25 秒','본문 · 3–25초'),
 action: text('CTA 行動呼籲 · 25–30 秒','CTA 行动号召 · 25–30 秒','Call to action · 25–30s','CTA · 25–30 秒','CTA · 25–30초'),
 priceTitle: text('一筆成交，開啟無限可能。','一笔成交，开启无限可能。','One deal. Unlimited possibilities.','一つの成約が、可能性を広げる。','한 번의 계약, 무한한 가능성.'),
 priceSub: text('選擇你的成長節奏。每一個方案，都是更聰明的業務投資。','选择你的成长节奏。每一个方案，都是更聪明的业务投资。','Choose your pace of growth. A smarter investment in every conversation.','成長に合わせたプラン。すべての会話を賢い投資に。','성장 속도에 맞는 플랜. 모든 대화에 더 현명하게 투자하세요.'),
 monthly: text('月繳方案','月付方案','Monthly','月払い','월간'),
 annual: text('年繳方案','年付方案','Annual','年払い','연간'),
 month: text('/ 月','/ 月','/ month','/ 月','/ 월'),
 year: text('/ 年','/ 年','/ year','/ 年','/ 년'),
 popular: text('最熱銷推薦','最热门推荐','MOST POPULAR','人気 No.1','가장 인기'),
 choose: text('選擇方案','选择方案','Choose plan','プランを選ぶ','플랜 선택'),
 billing: text('所有方案皆採美金計費，數位服務開通後恕不退費；可隨時於會員後台一鍵取消下次自動續訂，系統將於每次扣款前 3 天發送 Email 與站內提醒。','所有方案均以美元计费，数字服务开通后不退款；可随时在会员后台取消下次自动续订，系统将在每次扣款前 3 天发送邮件与站内提醒。','All plans are billed in USD. Activated digital services are non-refundable. Cancel your next renewal anytime in your member dashboard. Email and in-app reminders are scheduled 3 days before each charge.','すべて米ドル決済です。開始後のデジタルサービスは返金不可。次回更新は会員画面からいつでも取消可能。請求 3 日前にメールとアプリ内で通知します。','모든 플랜은 USD로 결제됩니다. 활성화된 디지털 서비스는 환불 불가합니다. 회원 화면에서 다음 갱신을 취소할 수 있으며 결제 3일 전 이메일과 앱 알림을 제공합니다.'),
 demoNotice: text('目前為展示模式：不會收費，也不會發送續訂提醒。','目前为演示模式：不会收费，也不会发送续订提醒。','Demo mode: no charges or renewal reminders are sent.','デモモード：課金や更新通知は行われません。','데모 모드: 결제 및 갱신 알림이 발송되지 않습니다.'),
 terms: text('服務條款','服务条款','Terms of service','利用規約','이용 약관'),
 privacy: text('隱私權政策','隐私政策','Privacy policy','プライバシーポリシー','개인정보 정책'),
 refund: text('退款與取消政策','退款与取消政策','Refund & cancellation','返金・取消ポリシー','환불 및 취소 정책'),
 demoAccess: text('開啟 VIP 展示體驗','开启 VIP 演示体验','Enter the VIP experience','VIP デモを体験','VIP 데모 체험'),
 demoDesc: text('使用 VIP888 體驗完整功能。這不是正式會員驗證，所有名單與財務數據均為示範。','使用 VIP888 体验完整功能。这不是正式会员验证，所有名单与财务数据均为演示。','Use VIP888 to explore all features. This is not real account authentication. All leads and financial figures are samples.','VIP888 で全機能を体験。正式な認証ではなく、リードと財務情報はすべてサンプルです。','VIP888로 모든 기능을 체험하세요. 실제 계정 인증이 아니며 고객과 재무 정보는 샘플입니다.'),
 code: text('VIP 體驗碼','VIP 体验码','VIP demo code','VIP デモコード','VIP 데모 코드'),
 enter: text('進入 VIP 體驗','进入 VIP 体验','Unlock VIP demo','VIP デモに入る','VIP 데모 시작'),
 wrong: text('體驗碼不正確，請輸入 VIP888。','体验码不正确，请输入 VIP888。','Incorrect demo code. Please enter VIP888.','コードが違います。VIP888 を入力してください。','코드가 틀렸습니다. VIP888을 입력하세요.'),
 dashboard: text('財務與會員後台','财务与会员后台','Finance & members','財務・会員ダッシュボード','재무 및 회원 관리'),
 logout: text('結束體驗','结束体验','Exit demo','デモを終了','데모 종료'),
 active: text('活躍訂閱會員','活跃订阅会员','Active subscribers','有効な会員数','활성 구독자'),
 cron: text('自動排程狀態','自动任务状态','Automation status','自動実行ステータス','자동 실행 상태'),
 notLive: text('示範 · 尚未連接','演示 · 尚未连接','Demo · not connected','デモ · 未接続','데모 · 미연결'),
 revenue: text('方案營收概況','方案营收概况','Revenue by plan','プラン別売上','플랜별 매출'),
 subscribers: text('訂閱人數','订阅人数','Subscribers','会員数','구독자'),
 canceled: text('已取消示範續訂；沒有實際訂閱受到影響。','已取消演示续订；没有实际订阅受到影响。','Demo renewal canceled. No real subscription was changed.','デモ更新を取消しました。実際の契約への影響はありません。','데모 갱신이 취소되었습니다. 실제 구독에는 영향이 없습니다.'),
 close: text('關閉','关闭','Close','閉じる','닫기'),
 installHelp: text('在 Chrome 或 Edge 開啟已發布網站，從網址列選擇安裝。iPhone：Safari → 分享 → 加入主畫面。安裝功能取決於瀏覽器；不支援離線使用。','在 Chrome 或 Edge 打开已发布网站，从地址栏选择安装。iPhone：Safari → 分享 → 添加到主屏幕。安装功能取决于浏览器，不支持离线使用。','Open the published site in Chrome or Edge and choose Install in the address bar. On iPhone: Safari → Share → Add to Home Screen. Availability depends on your browser. Offline use is not included.','公開サイトを Chrome / Edge で開きアドレスバーからインストール。iPhone は Safari → 共有 → ホーム画面に追加。オフライン機能はありません。','게시된 사이트를 Chrome 또는 Edge에서 열고 주소창에서 설치하세요. iPhone: Safari → 공유 → 홈 화면에 추가. 오프라인 기능은 없습니다.'),
 legalDraft: text('政策草案 · 正式營運前需法律審閱','政策草案 · 正式运营前需法律审核','Policy draft · legal review required before launch','ポリシー草案 · 公開前に法務確認が必要','정책 초안 · 운영 전 법률 검토 필요'),
 privacyBody: text('此展示不會建立帳號或儲存會員個人資料。體驗碼、篩選與腳本僅存在本次頁面工作階段。正式服務上線前須補齊營運者資訊、資料來源、保存期限與聯絡方式。','本演示不创建账户或保存会员个人信息。体验码、筛选与脚本只在本次页面会话中使用。正式上线前须补充运营者信息、数据来源、保留期限与联系方式。','This demo does not create accounts or store member profiles. Demo access, filters, and scripts exist only in this page session. Before live operation, identify the operator, data sources, retention periods, and privacy contact.','本デモはアカウントや会員プロフィールを保存しません。操作と台本はこのページ内のみです。運営前に運営者、データ元、保存期間、連絡先を明記してください。','이 데모는 계정 또는 회원 프로필을 저장하지 않습니다. 데모 접근, 필터, 스크립트는 현재 페이지 세션에만 존재합니다. 운영 전 운영자, 데이터 소스, 보관 기간, 연락처를 명시해야 합니다.'),
 termsBody: text('本平台示範名單、分數、話術與財務數據僅供產品體驗，不保證成交或收益。不得用於垃圾訊息或違反平台規範的聯繫。正式提供服務前，營運者需確認名單來源合法、取得必要授權並審閱完整條款。','演示名单、评分、话术和财务数据仅供体验，不保证成交或收益。不得用于垃圾信息或违反平台规则的联系。正式服务前须确认数据来源合法，取得必要授权并审核完整条款。','Sample leads, scores, messages, and financial data are for product exploration only. No sales or income are guaranteed. Do not send spam or violate source-platform rules. Before live service, verify lawful sourcing, required permissions, and complete terms.','リード、スコア、メッセージ、財務データは体験用です。成約や収益を保証しません。迷惑行為は禁止です。実運用前にデータの合法性、許諾、完全な規約を確認してください。','샘플 고객, 점수, 메시지, 재무 데이터는 체험용이며 수익을 보장하지 않습니다. 스팸 및 플랫폼 규칙 위반은 금지됩니다. 운영 전 합법적 소싱, 필요한 권한, 완전한 약관을 확인하세요.'),
 footer: text('更聰明地開發，更有溫度地成交。','更聪明地开发，更有温度地成交。','Smarter prospecting. More human conversations.','賢い開拓、人に寄り添う成約。','더 스마트한 발굴, 더 따뜻한 대화.'),
 view: text('目前顯示','当前显示','Showing','表示中','표시 중'),
 recommended: text('推薦給認真成長的你','推荐给认真成长的你','For your next stage of growth','次の成長ステージへ','다음 성장 단계를 위해'),
 shot: text('畫面建議','画面建议','Shot direction','映像の指示','화면 연출'),
 generating: text('AI 腳本生成中…','AI 脚本生成中…','Generating your script…','台本を生成中…','스크립트 생성 중…'),
 copyScript: text('一鍵複製完整腳本','一键复制完整脚本','Copy full script','台本をすべてコピー','전체 스크립트 복사'),
 pack: text('📋 複製完整開發包 (痛點+話術)','📋 复制完整开发包 (痛点+话术)','📋 Copy full outreach pack','📋 営業パックをコピー','📋 영업 패키지 복사'),
 copiedOk: text('已複製成功！','已复制成功！','Copied successfully!','コピーしました！','복사 완료!'),
 copyFail: text('無法存取剪貼簿，請手動複製。','无法访问剪贴板，请手动复制。','Clipboard unavailable. Please copy manually.','クリップボードを利用できません。手動でコピーしてください。','클립보드를 사용할 수 없습니다. 직접 복사하세요.'),
 found: text('已為「{q}」生成專屬高意願買家','已为「{q}」生成专属高意愿买家','Tailored high-intent buyers for “{q}”','「{q}」向けの高意欲な買い手','“{q}” 맞춤 구매 의향 고객'),
 reminders: text('扣款前 3 天提醒排程','扣款前 3 天提醒计划','3-day billing reminders','請求 3 日前リマインダー','결제 3일 전 알림'),
 nextCharge: text('下次扣款','下次扣款','Next charge','次回請求','다음 결제'),
 remindOn: text('提醒日','提醒日','Reminder','通知日','알림일'),
 cancelShort: text('取消續訂','取消续订','Cancel renewal','更新を取消','갱신 취소'),
 canceledShort: text('已取消','已取消','Canceled','取消済み','취소됨'),
} as const;
export type CopyKey = keyof typeof copy;
export function t(key: CopyKey, language: Language): string { return copy[key][language]; }
export const canViewLead = (index: number, vip: boolean) => vip || index < 5;
export const isDemoCode = (code: string) => code.trim().toUpperCase() === 'VIP888';
export const prices = [49.9, 99.9, 199.9, 299.9, 299.9, 399.9, 499.9, 999.9];
export const planNames = ['Starter', 'Pro', 'Elite', 'Enterprise', 'Starter', 'Pro', 'Flagship', 'Global'];
export const leadsPerDay = [10, 25, 60, Infinity, 10, 30, 100, Infinity];
export const scriptsPerMonth = [15, 50, 150, Infinity, 15, 80, 300, Infinity];
export const sampleSubscribers = [48, 76, 31, 12, 54, 142, 67, 18];
export function monthlyRevenue(price: number, subscribers: number, annual: boolean) { return price * subscribers / (annual ? 12 : 1); }
export const sampleMembers = [{ name: 'Lin · Demo', plan: 5, days: 3 }, { name: 'Chen · Demo', plan: 1, days: 5 }, { name: 'Sato · Demo', plan: 6, days: 9 }, { name: 'Kim · Demo', plan: 0, days: 14 }, { name: 'Wang · Demo', plan: 7, days: 21 }];
export const reminderDate = (charge: Date) => new Date(charge.getTime() - 3 * 86_400_000);
export const keywordRadars = [3, 10, 30, Infinity, 3, 15, 50, Infinity];
export const followSteps = [3, 5, 7, 10, 3, 5, 10, 15];
export const teamSeats = [1, 1, 2, 3, 1, 2, 5, 10];
const alertPace = ['weekly', 'daily', 'realtime', 'realtime', 'weekly', 'daily', 'realtime', 'realtime'] as const;
const crmFormats = ['CSV', 'CSV + Sheets', 'CSV + Sheets + API', 'CSV + Sheets + API + Webhook'];
export const featureText = {
 leads: text('筆每日 AI 精準買家名單','条每日 AI 精准买家名单','daily AI buyer leads','件の AI リード / 日','개 AI 리드 / 일'),
 scripts: text('部 AI 短影音腳本 / 每月','条 AI 短视频脚本 / 每月','AI short-video scripts / month','本の AI 動画台本 / 月','개 AI 숏폼 스크립트 / 월'),
 unlimited: text('無限量','无限量','Unlimited','無制限','무제한'),
 local: text('5 語系在地文化轉譯','5 语言本地文化转译','5-language cultural localization','5 言語の文化ローカライズ','5개 언어 문화 현지화'),
 radar: text('{n} 組動態產業關鍵字雷達','{n} 组动态行业关键词雷达','{n} dynamic industry keyword radars','業種キーワードレーダー {n} 件','업종 키워드 레이더 {n}개'),
 dm: text('一鍵 DM 破冰話術','一键 DM 破冰话术','1-click DM icebreaker scripts','ワンクリック DM メッセージ','원클릭 DM 아이스브레이커'),
 followSeq: text('{n} 步自動跟進序列','{n} 步自动跟进序列','{n}-step automated follow-up sequences','{n} ステップ自動フォロー','{n}단계 자동 팔로업'),
 score: text('高意願買家評分（0–100）','高意愿买家评分（0–100）','High-intent buyer scoring (0–100)','高意欲バイヤースコア（0–100）','구매 의향 점수 (0–100)'),
 competitor: text('{n}競品痛點警報','{n}竞品痛点警报','{n} competitor pain-point alerts','{n}競合の課題アラート','{n} 경쟁사 페인포인트 알림'),
 weekly: text('每週','每周','Weekly','毎週','주간'),
 daily: text('每日','每日','Daily','毎日','일간'),
 realtime: text('即時','实时','Real-time','リアルタイム','실시간'),
 crm: text('CRM 匯出（{n}）','CRM 导出（{n}）','CRM export ({n})','CRM エクスポート（{n}）','CRM 내보내기 ({n})'),
 seats: text('{n} 組團隊帳號席次','{n} 个团队账号席位','{n} team seats','チーム席 {n} 名','팀 좌석 {n}개'),
 alerts: text('優先搶單提醒','优先机会提醒','Priority lead alerts','優先リードアラート','우선 리드 알림'),
 cloud: text('24/7 雲端自動蒐集買家','24/7 云端自动采集买家','24/7 cloud auto-scraping','24 時間クラウド自動収集','24/7 클라우드 자동 수집'),
 insight: text('AI 深度心理切入分析','AI 深度心理切入分析','Deep AI buyer-intent insights','AI 心理分析','심층 AI 구매 심리 분석'),
 training: text('專屬行業 AI 話術訓練','专属行业 AI 话术训练','Industry-specific AI training','業種別 AI トレーニング','업종별 AI 훈련'),
 vip: text('VIP 專屬成交顧問模板','VIP 专属成交顾问模板','VIP consultative sales templates','VIP 成約テンプレート','VIP 영업 컨설팅 템플릿'),
 early: text('搶先體驗新功能','抢先体验新功能','Early access to new features','新機能への先行アクセス','새 기능 우선 이용'),
 api: text('API 數據匯出','API 数据导出','API data export','API データ出力','API 데이터 내보내기'),
 license: text('專屬商業合作授權','专属商业合作授权','Commercial partnership license','ビジネス提携ライセンス','비즈니스 협업 라이선스'),
 discount: text('享全年 5 折優惠','享全年五折优惠','About 50% off monthly billing','月払い比で約 50% お得','월간 대비 약 50% 할인'),
};
export const extraFeatures: (keyof typeof featureText)[][] = [[],[],[],[],['discount'],['discount','insight'],['discount','training','vip','early'],['discount','api','license']];
/** Every plan lists the same 12 core features, scaled by tier, then its own extras. */
export function planFeatures(plan: number, lang: Language): string[] {
 const f = featureText;
 const num = (value: number | undefined) => value === undefined || !Number.isFinite(value) ? f.unlimited[lang] : String(value);
 const fill = (template: string, value: string | number) => template.replace('{n}', String(value));
 return [
  `${num(leadsPerDay[plan])} ${f.leads[lang]}`,
  `${num(scriptsPerMonth[plan])} ${f.scripts[lang]}`,
  f.local[lang],
  fill(f.radar[lang], num(keywordRadars[plan])),
  f.dm[lang],
  fill(f.followSeq[lang], followSteps[plan] ?? 3),
  f.score[lang],
  fill(f.competitor[lang], f[alertPace[plan] ?? 'weekly'][lang]),
  fill(f.crm[lang], crmFormats[plan % 4] ?? 'CSV'),
  fill(f.seats[lang], teamSeats[plan] ?? 1),
  f.alerts[lang],
  f.cloud[lang],
  ...(extraFeatures[plan] ?? []).map(key => f[key][lang]),
 ];
}
