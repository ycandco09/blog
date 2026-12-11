---
title: "越权、认证枚举与 JWT：身份这一层最容易漏"
description: "IDOR 的探测方法、登录接口的用户名枚举、JWT 三种失效方式与 CORS/SOP 的关系，附 curl 与 Python 验证脚本"
author: 薛易灿
date: 2026-04-14
tags: [idor, 越权, jwt, cors, 身份认证]
category: Web
type: note
draft: false
difficulty: medium
featured: false
status: published
---

## 一、IDOR：换了 id 就换了对象

不安全的直接对象引用（IDOR），说人话就是：**接口只检查了你「登录了没有」，没检查「这个对象是不是你的」。**

```text
GET /api/order/1001      → 我的订单
GET /api/order/1002      → 别人的订单，也能看
```

它属于「平行越权」。与之相对的「垂直越权」是普通用户访问管理员接口，两者经常同时出现。

### 怎么找到 id

id 不一定长得像 id。看到这些都要试：

- 纯数字：`?id=5` → `?id=6`
- **Base64**：`?id=NQ==` → 解出来是 `5`，改成 `Ng==`
- **MD5 / 哈希**：`?file=8f14e45fceea167a5a36dedd4bea2543`（这串就是 `7` 的 md5）
- UUID：难猜，但常在前端接口、导出文件、分享链接里泄露
- 藏在隐藏字段、`Referer`、`X-User-Id` 头里

### 最可靠的探测方法

**注册两个账号，互换 id。**

如果 A 登录状态下访问 B 的资源成功，或者完全未登录也能访问，那就是实打实的 IDOR。这个方法比盲猜有效得多，因为它同时验证了「有会话」和「无会话」两种情况。

```bash
# 账号 A 的 token 去访问账号 B 的资源
curl -H "Authorization: Bearer <A_TOKEN>" http://target/api/v1/user/1002/profile
```

如果返回了 B 的数据，漏洞成立。顺手再试一次不带 token 的请求——很多系统只在前端做了跳转。

## 二、身份认证枚举

登录、注册、忘记密码、重置密码四个入口，都可能有「这个用户存不存在」的差异。差异可能是：

- **文案差异**：`用户不存在` vs `密码错误`
- **状态码差异**：`404` vs `401`
- **响应长度差异**：几百字节的差别
- **时序差异**：存在的用户会去查数据库并校验哈希，慢几十毫秒

枚举出有效账号，后续爆破才有意义——否则字典再大也是打空气。

### 自动化脚本

```python
import requests, sys

URL = 'http://enum.thm/labs/verbose_login/functions.php'
HEADERS = {
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'X-Requested-With': 'XMLHttpRequest',
    'User-Agent': 'Mozilla/5.0',
}
INVALID = "Email does not exist"

def check(email):
    data = {'username': email, 'password': 'password', 'function': 'login'}
    return requests.post(URL, headers=HEADERS, data=data).json()

def enumerate(path):
    valid = []
    for line in open(path):
        email = line.strip()
        if not email:
            continue
        r = check(email)
        if r.get('status') == 'error' and INVALID in r.get('message', ''):
            continue
        print(f'[有效] {email}')
        valid.append(email)
    return valid

if __name__ == '__main__':
    enumerate(sys.argv[1])
```

要点：**固定一个错误密码**，只让用户名变化，这样响应差异才只来自用户名。跑的时候用 `grep -v` 过滤掉无效输出，能快不少。

常见的邮箱字典可以从 GitHub 上的 `username-lists` 类仓库拿，比自己编快。

### 验证码可穷举

四位数字验证码 = 10000 种。如果重置密码接口没有次数限制、没有图形验证码、没有 IP 限速，写个循环就能过。五位以上或带时效的才有实际防护效果。

## 三、Google Dorks：搜索引擎帮你做侦察

用精准语法从公开索引里捞管理员忘了藏的东西：

```text
site:example.com inurl:admin              后台入口
filetype:log "password" site:example.com  含密码的日志
intitle:"index of" "backup" site:example.com  备份目录
site:example.com filetype:sql             SQL 备份
site:example.com ext:env                  .env 泄露
```

这类信息不算漏洞，但它是**攻击面**。渗透报告里经常出现「通过搜索引擎发现测试环境后台，弱口令进入」这种链路。

## 四、API 与 JWT

API 不能用浏览器点，得用 `curl` / Postman / Burp。

```bash
# JSON 登录接口，测弱口令 / SQL 注入
curl -H 'Content-Type: application/json' -X POST \
  -d '{"username":"user","password":"passwordX"}' \
  http://target/api/v1.0/login

# 带 JWT 的 GET，测越权 / 令牌有效性
curl -H 'Authorization: Bearer <JWT>' \
  'http://target/api/v1.0/user?username=admin'
```

### JWT 的结构

三段，用 `.` 分隔，前两段是 Base64Url 编码的 JSON：

```text
header.payload.signature
eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiYWxpY2UifQ.xxxxx
```

- **Header**：`{"alg":"HS256","typ":"JWT"}`
- **Payload**：`{"user":"alice","admin":false}`
- **Signature**：用 header 指定的算法 + 密钥对前两段签名

### 三种典型失效

#### ① 载荷里有敏感信息

Payload 只是 Base64，**不是加密**。任何人拿到 token 都能解出里面的字段。把密码、手机号、内部角色名放进去，等于明文公开。

```bash
echo 'eyJ1c2VyIjoiYWxpY2UifQ' | base64 -d
```

#### ② 不校验签名

最粗暴的测法：**把第三段删掉，只留末尾的点号**。

```bash
curl -H 'Authorization: Bearer <header>.<payload>.' http://target/api/v1.0/user?username=admin
```

如果请求成功，说明服务端根本没验签。接下来把 payload 里的 `admin` 改成 `true`，重新 Base64Url 编码，就能拿到管理员身份。

#### ③ 算法降级为 none

把 header 里的 `alg` 改成 `None`（大小写变体都试：`none` / `None` / `NONE`），删掉签名段，重新提交。老版本库会直接跳过验签。

```json
{"alg":"None","typ":"JWT"}
```

### 其他常见问题

- **弱密钥**：HS256 的密钥如果是 `secret`、`123456`，用 `hashcat -m 16500` 几秒就跑出来，之后可以任意伪造
- **`kid` 注入**：`kid` 参数被拼进文件路径或 SQL，可指向已知文件或注入
- **`jku` / `x5u`**：指向攻击者控制的 JWKS，用自己的私钥签名

## 五、CORS 与 SOP：跨域这件事

**同源策略（SOP）**：源由「协议 + 域名 + 端口」三者共同定义，任一不同就是跨源。浏览器限制跨源脚本读取响应，但不阻止请求发出。

**跨域资源共享（CORS）**：服务端用响应头显式授权某些源读取自己的响应。

```text
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
```

危险组合只有一个：

```text
Access-Control-Allow-Origin: *        ← 反射了请求的 Origin
Access-Control-Allow-Credentials: true
```

或者更隐蔽的写法——把请求里的 `Origin` 原样回显：

```php
header("Access-Control-Allow-Origin: " . $_SERVER['HTTP_ORIGIN']);
header("Access-Control-Allow-Credentials: true");
```

这样任何网站都能带着受害者 cookie 读你的接口数据，等于把 SOP 拆了。测试方法：发一个带 `Origin: https://evil.com` 的请求，看响应头是否回显。

## 小结

身份这一层的问题有个共同特征：**功能都正常，只是边界没划清**。IDOR 是对象边界，枚举是信息边界，JWT 是信任边界，CORS 是源边界。功能测试全绿的系统，往往就栽在这四条线上。
