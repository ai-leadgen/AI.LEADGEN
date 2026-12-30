export const languages = ['繁體中文', '简体中文', 'English', '日本語', '한국어'] as const;
export type Language = 0 | 1 | 2 | 3 | 4;
const text = (zh: string, cn: string, en: string, ja: string, ko: string) => [zh, cn, en, ja, ko] as const;
export const copy = {
 brand: text('AI 獲客神隊友','AI 获客神队友','Your AI sales teammate','AI 営業パートナー','AI 영업 파트너'),
 radar: text('買家雷達','买家雷达','Buyer radar','買い手レーダー','구매자 레이더'),
 video: text('短影音腳本','短视频脚本','Video scripts','動画台本','영상 스크립트'),
 pricing: text('方案與定價','方案与定价','Plans & pricing','プランと料金','플랜 및 가격'),
 install: text('安裝 App','安装 App','Install app','アプリを追加','앱 설치'),
 login: text('會員登入 / 註冊','会员登录 / 注册','Sign in / Sign up','ログイン / 登録','로그인 / 가입'),
 eyebrow: text('讓 AI 找買家，讓你專心成交','让 AI 找买家，让你专心成交','LESS PROSPECTING. MORE CLOSING.','買い手探しは AI に。あなたは成約に集中。','고객 발굴은 AI에게. 당신은 계약에 집중.'),
 headline1: text('每天花 10 分鐘複製貼上','每天花 10 分钟复制粘贴','10 minutes a day.','毎日 10 分、コピーするだけ。','하루 10분, 복사하고 붙여넣기.'),
 headline2: text('只要成交 1 單','只要成交 1 单','One deal is all it takes.','たった 1 件の成約で、','단 한 건의 계약으로'),
 headline3: text('就賺回整年系統費','就赚回整年系统费','A whole year, paid for.','年間のシステム費用を回収。','1년 이용료를 회수하세요.'),
 intro: text('告別盲目開發。AI 為你找到正在尋求解決方案的買家，\n搭配精準切入分析與顧問式話術，讓每一次對話更靠近成交。','告别盲目开发。AI 为你找到正在寻求解决方案的买家，\n搭配精准切入分析与顾问式话术，让每一次对话更靠近成交。','Stop chasing cold leads. Find buyers already looking for solutions,\nwith intelligent insights and value-first messages that start real conversations.','見込み客探しに迷う必要はありません。解決策を求める買い手と、\n洞察に基づいた価値ある会話を始めましょう。','무작위 영업은 이제 그만. 해결책을 찾는 고객과\n정확한 분석 및 가치 중심 메시지로 대화를 시작하세요.'),
 cta: text('免費查看今日買家','免费查看今日买家','Explore today’s buyers','今日の買い手を無料で見る','오늘의 구매자 무료 확인'),
 cta2: text('探索 VIP 方案','探索 VIP 方案','Explore VIP plans','VIP プランを見る','VIP 플랜 살펴보기'),
 noCard: text('免信用卡','无需信用卡','No credit card needed','カード登録不要','카드 등록 불필요'),
 five: text('註冊免費解鎖 25 筆名單','注册免费解锁 25 条名单','25 leads free with sign-up','登録で 25 件を無料解放','가입 시 리드 25개 무료'),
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
 search: text('搜尋需求、關鍵字…','搜索需求、关键词…','Search needs or keywords…','ニーズやキーワードを検索…','니즈 또는 키워드 검색…'),
 intent: text('成交意願','成交意愿','Buyer intent','購買意欲','구매 의향'),
 insight: text('成交切入密碼','成交切入密码','Closing insight','成約の切り口','계약 공략 포인트'),
 opener: text('顧問式破冰話術','顾问式破冰话术','Value-first icebreaker','相談型の会話メッセージ','컨설팅형 대화 메시지'),
 clone: text('一鍵複製話術','一键复制话术','Copy icebreaker','メッセージをコピー','메시지 복사'),
 copied: text('已複製','已复制','Copied','コピーしました','복사됨'),
 unlock: text('升級付費方案，解鎖 60+ 位即時買家','升级付费方案，解锁 60+ 位实时买家','Upgrade to unlock 60+ live buyers','有料プランで 60 件以上を解放','유료 플랜으로 60명 이상 잠금 해제'),
 lockSub: text('免費會員可看 25 筆完整名單；
付費方案開放全部名單與即時更新。','免费会员可看 25 条完整名单；
付费方案开放全部名单与实时更新。','Free members get 25 full leads.
Paid plans open every lead with live updates.','無料会員は 25 件まで。
有料プランですべてのリードを解放。','무료 회원은 25개까지.
유료 플랜은 모든 리드를 제공합니다.'),
 unlockCta: text('查看方案','查看方案','See plans','プランを見る','플랜 보기'),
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
 dashboard: text('財務與會員後台','财务与会员后台','Finance & members','財務・会員ダッシュボード','재무 및 회원 관리'),
 active: text('活躍訂閱會員','活跃订阅会员','Active subscribers','有効な会員数','활성 구독자'),
 cron: text('自動排程狀態','自动任务状态','Automation status','自動実行ステータス','자동 실행 상태'),
 notLive: text('示範 · 尚未連接','演示 · 尚未连接','Demo · not connected','デモ · 未接続','데모 · 미연결'),
 revenue: text('方案營收概況','方案营收概况','Revenue by plan','プラン別売上','플랜별 매출'),
 subscribers: text('訂閱人數','订阅人数','Subscribers','会員数','구독자'),
 canceled: text('已取消示範續訂；沒有實際訂閱受到影響。','已取消演示续订；没有实际订阅受到影响。','Demo renewal canceled. No real subscription was changed.','デモ更新を取消しました。実際の契約への影響はありません。','데모 갱신이 취소되었습니다. 실제 구독에는 영향이 없습니다.'),
 close: text('關閉','关闭','Close','閉じる','닫기'),
 installHelp: text('在 Chrome 或 Edge 開啟已發布網站，從網址列選擇安裝。iPhone：Safari → 分享 → 加入主畫面。安裝功能取決於瀏覽器；不支援離線使用。','在 Chrome 或 Edge 打开已发布网站，从地址栏选择安装。iPhone：Safari → 分享 → 添加到主屏幕。安装功能取决于浏览器，不支持离线使用。','Open the published site in Chrome or Edge and choose Install in the address bar. On iPhone: Safari → Share → Add to Home Screen. Availability depends on your browser. Offline use is not included.','公開サイトを Chrome / Edge で開きアドレスバーからインストール。iPhone は Safari → 共有 → ホーム画面に追加。オフライン機能はありません。','게시된 사이트를 Chrome 또는 Edge에서 열고 주소창에서 설치하세요. iPhone: Safari → 공유 → 홈 화면에 추가. 오프라인 기능은 없습니다.'),
 legalDraft: text('政策草案 · 正式營運前需法律審閱','政策草案 · 正式运营前需法律审核','Policy draft · legal review required before launch','ポリシー草案 · 公開前に法務確認が必要','정책 초안 · 운영 전 법률 검토 필요'),
 privacyBody: text('註冊會員時，我們會保存您的 Email 與加密後的密碼，用於登入與會員權限。買家名單與財務數據均為展示資料。正式服務上線前須補齊營運者資訊、資料來源、保存期限與聯絡方式。','注册会员时，我们会保存您的 Email 与加密后的密码，用于登录与会员权限。买家名单与财务数据均为演示数据。正式上线前须补充运营者信息、数据来源、保留期限与联系方式。','When you create an account we store your email and an encrypted password for sign-in and member access. Buyer leads and financial figures are sample data. Before live operation, identify the operator, data sources, retention periods, and privacy contact.','会員登録時、ログインと会員権限のためにメールアドレスと暗号化されたパスワードを保存します。リードと財務データはサンプルです。運営前に運営者、データ元、保存期間、連絡先を明記してください。','회원 가입 시 로그인과 회원 권한을 위해 이메일과 암호화된 비밀번호를 저장합니다. 고객 리드와 재무 데이터는 샘플입니다. 운영 전 운영자, 데이터 소스, 보관 기간, 연락처를 명시해야 합니다.'),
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
 liveAi: text('即時 AI 生成 · 會員專屬','实时 AI 生成 · 会员专属','Live AI writing · members only','リアルタイム AI 生成 · 会員限定','실시간 AI 생성 · 회원 전용'),
 memberTitle: text('登入會員，啟用即時 AI 生成','登录会员，启用实时 AI 生成','Sign in to switch on live AI writing','ログインしてリアルタイム AI 生成を有効に','로그인하고 실시간 AI 생성을 켜세요'),
 memberHint: text('未登入時使用內建模板腳本。','未登录时使用内置模板脚本。','Without sign-in, scripts come from built-in templates.','未ログイン時は内蔵テンプレートを使用します。','로그인하지 않으면 내장 템플릿을 사용합니다.'),
 email: text('電子郵件','电子邮箱','Email','メールアドレス','이메일'),
 password: text('密碼（至少 6 碼）','密码（至少 6 位）','Password (6+ characters)','パスワード（6 文字以上）','비밀번호 (6자 이상)'),
 signIn: text('登入','登录','Sign in','ログイン','로그인'),
 signUp: text('註冊新會員','注册新会员','Create account','新規登録','회원가입'),
 signOut: text('登出','退出登录','Sign out','ログアウト','로그아웃'),
 authFail: text('登入失敗，請確認帳號與密碼。','登录失败，请确认账号与密码。','That didn’t work. Check your email and password.','ログインできません。入力内容をご確認ください。','로그인에 실패했습니다. 이메일과 비밀번호를 확인하세요.'),
 aiFail: text('AI 暫時無法生成，請稍後再試。','AI 暂时无法生成，请稍后再试。','The AI couldn’t write a script just now. Please try again.','AI が台本を生成できませんでした。もう一度お試しください。','AI가 스크립트를 만들지 못했습니다. 다시 시도해 주세요.'),
 aiCredits: text('AI 額度不足，暫時無法生成。','AI 额度不足，暂时无法生成。','AI usage has run out, so scripts can’t be written right now.','AI の利用枠が不足しています。','AI 사용량이 부족합니다.'),
 pain: text('買家痛點','买家痛点','Buyer pain point','買い手の悩み','구매자 고민'),
 source: text('來源','来源','Source','情報源','출처'),
 guestLock: text('免費申請帳號並完成 Email 收信驗證，立即解鎖完整高成交話術','免费申请账号并完成 Email 收信验证，立即解锁完整高成交话术','Create a free account and verify your email to unlock the full high-converting script','無料登録とメール認証で、成約につながる全文スクリプトを解放','무료 가입 후 이메일 인증을 완료하면 전체 고전환 스크립트가 열립니다'),
 guestCta: text('免費註冊解鎖','免费注册解锁','Unlock free','無料で解放','무료로 잠금 해제'),
 moreLeads: text('還有 {n} 位買家，註冊後免費解鎖 25 筆完整名單','还有 {n} 位买家，注册后免费解锁 25 条完整名单','{n} more buyers — sign up to unlock 25 full leads free','他に {n} 件。登録で 25 件を無料解放','{n}명이 더 있습니다. 가입하면 25개 무료'),
 filler: text('先用一個對方無法拒絕的小禮物開場，再用一句關鍵提問讓他主動說出預算與時程，最後給出下一步。','先用一个对方无法拒绝的小礼物开场，再用一句关键提问让他主动说出预算与时程，最后给出下一步。','Open with a small gift they cannot refuse, ask the one question that surfaces budget and timing, then offer a clear next step.','断れない小さな贈り物で始め、予算と時期を引き出す質問をして、次の一歩を提案します。','거절하기 어려운 작은 선물로 시작하고 예산과 일정을 묻는 질문을 한 뒤 다음 단계를 제안합니다.'),
 original: text('原價','原价','Was','通常価格','정가'),
 early: text('早鳥','早鸟','Early bird','早割','얼리버드'),
 checkout: text('方案訂閱結帳確認','方案订阅结账确认','Plan checkout','プランお申し込み確認','플랜 결제 확인'),
 checkoutSub: text('請確認方案內容與計費規則','请确认方案内容与计费规则','Review your plan and billing rules','プラン内容と請求ルールをご確認ください','플랜 내용과 결제 규칙을 확인하세요'),
 confirmPay: text('確認訂閱','确认订阅','Confirm subscription','申し込みを確定','구독 확정'),
 payPending: text('線上付款尚未開通，目前不會向您收費。','在线支付尚未开通，目前不会向您收费。','Online payment isn’t switched on yet. You have not been charged.','オンライン決済は準備中です。請求は発生していません。','온라인 결제는 아직 준비 중이며 요금이 청구되지 않았습니다.'),
 needMember: text('請先登入或免費註冊會員，再訂閱方案。','请先登录或免费注册会员，再订阅方案。','Please sign in or create a free account before subscribing.','お申し込みの前にログインまたは無料登録をしてください。','구독 전에 로그인하거나 무료로 가입해 주세요.'),
 includes: text('方案內容','方案内容','What’s included','プラン内容','포함 내용'),
 rules: text('計費規則','计费规则','Billing rules','請求ルール','결제 규칙'),
 admin: text('管理員驗證','管理员验证','Admin access','管理者認証','관리자 인증'),
 adminPass: text('管理密碼','管理密码','Admin password','管理パスワード','관리자 비밀번호'),
 adminEnter: text('進入後台','进入后台','Open dashboard','ダッシュボードを開く','대시보드 열기'),
 adminWrong: text('密碼不正確。','密码不正确。','Incorrect password.','パスワードが違います。','비밀번호가 틀렸습니다.'),
 adminLocked: text('嘗試次數過多，請 15 分鐘後再試。','尝试次数过多，请 15 分钟后再试。','Too many attempts. Try again in 15 minutes.','試行回数が多すぎます。15 分後にお試しください。','시도 횟수가 너무 많습니다. 15분 후 다시 시도하세요.'),
 memberSub: text('完成 Email 驗證即可免費解鎖 25 筆完整名單與即時 AI 腳本。','完成 Email 验证即可免费解锁 25 条完整名单与实时 AI 脚本。','Verify your email to unlock 25 full leads and live AI scripts, free.','メール認証で 25 件の全文リードとリアルタイム AI 台本を無料解放。','이메일 인증으로 리드 25개 전체와 실시간 AI 스크립트를 무료로 이용하세요.'),
 codeLabel: text('6 位數 Email 驗證碼','6 位数 Email 验证码','6-digit email verification code','6 桁のメール認証コード','6자리 이메일 인증 코드'),
 codeBanner: text('模擬寄送（預覽模式）：驗證信已送達 {email}，您的驗證碼是','模拟发送（预览模式）：验证邮件已送达 {email}，您的验证码是','Simulated delivery (preview mode): verification email sent to {email}. Your code is','送信シミュレーション（プレビュー）：{email} に認証メールを送信しました。コードは','모의 발송(미리보기): {email}(으)로 인증 메일을 보냈습니다. 인증 코드는'),
 verify: text('完成驗證','完成验证','Verify','認証する','인증하기'),
 resend: text('重新寄送驗證碼','重新发送验证码','Resend code','コードを再送','코드 재전송'),
 verified: text('驗證成功！已解鎖會員名單。','验证成功！已解锁会员名单。','Verified! Member leads unlocked.','認証完了！会員リードを解放しました。','인증 완료! 회원 리드가 열렸습니다.'),
 codeWrong: text('驗證碼不正確或已過期。','验证码不正确或已过期。','That code is wrong or has expired.','コードが正しくないか期限切れです。','코드가 틀렸거나 만료되었습니다.'),
 exists: text('此 Email 已註冊，請直接登入。','此 Email 已注册，请直接登录。','This email is already registered. Please sign in.','このメールは登録済みです。ログインしてください。','이미 가입된 이메일입니다. 로그인해 주세요.'),
 tryLater: text('目前無法處理，請稍後再試。','目前无法处理，请稍后再试。','That didn’t go through. Please try again later.','処理できませんでした。後でもう一度お試しください。','처리하지 못했습니다. 잠시 후 다시 시도하세요.'),
 google: text('使用 Google 帳號繼續','使用 Google 账号继续','Continue with Google','Google で続行','Google로 계속하기'),
 or: text('或','或','or','または','또는'),
 verifiedMember: text('已驗證會員','已验证会员','Verified member','認証済み会員','인증 회원'),
 account: text('會員中心','会员中心','Account','アカウント','계정'),
} as const;
export type CopyKey = keyof typeof copy;
export function t(key: CopyKey, language: Language): string { return copy[key][language]; }
/** Guests see 12 teaser cards; email-verified free members unlock 25 full leads; paid plans open the whole pool. */
export const GUEST_CARDS = 12;
export const MEMBER_LEADS = 25;
export const industries = ['ins', 'ds', 'hw', 're', 'wc', 'ec', 'sh', 'fin'] as const;
export type Industry = typeof industries[number];
export const industryNames: Record<Industry, readonly string[]> = {
 ins: text('保險保障','保险保障','Insurance','保険','보험'),
 ds: text('直銷事業','直销事业','Direct sales','ダイレクトセールス','직접 판매'),
 hw: text('健康養生','健康养生','Health & wellness','健康・ウェルネス','건강·웰니스'),
 re: text('房地產','房地产','Real estate','不動産','부동산'),
 wc: text('弱電工程','弱电工程','Low-voltage engineering','弱電工事','약전 공사'),
 ec: text('電商','电商','E-commerce','EC','이커머스'),
 sh: text('副業創業','副业创业','Side hustles','副業・起業','부업·창업'),
 fin: text('企業財務','企业财务','SMB finance','中小企業財務','중소기업 재무'),
};
/** Which seller roles (0 insurance advisor, 1 direct-sales pro, 2 SMB owner, 3 financial planner) each industry's buyers suit. */
export const industryRoles: Record<Industry, readonly number[]> = { ins: [0, 3], ds: [1], hw: [1, 0], re: [2, 3], wc: [2], ec: [2], sh: [1, 2], fin: [3, 2] };
/** Early-bird USD prices: six monthly plans, then two annual plans. */
export const prices = [49.9, 99.9, 199.9, 299.9, 399.9, 499.9, 3999, 4999];
export const originalPrices = [59.9, 119.9, 229.9, 339.9, 449.9, 559.9, 5398.8, 6718.8];
export const isAnnual = (plan: number) => plan >= 6;
export const usd = (amount: number) => `$${amount.toLocaleString('en-US', { maximumFractionDigits: 1 })}`;
export const planNames = ['Starter', 'Pro', 'Elite', 'Business', 'Enterprise', 'Global', 'Flagship', 'Supreme'];
export const leadsPerDay = [10, 25, 60, 100, 200, Infinity, 200, Infinity];
export const scriptsPerMonth = [15, 50, 150, 300, 600, Infinity, 600, Infinity];
export function monthlyRevenue(price: number, subscribers: number, annual: boolean) { return price * subscribers / (annual ? 12 : 1); }
export const reminderDate = (charge: Date) => new Date(charge.getTime() - 3 * 86_400_000);
export const keywordRadars = [3, 10, 30, 50, 100, Infinity, 100, Infinity];
export const followSteps = [3, 5, 7, 10, 12, 15, 12, 15];
export const teamSeats = [1, 1, 2, 3, 5, 10, 5, 10];
const alertPace = ['weekly', 'daily', 'daily', 'realtime', 'realtime', 'realtime', 'realtime', 'realtime'] as const;
const crmFormats = ['CSV', 'CSV + Sheets', 'CSV + Sheets + API', 'CSV + Sheets + API', 'CSV + Sheets + API + Webhook', 'CSV + Sheets + API + Webhook', 'CSV + Sheets + API + Webhook', 'CSV + Sheets + API + Webhook'];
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
 discount: text('年繳早鳥價，比月繳省超過 25%','年付早鸟价，比月付省超过 25%','Annual early bird: save over 25% vs monthly','年払い早割：月払いより 25% 以上お得','연간 얼리버드: 월간 대비 25% 이상 절약'),
};
export const extraFeatures: (keyof typeof featureText)[][] = [[],[],['insight'],['insight','training'],['insight','training','vip'],['insight','training','vip','api','license'],['discount','insight','training','vip','early'],['discount','insight','training','vip','early','api','license']];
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
  fill(f.crm[lang], crmFormats[plan] ?? 'CSV'),
  fill(f.seats[lang], teamSeats[plan] ?? 1),
  f.alerts[lang],
  f.cloud[lang],
  ...(extraFeatures[plan] ?? []).map(key => f[key][lang]),
 ];
}
