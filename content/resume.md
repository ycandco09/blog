---
name: "薛易灿"
title: "渗透测试工程师"
bio: |
  网络安全方向在读，主攻 Web 渗透与内网攻防，有完整的红队实战与攻防演练经验。
  习惯从攻击面入手：先用资产测绘把目标摊开，再按 OWASP Top 10 逐项验证，最后把能串起来的链路（WebShell → 提权 → 内网）走通。
  也在做 AI 与安全的交叉方向——用 AI 辅助代码审计和漏洞挖掘，同时把 AI 应用本身当作攻击目标。
  目前担任学校网络安全战队（Knive Out）队长，负责技术体系搭建与赛事统筹。
email: "3141507307@qq.com"
github: "github.com/ycandco09"
blog: "ycandco09.github.io/blog"
location: "广东 · 佛山"

skills:
  - name: "Web 安全"
    items:
      - "OWASP Top 10"
      - "SQL 注入"
      - "XSS"
      - "SSRF"
      - "文件包含"
      - "越权 IDOR"
      - "逻辑漏洞"
  - name: "渗透工具"
    items:
      - "Burp Suite"
      - "Nmap"
      - "Goby"
      - "Yakit"
      - "sqlmap"
      - "BloodHound"
      - "FOFA"
  - name: "AI 安全"
    items:
      - "AI 辅助代码审计"
      - "提示词注入"
      - "多模态越狱"
      - "MCP 工具开发"
  - name: "攻防演练"
    items:
      - "红队渗透"
      - "告警研判"
      - "WAF / IPS 规则调优"
      - "应急响应"
      - "内网渗透"
  - name: "安全设备"
    items:
      - "奇安信 NGSOC"
      - "椒图主机安全"
      - "绿盟 IPS"
      - "绿盟云 WAF"
  - name: "编程语言"
    items:
      - "Python"
      - "C / C++"
      - "Shell"
      - "TypeScript"

experience:
  - role: "攻击队成员 · 政府网络安全大检查"
    company: "某地方政府"
    period: "2026.10"
    description: |
      • 自研 infogatherkiller 信息收集 Skill：以 ICP 备案反查、企业架构测绘、子域名枚举、端口探测与指纹识别为内核，配套 FOFA 测绘、风鸟企业查询等自定义工具与 MCP 服务，封装成「一句指令下发、批量自动化跑」的标准技能
      • 单靶标信息收集从人工数小时压缩到分钟级；累计自动化测绘唯一主机 560+、资产数千个，一键定位脆弱资产
      • 基于 Skill 产出的攻击面挖掘确认漏洞 46 个：严重 8 / 高危 14 / 中危 16 / 低危 8
  - role: "研判岗"
    company: "佛山某能源企业攻防演练（粤盾）"
    period: "2026.07"
    description: |
      • 负责奇安信 NGSOC、椒图主机安全、绿盟 IPS、绿盟云 WAF 四类设备的告警研判与规则优化，累计研判告警 29,288 条
      • 针对目录遍历、SQL 注入、代码执行、路径穿越等攻击类型编写定制化检测规则
      • 结合日志与威胁情报识别 AI 自动渗透行为，对 curl、codex 等攻击 UA / IP 主动封禁，实现攻击提前阻断
      • 成果：防守 0 失分、核心系统零告警遗漏、无安全事件通报
  - role: "AI 智能体安全评估"
    company: "CNVD AI 众测项目"
    period: "2026.05 - 2026.08"
    description: |
      • 对 58 个 AI 智能体开展安全评估，累计发现 10 余个有效漏洞
      • 提示词变形注入：构造视觉相似字符、字母符号替换、数学编码混淆的载荷，绕过输入过滤获取系统提示词
      • 多模态越狱：把恶意指令嵌入图片、音频、视频载体，诱导大模型执行非法指令
      • 目录与日志探测：通过路径枚举发现遗留日志，存在 API Key、后端接口等敏感信息泄露
  - role: "红队成员（带队）"
    company: "十五运会和残特奥会黄浦区专项"
    period: "2025.09"
    description: |
      • 带队完成参演单位 Web 系统与物联网设备全量渗透测试：资产测绘 → 漏洞挖掘 → 权限接管
      • Nmap 测绘 + Goby 初筛定位攻击面，Burp Suite 手工深挖，发现 8 个文件上传漏洞（含 3 个高危）
      • WebShell 落地后利用 Linux SUID 提权至 Root，打通外网 Web 入口到内网服务器的完整利用链
      • 发现 Swagger 文档暴露、Druid 面板未授权、OSS 密钥硬编码等隐患，接管 3 个后台管理系统
  - role: "网络安全战队队长"
    company: "广东东软学院 · Knive Out"
    period: "2024.09 - 至今"
    description: |
      • 组织每周技术分享会，搭建战队 Web 渗透 / 内网攻防 / 漏洞挖掘的技术学习体系
      • 统筹团队参与 ISCC、飞鸿杯、强网杯、御网杯等赛事
      • 组织 AI 辅助漏洞挖掘研究，向 CNVD、EDUSRC 提交漏洞

projects:
  - name: "security-tech-blog"
    url: "https://github.com/ycandco09/blog"
    description: "Next.js 静态安全博客：Markdown + KaTeX 渲染、FlexSearch 全文检索、暗色主题、GitHub Pages 自动部署"
  - name: "CTF-Notes"
    url: "https://github.com/ycandco09/CTF-Notes"
    description: "CTF 题解与安全学习笔记归档"

education:
  - school: "广东东软学院"
    degree: "本科 · 主修计算机网络、网络安全、Web 安全、渗透测试、密码学、操作系统"
    period: "2024.09 - 2028.06"

certifications:
  - name: "SCSA-Pra 安全工程师"
    issuer: "深信服"
    year: "2026"
  - name: "CNVD 原创漏洞证书（CNVD-2026-36525 等 3 项）"
    issuer: "CNVD"
    year: "2026"
  - name: "第三届盘古石杯网络安全竞赛 学生组三等奖"
    issuer: "盘古石杯"
    year: "2026"
  - name: "佛山市「启沅杯」网络安全竞赛 决赛优胜奖"
    issuer: "佛山市"
    year: "2026"
  - name: "FIC 电子数据取证大赛 优胜奖"
    issuer: "FIC"
    year: "2026"
---
