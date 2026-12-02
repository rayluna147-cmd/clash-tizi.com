---
title: 'Clash / Mihomo DNS 分流原理与防泄露配置基础'
description: '说明 Fake-IP 与 Redir-Host 两种 DNS 模式的区别，以及为什么合理配置 DNS 能大幅提升网页打开速度并防止解析污染。'
category: 'wiki'
sectionLabel: '技术词典'
tags: ['DNS', 'Fake-IP', 'Mihomo', '分流规则']
pubDate: 2026-11-26
updatedDate: 2026-12-02
author: 'CLASH TIZI 编辑部'
keywords: ['Clash DNS 配置', 'Fake-IP', 'DNS 防泄露']
coreQuestion: 'Clash 里的 Fake-IP 和 Redir-Host 模式有什么区别？新手应该选哪一个？'
directAnswer: 'Fake-IP 模式在本地立即返回一个保留段虚拟 IP，跳过本地等待境外 DNS 解析的耗时，网页首包响应最快且最不容易出现 DNS 泄露，是 Clash Verge Rev 与 Mihomo 的默认推荐模式。'
keyFacts:
  - 'Fake-IP：零本地解析等待，响应最快，防污染能力强'
  - '国内域名走直连 DNS（223.5.5.5 / 119.29.29.29），保障国内 CDN 就近命中'
  - '代理域名由远程节点或加密 DoH/DoT 解析，避免泄露'
relatedBrands: ['guangnianti', 'jilianyun']
sources:
  - 'Mihomo DNS 配置参考文档'
---

很多用户用上专线机场后，会遇到一种极其拧巴的体验：Clash 面板里节点延迟只有 70ms，看 4K 视频也能飙到 200Mbps，可平时在浏览器里点开一个新网页，地址栏总要白屏“转圈 1–3 秒”才开始刷出内容；更有甚者，一开代理，国内的淘宝图片、微信文件和 B 站视频反而变卡，或者查 DNS 泄露网站时赫然挂着自家省网电信的 DNS 地址。

这类问题有八成不是机场线路不行，而是 **DNS 解析与分流链路配歪了**。代理节点负责的是“把数据送过去”，而 DNS 决定的是“数据包在出发前到底该往哪儿走、要等多久才能查到目的地”。把 Mihomo 的 Fake-IP 机制、加密 DNS 分治原则、TUN 劫持与域名嗅探理清楚，你不仅能让网页打开瞬间跟手，还能彻底杜绝 DNS 泄露和国内 CDN 绕路。

## 一、为什么代理很稳，打开网页却总要“转圈 2 秒”？

你在浏览器里敲下任何网址（例如 `https://github.com` 或 `https://www.bilibili.com`），电脑在发出第一个 TCP 握手包之前，必须先通过 DNS 把域名翻译成 IP 地址。在跨境代理环境下，糟糕的 DNS 配置会触发四种典型性能与安全事故：

1. **UDP 53 端口解析污染**：如果你向普通未加密的海外 DNS（如明文 `8.8.8.8:53`）发查询包，路径上的中间设备会直接抢答一个伪造的错误 IP，浏览器拿着假 IP 发起连接，只能傻等到超时再报错。
2. **回落超时等待（Fallback Timeout）**：很多老旧配置把国内和海外 DNS 混在同一个池子里并发或串行查询，一旦某个海外 DNS 不通，内核必须白白等满 `2000ms–5000ms` 超时后才切换备用方案，直接表现为“点什么网页都要先顿两秒”。
3. **国内 CDN 偏航绕路**：如果你把全部 DNS 查询（包括国内域名）一股脑塞给了 `8.8.8.8` 或代理远程解析，当你访问 B 站、网易云、百度网盘或淘宝时，海外 DNS 会把你解析到远离你所在省份的外网/海外边缘 CDN 节点，导致国内网站越用越慢。
4. **DNS 泄露（DNS Leak）**：虽然你的网页正文走的是加密代理，但电脑把“我要查 `openai.com` / `claude.ai`”的明文 DNS 请求直接发给了本地宽带运营商的 53 端口。这既暴露了你的访问记录，又可能被高敏海外平台（结合 WebRTC 和 DNS 出口检测）判定为代理环境异常。

---

## 二、Fake-IP vs Redir-Host：底层工作流彻底拆解

在 Clash / Mihomo 的配置文件里，`dns.enhanced-mode` 有两个核心选项：`fake-ip` 和 `redir-host`。理解它们的工作流差异，是看懂现代 Clash DNS 配置的第一步。

### 1. Redir-Host 模式（传统“先查真 IP，再分流”）

在 `redir-host` 模式下，浏览器访问 `chatgpt.com` 会经历一整套漫长的本地查询流程：

1. 浏览器向 Mihomo 本地 DNS 询问 `chatgpt.com` 的 IP；
2. Mihomo **必须立刻在本地向配置的 DNS 服务器（DoH / Fallback）发起真实解析**，等待远程返回真实 IP（比如 `104.18.32.47`），同时在内存里记下“这个 IP 对应 `chatgpt.com`”；
3. 浏览器拿到真 IP 后发出数据包；
4. Mihomo 截获数据包，通过目标 IP 反查刚才的缓存找回域名 `chatgpt.com`，再拿域名去匹配 `rules`；
5. 命中 `PROXY` 后，把请求转发给代理节点。

**短板很明显**：第一步的本地等待耗时省不掉；如果目标域名被污染或需要走海外 DoH 解析，首包延迟立刻拉高；而且不同域名共享同一个 Cloudflare Anycast IP 时，反查域名还容易发生映射混淆。

### 2. Fake-IP 模式（现代“先给假 IP，按需远程解析”）

`fake-ip` 模式彻底颠覆了这个顺序，把“本地等解析”的时间压榨到了几乎为零：

1. 浏览器向 Mihomo 本地 DNS 询问 `chatgpt.com` 的 IP；
2. Mihomo 根本不去查任何上游 DNS，而是瞬间在保留地址段（默认 `198.18.0.1/16`）里挑一个虚拟 IP（比如 `198.18.0.12`），在内存建立映射 `198.18.0.12 <-> chatgpt.com`，**0.1 毫秒内直接返回给浏览器**；
3. 浏览器立刻向 `198.18.0.12` 发起 TCP/TLS 连接；
4. Mihomo 收到发往 `198.18.0.12` 的数据包，瞬间还原出原始域名 `chatgpt.com`，直接拿域名去匹配分流规则：
   - **如果命中 `PROXY`**：Mihomo 直接把域名 `chatgpt.com` 放进加密代理隧道发给海外落地机，**由海外落地机在当地完成 DNS 解析**！本地既不花时间等海外 DNS，又 100% 杜绝了本地 DNS 泄露，还能确保落地机连上离它最近的海外 CDN（例如日本落地自动命中东京机房，美国落地自动命中洛杉矶机房）。
   - **如果命中 `DIRECT`**：Mihomo 才调用本地配置的国内 DNS（如阿里 `223.5.5.5` / 腾讯 `119.29.29.29`）查出离你家宽最近的省内真 IP，直接连出去。

### 3. 两种模式硬核对比表

| 对比维度 | Fake-IP 模式（推荐默认） | Redir-Host 模式 |
| --- | --- | --- |
| **本地首包解析耗时** | **接近 0ms**（内存秒返保留段假 IP） | 高（必须等上游 DNS 返回真实 IP） |
| **海外防污染与防泄露能力** | **极强**（代理域名完全交由远程落地机解析） | 依赖本地加密 DoH/DoT 与复杂的 Fallback 过滤 |
| **海外 CDN 就近命中率** | **最佳**（由落地机就近解析，不出现日本节点连美东 CDN） | 较差（本地 DNS 解析结果往往不贴合落地机地理位置） |
| **国内 CDN 就近命中率** | **最佳**（命中 DIRECT 后由国内 DNS 解析） | 良好（需配合精准国内分流） |
| **常见副作用** | 少数不遵循域名规范的应用（如局域网设备、NTP、STUN、Windows 联网检测）拿到 `198.18.x.x` 会异常，需要配置 `fake-ip-filter` 白名单 | 几乎无应用兼容性副作用，但配置维护成本高、响应慢 |
| **适用人群** | **95% 以上的桌面端、移动端与现代软路由用户** | 仅限极少数对假 IP 敏感的特殊内网研发/调试环境 |

---

## 三、看懂 Mihomo DNS 的五个核心字段：不踩“鸡生蛋死循环”的坑

很多新手从网上东拼西凑复制了一段 `dns:` 配置，结果粘贴进 Clash Verge Rev 后全网断连、所有节点超时。90% 的配置报错都源于没分清下面五个字段的分工：

1. **`default-nameserver`（引导 DNS / Bootstrap）**：
   - **唯一职责**：用来解析你后面写的 DoH / DoT 域名（例如你写了 `https://dns.alidns.com/dns-query`，内核必须先知道 `dns.alidns.com` 的 IP 是多少才能连上去）。
   - **铁律**：这里**只能填纯 IP 地址**（如 `223.5.5.5`、`119.29.29.29`），绝对不能填域名，否则立刻触发死循环。
2. **`proxy-server-nameserver`（代理节点域名专用 DNS）**：
   - **唯一职责**：专门用来解析你机场订阅里每个节点的 `server` 域名（比如 `sz-iepl.example.com`）。
   - **铁律**：必须配置快速稳定的**国内 DNS / 国内 DoH**。如果漏配或者错配成了需要走代理才能连上的海外 DNS，就会出现经典的“要连代理节点先要查节点域名，查节点域名又要走代理”的死锁，导致全部节点 `Timeout`。
3. **`nameserver` 与 `nameserver-policy`（常规解析池与精准分流策略）**：
   - `nameserver` 是默认查询组；`nameserver-policy` 允许你按域名后缀或 `geosite` 规则指定特定域名走特定 DNS——比如明确规定 `geosite:cn` 和公司内网后缀走国内/内网 DNS，海外域名走加密海外 DoH。
4. **`direct-nameserver`（直连出站专用 DNS）**：
   - 当某条流量最终命中 `DIRECT` 规则需要真实 IP 建连时，Mihomo 会优先使用 `direct-nameserver` 解析，确保国内业务死死锁在本地省网 CDN 上。
5. **`respect-rules: true`（让 DNS 查询本身遵守分流规则）**：
   - 这是新版 Mihomo 极大简化 DNS 配置的核心开关。开启 `respect-rules: true` 后，你在 `nameserver` 里写海外加密 DNS（如 `https://dns.cloudflare.com/dns-query`），Mihomo 会自动按 `rules` 把对 Cloudflare DoH 的查询通过代理节点发出去，**彻底绕过国内对海外 DNS 端口的干扰和阻断**（前提是必须同时配好 `proxy-server-nameserver`，防止解析节点自身时死锁）。

---

## 四、两套可直接复制的 Mihomo 现代 DNS 生产配置模板

下面给出两套经过长期桌面与软路由环境验证的 Mihomo 配置，你可以直接用于 Clash Verge Rev 的 **Merge（配置合并）** 或独立配置文件中。

### 模板 A：现代极简高稳版（Fake-IP + `respect-rules` + 完整白名单，推荐主力使用）

```yaml
dns:
  enable: true
  prefer-h3: false                 # 避免部分宽带晚高峰 UDP QoS 导致 HTTP/3 DoH 超时
  listen: 0.0.0.0:1053
  ipv6: false                      # 若不需要 IPv6 代理，关闭可大幅减少双栈回退等待与 IPv6 泄露
  respect-rules: true              # 关键：DNS 请求遵守分流规则，海外 DoH 自动走代理通道
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16

  # Fake-IP 白名单：列表内的域名直接返回真实 IP，防止局域网、时间同步、游戏与联网图标异常
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.home.arpa"
    - "localhost.ptlogin2.qq.com"
    - "localhost.sec.qq.com"
    - "+.msftconnecttest.com"      # 修复 Windows 右下角网络图标变“小地球”
    - "+.msftncsi.com"
    - "time.*.com"
    - "time.*.gov"
    - "time.*.edu.cn"
    - "time.*.apple.com"
    - "ntp.*.com"
    - "*.ntp.org.cn"
    - "+.pool.ntp.org"
    - "stun.*.*"                   # 放行 WebRTC / 语音 / 联机游戏 STUN 探测
    - "stun.*.*.*"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "lens.l.google.com"
    - "+.srv.nintendo.net"         # Switch / PS / Xbox 联机网络探测放行
    - "+.stun.playstation.net"
    - "xbox.*.microsoft.com"
    - "+.xboxlive.com"
    - "+.battlenet.com.cn"
    - "+.wotgame.cn"
    - "proxy.golang.org"

  # 1. 引导 DNS：仅填纯 IP，用于解析下方 DoH 域名
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29

  # 2. 代理节点服务器域名专用 DNS：强制国内解析，彻底防止循环死锁
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 3. 直连出口专用 DNS：保障国内应用与视频站命中本省最近 CDN
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 4. 默认与分流策略：国内域名走阿里/腾讯 DoH，海外域名走 Cloudflare/Google DoH
  nameserver:
    - https://dns.cloudflare.com/dns-query
    - https://dns.google/dns-query

  nameserver-policy:
    "geosite:cn,private":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
    # 如果你有公司内网域名，取消下面注释并指向你的内网 DNS 服务器
    # "+.your-company.internal":
    #   - 10.0.0.2
```

### 模板 B：传统 Fallback 兼容版（适合不启用 `respect-rules` 或兼容旧规则模板的场景）

如果你的配置里不方便启用 `respect-rules: true`（例如部分第三方机场自带复杂覆写脚本），可以采用经典的 `nameserver` + `fallback` + `fallback-filter` 双池过滤架构：

```yaml
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  fallback:
    - https://dns.cloudflare.com/dns-query
    - https://dns.google/dns-query
    - tls://8.8.4.4:853
  fallback-filter:
    geoip: true
    geoip-code: CN                 # 若国内 DNS 返回的是中国大陆 IP 则采信；否则丢弃并采信 fallback 结果
    geosite:
      - gfw                        # GFW 列表内域名强制无条件采信 fallback
    ipcidr:
      - 240.0.0.0/4                # 过滤运营商污染常返回的保留段假 IP
      - 0.0.0.0/32
```

**为什么我们更推荐模板 A？** 因为模板 B 在每次查询非白名单域名时，都要同时向国内 `nameserver` 和海外 `fallback` 并发查询，再拿结果去查 GeoIP 表判断是不是国内 IP；而模板 A 直接靠 `geosite:cn` 和 `fake-ip` 从源头就做到了“内外分治”，零多余探测、延迟更低、且完全不会把海外域名发给国内公共 DNS。

---

## 五、系统代理 vs TUN 虚拟网卡，以及为什么必须配合 Sniffer 域名嗅探？

很多用户照着教程配好了完美的 DNS，可去测 DNS 泄露或者在终端里敲 `git push`、`claude`、`curl` 时，发现压根没走代理，甚至还是直连泄露了 DNS。问题出在**流量接管层级**。

### 1. 系统代理（System Proxy）的天然盲区

当你只在 Clash Verge Rev 里打开「系统代理」时，它做的事情仅仅是在 Windows 注册表或 macOS 网络设置里写入一行 `HTTP/SOCKS5 Proxy = 127.0.0.1:7897`：

- Chrome、Edge、Safari 等现代浏览器会自动读取这行设置，把请求连同域名直接交给 `7897` 端口（此时由 Mihomo 远程解析，不走本地 DNS）。
- 但 **Windows PowerShell / CMD、Git Bash、Docker、WSL2、Python 脚本、游戏客户端、部分 Electron 桌面软件** 默认根本不理会系统代理设置！它们会直接通过物理网卡向外发包，并直接向你家路由器的明文 53 端口发起 DNS 查询——结果就是终端连不上 GitHub，或者后台进程偷偷泄露 DNS。

### 2. TUN 虚拟网卡模式：接管整机网络与 53 端口劫持

打开 **TUN 模式** 后，Mihomo 会在操作系统里创建一张虚拟网卡，把整台电脑的默认路由指向这张网卡，同时用 `dns-hijack` 把本机发往任意 IP 53 端口的 DNS 查询全部拦截进 Mihomo 的 DNS 引擎。

### 3. 黄金搭档：Sniffer（域名嗅探）

即使开了 TUN 模式，还有一种情况会让基于域名的分流规则抓瞎：**某些 App 或浏览器绕过了系统 DNS，直接拿着缓存好的 IP 地址发起连接，或者自己内置了硬编码 DoH**。此时数据包到达 Mihomo 时只有目标 IP，没有域名，规则引擎只能退化到粗糙的 `GEOIP` 匹配，极易分流错位。

开启 Mihomo 的 **`sniffer`（域名嗅探）** 就能彻底治好这个毛病：Mihomo 会在不解密内容的前提下，直接读取出站 TLS 握手包里的 **SNI 字段** 或明文 HTTP 的 **Host 头**，把真实域名还原出来重新送回规则引擎匹配。

一份标准的桌面端 `tun` + `sniffer` 搭配写法如下：

```yaml
tun:
  enable: true
  stack: mixed                     # Windows/macOS 推荐 mixed（兼顾性能与系统栈兼容）
  auto-route: true                 # 自动接管系统全局路由
  auto-detect-interface: true      # 自动识别物理出口网卡，切 Wi-Fi/网线不断网
  dns-hijack:
    - "any:53"                     # 拦截所有 UDP 53 端口查询，防止软件硬编码 DNS 泄露
    - "tcp://any:53"               # 同步拦截 TCP 53 端口查询
  strict-route: true               # 严格路由，进一步堵死多网卡/IPv6 旁路泄露

sniffer:
  enable: true
  parse-pure-ip: true              # 对纯 IP 连接也尝试嗅探 TLS SNI / HTTP Host
  override-destination: true       # 用嗅探到的真实域名覆盖连接目标，让分流规则精准生效
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"                # 跳过米家等私有非标准 TLS 协议的设备域名
    - "+.push.apple.com"           # 避免干扰苹果推送长连接
```

**小贴士**：在 Windows 上开启 Clash Verge Rev 的 TUN 模式前，需先点击「服务模式（Service Mode）」安装系统服务，赋予 Mihomo 创建虚拟网卡与修改路由表的权限；如果平时只在浏览器里上网、不想开系统服务，日常开「系统代理」也完全够用，需要跑终端开发或全局防泄露时再一键切换 TUN。

---

## 六、浏览器内置 DoH（安全 DNS）与 Clash 的隐蔽冲突

这是一个连不少资深开发都排查半天才发现的坑：明明 Mihomo 的 `dns:` 和 `fake-ip` 配得无懈可击，为什么 Chrome 或 Edge 打开国内网站突然卡顿，或者 Clash 连接面板里全是纯 IP（没有域名），分流规则大面积失效？

罪魁祸首往往是浏览器默认偷偷打开的 **「使用安全 DNS（DNS-over-HTTPS / DoH）」** 功能。

- Chrome / Edge / Firefox 开启内置 DoH 后，浏览器不再问操作系统的 DNS（也就彻底绕过了 Mihomo 的 `1053` 监听端口和 `any:53` 劫持）；
- 它直接把 DNS 查询打包成普通 HTTPS 请求，走 443 端口发给了浏览器内置的 DoH 提供商（例如 Google、Cloudflare 或国内某个默认 DoH）；
- 结果就是：**Clash 根本不知道你在查哪个域名，Fake-IP 完全失效，浏览器拿到的 IP 如果被污染或者走了错误 CDN，整条链路就会莫名其妙变慢或泄露**。

**解决动作非常简单（30 秒搞定）**：

- **Chrome**：设置 -> 隐私和安全 -> 安全 -> 关闭 **「使用安全 DNS」**。
- **Edge**：设置 -> 隐私、搜索和服务 -> 安全性 -> 关闭 **「使用安全 DNS 指定如何查找网站的网络地址」**。
- **Firefox**：设置 -> 隐私与安全 -> 滚到底部「基于 HTTPS 的 DNS」 -> 选择 **「关闭」**。

关闭浏览器内置 DoH 并不是降低安全性，而是把加密 DoH 的职责**统一收口到 Mihomo 内核中集中处理**，避免浏览器和代理内核各自为政互相打架。

---

## 七、五步实操验证：确认你的 DNS 既无泄露、又不拖慢国内 CDN

配完 DNS 和 TUN 后，不要凭感觉判断好坏，花 3 分钟按下面五步跑一遍真实验证：

### 第一步：检测是否存在海外 DNS 泄露

打开浏览器访问 `https://browserleaks.com/dns` 或 `https://ipleak.net/`，等待页面跑完所有探测请求，观察 **DNS Address** 列表：

- **完全合格（无泄露）**：列表里只出现你当前所选海外代理落地机所在国家/地区的 DNS 服务器（例如你连着日本节点，只看到日本运营商、Google 或 Cloudflare 东京节点），**绝对没有出现任何中国大陆电信/联通/移动/阿里云/腾讯云的 DNS IP**。
- **存在泄露**：如果列表里赫然挂着你所在省份的电信/联通/移动 IP 或 `223.5.5.5` / `119.29.29.29`，说明你的海外域名被送进了国内 DNS。立刻检查：1）浏览器安全 DNS 是否已关；2）是否开启了 TUN `dns-hijack`；3）`nameserver-policy` 里是否错把海外域名放进了国内解析组。

### 第二步：验证国内 CDN 是否精准命中本省节点

在终端里用 `curl` 或直接打开 B 站（看视频播放页右键「视频统计信息」里的 CDN 节点域名）以及 `https://ip.skk.moe/` 的国内分流检测区：

- 你的“国内直连出口 IP”应该准确显示为你家里当前的宽带 IP；
- 国内网站（淘宝、京东、微信、B 站）的连接在 Clash `Connections` 面板里应该清一色显示 **`DIRECT`**；
- 如果发现国内视频或网盘命中了 `PROXY`，检查规则库（GeoSite / `.mrs`）是否过期，或者在规则顶部手动核对 `GEOSITE,cn,DIRECT` 顺序是否被错误规则挡住。

### 第三步：核对 Fake-IP 映射是否正常工作

开启 TUN + Fake-IP 后，在终端敲一条：

```bash
nslookup www.google.com
```

如果返回的 Address 落在 **`198.18.0.x`**（或你自定义的 `fake-ip-range` 网段内），且响应瞬间返回，说明 Mihomo 的 Fake-IP 引擎已经成功接管系统解析。

### 第四步：检查 Clash 日志里有没有红色/黄色 DNS 报错

打开 Clash Verge Rev 的 **Logs** 面板，刷新几个国内外网页，留意日志里有没有反复刷屏的 `DNS query failed`、`i/o timeout` 或 `context deadline exceeded`。如果某条 DoH 地址频繁超时，通常是因为你所在地区的运营商干扰了该 DoH 的域名或端口，将其替换为备选 DoH（或确认已开启 `respect-rules: true` 让海外 DoH 走代理）即可消除。

### 第五步：实测冷启动网页首包响应（TTFB）

参考 [测速与首包耗时指南](/wiki/latency/) 中的 `curl -w` 计时命令，测试打开一个未缓存过的海外站点（如 `https://news.ycombinator.com` 或 `https://docs.github.com`），确认 `time_namelookup`（DNS 耗时）稳定在 **0.001s–0.015s** 之间，不再出现 1–3 秒的卡顿停滞。

---

## 八、高频 DNS 故障排查清单：7 个最常见症状的一分钟解法

下面整理了日常维护 Clash / Mihomo 时最容易遇到的 7 个 DNS 疑难杂症，照表排查基本都能当场修好：

### 1. 开启 TUN + Fake-IP 后，Windows 右下角网络图标变成“小地球”（显示无 Internet 访问），但浏览器其实能上网

- **根因**：Windows 的网络连通性探测服务（NCSI）会定期请求 `www.msftconnecttest.com` 并校验其真实解析结果；它拿到 `198.18.0.x` 假 IP 后误判为网络劫持，于是弹出小地球图标（连带可能导致微软商店、OneDrive 或 Office 离线报错）。
- **解法**：将 `+.msftconnecttest.com` 与 `+.msftncsi.com` 加入 `dns.fake-ip-filter` 白名单（见上文模板 A），保存后重启 TUN 即可恢复正常图标。

### 2. 开启 TUN 后，局域网里的 NAS、打印机、公司内网域名打不开了

- **根因**：局域网设备域名（如 `nas.local`、`router.lan` 或公司私有后缀 `git.corp.internal`）被 Fake-IP 分配了假 IP，或者被送去了公网 `223.5.5.5` 查询，公网 DNS 当然查不到你公司内网机器的 IP。
- **解法**：两步并走——第一，把内网域名后缀（`*.lan`、`*.local`、`+.corp.internal`）写进 `fake-ip-filter`；第二，在 `nameserver-policy` 里把公司内网后缀定向指给公司内网 DNS IP（如 `10.0.0.2`），并在 `rules` 顶部加一条 `DOMAIN-SUFFIX,corp.internal,DIRECT`。

### 3. 开启 Fake-IP 后，终端 `ping google.com` 显示延迟 `0ms` / `<1ms`，是不是出 Bug 了？

- **根因**：完全正常，不是 Bug！`ping` 发出的 ICMP 包发给了本机虚拟网卡上的 `198.18.0.x`，Mihomo 本地直接回应了，测出来自然是 `0ms`。
- **解法**：在 Fake-IP 模式下不要用 `ping 域名` 来测节点真实延迟。想看真实可用延迟，直接在 Clash Verge Rev 里点 **URL-Test**，或者用 `curl -w` 测真实 HTTP 首包耗时（详见 [延迟与测速词典](/wiki/latency/)）。

### 4. 在软路由（OpenWrt + OpenClash）切换 Fake-IP 后，家里手机和电脑有一段时间打不开某些网站

- **根因**：局域网里的手机、电脑操作系统和浏览器手里还攥着切换前缓存的旧 IP（或者从 Fake-IP 切回 Redir-Host 后，设备本地缓存里还留着已经失效的 `198.18.0.x` 假 IP）。
- **解法**：在 Windows 执行 `ipconfig /flushdns`，macOS 执行 `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`，手机直接开关一次飞行模式或重连 Wi-Fi，清空旧 DNS 缓存立刻恢复。

### 5. 所有代理节点突然集体 `Timeout`，日志提示 `lookup xxx.example.com: i/o timeout`

- **根因**：这是最经典的 **DNS 引导死锁**——你把节点域名解析交给了海外 DNS，但海外 DNS 本身又需要通过代理节点才能连上，结果谁都连不上谁。
- **解法**：检查配置里是否完整填写了纯 IP 的 `default-nameserver`（`223.5.5.5`、`119.29.29.29`）以及走国内解析的 `proxy-server-nameserver`（`https://dns.alidns.com/dns-query`），确保节点入口域名永远走国内通道解析。

### 6. 家里路由器开了 IPv6，明明配了旁路由/软路由防泄露，测试网站还是漏出国内 IPv6 DNS

- **根因**：很多光猫或主路由在开启 IPv6 后，会通过路由通告（RA / RDNSS）直接向局域网所有手机和电脑下发运营商的原生 IPv6 DNS 地址。设备拿到 IPv6 DNS 后，会直接绕过你指向 IPv4 旁路由的网关设置，偷偷通过 IPv6 发查询请求。
- **解法**：在主路由的 LAN 侧 IPv6 设置中关闭多余的外部 IPv6 DNS 通告（改为通告软路由自身地址），或者在不需要 IPv6 代理的家庭环境中直接将旁路由与客户端的 `ipv6: false` 统一关闭，从源头堵死双栈旁路泄露。

### 7. 微信/QQ 发图片转圈、国内网银或政务 App 提示“网络环境异常”

- **根因**：部分金融、支付、政务 App 会校验本地 DNS 与出口 IP 是否同属国内运营商；如果它们的接口域名落入了海外代理或海外 DNS，不仅加载慢，还会触发风控弹窗。
- **解法**：确保 `direct-nameserver` 和 `nameserver-policy["geosite:cn,private"]` 使用阿里/腾讯国内 DNS，并检查 `rules` 中 `GEOSITE,cn,DIRECT` 与 `GEOIP,CN,DIRECT,no-resolve`（注意 `GEOIP` 规则务必加上 **`no-resolve`** 参数，防止 Mihomo 为了匹配 IP 规则而提前在本地触发多余的 DNS 查询！）。

---

## 九、容易被忽略的细节：为什么 `GEOIP` 规则后面一定要加 `no-resolve`？

上面第 7 条里提到一个极其重要、但 90% 的用户没注意过的规则后缀——**`no-resolve`**。

当你写下这样一条规则时：

```yaml
rules:
  - GEOSITE,cn,DIRECT
  - GEOIP,CN,DIRECT,no-resolve
  - MATCH,Proxy
```

假如你访问的是一个还没收录进 `geosite` 的冷门海外新域名（例如 `new-ai-startup.dev`）：

- **如果 `GEOIP,CN,DIRECT` 后面没加 `no-resolve`**：Mihomo 匹配到这一行时，为了判断 `new-ai-startup.dev` 的 IP 到底属不属于中国大陆，会被迫**立刻在本地发起一次 DNS 查询**。这不仅直接打破了 Fake-IP 的“海外域名远程解析”原则，白白增加本地等待耗时，还有可能造成冷门海外域名泄露给本地 DNS！
- **加上 `no-resolve` 之后**：Mihomo 看到这条请求是域名请求而不是纯 IP 请求，会直接**跳过** `GEOIP` 判断，继续往下命中 `MATCH,Proxy`，把域名原封不动交由海外落地机远程解析；只有当某条连接本身就是纯 IP 访问（没有域名）时，才会动用 `GEOIP,CN,DIRECT` 判断归属地。

记住这条顺口溜：**所有写在域名规则之后的 `IP-CIDR`、`IP-CIDR6`、`GEOIP` 规则，只要不是你刻意需要本地先解析再按 IP 分流的特殊场景，一律加上 `,no-resolve`。** 这是保证 Fake-IP 零延迟、零泄露的最后一块拼图。

---

## 十、DoH、DoT、DoQ 与明文 UDP 53：上游加密 DNS 协议该怎么选？

在 Mihomo 的 `dns:` 配置里，你会看到 `223.5.5.5`、`tls://223.5.5.5:853`、`https://dns.alidns.com/dns-query`、`quic://dns.adguard-dns.com:853` 等五花八门的写法。它们代表不同的 DNS 传输协议，直接关系到查询速度和抗干扰能力：

| 协议类型 | 传输层与端口 | Mihomo 配置前缀 | 抗窃听与防污染 | 网络兼容性与晚高峰稳定性 | 实战推荐度 |
| --- | --- | --- | --- | --- | --- |
| **明文 UDP / TCP** | UDP 53 | 无前缀（如 `223.5.5.5`） | **无**（极易被运营商劫持或抢答） | 最高 | 仅限写进 `default-nameserver` 做引导，或企业内网 DNS |
| **DoT（DNS-over-TLS）** | TCP 853 | `tls://` | 强（全程 TLS 加密） | 中等（部分校园网、企业网会屏蔽非标 853 端口） | 适合家庭宽带与软路由直连 |
| **DoH（DNS-over-HTTPS）** | TCP 443 | `https://` | 强（伪装为标准 HTTPS 流量） | **最高**（443 端口全网畅通，几乎不被防火墙误杀） | **全平台首选主力** |
| **DoQ / DoH3（QUIC）** | UDP 853 / 443 | `quic://` 或 `h3://` | 强（0-RTT 建连快） | 较弱（易撞上晚高峰运营商 UDP QoS 导致超时） | 仅在确认宽带无 UDP 限速时尝试 |

### Mihomo 进阶语法：给单条 DNS 指定出口策略

新版 Mihomo 支持在 DNS URL 末尾用 `#` 号直接指定这条 DNS 查询必须走哪条出口（代理组名、`DIRECT` 或具体物理网卡名），例如：

```yaml
dns:
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query#DIRECT
    - https://doh.pub/dns-query#DIRECT
  nameserver:
    - https://dns.cloudflare.com/dns-query#Proxy
    - https://dns.google/dns-query#Proxy
```

这种显式标注非常直观：哪怕你没有全局研究复杂的 `respect-rules` 规则顺序，`#DIRECT` 也能死死保证国内阿里/腾讯 DoH 绝不绕路走代理，而 `#Proxy` 也能保证 Cloudflare/Google DoH 永远从代理通道安全发出，彻底消除国内直连连不上 `dns.google` 引发的超时转圈。

---

## 十一、白名单 vs 黑名单分流哲学，以及 `.mrs` 二进制规则集的提速作用

DNS 配置从来不是孤立存在的，它和你的 `rules:` 分流模式紧密咬合。目前 Clash / Mihomo 圈子里主要有两种分流哲学，它们对 DNS 的影响截然不同：

### 1. 白名单模式（国内直连，其余全部代理——推荐绝大多数人使用）

核心逻辑是：已知明确属于中国大陆的域名（`GEOSITE,cn`）和内网地址走 `DIRECT`，**所有未命中直连规则的未知域名一律走 `MATCH,Proxy`**。

- **优点**：防泄露与可用性拉满。不管海外冒出多少新 AI 网站、冷门学术论文库、新注册的开发者文档域名，都不需要等社区规则库更新，第一次访问直接走代理并由海外落地机远程解析，绝不会撞上本地 DNS 污染。
- **缺点**：极少数冷门国内小网站（例如刚上线的地方政务网、小众企业 ERP）如果还没收录进 `geosite:cn`，可能会暂时走代理绕一圈；遇到时在规则顶部手动补一条 `DOMAIN-SUFFIX,example.cn,DIRECT` 即可。

### 2. 黑名单模式（GFW 列表代理，其余默认直连）

核心逻辑是：只把明确被屏蔽的海外域名（`gfw` 列表）送进 `PROXY`，其余所有域名默认 `MATCH,DIRECT`。

- **优点**：完全不担心国内小众网站误走代理，极其节省套餐流量。
- **缺点**：对普通海外直连慢站（如 GitHub、Docker Hub、PyPI、海外学术库）和刚上线的 AI 新产品覆盖滞后，经常出现网页打不开、样式加载残缺，且一旦漏判就会直接向国内运营商发 DNS 查询导致解析污染或暴露。

### 3. 为什么建议把老旧 YAML 规则集换成 `.mrs` 二进制规则集？

过去很多规则模板在 `rule-providers` 里引用动辄 5 万行、10 万行的纯文本 `.yaml` 或 `.list` 规则集。每次启动 Clash 或刷新规则时，内核都要逐行解析文本并构建内存字典树，在低内存软路由或老笔记本上动辄吃掉 150MB–300MB 内存，启动卡顿好几秒。

Mihomo 原生支持的 **`.mrs`（Meta Rule Set）** 是预编译好的二进制前缀树规则文件：

- 同样覆盖完整国内域名与海外分类规则，`.mrs` 文件体积只有纯文本的几分之一，内存占用可降低 **70%–80%**，启动加载毫秒级完成；
- 配合 `behavior: domain` / `behavior: ipcidr` 定期自动更新（`interval: 86400`），既保证了分流与 DNS 策略永远不过期，又不会拖慢路由器或电脑性能。

---

## 十二、家庭软路由（OpenWrt / 旁路由）与多设备局域网的 DNS 架构避坑

在单台电脑上用 Clash Verge Rev 配好 DNS 相对简单，但很多进阶用户会在家里部署一台 OpenWrt 软路由（跑 OpenClash 或 Nikki / MihomoTProxy），让全家的手机、平板、Apple TV、游戏机自动免配置分流。局域网多设备环境下，有三个最高发的 DNS 翻车点必须提前绕开：

### 1. 旁路由（单臂路由）模式下，千万别让手机 DNS 指向主路由

这是家庭旁路由最常见的错配：主路由（`192.168.1.1`）负责拨号和发 Wi-Fi，旁路由（`192.168.1.2`）跑 Mihomo。如果用户在手机或主路由 DHCP 里只改了“默认网关 = `192.168.1.2`”，却忘了改“DNS 服务器”，依然留着主路由 `192.168.1.1` 或运营商 DNS：

- 手机发出的 DNS 查询直接跑去了主路由并由运营商明文解析，旁路由的 Fake-IP 引擎根本没见过域名，只能眼睁睁看着手机拿污染后的假 IP 发包过来，最终表现为“海外网站一半打不开，或者 DNS 疯狂泄露”。
- **正确做法**：凡是要走旁路由代理的设备，其 **网关（Gateway）与 DNS 服务器必须同时指向旁路由 IP（`192.168.1.2`）**；如果只想让家里特定几台设备（如电脑和 Apple TV）走代理，主路由 DHCP 保持默认不动，只在那几台设备上手动静态指定网关和 DNS 为旁路由 IP 即可，避免家里长辈的手机受影响。

### 2. AdGuard Home（去广告）与 Mihomo 并存时的串联顺序

很多人喜欢在软路由上同时跑 **AdGuard Home（AGH）** 拦截开屏广告和追踪器，再跑 **Mihomo** 做跨境分流。千万不要把两者互相设为对方的上游 DNS（会瞬间制造无限循环把路由器 CPU 跑死机）。工程上最稳的串联顺序是：

- **推荐链路（AGH 在前，Mihomo 在后）**：`局域网设备 -> AdGuard Home (53 端口，仅做广告域名拦截) -> Mihomo DNS (1053 端口，负责 Fake-IP 与内外分流)`。
- **关键细节**：在此串联架构下，AGH 必须**关闭自身的乐观缓存与 DNS 缓存**（或把缓存大小设为 `0`），把真实缓存交给下游 Mihomo 处理；否则 AGH 会把 Mihomo 返回的临时 Fake-IP 长期死缓存下来，软路由重启后 Fake-IP 映射表重置，局域网设备拿到过期的假 IP 会直接全网打不开网页！

### 3. 智能家居设备（米家 / 扫地机器人 / 电视盒子）的隔离原则

家里一堆 IoT 智能家居设备（空调伴侣、智能门锁、摄像头、扫地机）对 Fake-IP 和海外代理毫无需求，反而经常因为私有加密协议或硬编码 IP 校验在代理环境下离线报错。除了在 `fake-ip-filter` 里保留常见 IoT 域名外，软路由最省心的做法是在 OpenClash / Nikki 的访问控制里把智能家居设备直接加入 **绕过代理的 MAC / IP 白名单**，让它们原汁原味直连主路由。

---

## 十三、实战技巧：用 Clash Verge Rev「配置合并（Merge）」持久化你的 DNS，不怕更新订阅被覆盖

很多刚上手 Clash Verge Rev 的读者都会遇到一个烦心事：费了好大劲把上面这套干净的 `dns:`、`fake-ip-filter` 和 `sniffer` 写进了机场的配置文件里，用着特别顺滑；结果过了一周机场新增了节点，点了一下「更新订阅」，软件把远程 YAML 重新拉下来覆盖了一遍，自己辛辛苦苦改的 DNS 配置瞬间全没了。

**绝对不要直接手动编辑机场拉取下来的原始订阅 YAML**。在 Clash Verge Rev 里，正确的工程做法是使用内置的 **覆写机制（Merge 扩展配置 或 Script 扩展脚本）**：

1. 点击左侧「订阅（Profiles）」界面；
2. 找到右下角或顶部的 **「全局扩展配置（Merge）」**（也可以右键单条机场订阅，选择「编辑扩展配置」，只对这一家生效）；
3. 把你的 `dns:`、`tun:`、`sniffer:` 段落直接写进这个扩展配置文件并保存。

当你启用了 Merge 扩展配置后，Clash Verge Rev 每次更新机场订阅时，都会自动把“机场最新下发的 `proxies` 节点列表”和“你亲手定制的 `dns` 防泄露模板”在内存中无缝合并生成最终运行配置。从此以后，你既能随时一键同步机场最新的专线节点，又能永久保住自己调校好的零泄露 DNS 与 `fake-ip-filter` 白名单，一劳永逸。

---

## 十四、移动端与开发者工具链（WSL2 / Docker / macOS / iOS）的 DNS 特殊坑

除了普通桌面浏览器，下面四个高频使用环境在遇到 Clash DNS 时各有各的脾气，提前踩平可以少走很多弯路：

### 1. Windows WSL2 与 Docker 里的 `Temporary failure in name resolution`

Windows 程序员开启 Clash Verge Rev 的 TUN 模式后，最常遇到的怪事就是宿主机浏览器刷外网飞快，一进 WSL2 终端敲 `apt update`、`git clone` 或 `docker pull`，立刻报域名解析失败或超时。

根因在于旧版 WSL2 默认使用 NAT 隔离网桥，它的 `/etc/resolv.conf` 指向一个虚拟网关 IP，与宿主机 TUN 虚拟网卡的路由优先级经常打架。**现代 Windows 11 的最佳根治方案**是在用户目录 `C:\Users\<你的用户名>\.wslconfig` 里启用微软原生的镜像网络模式：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

改完后在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。镜像模式下，WSL2 直接共享宿主机的网络接口与 Clash TUN 虚拟网卡，所有 `curl`、`git`、`pip`、`npm`、`docker` 流量无缝继承宿主机的 Fake-IP 与精准分流，再也不用手动改 `resolv.conf` 或给每个命令行工具配 `HTTP_PROXY`。

### 2. iOS 端的「iCloud 专用代理（Private Relay）」冲突

如果你在 iPhone / iPad 上开通了 iCloud+ 订阅，且系统默认打开了 **「专用代理（Private Relay）」**，同时又开着 Shadowrocket、Stash 或 Loon 的代理分流，Safari 浏览器的流量和 DNS 查询会先被苹果的私有中继隧道接管，直接绕过代理客户端的本地 DNS 与规则分流——结果往往是 Safari 打开海外网站奇慢无比，或者出现地区解锁错乱。使用代理客户端时，务必进 iOS「设置 -> Apple ID -> iCloud -> 专用代理」将其关闭。

### 3. macOS 开发者终端与 `mDNSResponder` 缓存

macOS 下，即使你在 Clash Verge Rev 打开了系统代理，终端里的 `git`、`brew`、`cargo`、`go get` 和 `ssh` 默认并不会自动走代理，依然会走系统原生 DNS 直连超时。开启 Clash Verge Rev 的 **TUN 模式** 是最省心的做法；如果你在切换配置或排错时发现某个域名死活解析到旧 IP，直接在终端执行一次缓存清理即可强制刷新：

```bash
sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder
```

---

## 十五、本地 Hosts、ECS 子网优化与去广告规则的克制边界

调校完核心 DNS 模板后，不少进阶玩家喜欢继续往配置里叠加 `hosts`、ECS 参数或超大去广告列表。这里有三条实战经验可以帮你避开“越调越慢”的过度折腾陷阱：

1. **善用 `use-hosts` 与 `use-system-hosts` 保障本地开发**：
   如果你在开发时需要把 `api.local.dev` 绑定到 `127.0.0.1` 或内网测试机，在 Mihomo 根配置中保持 `use-system-hosts: true`（或在配置文件里写明 `hosts:` 段落）。Mihomo 收到匹配 `hosts` 的域名查询时，会优先直接返回你指定的静态 IP，不会给它分配 `198.18.0.x` 假 IP，确保本地前后端联调不受干扰。
2. **不要画蛇添足折腾海外 DNS 的自定义 ECS（EDNS Client Subnet）**：
   有些老教程会教你给海外 DoH 强行注入国内省网 IP 的 ECS 子网参数，试图让海外 DNS 返回国内就近 IP。在现代 Fake-IP + `nameserver-policy` 分治架构下，这完全是多余操作——国内域名本来就直接交给了阿里/腾讯国内 DoH 解析，天生自带最准的本省 CDN 调度；而海外域名交给远程落地机解析，本来就应该按落地机所在国家匹配海外最近机房，强行塞入国内 ECS 反而可能把海外流量绕回高延迟节点。
3. **克制订阅动辄数十万行的 DNS 去广告规则集**：
   很多人喜欢在 Mihomo 规则或 AdGuard Home 里一口气勾选五六份超大去广告黑名单（总计 30 万条域名）。结果往往是广告没少看几条，微信支付回调、支付宝账单、淘宝详情图、视频网站防盗链或公司 OA 登录接口天天莫名其妙白屏，每次都要花半小时翻日志加白名单。**DNS 层去广告坚持“宁缺毋滥”原则**，只保留轻量精简的成熟拦截列表（或直接在浏览器用 uBlock Origin 拦截网页广告），稳定性比强行在 DNS 层一刀切高得多。

---

## 十六、新手配置 DNS 时最常问的 4 个实操问题

### 1. 我只是普通桌面用户，一定要自己手写 `dns:` 配置吗？

不需要从零手写。绝大多数维护规范的现代机场在 Clash / Mihomo 订阅里已经内置了可用的 `dns:` 段落，装好 Clash Verge Rev 或 FlClash 后导入即用。你只有在遇到以下三种信号时，才需要用本文的模板 A 配合 Merge 扩展配置接管 DNS：1）打开网页明显转圈 1–3 秒；2）在 `browserleaks.com/dns` 测出本地运营商 DNS 泄露；3）开启 TUN 模式后出现 Windows 小地球图标或公司内网打不开。

### 2. Fake-IP 模式下，`fake-ip-range` 可以随便改吗？

默认保持 `198.18.0.1/16` 即可。这个网段是 RFC 2544 专门留给基准测试的保留地址，几乎不会与家庭局域网（`192.168.x.x`）或常规企业内网（`10.x.x.x` / `172.16.x.x`）冲突。只有极少数大型跨国公司的企业 VPN 恰好也占用了 `198.18.0.0/15` 时，才需要将其修改为 `198.19.0.1/16` 错开冲突。

### 3. 开启 DNS 缓存持久化（`profile.store-fake-ip: true`）有什么用？

在 Mihomo 根配置中加上 `profile: { store-selected: true, store-fake-ip: true }`，可以把 Fake-IP 映射表写入本地缓存文件。这样即便你重启电脑、重启软路由或切换一次节点，浏览器和局域网设备手里还没过期的 `198.18.0.x` 记录依然能被 Mihomo 正确还原出原始域名，彻底避免“刚重启完客户端那 1 分钟网页刷不出来”的尴尬。

### 4. 修改 DNS 配置后，为什么感觉没生效？

最常见的原因有两个：一是改完 Merge 配置后没有点击「重新载入配置」或重启 TUN 网卡；二是操作系统和浏览器依然保留着修改前的旧 DNS 缓存。每次调整完 `dns:` 配置，养成“重载配置 -> 清空系统/浏览器缓存 -> 新开无痕窗口验证”的三步习惯，测试结果才会 100% 准确反映新配置的效果。

---

## 十七、总结与延伸阅读：把 DNS、协议、节点与测速串成完整闭环

一套真正顺手、长期免折腾的 Clash / Mihomo 环境，本质上是四层能力的配合：

1. **DNS 与分流层（本文）**：用 `Fake-IP` + `respect-rules` + `proxy-server-nameserver` + `no-resolve` 实现“国内走本地秒连省内 CDN，海外走远程零泄露零污染”。
2. **协议与内核层**：用现代 Mihomo 内核配合合适的传输协议（专线用 SS/Trojan，弱网直连用 VLESS Reality / Hysteria2），见 [代理协议与 Mihomo 兼容性全解](/wiki/protocols/)。
3. **节点与风控层**：算清倍率真实单价，把高价值 AI 业务锁死在非香港洁净固定落地，把大流量影音下载指给 `1x` 或低倍率节点，见 [节点倍率与 AI 解锁词典](/wiki/nodes/)。
4. **线路与测速验证层**：在晚高峰 20:30–22:30 用自家宽带做单线程 TTFB 与 YouTube 4K 缓冲实测，不被凌晨商宽跑分图忽悠，见 [延迟、丢包与晚高峰测速全解](/wiki/latency/)。

如果你想直接挑选原生支持 Mihomo 规则分流、且自带规范 DNS 模板的成熟品牌，可以继续查阅我们的 [机场品牌库](/brands/)、[综合榜单](/ranking/)、[客户端兼容矩阵](/compatibility/) 或从 [新手入门总指南](/guide/beginner/) 按步骤完成首次配置。
