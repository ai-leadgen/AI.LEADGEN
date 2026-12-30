import type { Industry, Language } from './content';

/** A buyer card. insight and opener are null until the visitor's access level unlocks them. */
export type LeadView = { id: number; ind: Industry | null; tag?: string; score: number; source: string; minutes: number; title: string; pain: string; hint: string; insight: string | null; opener: string | null };
export type LeadTeaser = Omit<LeadView, 'insight' | 'opener' | 'tag'>;
export type LeadSecret = { id: number; insight: string; opener: string };

// Keyword search: sample buyers tailored to whatever industry the visitor types.
const keywordPresets: Record<string, string[]> = {
 '弱電': ['【弱電工程需求】新辦公室裝潢急尋弱電布線與監視器廠商','【弱電報價】店面要裝門禁與網路機櫃，求推薦可靠弱電師傅','【弱電升級】老舊大樓對講機與監視系統想整套更新'],
 '保險': ['【保險規劃需求】新手爸媽想幫寶寶規劃第一張醫療險','【保單健檢】家裡保險太多，想找人免費檢視保障缺口','【保險比較】30 歲上班族預算 3 萬，求實支實付推薦'],
 '醫美': ['【醫美諮詢】婚禮前三個月想做皮秒雷射，求診所推薦','【醫美比較】第一次打肉毒，想找價格透明的醫師','【醫美療程】產後想改善膚質，預算 5 萬該怎麼規劃'],
 '房仲': ['【房仲需求】首購族想在捷運站附近找兩房，求專業房仲','【房仲委託】老家想出售，尋找熟悉在地行情的仲介','【房仲推薦】換屋族先賣後買，需要能配合時程的仲介'],
 '直銷': ['【直銷創業】想找低門檻副業，有人能分享直銷真實經驗嗎','【直銷產品】朋友推薦保健品，想了解制度與產品差異','【直銷團隊】下班後想經營副業，尋找願意帶人的團隊'],
 '健身': ['【健身教練需求】產後想恢復體態，尋找一對一女教練','【健身課程】久坐上班族腰痠背痛，想找矯正型訓練','【健身房比較】新手想增肌減脂，求教練課方案推薦'],
};
type Fill = (q: string) => string;
const keywordTitles: Fill[][] = [
 [q=>`【${q}需求】剛創業，急尋有口碑的${q}專業推薦`,q=>`【${q}比較】比了三家${q}方案還是拿不定主意，求過來人建議`,q=>`【${q}預算】預算有限，想找 CP 值高的${q}服務`,q=>`【${q}急件】本月內就需要${q}，有人可以馬上聯絡嗎？`,q=>`【${q}換合作對象】對現在的${q}不滿意，想換更專業的`,q=>`【${q}企業需求】公司擴編中，需要長期配合的${q}夥伴`],
 [q=>`【${q}需求】刚创业，急寻有口碑的${q}专业推荐`,q=>`【${q}比较】比了三家${q}方案还是拿不定主意，求过来人建议`,q=>`【${q}预算】预算有限，想找性价比高的${q}服务`,q=>`【${q}急件】本月内就需要${q}，有人可以马上联系吗？`,q=>`【${q}换合作对象】对现在的${q}不满意，想换更专业的`,q=>`【${q}企业需求】公司扩张中，需要长期合作的${q}伙伴`],
 [q=>`[${q}] New business urgently looking for a trusted ${q} provider`,q=>`[${q}] Compared three ${q} options and still can’t decide. Advice?`,q=>`[${q}] Tight budget, looking for the best-value ${q} service`,q=>`[${q}] Need ${q} this month. Who can I contact right away?`,q=>`[${q}] Unhappy with my current ${q}. Looking to switch`,q=>`[${q}] Growing company needs a long-term ${q} partner`],
 [q=>`【${q}】開業したばかり。評判の良い${q}の専門家を至急探しています`,q=>`【${q}比較】${q}を 3 社比べても決められません。経験者の助言を`,q=>`【${q}予算】予算内でコスパの良い${q}サービスを探したい`,q=>`【${q}至急】今月中に${q}が必要。すぐ連絡できる方は？`,q=>`【${q}乗り換え】今の${q}に不満。より専門的な依頼先を希望`,q=>`【${q}法人】事業拡大中、長期で任せられる${q}パートナーを募集`],
 [q=>`[${q}] 창업 초기, 평판 좋은 ${q} 전문가를 급히 찾습니다`,q=>`[${q} 비교] ${q} 세 곳을 비교했지만 결정이 어려워요. 조언 부탁드려요`,q=>`[${q} 예산] 예산 안에서 가성비 좋은 ${q} 서비스를 찾아요`,q=>`[${q} 긴급] 이번 달 안에 ${q}이(가) 필요합니다. 바로 연락 가능한 분?`,q=>`[${q} 교체] 지금 ${q}에 만족하지 못해 더 전문적인 곳을 찾아요`,q=>`[${q} 기업] 확장 중인 회사, 장기 ${q} 파트너가 필요합니다`],
];
const keywordInsights: Fill[] = [
 q=>`正主動尋找「${q}」解決方案，需求明確且有時間壓力；先提供挑選重點與避坑清單，比直接報價更容易取得信任。`,
 q=>`正主动寻找「${q}」解决方案，需求明确且有时间压力；先提供挑选重点与避坑清单，比直接报价更容易取得信任。`,
 q=>`Actively looking for a ${q} solution with a clear need and a deadline. Lead with a buyer’s checklist rather than a quote to earn trust first.`,
 q=>`「${q}」の解決策を積極的に探しており、ニーズと期限が明確です。見積もりより先に、選び方のポイントを提供して信頼を得ましょう。`,
 q=>`“${q}” 해결책을 적극적으로 찾고 있으며 니즈와 기한이 분명합니다. 견적보다 먼저 선택 체크리스트를 제공해 신뢰를 얻으세요.`,
];
const keywordOpeners: Fill[] = [
 q=>`看到你在找「${q}」相關的服務，我整理了一份「${q}」挑選重點與常見報價陷阱清單，不用先付任何費用。需要的話，我可以免費傳給你參考。`,
 q=>`看到你在找「${q}」相关的服务，我整理了一份「${q}」挑选重点与常见报价陷阱清单，不用先付任何费用。需要的话，我可以免费发给你参考。`,
 q=>`I saw you’re looking into ${q}. I put together a short ${q} buyer’s checklist with the most common pricing traps—no cost, no commitment. Want me to send it over?`,
 q=>`「${q}」をお探しと拝見しました。「${q}」選びのポイントと見積もりの注意点をまとめた資料があります。無料でお送りしましょうか。`,
 q=>`“${q}” 관련 서비스를 찾고 계신 걸 봤어요. “${q}” 선택 포인트와 흔한 견적 함정을 정리한 체크리스트를 무료로 보내드릴까요?`,
];
const keywordPains: Fill[] = [
 q=>`比較了幾家「${q}」廠商，報價落差很大、說法也不一致，擔心選錯要多花一筆冤枉錢。`,
 q=>`比较了几家「${q}」厂商，报价落差很大、说法也不一致，担心选错要多花一笔冤枉钱。`,
 q=>`Compared several ${q} providers, got wildly different quotes and stories, and fears paying twice for a wrong choice.`,
 q=>`「${q}」の業者を数社比べたが、見積もりも説明もばらばらで、選び間違いによる無駄な出費を心配している。`,
 q=>`“${q}” 업체 몇 곳을 비교했지만 견적과 설명이 제각각이라 잘못 선택해 돈을 낭비할까 걱정합니다.`,
];
const keywordSources: Fill[] = [q=>`「${q}」公開需求討論串`, q=>`「${q}」公开需求讨论串`, q=>`Public ${q} request threads`, q=>`「${q}」公開相談スレッド`, q=>`“${q}” 공개 문의 게시글`];
export function keywordLeads(keyword: string, lang: Language): LeadView[] {
 const q = keyword.trim().slice(0, 40);
 if (!q) return [];
 const hash = [...q].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
 const preset = Object.entries(keywordPresets).find(([key]) => q.includes(key))?.[1] ?? [];
 const generic = (keywordTitles[lang] ?? []).map(make => make(q));
 return [...preset, ...generic].slice(0, 6).map((title, j) => { const insight = keywordInsights[lang]?.(q) ?? ''; return { id: 1000 + j, ind: null, tag: q, title, pain: keywordPains[lang]?.(q) ?? '', hint: `${insight.slice(0, 14)}…`, insight, opener: keywordOpeners[lang]?.(q) ?? '', score: 88 + (hash + j * 7) % 11, source: keywordSources[lang]?.(q) ?? q, minutes: 4 + j * 9 }; });
}

// Short-video scripts: template variants mixed by seed, so every click reads differently.
type ScriptBank = { hooks: Fill[]; hookShots: Fill[]; bodies: Fill[]; bodyShots: Fill[]; ctas: Fill[]; ctaShots: Fill[] };
const scriptBanks: ScriptBank[] = [
 { hooks: [t=>`你對「${t}」的觀念，可能一直都錯了。先別急著花錢，看完這 30 秒。`,t=>`找「${t}」之前，九成的人都忽略了這一件事。`,t=>`如果你正在比較「${t}」，這支影片可以幫你省下一大筆冤枉錢。`],
   hookShots: [t=>`特寫鏡頭直視觀眾，大字卡「${t} 別踩雷」從畫面中央彈出。`,()=>`手持鏡頭快速推近，畫面上方打出問句字幕，搭配一聲停頓音效。`],
   bodies: [t=>`第一，先問清楚自己的真正需求；第二，比較「${t}」時看總成本，不只看報價；第三，請對方提供真實案例。做到這三點，就能避開最常見的坑。`,t=>`很多人選「${t}」只看價格，結果後續花更多。專業的做法是：先盤點需求，再看過往案例，最後確認售後服務。順序對了，結果就對了。`],
   bodyShots: [()=>`三個重點字卡依序出現，搭配實際工作或服務過程的 B-roll 畫面。`,()=>`白板或手機螢幕錄影逐條打勾，穿插客戶前後對比畫面。`],
   ctas: [t=>`想要我整理的「${t}」免費檢查清單？留言「清單」，我私訊給你。`,t=>`追蹤我，並私訊「${t}」兩個字，我免費幫你做一次需求健檢。`],
   ctaShots: [()=>`回到正面鏡頭，手指向留言區，畫面下方出現「留言領取」動態按鈕。`,()=>`結尾定格，品牌名稱與聯絡方式置中，加上向下箭頭動畫。`] },
 { hooks: [t=>`你对「${t}」的观念，可能一直都错了。先别急着花钱，看完这 30 秒。`,t=>`找「${t}」之前，九成的人都忽略了这一件事。`,t=>`如果你正在比较「${t}」，这条视频可以帮你省下一大笔冤枉钱。`],
   hookShots: [t=>`特写镜头直视观众，大字卡「${t} 别踩雷」从画面中央弹出。`,()=>`手持镜头快速推近，画面上方打出问句字幕，搭配一声停顿音效。`],
   bodies: [t=>`第一，先问清楚自己的真正需求；第二，比较「${t}」时看总成本，不只看报价；第三，请对方提供真实案例。做到这三点，就能避开最常见的坑。`,t=>`很多人选「${t}」只看价格，结果后续花更多。专业的做法是：先盘点需求，再看过往案例，最后确认售后服务。顺序对了，结果就对了。`],
   bodyShots: [()=>`三个重点字卡依次出现，搭配实际工作或服务过程的 B-roll 画面。`,()=>`白板或手机屏幕录制逐条打勾，穿插客户前后对比画面。`],
   ctas: [t=>`想要我整理的「${t}」免费检查清单？留言「清单」，我私信给你。`,t=>`关注我，并私信「${t}」两个字，我免费帮你做一次需求体检。`],
   ctaShots: [()=>`回到正面镜头，手指向评论区，画面下方出现「留言领取」动态按钮。`,()=>`结尾定格，品牌名称与联系方式居中，加上向下箭头动画。`] },
 { hooks: [t=>`Before you spend a cent on ${t}, watch these 30 seconds.`,t=>`Nine out of ten people miss this one thing when choosing ${t}.`,t=>`Comparing ${t} options? This video could save you serious money.`],
   hookShots: [t=>`Tight close-up, eyes to camera. Bold title card “${t}: don’t get burned” pops in at center.`,()=>`Fast handheld push-in with the question as an on-screen caption and a single beat of silence.`],
   bodies: [t=>`One: get clear on what you actually need. Two: compare ${t} by total cost, not just the quote. Three: ask for real case studies. Do these three and you avoid the most common traps.`,t=>`Most people pick ${t} on price alone and pay more later. The professional way: map your needs, review past work, then confirm after-sales support. Right order, right result.`],
   bodyShots: [()=>`Three key-point cards appear in sequence over B-roll of the real work or service in action.`,()=>`Whiteboard or phone screen recording ticking off each point, cut with before-and-after client shots.`],
   ctas: [t=>`Want my free ${t} checklist? Comment “checklist” and I’ll message it to you.`,t=>`Follow me and DM the word “${t}” for a free needs review.`],
   ctaShots: [()=>`Back to camera, point down to the comments as an animated “Comment to get it” button appears.`,()=>`Freeze on the final frame with brand name and contact centered, plus a downward arrow animation.`] },
 { hooks: [t=>`「${t}」にお金をかける前に、この 30 秒を見てください。`,t=>`「${t}」選びで、9 割の人が見落とすことがあります。`,t=>`「${t}」を比較中なら、この動画で無駄な出費を防げます。`],
   hookShots: [t=>`カメラ目線のクローズアップ。中央に「${t} で失敗しない」の大きなテロップ。`,()=>`手持ちカメラで素早く寄り、質問をテロップ表示。一拍の間を入れる。`],
   bodies: [t=>`一つ目、本当のニーズを明確に。二つ目、「${t}」は見積もりだけでなく総額で比較。三つ目、実例を見せてもらう。この三つでよくある失敗を避けられます。`,t=>`「${t}」を価格だけで選ぶと、後で高くつきます。プロの手順は、ニーズ整理、実績確認、アフターサポートの確認。順番が結果を決めます。`],
   bodyShots: [()=>`三つの要点カードを順に表示し、実際の作業やサービス風景の B ロールを重ねる。`,()=>`ホワイトボードやスマホ画面でチェックを入れ、ビフォーアフターを挟む。`],
   ctas: [t=>`「${t}」の無料チェックリストが欲しい方は「リスト」とコメントしてください。`,t=>`フォローして「${t}」と DM を送ってください。無料で診断します。`],
   ctaShots: [()=>`正面に戻り、コメント欄を指差す。「コメントで受け取る」ボタンをアニメーション表示。`,()=>`最後は静止画で、ブランド名と連絡先を中央に。下向き矢印のアニメーション。`] },
 { hooks: [t=>`${t}에 돈을 쓰기 전에 이 30초만 보세요.`,t=>`${t}을(를) 고를 때 열에 아홉은 이것을 놓칩니다.`,t=>`${t}을(를) 비교 중이라면 이 영상이 큰돈을 아껴 줍니다.`],
   hookShots: [t=>`카메라를 바라보는 클로즈업. 중앙에 “${t} 실패하지 않는 법” 큰 자막.`,()=>`핸드헬드로 빠르게 다가가며 질문을 자막으로 띄우고 한 박자 쉽니다.`],
   bodies: [t=>`첫째, 진짜 필요한 것을 분명히 하세요. 둘째, ${t}은(는) 견적이 아닌 총비용으로 비교하세요. 셋째, 실제 사례를 요청하세요. 이 세 가지면 흔한 실수를 피할 수 있습니다.`,t=>`${t}을(를) 가격만 보고 고르면 나중에 더 많이 씁니다. 전문가의 순서는 니즈 정리, 사례 확인, 사후 지원 확인입니다. 순서가 결과를 만듭니다.`],
   bodyShots: [()=>`핵심 카드 세 장이 차례로 등장하고 실제 작업 장면 B롤을 겹칩니다.`,()=>`화이트보드나 휴대폰 화면에서 하나씩 체크하고 전후 비교 장면을 넣습니다.`],
   ctas: [t=>`${t} 무료 체크리스트가 필요하세요? “체크리스트”라고 댓글을 남겨 주세요.`,t=>`팔로우하고 “${t}”라고 DM을 보내 주세요. 무료로 진단해 드립니다.`],
   ctaShots: [()=>`정면으로 돌아와 댓글란을 가리키고 “댓글로 받기” 버튼 애니메이션.`,()=>`마지막 화면을 멈추고 브랜드명과 연락처를 중앙에, 아래 화살표 애니메이션.`] },
];
export type ScriptPart = { key: 'hook' | 'body' | 'action'; shot: string; line: string };
export function videoScript(topic: string, lang: Language, seed = 0): ScriptPart[] {
 const bank = scriptBanks[lang];
 if (!bank) return [];
 const pick = (list: Fill[], offset = 0) => list[(seed + offset) % list.length]?.(topic) ?? '';
 return [
  { key: 'hook', shot: pick(bank.hookShots), line: pick(bank.hooks) },
  { key: 'body', shot: pick(bank.bodyShots, 1), line: pick(bank.bodies) },
  { key: 'action', shot: pick(bank.ctaShots), line: pick(bank.ctas, 1) },
 ];
}
