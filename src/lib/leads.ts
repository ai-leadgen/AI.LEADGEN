import type { Language } from './content';
const titles = [
 ['剛當爸爸，想幫家庭規劃第一份保障','刚当爸爸，想为家庭规划第一份保障','A new dad looking for his family’s first insurance plan','新米パパ、家族の初めての保障を検討','새 아빠, 가족의 첫 보험을 고민 중'],
 ['朝九晚五之外，想找到穩定的第二收入','朝九晚五之外，想找到稳定的第二收入','Looking for a reliable income outside the 9-to-5','本業のほかに安定した副収入を探す','직장 외 안정적인 두 번째 수입을 찾는 중'],
 ['開店三年，客源不穩定該怎麼突破？','开店三年，客源不稳定该如何突破？','Three years in business. How do I get consistent customers?','開業 3 年、安定した集客を実現したい','창업 3년, 불안정한 고객 유입을 해결하려면?'],
 ['手上有一筆閒置資金，想開始理財卻不知從何下手','手上有一笔闲置资金，想开始理财却不知从何下手','Savings sitting idle. Where should I start investing?','余裕資金があるが、資産形成の始め方がわからない','여유 자금이 있지만 재테크 시작 방법을 모르겠어요'],
 ['想從上班族轉型，尋找低風險的創業機會','想从上班族转型，寻找低风险的创业机会','Ready for a career change, looking for a low-risk business','会社員から、低リスクの起業へ','직장인에서 저위험 창업으로 전환하고 싶어요'],
 ['企業擴編中，需要更有效率的獲客方式','企业扩张中，需要更高效的获客方式','Growing a team and need a better way to find customers','チーム拡大中、効率的な集客方法が必要','팀 확장 중, 더 효율적인 고객 확보가 필요해요'],
 ['準備退休，想規劃每月穩定現金流','准备退休，想规划每月稳定现金流','Planning for retirement and steady monthly cash flow','退職に備え、安定した月々の収入を計画','은퇴 준비, 안정적인 월 현금 흐름을 계획 중'],
 ['想經營個人品牌，但不會拍短影音','想经营个人品牌，但不会拍短视频','Building a personal brand, but new to short videos','個人ブランドを育てたいが、動画が苦手','개인 브랜드를 만들고 싶지만 숏폼은 처음이에요'],
 ['小型工作室想把一次性客戶變成回頭客','小型工作室想把一次性客户变成回头客','A small studio wants more repeat customers','小さなスタジオ、リピーターを増やしたい','작은 스튜디오, 단골 고객을 늘리고 싶어요'],
 ['家庭保單太多，想確認保障有沒有重疊','家庭保单太多，想确认保障是否重叠','Too many policies. Is my family’s coverage overlapping?','家族の保険が多く、保障の重複を確認したい','가족 보험이 많아 보장 중복을 확인하고 싶어요'],
 ['週末有空，想把興趣變成收入','周末有空，想把兴趣变成收入','Turning a weekend hobby into an income stream','週末の趣味を収入につなげたい','주말 취미를 수입으로 바꾸고 싶어요'],
 ['電商廣告成本升高，想找新的成長方式','电商广告成本上涨，想寻找新的增长方式','E-commerce ad costs rising. Looking for new growth channels','EC 広告費が上昇、新しい成長手段を探す','쇼핑몰 광고비 상승, 새로운 성장 채널을 찾는 중'],
 ['剛換工作，想重新整理財務目標','刚换工作，想重新整理财务目标','A new job and a fresh start for financial goals','転職を機に、家計の目標を見直したい','이직 후 재무 목표를 새로 정리하고 싶어요'],
 ['想嘗試線上副業，不知道如何評估機會','想尝试线上副业，不知道如何评估机会','How do I evaluate an online side-business opportunity?','オンライン副業の機会をどう判断すればいい？','온라인 부업 기회를 어떻게 평가해야 할까요?'],
 ['團隊業務開發效率低，想建立標準流程','团队业务开发效率低，想建立标准流程','A sales team needs a repeatable prospecting process','営業チームの開拓を標準化したい','영업팀에 반복 가능한 고객 발굴 프로세스가 필요해요'],
];
const insights = [
 ['人生階段改變帶來明確需求，正主動尋找專業建議，是建立信任的最佳時機。','人生阶段变化带来明确需求，正主动寻求专业建议，是建立信任的最佳时机。','A life transition has created a clear need. They are actively seeking advice, making this a natural time to build trust.','生活の変化が具体的なニーズに。専門的な助言を求めている今が信頼構築の好機。','삶의 변화로 명확한 니즈가 생겼습니다. 조언을 찾는 지금이 신뢰 형성의 기회입니다.'],
 ['已表達增加收入的動機，但擔心風險；先提供可行的起步方向，比直接推銷更有效。','已表达增加收入的动机，但担心风险；先提供可行的起步方向，比直接推销更有效。','They want more income but worry about risk. Offer a practical first step rather than a sales pitch.','収入増の意欲はあるがリスクが不安。売り込みより、実践的な第一歩を提案。','추가 수입을 원하지만 위험을 걱정합니다. 판매보다 실천 가능한 첫걸음을 제안하세요.'],
 ['已指出具體營運痛點，有改善現況的迫切動機；以可量化的解決方向切入。','已指出具体经营痛点，有改善现状的迫切动机；以可量化的解决方向切入。','A specific business challenge signals motivation to act. Start with a measurable path to improvement.','具体的な経営課題と改善意欲があります。測定できる解決策から始めましょう。','구체적인 운영 문제와 개선 의지가 있습니다. 측정 가능한 해결 방향으로 접근하세요.'],
];
const openers = [
 ['看到你分享的需求，我整理了一份簡單的家庭財務檢視清單，不用先買任何產品。需要的話，我可以免費分享給你，幫你釐清下一步。','看到你分享的需求，我整理了一份简单的家庭财务检查清单，不用先购买产品。需要的话，我可以免费分享，帮你理清下一步。','I saw your question and put together a simple family-finance checklist—no products to buy. Happy to share it for free if it would help you figure out your next step.','ご相談を拝見しました。商品を買わずに使える家計チェックリストがあります。次の一歩を考える参考に、無料で共有しましょうか。','질문을 보고 간단한 가족 재무 체크리스트를 준비했어요. 상품 구매는 필요 없습니다. 다음 단계를 정하는 데 도움이 되면 무료로 공유할게요.'],
 ['你的想法很有共鳴。我整理了幾個適合從零開始、低成本的方向，也包含常見風險。想了解的話，我可以先分享給你參考。','你的想法很有共鸣。我整理了几个适合从零起步、低成本的方向，也包括常见风险。感兴趣的话，我可以先分享给你参考。','I relate to what you shared. I have a short guide to low-cost ways to get started, including the risks to watch out for. Would it be useful if I shared it?','お気持ちに共感します。低コストで始められる方法と注意点をまとめました。まず参考資料としてお送りしましょうか。','공감되는 고민이에요. 적은 비용으로 시작하는 방법과 주의할 위험을 정리했습니다. 참고 자료를 먼저 공유해 드릴까요?'],
 ['看到你的經營挑戰，我之前整理了一份小型企業獲客健檢表，可以快速找出值得優先改善的地方。如果有幫助，我很樂意免費分享。','看到你的经营挑战，我整理过一份小企业获客检查表，可以快速找到优先改善的方向。如果有帮助，我很乐意免费分享。','I noticed your business challenge. I have a quick customer-acquisition checklist for small businesses to spot the highest-impact improvements. Happy to share it free if helpful.','経営課題を拝見しました。改善の優先順位がわかる小規模事業向け集客チェックリストを、よろしければ無料でお送りします。','운영 고민을 봤어요. 우선 개선할 부분을 빠르게 찾는 소기업 고객 확보 체크리스트가 있습니다. 도움이 된다면 무료로 공유할게요.'],
];
export const leads = titles.map((title, index) => ({ id: index + 1, title, category: index % 3, score: [94,92,96,91,93,95,90,94,89,97,91,93,95,90,96][index] ?? 90, source: ['Reddit','Facebook','Threads'][index % 3] ?? 'Reddit', minutes: 12 + index * 7 }));
export const leadTitle = (lead: typeof leads[number], lang: Language) => lead.title[lang] ?? lead.title[2] ?? '';
export const leadInsight = (category: number, lang: Language) => insights[category]?.[lang] ?? '';
export const leadOpener = (category: number, lang: Language) => openers[category]?.[lang] ?? '';
export function scriptFor(topic: string, lang: Language) {
 const hooks = [`你對「${topic}」的觀念，可能一直都錯了。先別急著花錢，看看這三件事。`,`你对「${topic}」的观念，可能一直都错了。先别急着花钱，看看这三件事。`,`Before you spend money on ${topic}, ask yourself these three questions.`, `「${topic}」にお金をかける前に、この 3 点を確認しましょう。`,`${topic}에 돈을 쓰기 전에 이 세 가지를 확인하세요.`];
 const bodies = ['第一，釐清你真正想解決的問題。第二，比較至少兩個可行選項。第三，先從小步驟測試，不要只聽承諾。好的選擇，應該適合你的生活，而不是別人的期待。','第一，明确真正要解决的问题。第二，比较至少两个可行选择。第三，从小步骤测试，不要只听承诺。好的选择应该适合你的生活。','First, name the problem you actually need to solve. Second, compare at least two realistic options. Third, test a small step before committing. A good choice fits your life—not someone else’s promises.','まず、解決したい問題を明確に。次に、現実的な選択肢を 2 つ以上比較。最後に、小さく試してから決断を。あなたの暮らしに合う選択が大切です。','첫째, 해결하려는 문제를 명확히 하세요. 둘째, 현실적인 선택지를 두 개 이상 비교하세요. 셋째, 결정 전 작은 단계로 시험하세요. 좋은 선택은 당신의 삶에 맞아야 합니다.'];
 const actions = ['想要我的免費檢視清單？留言「清單」，我分享給你。','想要免费检查清单？留言「清单」，我分享给你。','Want my free checklist? Comment “checklist” and I’ll share it.','無料チェックリストが欲しい方は「リスト」とコメントしてください。','무료 체크리스트가 필요하세요? “체크리스트”라고 댓글을 남겨 주세요.'];
 return [hooks[lang] ?? '',bodies[lang] ?? '',actions[lang] ?? ''];
}
