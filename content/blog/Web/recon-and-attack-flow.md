---
title: "信息收集：从被动到主动的完整清单"
description: "从 robots.txt 到 nmap，把散落的侦察手法串成一条可执行的流程，附常见工具命令"
author: 薛易灿
date: 2026-03-12
tags: [recon, osint, nmap, dns]
category: Web
type: note
draft: false
difficulty: medium
featured: true
status: published
---

## 为什么要先做信息收集

渗透测试里最容易浪费时间的一步，是拿到域名就直接上扫描器。真正决定效率的是**攻击面清单**：目标有哪些域名、哪些 IP、哪些端口、哪些是别人忘在那儿的旧系统。

攻击面 = 资产 × 暴露面。资产靠收集，暴露面靠扫描。这篇把笔记里零散的手法按「被动 → 主动 → 目录」排成一条线。

## 一、被动收集：不碰目标

被动收集只查公开信息，不会在目标日志里留下痕迹。

### 1. 站点自带的线索

- `robots.txt`：Disallow 里写着的路径，往往就是后台和测试目录
- `sitemap.xml`：一次性给出站点的大部分 URL
- `favicon.ico`：算哈希后可以在 Shodan、FOFA 里反查使用同一套模板的资产
- 响应头：`Server`、`X-Powered-By`、`Set-Cookie` 里的框架名和版本，直接对应已知漏洞

### 2. 搜索引擎语法

| 语法 | 示例 | 作用 |
|------|------|------|
| `site` | `site:example.com` | 只返回指定域名 |
| `inurl` | `inurl:admin` | URL 中含关键词 |
| `filetype` | `filetype:pdf` | 指定文件类型 |
| `intitle` | `intitle:后台` | 标题中含关键词 |

组合起来就是常说的 Google Dorks：

```text
site:example.com inurl:admin
filetype:log "password" site:example.com
intitle:"index of" "backup" site:example.com
```

第一条找后台入口，第二条找泄露的日志，第三条找开了目录浏览的备份目录。这三条在实际项目里命中率最高。

### 3. 历史页面与代码仓库

- **Wayback Machine**（archive.org）：翻旧版页面，常能翻到已经下线的后台、测试环境、离职员工页面
- **GitHub**：搜公司名、域名、内部项目名。配置文件里硬编码的密钥、内网地址，多数是这么泄露的

### 4. 云存储桶

S3 桶的访问地址是 `http(s)://{name}.s3.amazonaws.com`，`{name}` 由所有者自定义。配置成公开可读时，里面的文件就能直接下载。

发现方式：

1. 页面源码里搜 `s3.amazonaws.com`
2. GitHub 里搜公司名 + `s3`
3. 按常见后缀枚举：`{公司名}-assets`、`{公司名}-www`、`{公司名}-public`、`{公司名}-backup`

第 3 条命中率不低，因为命名习惯高度一致。

### 5. 子域名

- `crt.sh`：基于证书透明日志（CTL），凡是签发过证书的域名都会留下记录
- 搜索引擎：`site:*.example.com -site:www.example.com`，排除主站只看子站
- `dnsrecon`、`sublist3r`：自动化枚举
- `OneForAll`、`Subfinder`：工程化方案，前者覆盖面广，后者速度快

## 二、DNS 查询：把域名变成 IP

| 记录 | 含义 |
|------|------|
| A | IPv4 地址 |
| AAAA | IPv6 地址 |
| CNAME | 别名记录 |
| MX | 邮件服务器 |
| TXT | 文本记录（SPF、验证信息） |
| SOA | 起始授权机构 |

```bash
whois example.com                 # 注册商、DNS 服务器
nslookup example.com 1.1.1.1      # 指定公共 DNS 查询
dig @8.8.8.8 example.com A        # 更详细的查询结果
```

一个域名可能解析出多个 IP，每一个都是新的测试入口。

## 三、主动收集：开始接触目标

### 1. 存活判断

```bash
ping -c 4 10.10.12.13       # Linux / macOS
ping -n 4 10.10.12.13       # Windows
```

ping 不通不代表主机不在线，可能是这几种情况：

- 主机确实关机或崩溃
- 中间链路有问题
- 防火墙拦了 ICMP（Windows 默认就拦）
- 你自己没联网

所以 ping 只用来「确认在线」，不能用来「确认离线」。

### 2. 路由与端口

```bash
traceroute 10.10.12.13      # Linux
tracert 10.10.12.13         # Windows
telnet 10.10.12.13 80       # 连 TCP 端口，拿 banner
nc -nv 10.10.12.13 80       # 同上，netcat 版本
```

`telnet` 和 `nc` 的价值在于**拿 banner**：服务名和版本经常直接印在连接建立的第一行。

### 3. 子网换算（一个容易算错的例子）

`nmap -sL -n 10.10.12.13/29` 会从哪个地址开始扫？

`/29` 表示前 29 位是网络位，主机位 3 位，一个子网 8 个地址。最后一个字节是 13：

```text
13 = 0000 1101
     └───┘└──┘
     网络  主机（3 位）
```

主机位清零得到 `0000 1000` = 8，所以网络地址是 `10.10.12.8`，可用范围 `10.10.12.9` ~ `10.10.12.14`。

这里有个坑：很多人会把「13 的二进制」和「113 的二进制」搞混，或者把 `2^3` 写成 `23`。算之前先把十进制转成 8 位二进制，别跳步。

### 4. nmap

nmap 的默认执行顺序是：列目标 → 发现主机 → 反查 DNS → 扫端口 → 探版本 → 探系统 → 路由跟踪 → 跑脚本 → 写输出。多数步骤可以关掉。

```bash
nmap -sn 10.10.12.0/24                  # 只做存活探测，不扫端口
nmap -sS -p- 10.10.12.13                # SYN 扫描全端口
nmap -sV -sC -p 22,80,443 10.10.12.13   # 版本 + 默认脚本
```

先 `-sn` 圈出存活主机，再对存活主机做端口扫描，比一上来就全网段全端口快得多。

## 四、目录与内容探测

拿到 Web 服务后，下一步是找隐藏路径。

```bash
# ffuf：速度快，支持按状态码过滤
ffuf -w /usr/share/wordlists/dirb/common.txt \
     -u http://target/FUZZ -mc 200,301,302,403

# gobuster：输出更规整
gobuster dir -u http://target -w /usr/share/wordlists/dirb/common.txt
```

字典优先用 SecLists，按场景选：`Discovery/Web-Content/` 下有针对不同框架和备份文件的清单。

`-mc` 只保留指定状态码很关键：默认会把 404 也打出来，几千行结果里根本找不到有用的那几条。

## 五、一条可执行的流程

```text
1. Subfinder / OneForAll   收集子域名
2. httpx                   批量探活，筛出真正提供 HTTP 服务的
3. nmap -sn                圈存活 IP
4. nmap -sV -p-            对存活主机扫端口和版本
5. ffuf / gobuster         对 Web 服务做目录枚举
6. 人工看 robots、sitemap、响应头、报错页
```

前两步解决「有哪些站」，中间两步解决「开了哪些门」，最后两步解决「门后面有什么」。

## 六、从防守方看

- 关闭目录浏览，备份文件不要放在 Web 根目录
- `robots.txt` 里不要写敏感路径，它本身就是一份目录清单
- 云存储桶默认私有，公开前先确认内容
- 错误页统一，不要把框架版本、堆栈信息返回给前端
- 子域名定期梳理，下线的测试环境要及时回收 DNS 记录

信息收集的本质是「用公开信息拼出攻击面」。防的一方要做的是：让公开信息尽量少。
