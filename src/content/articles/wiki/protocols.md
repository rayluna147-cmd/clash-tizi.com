---
title: 'Clash 代理协议全解：Shadowsocks / Trojan / VLESS / Hysteria2 与 Mihomo 兼容性'
description: '对比主流代理协议的技术特点与内核要求，明确订阅格式、客户端与传输协议之间的边界。'
category: 'wiki'
sectionLabel: '技术词典'
tags: ['代理协议', 'Mihomo', 'VLESS', 'Hysteria2', 'Trojan']
pubDate: 2026-11-25
updatedDate: 2026-12-02
author: 'CLASH TIZI 编辑部'
keywords: ['Clash 协议支持', 'Mihomo 兼容', 'Hysteria2', 'VLESS Reality']
coreQuestion: 'Shadowsocks、Trojan、VLESS 和 Hysteria2 协议有什么区别？原版 Clash 为什么打不开新协议？'
directAnswer: '原版 Clash 内核在 2023 年底归档停更，仅原生支持 Shadowsocks、VMess 与 Trojan；而 VLESS（含 Reality）与基于 UDP/QUIC 的 Hysteria2 是新一代协议，必须使用搭载 Mihomo（Clash.Meta）内核的客户端（如 Clash Verge Rev、FlClash）才能解析运行。'
keyFacts:
  - 'Shadowsocks：配合 IEPL 专线开销最低、跨端兼容性最广'
  - 'Trojan：基于 TLS 伪装，稳定成熟'
  - 'VLESS / Hysteria2：现代协议，必须使用 Mihomo 内核'
relatedBrands: ['bianyuan', 'guangnianti', 'kuaili']
sources:
  - 'Mihomo 协议规范与 CLASH TIZI 兼容性矩阵'
---

很多人在更换机场或升级客户端时，都会遇到一类极其费解的报错：明明机场后台写着“提供 Clash 订阅”，复制链接导入电脑里的老版 Clash for Windows 却直接弹窗报错，或者导入后节点列表一片空白；换到 Clash Verge Rev 或 FlClash 里，同一条订阅链接却秒连满速。

出现这种割裂，根本原因在于绝大多数新手把**订阅格式、客户端内核、传输协议**三件事混成了一锅粥。把这三层边界理顺，再看懂 Shadowsocks、Trojan、VMess、VLESS Reality、Hysteria2、TUIC 这几大主流协议的底层差异，你不仅能立刻定位 90% 的连接故障，选机场和配置客户端时也不会再被各种营销术语绕晕。

## 一、先把这三个经常混为一谈的概念拆干净

在代理技术栈里，一条完整的连接从“拿到订阅”到“发出数据包”，由三个相互独立但彼此约束的层级共同完成：

1. **订阅格式（Subscription Format）**：服务商通过一个 HTTPS URL 下发给你的配置文件文本格式，例如 `Clash / Mihomo YAML`、`Sing-box JSON`、`Surge Conf` 或传统 `Base64` 节点链接清单。它只负责“按什么语法把节点信息写出来”。
2. **客户端与内核（Client GUI & Core）**：你在桌面上看到的 Clash Verge Rev、FlClash、Shadowrocket、Stash 是图形界面（GUI），真正负责解析 YAML、做 DNS 分流、执行加解密并收发网络包的是底层**内核（Core）**，目前主流桌面与软路由生态的事实标准是 **Mihomo（原 Clash.Meta）** 和 **Sing-box**。
3. **传输协议（Proxy Protocol）**：客户端内核与远程代理服务器之间约定的通信语言、加密算法与握手规范，也就是我们常说的 Shadowsocks（SS）、Trojan、VMess、VLESS、Hysteria2、TUIC。

> **核心结论**：订阅链接返回的是标准 YAML 语法，不代表所有叫“Clash”的软件都能跑里面的节点。如果机场下发的 YAML 里包含了 `type: vless`、`type: hysteria2` 或 `type: ss`（配合 `2022-blake3-aes-128-gcm` 加密），任何基于停更老内核（原版 Clash / Clash Premium）的客户端都会因为不认识字段而直接解析失败或静默丢弃节点。

---

## 二、原版 Clash 为什么打不开新协议？Mihomo 与 Sing-box 的生态分工

2023 年 11 月，原版 Clash（含闭源的 Clash Premium）与主流桌面壳 Clash for Windows 相继停止维护并归档。停更时的原版内核能力定格在了早年协议时代：**仅原生支持 Shadowsocks（传统 AEAD）、VMess、Trojan、Socks5 和 HTTP**。

此后整个开源代理生态迅速向两大现代内核收敛：

- **Mihomo（原 Clash.Meta）**：完全继承 Clash YAML 配置语法，同时完整补齐了 **VLESS（含 Reality / XTLS Vision）、Hysteria2、TUIC v5、Shadowsocks 2022、AnyTLS、WireGuard、Sniffer 域名嗅探、GeoSite 规则集** 等现代特性。它是目前桌面端 **Clash Verge Rev、FlClash、Clash Nyanpasu、Clash Mi** 以及软路由 **OpenClash / Nikki** 的默认主力内核。
- **Sing-box**：由新一代开发者从零重构的通用代理平台，使用 JSON 配置，内存占用极低、协议覆盖面同样完整，是 **Nekoray/Nekobox、GUI.for.SingBox、Hiddify、SFA/SFI** 以及诸多 iOS 现代客户端的底层选择。

对普通用户而言，你不需要自己折腾命令行内核，只要记住一条硬标准：**现在新装桌面客户端，务必选择搭载 Mihomo 内核的活跃客户端（如 Clash Verge Rev 或 FlClash），彻底淘汰 2023 年之前的老版 Clash for Windows**（详见 [客户端兼容性矩阵](/compatibility/)）。

---

## 三、七大主流代理协议硬核横向对照表

下表从底层传输、加密机制、建连开销、抗主动探测能力与晚高峰 QoS 抗性七个工程维度，对比当前机场与自建中最常见的七种协议：

| 协议 | 底层传输 | 核心认证与加密 | 首次握手 RTT | 抗主动探测能力 | 晚高峰 UDP QoS 风险 | CPU 加密开销 | 最低内核要求 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Shadowsocks (AEAD)** | TCP / UDP | PSK + AES-GCM / ChaCha20 | 1 RTT | 弱（裸奔公网易识别） | 低（主要走 TCP） | **极低** | 原版 Clash / 全平台 |
| **Shadowsocks 2022** | TCP / UDP | 强随机 PSK + Blake3 + AEAD | 1 RTT | 中（防重放与包长指纹） | 低 | **极低** | **Mihomo / Sing-box** |
| **VMess (AEAD)** | TCP / WS / gRPC | UUID + 动态时间校验 + AEAD | 1–2 RTT | 中（需配合 TLS/WS） | 低 | 低–中 | 原版 Clash / 全平台 |
| **Trojan** | TCP + TLS 1.3 | SHA224 密码 + 标准 TLS | 2 RTT | **强**（真实站点回落） | 低 | 中（TLS 握手） | 原版 Clash / 全平台 |
| **VLESS + Reality** | TCP + TLS/Reality | UUID + X25519 公私钥 + uTLS | 2 RTT | **极强**（无自有证书特征） | 低 | 中 | **Mihomo / Sing-box** |
| **Hysteria2** | UDP / QUIC | 密码 + TLS 1.3 + Brutal 流控 | **1 RTT / 0-RTT** | 强（伪装 HTTP/3） | **高**（部分省网晚高峰限速） | 中–高（UDP 发包密集） | **Mihomo / Sing-box** |
| **TUIC v5** | UDP / QUIC | UUID + 密码 + TLS 1.3 + BBR | **1 RTT / 0-RTT** | 强（标准 QUIC） | **中–高** | 中 | **Mihomo / Sing-box** |

这张表里藏着一个反直觉但极其重要的事实：**不存在“在所有线路上都碾压其他协议的唯一神协议”。** 协议必须和底层传输线路（专线 vs 中转 vs 公网直连）相匹配，否则反而会事倍功半。

---

## 四、逐一拆解：七大协议的底层机制、YAML 示例与真实边界

### 1. Shadowsocks（AEAD 与 Shadowsocks 2022）：专线机场的效率之王

很多刚入门的用户看到某家高端 [IEPL 专线](/network/iepl/) 机场全线只提供 Shadowsocks（SS）节点，第一反应是“这协议这么老了，是不是落伍了？”——恰恰相反，**在专线场景下，Shadowsocks 是工程效率最高的协议**。

原因很简单：IEPL / IPLC 专线的跨境段走的是运营商点对点二层内网专线，根本不经过公网国际出口的深度包检测（DPI）；用户数据从国内家宽到国内中转入口机这一段也是合规国内通信。在这种架构下，代理协议不需要费尽心思去伪装成 HTTPS 网站，只需要用最少的字节头、最低的延迟、最省的 CPU 算力把数据加密送进专线即可。

- **传统 Shadowsocks AEAD**（如 `aes-128-gcm`、`aes-256-gcm`、`chacha20-ietf-poly1305`）：没有额外 TLS 握手，连接建立极快；几乎地球上所有客户端、老旧路由器、游戏主机盒子都原生支持。
- **Shadowsocks 2022（SS2022）**：彻底重写了协议头格式，强制使用高熵 Base64 预共享密钥（PSK），引入时间戳防重放攻击和固定头长度填充，修补了早期 SS 在主动探测和重放测试下的弱点，同时保留了极低的延迟与 CPU 占用。

在 Mihomo YAML 中，一条典型的 Shadowsocks 2022 节点配置如下：

```yaml
proxies:
  - name: "HK-IEPL-SS2022"
    type: ss
    server: hk-entry.example.com
    port: 20443
    cipher: 2022-blake3-aes-128-gcm
    password: "Base64ServerKey16Bytes==:Base64UserKey16Bytes=="
    udp: true
    udp-over-tcp: false
```

**选型提示**：如果你的设备是性能较弱的 ARM 软路由或老旧手机，优先选 `chacha20-ietf-poly1305`；如果是现代支持 AES-NI 硬件加速的 x86 电脑或苹果 M 系列芯片，`aes-128-gcm` 或 `2022-blake3-aes-128-gcm` 吞吐最高。

### 2. Trojan：稳健成熟的 HTTPS 伪装常青树

Trojan 的设计哲学非常克制：既然互联网上 90% 的流量都是端口 `443` 上的 HTTPS（TLS 1.3），那就不要自己发明奇怪的加密外壳，直接用标准的 TLS 隧道把流量包起来，在隧道内部第一帧附带一个 56 字节的密码哈希。

- 如果来访者带着正确的密码哈希，Trojan 服务端就把流量转发到目标网站；
- 如果来访者是外部主动探测爬虫或普通浏览器（没有密码哈希），服务端直接把请求**回落（Fallback）给本地的 Nginx/Caddy 真实网页**，返回正常的 HTML 页面。从外部看，这台服务器就是一个普普通通的 HTTPS 博客或企业官网。

正因为这种高保真伪装，Trojan 在各类[公网中转](/network/relay/)、校园网/企业网严格防火墙（只放行 443 端口）以及跨端兼容场景下表现极其稳定。

```yaml
proxies:
  - name: "JP-Relay-Trojan"
    type: trojan
    server: jp-entry.example.com
    port: 443
    password: "your-strong-password"
    sni: jp-entry.example.com
    alpn:
      - h2
      - http/1.1
    client-fingerprint: chrome
    skip-cert-verify: false
    udp: true
```

**工程细节提醒**：留意配置里的 `client-fingerprint: chrome`。这是 Mihomo 集成的 uTLS 指纹模拟功能，让 Go 语言写的内核在 TLS 握手（ClientHello）阶段模拟真实 Chrome 浏览器的加密套件顺序与扩展字段，避免暴露 Go 标准库特有的 TLS 指纹。

### 3. VMess：历史功臣、时间同步坑与 CDN 救砖场景

VMess 是早期 V2Ray 生态的核心协议，使用 UUID 作为身份凭证，默认通过 AEAD 认证加密传输。在今天的新建机场中，VMess 的占比已经明显低于 SS、Trojan 和 VLESS，但仍有不少老牌中转机场和自建节点在用。

使用 VMess 时有两个必须知道的实战细节：

1. **严格依赖系统时间同步**：VMess 协议认证校验客户端与服务端的 UTC 时间差，**误差超过 90 秒就会直接鉴权失败断开连接**。如果你遇到 VMess 节点全线断连而其他协议正常，第一步立刻检查电脑或软路由的系统时间是否走偏（开启 NTP 自动同步）。
2. **配合 WebSocket（WS）+ TLS + CDN**：这是 VMess 和 VLESS 最经典的“套 CDN 救活被封 IP”玩法。即使落地机 IP 被彻底阻断，只要把域名托管到 Cloudflare 等 CDN 节点，流量先到 CDN 边缘再回源到落地机，依然可以应急连通（代价是延迟和晚高峰速率受限于 CDN 边缘线路）。

```yaml
proxies:
  - name: "US-WS-VMess"
    type: vmess
    server: us-cdn.example.com
    port: 443
    uuid: 11111111-2222-3333-4444-555555555555
    alterId: 0               # 现代 AEAD 模式必须为 0，非 0 已被淘汰
    cipher: auto
    tls: true
    servername: us-cdn.example.com
    network: ws
    ws-opts:
      path: "/ray"
      headers:
        Host: us-cdn.example.com
    client-fingerprint: chrome
    udp: true
```

### 4. VLESS + XTLS Vision + Reality：现代公网直连的技术天花板

VLESS 是对 VMess 彻底瘦身后的无状态协议（去掉了内置冗余加密，把加密完全交给外层 TLS，从而显著降低延迟和 CPU 负担）。而真正让 VLESS 封神的是两项核心扩展：**Reality** 与 **XTLS Vision**。

先看传统 TLS 协议（如 Trojan）的痛点：你必须自己买域名、解析 DNS、签发 Let's Encrypt 证书。如果成千上万个机场节点都用冷门廉价域名（`.xyz` / `.top`）签发的免费证书，或者证书链特征高度雷同，很容易被批量标记。

**Reality 的破局思路极其巧妙**：

- 服务端不再自备域名和 TLS 证书，而是指定一个真实的海外大型站点（例如微软、苹果、三星、雅虎或大型云服务商的合法 TLS 1.3 站点）作为“借壳目标（`servername`）”。
- 当合法客户端带着匹配的 `public-key`（X25519 公钥）与 `short-id` 发起握手时，服务端验证通过后建立高速代理隧道；
- 当任何未授权的探测者连过来时，服务端直接把它的 TLS 握手原封不动转发给那个真实大厂网站，探测者收到的就是大厂货真价实的证书和网页，**从协议特征上几乎无法区分它与正常访问大厂的差异**。

再加上 `flow: xtls-rprx-vision`，它能在检测到内层流量本身也是 TLS（比如你通过代理访问 HTTPS 网站）时，对数据包长度进行随机填充并在握手完成后去除外层重复加解密，彻底消除所谓的 **TLS-in-TLS（双重加密包长特征）** 识别风险。

```yaml
proxies:
  - name: "JP-Direct-Reality"
    type: vless
    server: 203.0.113.10
    port: 443
    uuid: 11111111-2222-3333-4444-555555555555
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      short-id: "a1b2c3d4"
```

**注意**：VLESS + Reality 必须使用 **Mihomo（Clash.Meta）** 或 **Sing-box** 内核客户端，老版 Clash 完全无法识别 `type: vless` 与 `reality-opts`。

### 5. Hysteria2：弱网高丢包环境下的“暴力吞吐”协议

在 [测速与丢包词典](/wiki/latency/) 里我们算过一笔账：传统 TCP 协议一旦遇到晚高峰 3%–5% 的丢包，单线程吞吐就会断崖式暴跌。**Hysteria2** 正是为了硬刚这种高丢包公网直连环境而生的。

它抛弃了 TCP，直接跑在 **UDP + QUIC** 之上，并内置了一套名为 **Brutal** 的激进拥塞控制算法：

- 传统 TCP 看到丢包就吓得把发送窗口砍半；
- Hysteria2 的逻辑是“我不管你丢了多少包，只要我声明需要 100Mbps 速率，哪怕当前丢包率 10%，我就按 `100 / (1 - 0.1) = 111Mbps` 的速率强行发包并即时补发丢掉的帧”。
- 同时，Hysteria2 相比初代 Hysteria 去掉了复杂的混淆头，直接伪装成标准的 **HTTP/3（QUIC）** 流量，并支持端口跳跃（Port Hopping，通过 `ports: 20000-40000` 定期切换 UDP 端口对抗单端口限速）。

```yaml
proxies:
  - name: "US-Direct-Hy2"
    type: hysteria2
    server: us-hy2.example.com
    port: 443
    # 如果机场支持端口跳跃，可同时填写 ports 范围
    # ports: 20000-40000
    password: "your-hy2-password"
    up: "30 Mbps"          # 按你家宽带真实上行填写，切忌盲目填 1000 Mbps
    down: "200 Mbps"       # 按你家宽带真实下行填写
    sni: us-hy2.example.com
    skip-cert-verify: false
    udp: true
```

**Hysteria2 的两面性与大坑**：

1. **`up` / `down` 填太大反而会断流**：很多新手觉得把 `up`/`down` 填成 `1000 Mbps` 会更快。如果你家宽带上行只有 30Mbps 却填了 500Mbps，Brutal 会以远超物理极限的速率疯狂发 UDP 包，瞬间把你家光猫和小区 BRAS 队列打爆，引发灾难性自残丢包，网速反而跌成 0。
2. **晚高峰 UDP QoS 死穴**：国内部分省份的电信、移动宽带在 20:00–23:00 会对持续大流量 UDP 连接直接做限速甚至静默丢弃。如果你的 Hysteria2 白天跑 500Mbps、晚上九点直接卡成 2Mbps 甚至断流，这不是机场服务器炸了，而是你本地运营商在限速 UDP——此时立刻切回基于 TCP 的 SS / Trojan / VLESS 节点即可解围。
3. **高丢包下会略微放大流量消耗**：因为丢包重发机制更激进，如果某条公网线本身有 10% 丢包，你用 Hysteria2 看 1GB 视频，实际消耗在隧道里的流量可能是 1.12GB 左右。

### 6. TUIC v5：更温和的 QUIC 现代协议与游戏/语音利器

如果说 Hysteria2 像一台大排量越野车（靠暴力发包碾过烂路），那 **TUIC v5** 就像一台调校精细的轿车。它同样基于 **UDP + QUIC**，但默认使用温和的 **BBR 拥塞控制**（不暴力发包，不容易被运营商当成 UDP Flood 洪水攻击一刀切），同时支持 **0-RTT 握手** 与原生 UDP 中继（`udp-relay-mode: native`）。

对有外服联机游戏（Switch / PS5 / PC）、Discord 语音、Telegram 实时通话需求的用户，TUIC v5 在原生 UDP 转发效率、多路复用无队头阻塞（Head-of-Line Blocking）方面表现非常出色。

```yaml
proxies:
  - name: "JP-TUIC-v5"
    type: tuic
    server: jp-tuic.example.com
    port: 443
    uuid: 11111111-2222-3333-4444-555555555555
    password: "your-tuic-password"
    alpn:
      - h3
    disable-sni: false
    reduce-rtt: true           # 开启 0-RTT 降低首次建连延迟
    udp-relay-mode: native     # 原生 UDP 转发，游戏与语音延迟更低
    congestion-controller: bbr
    sni: jp-tuic.example.com
    skip-cert-verify: false
```

---

## 五、三个最容易踩坑的协议认知误区

在帮读者排查配置的过程中，下面三个误区出现频率最高，甚至连不少用了几年代理的老用户也会中招。

### 误区一：“新协议一定比老协议快，专线机场不用 VLESS 就是技术落后”

这是最典型的“拿着锤子看什么都是钉子”。

- 在**公网直连线路**（[直连原理见此](/network/direct/)）上，数据包直接穿越公网国际出口，面临主动探测、特征识别和晚高峰高丢包，这时 **VLESS Reality** 和 **Hysteria2 / TUIC** 具有压倒性优势；
- 但在 **IEPL / IPLC 专线** 或 **三线 BGP 内网中转** 架构下，跨境段本身就是封闭加密内网、丢包接近 0%，此时再强行套一层复杂的 TLS/QUIC 握手，除了白白增加 1–2 个 RTT 的首包延迟、多吃 3 倍路由器 CPU 算力外，没有任何画质或网速加成。因此，绝大多数高稳定性专线机场至今依然把 **Shadowsocks（AEAD / SS2022）** 或 **Trojan** 作为主力协议。

### 误区二：遇到证书报错就随手把 `skip-cert-verify: true` 写进全局模板

有些机场的自签证书配置不规范，客户端报 `x509: certificate signed by unknown authority`，网上一搜教程全是教你加一行 `skip-cert-verify: true` 跳过证书验证。

如果是正规机场明确说明节点使用自签证书，针对单条节点临时放行尚可理解；但如果把它做成全局覆写规则，等于把 TLS 协议里最核心的**身份防伪校验**亲手关掉了。一旦你在酒店公共 Wi-Fi 或不信任网络下遭遇中间人劫持，客户端会毫不犹豫地把你的代理密码和明文请求交给伪造服务器。遇到正规节点的证书报错，优先检查**本地系统时间是否正确**以及**是否被本地杀毒软件/校园网门户劫持了 443 端口**，而不是盲目跳过校验。

### 误区三：把“TLS 套 TLS”的开销不当回事

当你在代理里访问一个 HTTPS 网站（比如 `https://github.com`），数据包其实经历了两层加密：

- 内层是浏览器到 GitHub 的 TLS 1.3；
- 外层是 Mihomo 到机场节点的代理加密（如果是 Trojan 或普通 VLESS+TLS，外层也是一层 TLS）。

在专线或优质中转下，两层加密只是轻微增加几毫秒握手和少量 MTU 分片开销；但在直连线路下，外层 TLS 嵌套内层 TLS 会在握手阶段产生非常规律的数据包大小序列，容易被机器学习流量分析识别。这也是为什么自建直连节点时，业内普遍要求开启 `xtls-rprx-vision` 流控，或者直接走专线架构规避公网特征分析。

---

## 六、UDP 转发与 NAT 类型：为什么能看 4K 视频却打不了外服语音？

很多用户只盯着 TCP 网页和视频看，结果一到用 Discord 开黑、打 Telegram 语音、或者用代理连外服游戏时，发现一直卡在 `RTC Connecting` 或匹配超时。这通常与协议的 **UDP 转发能力** 和 **NAT 映射类型** 直接相关。

1. **客户端配置必须显式开启 `udp: true`**：在 Mihomo YAML 中，如果节点字段里漏写了 `udp: true`（或写成了 `false`），Mihomo 会直接拒绝或丢弃发往该节点的 UDP 流量。
2. **传输链路本身必须放行 UDP**：很多低成本中转机只配置了 TCP 端口转发，或者上游机房为了防 UDP 反射攻击直接屏蔽了 UDP 流量。这种节点哪怕你在客户端里写了 `udp: true`，UDP 包发到中转机也会石沉大海。
3. **Full Cone NAT（NAT1）vs Symmetric NAT（NAT4）**：
   - 日常刷网页、看 YouTube、用 ChatGPT 完全不在乎 NAT 类型；
   - 但联机游戏（P2P 匹配）、WebRTC 音视频通话和部分远程桌面工具，极度依赖 **Full Cone NAT**。如果落地机和协议只支持对称型 NAT（Symmetric），双方就会陷入互相打洞失败的僵局。
   - 在协议支持度上，**Shadowsocks（带完整 UDP 转发）、VLESS、Hysteria2、TUIC v5** 配合支持 Full Cone 的服务端都能实现高质量 UDP 穿透；你可以在 Mihomo 日志或第三方 NAT 检测工具（如 STUN 测试）里快速验证当前节点是否真正打通了 UDP。

---

## 七、Mihomo / Clash 客户端常见协议报错逐条解码

遇到节点连不上、测速全红时，别急着重装软件或骂机场跑路。打开 Clash Verge Rev 的 **Logs（日志）** 面板，把日志级别调到 `info` 或 `warning`，对照下面这张排查表，一分钟就能锁定真凶：

| 日志报错关键词 | 真实根因 | 一分钟解决动作 |
| --- | --- | --- |
| `unsupported proxy type: vless` / `hysteria2` | 客户端内核版本太老（仍在用原版 Clash 或远古 Meta 内核） | 升级到最新版 **Clash Verge Rev** 或 **FlClash**，并在设置中切换至最新 **Mihomo** 内核 |
| `invalid cipher` / `unknown cipher 2022-blake3-...` | 订阅包含 Shadowsocks 2022 节点，当前内核不支持 SS2022 | 同上，升级 Mihomo 内核；或在机场后台切换下发传统 SS/Trojan 订阅格式 |
| `x509: certificate has expired` / `not yet valid` | 本地电脑/路由器系统时间不准，或节点 TLS 证书确实过期 | 先校准本机日期与时区（开启自动同步）；若本机时间准确，说明机场忘记续签证书，换节点并反馈工单 |
| `invalid user` / `bad timestamp`（常见于 VMess） | VMess 客户端与服务端系统时间相差超过 90 秒，或 UUID 已重置 | 立即执行系统时间 NTP 同步；若仍报错，在机场后台刷新订阅链接重新导入 |
| `tls: first record does not look like a TLS handshake` | 目标端口被中间防火墙劫持返回了非 TLS 页面，或订阅里 `tls: true` 与实际明文端口不匹配 | 检查是否连上了需要认证的校园网/酒店 Wi-Fi 门户；重新更新机场订阅获取最新端口 |
| `QUIC handshake timeout` / `no recent network activity` | Hysteria2 / TUIC 的 UDP 流量被本地运营商、校园网或路由器防火墙拦截 | 切回同机场的 TCP 协议节点（SS / Trojan / VLESS）；若自建可检查防火墙是否放行 UDP 端口 |
| `connection reset by peer` / `EOF` | 入口机 IP 临时被阻断、单节点连接数超限，或机场套餐流量已用尽/到期 | 先登录机场官网核对套餐余量与到期时间，再点击“更新订阅”拉取最新入口域名 |

---

## 八、传输载体全解：TCP / WS / gRPC / HTTPUpgrade 与多路复用（Smux）的利弊

看懂了上层代理协议（SS / Trojan / VMess / VLESS）之后，你打开机场 YAML 配置时，往往还会看到一行 `network: ws` 或 `network: grpc`。这代表的是**底层传输载体（Transport）**——代理协议负责“把数据打包加密”，传输载体负责“用什么外衣把这坨数据送上网络”。

| 传输载体 | 底层特征 | 能否过 Cloudflare 等 CDN | 首包与吞吐表现 | 典型适用场景 |
| --- | --- | --- | --- | --- |
| **裸 TCP（`tcp`）** | 最直接的字节流，无多余 HTTP 帧封装 | 不能 | **最高效、延迟最低** | 专线机场、VLESS Reality、标准 Trojan |
| **WebSocket（`ws`）** | 借壳标准 HTTP/1.1 Upgrade 升级为全双工通道 | **可以** | 中等，单连接高并发下略逊于裸 TCP | 套 CDN 救活被封 IP、穿透严格企业 HTTP 代理 |
| **gRPC（`grpc`）** | 跑在 HTTP/2 之上的多路复用二进制流 | **可以**（需 CDN 开启 gRPC） | 连接复用快，但单一底层 TCP 丢包时会触发队头阻塞 | 配合 CDN 中转、需要长连接复用的直连线路 |
| **HTTPUpgrade** | 仅借用 HTTP Upgrade 握手头，随后直接切回纯裸流 | **可以** | 比传统 WS 省去每帧掩码计算，CPU 开销更低 | 现代替代 WS 过 CDN 的轻量方案 |

这里有一个连不少老手都会踩的坑：**不要在专线或优质中转节点上盲目开启 `smux`（多路复用）**。

`smux` 的初衷是把浏览器同时发起的几十条短小连接塞进同一条底层代理 TCP 隧道里，减少重复握手耗时。听起来很美，但在真实网络里它有一个致命副作用——**TCP-over-TCP 队头阻塞（Head-of-Line Blocking）**：一旦这条共用隧道里丢了一个数据包，内核必须暂停整条隧道里所有子连接的交付，等待那一个丢包重传回来。结果就是你后台下载文件偶尔丢了一个包，前台正在刷的网页和 ChatGPT 对话跟着一起卡死两秒。

所以，**除非你用的是极低丢包的短距专线且专门针对海量小文件并发做过压测，否则在 Mihomo 配置里保持 `smux.enabled: false` 是最稳妥的默认选择**；如果是 VLESS + Reality + `xtls-rprx-vision`，Vision 流控本身就与 `smux` 互斥，开了反而报错。

---

## 九、TLS 指纹（uTLS / JA3）与 SNI 伪装：为什么内核还要“假装成 Chrome”？

在前面 Trojan、VMess 和 VLESS Reality 的 YAML 示例里，都出现了一行不起眼的配置：`client-fingerprint: chrome`。很多用户不知道这行代码在干什么，删掉好像也能连，但到了晚高峰或敏感时期，删掉这行的节点往往死得最快。

原因藏在 TLS 握手的第一个数据包 **ClientHello** 里：

- 当你用真实的 Chrome 浏览器访问一个 HTTPS 网站时，它会在 ClientHello 里附带一张固定顺序的“名片”：支持的 TLS 版本、加密套件列表（Cipher Suites）、椭圆曲线算法、扩展字段顺序和 ALPN 列表。把这些字段拼在一起算哈希，就得到了著名的 **JA3 / JA4 指纹**。
- 而 Mihomo、Xray、Sing-box 都是用 **Go 语言**编写的。Go 标准库 `crypto/tls` 发出的 ClientHello 名片顺序和 Chrome、Safari、Firefox 完全不同。
- 哪怕你的流量本身完全加密、端口是标准 443、SNI 填的是正经域名，只要检测设备发现一个国内家用宽带 IP 在疯狂用“Go 语言标准库指纹”往海外某台冷门 VPS 发送长连接大流量，立刻就能判断这大概率是代理工具而非正常浏览器。

Mihomo 内置的 **uTLS 库**（由 `client-fingerprint` 字段控制）就是为了抹平这个差异：它在发包前把 ClientHello 的每一个字节顺序按真实 Chrome（或 Firefox / Safari / iOS / Edge）的模板重新组装，甚至连浏览器特有的随机 GREASE 占位符都一比一还原。

**实操建议**：在桌面和移动端使用 Trojan、VMess+TLS 或 VLESS Reality 节点时，只要机场支持，统一保持 `client-fingerprint: chrome`（或 `firefox` / `safari`）；注意**不要把 `client-fingerprint` 设成 `none`**，也不要在不了解服务端兼容性的情况下随意改成冷门指纹。

---

## 十、进阶玩法：用 Mihomo `dialer-proxy` 搭建“专线前置 + 洁净家宽落地”链式代理

对于重度 Claude / ChatGPT 开发者、跨境电商卖家、或者需要长期固定住宅 IP 的用户，单靠普通机场节点常常面临一个两难矛盾：

- **纯机场专线节点**：晚高峰速度飞快、零丢包，但出口 IP 是几百人共享的数据中心 IP，偶尔还是会弹 Cloudflare 验证码或触发风控；
- **自己买的海外洁净家宽 / 静态双 ISP 落地机**：IP 纯净度拉满、独享不串号，但直连回国晚高峰丢包 10%，卡得怀疑人生。

Mihomo 内核原生提供了极其优雅的破局方案——**链式代理（`dialer-proxy`）**：让你的流量先走机场的优质 [IEPL 专线](/network/iepl/) 节点（作为前置跳板），出境到达香港/日本/美国后，再由专线节点直接连到你的洁净家宽落地机，最后由洁净家宽去访问目标网站。

整条链路的实际路径变成：`你的电脑 -> 国内入口 -> 机场专线（零丢包跨境） -> 独享洁净落地机 -> Claude / 目标业务`。

在 Mihomo YAML 中，只需要给你的落地节点加上一行 `dialer-proxy` 即可完成拼接，不需要任何第三方中转软件：

```yaml
proxies:
  # 1. 这是你订阅里原本就有的高速专线节点（或直接引用一个代理组名称）
  - name: "Front-JP-IEPL"
    type: ss
    server: jp-entry.example.com
    port: 20443
    cipher: aes-128-gcm
    password: "airport-password"
    udp: true

  # 2. 这是你自己额外购买的日本静态家宽落地机（支持 VLESS / SS / Socks5 等任意协议）
  - name: "Landing-JP-Residential"
    type: vless
    server: 198.51.100.25
    port: 443
    uuid: 11111111-2222-3333-4444-555555555555
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      short-id: "a1b2c3d4"
    # 关键配置：指定本节点的所有出站连接必须先经过 Front-JP-IEPL 转发
    dialer-proxy: "Front-JP-IEPL"
```

配置链式代理时记住三条实战纪律：

1. **前置节点与落地机尽量地理同区**：如果你的家宽落地在日本东京，前置专线就选日本或香港专线；千万不要用英国前置去拉美国落地，来回绕地球一圈延迟直接破 400ms。
2. **`dialer-proxy` 可以直接填代理组名**：把 `dialer-proxy` 指向一个配置好的 `JP-Fallback` 故障转移组，哪怕单条前置专线维护，Mihomo 会自动切到第二条前置线继续拉起你的独享落地机，外网看到的依然是你雷打不动的固定家宽 IP。
3. **排查链式代理断连分两步**：先单独测前置节点能不能通，再把落地节点的 `dialer-proxy` 临时注释掉测试直连是否存活，两步就能定位是前置挂了还是落地机配置错了。

---

## 十一、订阅转换（Subconverter）的协议丢失坑与安全隐患

很多从 2021–2022 年就开始用 Clash 的老用户，习惯把机场给的订阅链接丢进网上的“公共在线订阅转换网站（Subconverter）”，套一个 ACL4SSR 规则模板再导入客户端。到了今天，这个老习惯已经成了**两个高频翻车源**：

1. **老旧 Subconverter 后端直接吃掉新协议**：市面上大量免费在线转换站点跑的还是两三年前的老版 `subconverter` 二进制，根本不认识 `vless`（Reality）、`hysteria2`、`tuic` 和 `2022-blake3-*` 加密方式。你把机场的现代订阅扔进去转换，出来的结果要么直接报错 500，要么静默把新协议节点全部过滤掉，只剩几条老 SS 节点，让你误以为“这家机场怎么没几个节点”。
2. **第三方公共转换站存在订阅泄露风险**：你的机场订阅链接里包含你的唯一认证 Token 和全部节点密码。把明文订阅贴进来源不明的公共在线转换网站，相当于把家门钥匙交给了陌生站长——轻则被日志留存，重则被爬虫批量抓取拿去共享刷爆你的套餐流量。

**现代 Mihomo 用户的正确做法**：

- 绝大多数现代机场已经直接提供原生的 **Clash / Mihomo 专属订阅链接**，直接粘贴到 Clash Verge Rev 或 FlClash 即可使用，无需任何外部转换。
- 如果你想套用自己定制的分流规则、DNS 设置或链式代理，直接使用 Clash Verge Rev 内置的 **Merge（配置合并）** 或 **Script（JS 覆写脚本）**，或者用 Mihomo 原生的 `proxy-providers` 在本地拉取节点、本地拼装规则——**订阅链接永远只留在你自己的硬盘和官方机场之间**，同时 100% 完整保留所有新协议特性。

---

## 十二、多平台客户端对现代协议的实际支持边界

很多人电脑上用着最新 Clash Verge Rev 一切正常，把同一条订阅发给家里的 iPhone、安卓平板或客厅路由器时却翻了车。下面整理了各平台主流客户端在现代协议（SS2022 / VLESS Reality / Hysteria2 / TUIC v5）上的真实兼容现状：

| 平台 | 推荐主力客户端 | 现代协议支持度 | 常见踩坑提醒 |
| --- | --- | --- | --- |
| **Windows / macOS / Linux** | **Clash Verge Rev**、**FlClash**、**Mihomo Party** | **全支持**（内置最新 Mihomo 内核） | 彻底卸载停更的 Clash for Windows（CFW）与原版 ClashX，避免配置不兼容与历史安全漏洞 |
| **iOS / iPadOS** | **Shadowrocket（小火箭）**、**Stash**、**Loon**、**Surge（新版）** | **全支持**（需保持 App Store 最新版本） | 美区 Apple ID 购买的旧版 Shadowrocket 如果两三年没点过更新，会出现打不开 Reality / Hy2 的情况，更新 App 即可解决 |
| **Android** | **FlClash**、**Clash Meta for Android（CMFA）**、**v2rayNG** | **全支持** | 不要装停更多年的原版 `Clash for Android（CFA）`，认准基于 Mihomo 内核的 FlClash 或 CMFA |
| **OpenWrt 软路由** | **OpenClash（切换 Meta 内核）**、**Nikki / MihomoTProxy**、**PassWall2** | **全支持**（前提是内核已更新至最新 Mihomo / Sing-box） | 很多第三方 OpenWrt 固件自带的 OpenClash 预装的是老旧 Dev 内核，必须进插件设置手动把内核切换并更新为 **Mihomo（Meta）内核** |

如果你在多设备间同步使用，最省心的排查习惯是：**先在电脑端最新版 Clash Verge Rev 里验证订阅能否正常导入并跑通**；如果电脑正常、手机或路由器报错，99% 是那台设备的客户端版本或内核太老，升级内核就能迎刃而解。

---

## 十三、协议的新演进：AnyTLS 与 WireGuard 分别适合什么位置？

除了上面七大主力协议，你在最新版本的 Mihomo（Clash.Meta）与 Sing-box 文档里，还会越来越频繁地看到两个名字：**AnyTLS** 和 **WireGuard**。了解它们各自的定位，能帮你避免在看到新名词时盲目跟风或用错地方。

### 1. AnyTLS：专门补齐 TLS-in-TLS 长度特征与连接池短板

传统基于 TLS 的代理协议（如 Trojan、普通 VLESS+TLS）虽然在外层加密上很可靠，但长期存在两个工程难题：一是在内层承载 HTTPS 流量时，首包与握手包长度容易呈现出可被统计建模的固定规律；二是在高并发网页加载场景下，每次新建连接都要重复走完完整的 TLS 握手，首包延迟偏高。

**AnyTLS** 的思路是在标准 TLS 隧道内部引入了一套轻量级的**动态填充（Padding Scheme）与长连接复用池**：在连接刚建立的前几个数据包里按策略填充随机长度，彻底打散 TLS-in-TLS 的长度指纹；同时服务端与客户端维护空闲连接池，后续请求直接复用已经完成握手的加密通道，兼顾了抗分析能力与网页打开的跟手度。目前最新版本的 Mihomo 与部分新一代机场已经开始提供 AnyTLS 节点，升级客户端内核即可开箱即用。

### 2. WireGuard：极速内核态隧道，但切忌裸连公网国际出口

WireGuard 是 Linux 内核原生集成的现代 VPN 协议，代码量极小、加解密效率极高、漫游切换网络（Wi-Fi 切 5G）几乎零感知。在 Clash / Mihomo 生态中，WireGuard 主要有两种高频用法：

- **作为落地解锁出口（例如 Cloudflare WARP 落地）**：很多用户会把机场高速专线节点设为前置（`dialer-proxy`），后面挂一条 WireGuard 隧道连到 Cloudflare WARP，用来给高风控 IP 做一层临时缓冲或补齐 IPv6 出口。
- **跨地区企业组网与回家内网穿透**：在国内同网或专线环境下，用 WireGuard 组网传输文件速度极快、CPU 极省。

但必须提醒一个硬约束：**WireGuard 协议本身没有任何流量伪装设计**，它的握手报文头特征极其鲜明。如果你直接用 WireGuard 从国内家用宽带裸连海外 VPS，通常几分钟内就会触发端口阻断或 UDP 限速。因此，WireGuard 只适合跑在内网、专线或者链式代理的“落地段”，绝不要把它当成公网直连翻墙协议。

---

## 十四、代理协议的安全边界：它加密了什么，没保护什么？

选协议时，不少用户会问：“Trojan 是不是比 Shadowsocks 更安全？用了 VLESS Reality 之后，机场老板还能看到我的聊天记录吗？”把加密边界按网络分层讲透，你就彻底放心了：

1. **你本机 -> 机场入口/落地机（代理协议保护段）**：这一段由 Shadowsocks / Trojan / VLESS / Hysteria2 负责加密。你的本地宽带运营商、公司 IT 网管、校园网网关和酒店公共 Wi-Fi 只能看到你在和某个入口 IP 通信，**无法看到你访问了哪个海外网站，也看不到任何传输正文**（前提是你配好了无泄露的 [DNS 分流](/wiki/dns/)）。
2. **机场落地机 -> 目标网站（目标站 HTTPS 保护段）**：只要你浏览器地址栏是正常的 `https://`（现代网站如 Google、GitHub、ChatGPT、Claude、银行、邮箱已 100% 强制 HTTPS/TLS 1.3），数据包在离开你的浏览器之前就已经被目标网站的公钥加密了。机场落地机只负责把这堆密文原样转交给目标服务器，它最多能看到你请求的**目标域名（SNI）和流量大小**，但**绝对看不到你的账号密码、对话正文、提交的表单内容或下载的文件细节**。
3. **真正的安全红线在哪里？**
   - **绝不安装任何机场或陌生客户端要求你安装的“自定义系统根证书（Root CA）”**：正常的代理协议根本不需要你信任额外根证书，要求装根证书意味着对方试图解密你的 HTTPS 流量（MITM）。
   - **不要在明文 `http://` 网站上提交敏感账号密码**：明文 HTTP 在离开落地机后没有任何加密保护。
   - **不要使用停更多年的老旧盗版客户端**：过去曾多次出现第三方打包的旧版破解客户端夹带窃取浏览器 Cookie 与加密货币钱包的后门。认准 GitHub 开源官方仓库发行的 Clash Verge Rev、FlClash 等活跃客户端，并定期检查 Mihomo 内核版本。

---

## 十五、内核升级与订阅适配实操自查清单

在排查“新协议用不了”或“导入订阅后节点缺斤少两”时，除了看协议本身，还有四个极易被忽视的客户端底层细节，逐条核对能省去大量反复重装软件的时间：

### 1. 核对客户端的真实内核版本与发行渠道

打开 Clash Verge Rev 的「设置 -> Clash 内核」，确认当前勾选的是 **Mihomo**（或 **Mihomo Alpha**）而非历史遗留内核，且版本号处于最新稳定版（例如 `v1.18.x` / `v1.19.x` 及以上）。在 OpenWrt 软路由的 OpenClash 插件中，需要进入「插件设置 -> 版本更新」，明确将内核编译版本切换为 **Meta（Mihomo）内核** 并点击更新；如果路由器闪存剩余空间不足 15MB，下载内核会静默失败导致回退老内核，这时要先清理多余插件再更新。

### 2. 警惕订阅下发时的 `User-Agent` 识别差异

很多机场的订阅后端会根据客户端请求时携带的 `User-Agent`（简称 UA）动态决定返回哪些协议的节点：

- 当它检测到请求来自老版 `Clash/1.18` 或 `ClashforWindows` 时，为了防止你导入报错，后端可能会**自动剔除所有 VLESS Reality、Hysteria2 和 SS2022 节点**，只下发传统 SS 或 Trojan 节点；
- 当它检测到 `clash-verge`、`mihomo` 或 `FlClash` 时，才会把完整的新协议列表一并下发。

如果你在 Clash Verge Rev 里手动把全局订阅请求 UA 改成了旧版字符串，或者用浏览器直接下载 YAML 再手动拖进客户端，常常会发现“明明机场宣传支持 Hysteria2，我导入后一个都没看到”。遇到这种情况，把订阅设置的 UA 恢复为客户端默认（如 `clash.meta` / `mihomo`），再点击一次更新订阅即可恢复全量节点。

### 3. 检查本地控制面板端口（`external-controller`）的监听安全

Mihomo 通过 `external-controller` 暴露 RESTful API 给图形界面（如 Metacubexd、Zashboard、Yacd）管理节点和查看日志。如果你自己手写或覆写配置，务必确认监听地址绑定在 **`127.0.0.1:9097`**（仅本机回环访问），不要在没有设置强密码 `secret` 的情况下随便改成 `0.0.0.0:9090`。在咖啡馆、宿舍或公司局域网里，未设密码且暴露到 `0.0.0.0` 的 Clash 控制端口，任何同网段设备都可以直接读取你的代理配置甚至篡改你的分流规则。

### 4. 定期更新 GeoIP / GeoSite 规则数据库

哪怕你的代理协议已经升级到了最新的 VLESS Reality 或 SS2022，如果客户端里配套的 `geoip.dat`、`geosite.dat` 或 `.mrs` 规则集还停留在两年前，大量新上线或更换域名的海外服务依然会被漏判为直连。在 Clash Verge Rev 或 Mihomo 配置中开启每周自动更新规则集（`geox-url` 与 `geo-auto-update: true`），才能让现代协议与精准分流真正发挥合力（分流与 DNS 联动写法详见 [DNS 分流与防泄露指南](/wiki/dns/)）。

---

## 十六、不同宽带与设备场景下的协议选型建议

把上面的原理浓缩成一套直接可落地的选型清单，遇到机场提供多协议节点分组时，按你的真实环境对号入座即可：

- **日常桌面办公 + AI（ChatGPT / Claude）+ 4K 流媒体（专线 / 优质中转机场）**：首选 **Shadowsocks（AEAD / SS2022）** 或 **Trojan**。延迟最低、长连接最稳、全平台客户端零折腾、完全不受运营商晚高峰 UDP QoS 影响。
- **高丢包直连线路 / 廉价公网节点 / 海外冷门地区**：首选 **VLESS + Reality**（保连通与抗封锁）与 **Hysteria2 / TUIC v5**（抗晚高峰丢包拉高速度）。如果遇到晚高峰 UDP 被限速，立刻从 Hysteria2 切回 VLESS Reality。
- **低功耗硬路由 / 老旧 OpenWrt 软路由**：优先选 **Shadowsocks（`chacha20-ietf-poly1305`）**，尽量避开高并发加密开销大的 Hysteria2 和双层 TLS，防止路由器 CPU 软中断跑满拖垮全家网速（详见 [测速与硬件瓶颈排查](/wiki/latency/)）。
- **校园网 / 公司严格防火墙内网**：优先选 **端口为 `443` 的 Trojan 或 VLESS + Reality**（TCP 协议），规避企业防火墙对非标端口和 UDP 流量的阻断。
- **外服游戏 / Discord 语音 / Telegram 实时通话**：优先选择明确支持 **`udp: true` 且线路低抖动** 的专线 Shadowsocks 或 **TUIC v5** 节点，切忌用高抖动直连节点强行连语音。
- **跨地区出差 / 酒店公共 Wi-Fi / 运营商临时波动兜底**：建议订阅中同时保留至少两种不同底层传输的节点——一条走 TCP 443 的 **Trojan / VLESS Reality**，一条走低开销的 **Shadowsocks / SS2022**，必要时辅以一条 **Hysteria2** 作为高丢包公网备选。遇到任何网络环境变化时，不用重新买机场，只需在代理面板里切一条协议轨道就能立刻恢复工作。

最后记住一条很朴素的工程经验：**协议决定的是抗探测能力、加解密效率与弱网容错下限，而决定你晚高峰看 4K 视频顺不顺滑、写代码卡不卡顿的上限，永远是底层线路质量（专线 / 中转 / 直连）与入口带宽余量。** 把内核升级到最新 Mihomo 解决掉兼容性门槛之后，选机场的重心依然应该放在晚高峰实测稳定性、落地 IP 质量与透明倍率计费上。

想查看当前建档的各个品牌具体支持哪些协议、以及它们对 Mihomo / Sing-box / Shadowrocket 的适配情况，可以直接查阅 [协议支持对照表](/compatibility/protocols/)、[客户端兼容指南](/compatibility/)，或者前往 [机场品牌库](/brands/) 与 [线路架构百科（IEPL 专线）](/network/iepl/) 继续对比。
