---
title: "RSA 常见攻击手法梳理"
description: "从低加密指数到共模攻击，六种 RSA 场景的判定条件、推导过程与脚本模板"
author: your-name
date: 2024-06-02
updated: 2024-06-20
tags: [rsa, crypto, ctf, 数论]
category: Crypto
type: note
draft: false
difficulty: hard
featured: true
status: published
---

## 概述

RSA 的安全性建立在「大整数分解困难」这一假设上。但在 CTF 和真实代码审计里，出问题的往往不是算法本身，而是**参数生成**和**使用方式**：模数复用、指数过小、素数太接近、明文太短。

这篇文章把常见的六类攻击按「判定条件 → 原理 → 脚本」整理成一张速查表，方便拿到题目时先做一遍体检。

## 基础回顾

RSA 的密钥生成分三步：

1. 选两个大素数 $p$、$q$，计算 $n = p \times q$
2. 计算欧拉函数 $\varphi(n) = (p-1)(q-1)$
3. 选公钥指数 $e$，求私钥 $d$ 满足 $e \cdot d \equiv 1 \pmod{\varphi(n)}$

加密与解密：

$$
c = m^e \bmod n, \qquad m = c^d \bmod n
$$

所有攻击的切入点，本质上都是在**不知道 $d$ 的情况下把 $m$ 还原出来**。

## 六种常见场景

| 场景 | 判定条件 | 核心思路 | 难度 |
|------|----------|----------|------|
| 低加密指数 | $e = 3$ 且 $m^e < n$ | 直接开方，无需分解 | 入门 |
| 小 $q$ 分解 | $n$ 只有 256~512 bit | 用 yafu / factordb 直接分解 | 入门 |
| 共模攻击 | 同一 $n$，两组 $(e_1, e_2)$ | 扩展欧几里得求系数 | 中级 |
| 模不互素 | 多个 $n$ 共享素因子 | 两两求 gcd | 中级 |
| 低解密指数 | $d < \frac{1}{3}n^{0.25}$ | Wiener 连分数逼近 | 困难 |
| 费马分解 | $p$、$q$ 非常接近 | 平方差逼近 $n$ | 中级 |

### 低加密指数攻击

当 $e$ 很小、明文 $m$ 也很短时，可能出现 $m^e < n$，此时密文 $c = m^e$ 没有发生取模，直接对 $c$ 开 $e$ 次方即可：

```python
from gmpy2 import iroot
from Crypto.Util.number import long_to_bytes

def low_exponent(c, e=3):
    m, exact = iroot(c, e)
    if exact:
        return long_to_bytes(int(m))
    # 明文略大于 n 时，枚举 k 让 c + k*n 成为完全幂
    for k in range(1, 100000):
        m, exact = iroot(c + k * n, e)
        if exact:
            return long_to_bytes(int(m))
    return None
```

判定要点：`e` 通常等于 3，且题目给出的 $n$ 很大（2048 bit），而明文只是一个短 flag。

### 共模攻击

同一份明文用两个不同的公钥指数加密，且共用同一个 $n$：

$$
c_1 = m^{e_1} \bmod n, \qquad c_2 = m^{e_2} \bmod n
$$

若 $\gcd(e_1, e_2) = 1$，用扩展欧几里得算法求出 $a$、$b$ 使得 $a e_1 + b e_2 = 1$，则：

$$
c_1^a \cdot c_2^b \equiv m^{a e_1 + b e_2} \equiv m \pmod n
$$

```python
def common_modulus(n, e1, c1, e2, c2):
    g, a, b = xgcd(e1, e2)          # a*e1 + b*e2 = 1
    assert g == 1
    if a < 0:
        c1 = inverse(c1, n); a = -a
    if b < 0:
        c2 = inverse(c2, n); b = -b
    return (pow(c1, a, n) * pow(c2, b, n)) % n
```

### 模不互素

如果多组公钥的 $n$ 之间存在共享素因子（常见于批量生成的密钥），两两求最大公约数就能直接拆开：

```python
from math import gcd

for i in range(len(ns)):
    for j in range(i + 1, len(ns)):
        g = gcd(ns[i], ns[j])
        if 1 < g < ns[i]:
            p, q = g, ns[i] // g
            print("分解成功:", p, q)
```

这类问题在真实世界出现过：路由器固件里预置的密钥因为熵池不足，产生了大量共享素因子的 $n$。

## 防御视角

从防守方看，这六类攻击对应的修复建议其实很集中：

- **密钥必须每次重新生成**，禁止硬编码或从镜像克隆
- $p$、$q$ 长度要接近但差值要足够大，避免费马分解
- $e$ 不要取 3，推荐 65537
- 加密前对明文做 OAEP 填充，避免确定性加密和短明文问题
- $d$ 不能过小，否则会被 Wiener 攻击

## 小结

RSA 题目的解题顺序可以固定成一套流程：先看 $e$ 和 $n$ 的位数，再查 factordb，然后试共模和公约数，最后才考虑格攻击。大部分题目在前三步就能出结果。
