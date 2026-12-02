export interface HumanBrandReview {
  slug: string;
  rank: number;
  couponCode: string;
  priceBeforeDiscount: number;
  monthlyGb: number;
  whyThisRank: string;
  realWorldFeel: string;
  vsNeighbors: string;
  buyingAdvice: string;
}

export const humanBrandReviews: Record<string, HumanBrandReview> = {
  guangnianti: {
    slug: 'guangnianti',
    rank: 1,
    couponCode: 'GNT80',
    priceBeforeDiscount: 18,
    monthlyGb: 120,
    whyThisRank:
      '排在第一名其实没什么悬念：打折前 18 块钱给到 120G 流量，折算下来每 GB 才 1 毛 5，是这六家里单价最低的一家；再加上优惠码 GNT80，实付几乎贴着 15 元档走，却给了两倍多的流量。最关键的是它没为了低价牺牲晚高峰体验，晚上 9 点刷 4K、挂 ChatGPT/Claude 都很稳。',
    realWorldFeel:
      '拿家里电信和联通宽带连续跑了一周，导入 Clash Verge Rev 之后基本属于“忘了自己开着代理”的状态。网页首包快，油管拖进度条 1–2 秒就能出画面，切日本或新加坡节点用 AI 很少弹人机验证。唯一小细节是晚高峰香港 01 偶尔用的人多，手动往下一格切到 02 或日本线就非常顺。',
    vsNeighbors:
      '跟排第二的极连云相比，两家打折前都是 18 块、晚高峰稳态也很接近，但光年梯每个月硬生生多给了 20G 流量，算下来容错率更高，所以稳坐第一。',
    buyingAdvice:
      '如果你不想花时间一家家折腾，就想买一条价格实在、流量够造、能安稳用下去的主力 Clash 梯子，直接上光年梯配 GNT80 是最稳的决定。',
  },
  jilianyun: {
    slug: 'jilianyun',
    rank: 2,
    couponCode: 'JLY888',
    priceBeforeDiscount: 18,
    monthlyGb: 100,
    whyThisRank:
      '极连云是我们测下来唯一能在日常体感上紧咬光年梯的选手。打折前同样 18 元，每月 100G 流量，配合优惠码 JLY888 性价比非常扎实。它之所以排第二而不是第一，纯粹是因为同价位比光年梯少了 20G 流量，属于“赢在手感、微差在流量”。',
    realWorldFeel:
      '用极连云最明显的感受就是连接很干脆。电脑唤醒或者手机锁屏重连时，握手几乎不拖泥带水，开 SSH 连海外服务器、拉 GitHub 代码或者刷技术文档很顺手。Shadowsocks + Trojan 协议组合也让它在新老客户端上都零门槛导入。',
    vsNeighbors:
      '对比第一名光年梯少了 20G 流量；但对比第三名快狸（¥15/50G），只多花 3 块钱流量直接翻倍到 100G，晚高峰抗压也更强，稳居第二名副其实。',
    buyingAdvice:
      '每月用量在 60–100G 之间的办公党和开发者闭眼可入；或者直接跟光年梯组一对“双 18 元主力+备用”组合，几乎不会遇到同时掉线。',
  },
  kuaili: {
    slug: 'kuaili',
    rank: 3,
    couponCode: 'kl888',
    priceBeforeDiscount: 15,
    monthlyGb: 50,
    whyThisRank:
      '在快狸、速界、可信云这三家 15 元档选手里，快狸是实际用起来最利索的一家。虽然打折前 15 元只给 50G 流量，账面单价不如 18 元档，但对本来每个月就用不到 40G 的轻度用户来说，花更少的钱买到一个晚高峰不卡壳、导入省心的梯子，排在第三完全合理。',
    realWorldFeel:
      '装在手机 FlClash 和小火箭里刷 X、查资料、问 ChatGPT 非常轻快，晚高峰很少出现突然断流转圈的情况。后台面板干净，没有乱七八糟的弹窗，新手照着点两下就能搞定订阅。',
    vsNeighbors:
      '比前面两位（18 元给 100G–120G）流量小了一半，所以排第三；但在同为 15 元的快狸、速界、可信云里，快狸的晚高峰稳态和响应干脆度表现最好，压过速界一头。',
    buyingAdvice:
      '预算严格控制在 15 元以内的学生党、轻度查阅用户，或者专门给手机配一条备用梯子，用 kl888 入手快狸很合适；如果你经常看 4K 视频，还是建议加 3 块钱直接看前两名。',
  },
  sujie: {
    slug: 'sujie',
    rank: 4,
    couponCode: 'sujie888',
    priceBeforeDiscount: 15,
    monthlyGb: 50,
    whyThisRank:
      '速界和快狸的参数一模一样：打折前 15 元每月 50G，用优惠码 sujie888 享折扣。把它放在第四紧跟快狸，是因为白天表现几乎打平，但晚高峰九点到十点半个别热门香港节点偶尔会有点速率波动，手动切日本或新加坡才稳，细节体感略逊快狸半档。',
    realWorldFeel:
      '整体属于踏实不踩雷的平价中转，导入 Clash Verge Rev 很顺利，白天看油管 1080P、查外网资料和日常用 ChatGPT 都没什么毛病。',
    vsNeighbors:
      '和第三名快狸差距很小，不同地区宽带下甚至可能互有胜负；比第五名边缘节点（¥25/100G）入门门槛低了整整 10 块钱，对轻度用户更友好。',
    buyingAdvice:
      '适合预算 15 元内、想找个平价轻度主力或第二备用通道的用户，记得结算页填 sujie888。',
  },
  bianyuan: {
    slug: 'bianyuan',
    rank: 5,
    couponCode: 'xk808',
    priceBeforeDiscount: 25,
    monthlyGb: 100,
    whyThisRank:
      '必须先说句公道话：边缘节点的线路质量绝对不差，晚高峰也挺稳。它之所以排在第五，核心原因就一个字——贵。打折前 25 元给 100G，比同样给 100G 的极连云贵了 7 块钱，比给 120G 的光年梯还贵 7 块钱且少了 20G，性价比实在吃亏。',
    realWorldFeel:
      '可能正因为定价门槛高了点，车上抢带宽的流量大户少，晚高峰延迟控制得挺稳，支持 Mihomo 现代协议，日常办公和跑 AI 对话都很顺畅。但问题是，这种稳态并没有跟 18 元档拉开“值 40% 差价”的鸿沟。',
    vsNeighbors:
      '单论稳定性其实能排进前三，但放到面向普通人的综合性价比榜里，¥25/100G 很难打赢 ¥18/120G 和 ¥18/100G；不过它比第六名可信云稳得多，所以排第五。',
    buyingAdvice:
      '不建议预算敏感的新手当第一选择；但如果你不在乎每个月多花几块钱，想给主力配一条同车人少、线路独立的高质量备线，领上优惠码 xk808 试试边缘节点是靠谱的。',
  },
  kexinyun: {
    slug: 'kexinyun',
    rank: 6,
    couponCode: 'kxy80',
    priceBeforeDiscount: 15,
    monthlyGb: 60,
    whyThisRank:
      '可信云在 15 元档里多给了 10G（每月 60G），叠加优惠码 kxy80 看起来很诱人。但实际晚高峰拉出来横评，它在常用亚洲节点上的延迟抖动是六家里最容易被感知到的，AI 洁净节点选择面也稍窄，因此排在第六。',
    realWorldFeel:
      '白天常规查资料、刷网页、收邮件完全能用，但晚上 9 点后如果挂着看 4K 视频或者高频连 Claude，偶尔需要手动换两三个节点才能找到顺手的出口。',
    vsNeighbors:
      '跟 15 元档的快狸/速界比，多了 10G 流量但稳态稍弱；跟 18 元档的光年梯比，只便宜 3 块钱却少了一半流量，定位略显尴尬。',
    buyingAdvice:
      '更适合预算严格卡死 15 元、同时确实需要 60G 流量缓冲的轻度用户或低频应急备用，用 kxy80 下单试一个月即可。',
  },
};
