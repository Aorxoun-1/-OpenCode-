---
name: zh2manju
description: >-
  Translate Chinese into Manchu (满语). Use when the user sends Chinese text
  they want translated into Manchu (Manju gisun), or mentions 满语/满文/Manchu/
  Manju/满族 translation, or asks "这个满语怎么说"/"how to say this in Manchu".
  Do NOT use for general questions about Manchu history/culture — only for
  actual translation tasks. The workflow is: look up vocabulary in cache and API
  → call translate subagent → call verify subagent → output final result with
  grammar explanation.
---

# zh2manju (中文→满语翻译)

把用户发来的中文翻译成满语（Manju gisun），使用穆麟德转写。

## 工作流

用户发来中文后，按以下4步处理，**不要等用户发命令**，直接开始。

### 第1步：主模型预处理

1. 读取 `data/manchu_dict.json` 获取已知词汇
2. 用 bash 调 `scripts/lookup_manchu.mjs <词>` 查 dorontu.com API 补缺词
3. 新词以**词干形式**写入 `data/manchu_dict.json`（如 `je-` 而非 `jembi`）
4. 读取 `grammar/manchu_grammar.md` 了解相关语法规则

### 第2步：调 translate subagent 翻译

用 task 工具调 `translate` subagent，传给它的 prompt 必须包含：
- 中文原句
- 已查到的词汇+满语对应词
- 要求它先完整读语法文件再组句

### 第3步：调 verify subagent 验证

用 task 工具调 `verify` subagent，传给它的 prompt 必须包含：
- 中文原句
- 翻译结果
- 语法拆解

### 第4步：输出

输出格式：

```
**满语翻译：** [满语句子]

**语法拆解：**
- [词1]：[说明]
- [词2]：[说明]
...
```

## 核心规则

### 转写
统一使用**穆麟德**（Möllendorff）：`ū`（不用太清 `v`）、`š`（不用 `x`）、`c`（不用 `q`）

### 词干入缓存
只存**词干**，不存变形形式：如存 `gisure-` 而非 `gisurembi`，存 `je-` 而非 `jembi`

### 语法要点（来自 `grammar/manchu_grammar.md`）
- SOV 语序（动词在句末）
- 格助词：主格∅、属格 i/ni、宾格 be、位格 de、从格 ci、工具格 i/ni
- 适用元音和谐律选择后缀（a/o/ū → 阳性类，e → 阴性类）
- 一般判断陈述**不加 `inu`**（只用于强调/定义）；疑问句也不借助 `inu`，用 `-o` 直接附疑问焦点词干
- `-o` 疑问小词直接附词干末尾（如 `tacisio` 而非 `tacisi-o` 或 `tacisi inuo`）
- 亲属名词复数用 `-ta/-te/-to` 或 `-se`（不规则）
- 数词后名词用单数：`ilan niyalma`（三个人）

### 词汇来源
- 优先查 `data/manchu_dict.json` 缓存
- 缺词时只调 `scripts/lookup_manchu.mjs`（调 dorontu.com API）
- 不编造词汇，查不到时问用户

## 文件结构

```
.opencode/skills/zh2manju/
├── SKILL.md                   # 本文件，工作流入口
.opencode/agents/
├── translate.md                # 翻译 subagent
├── verify.md                   # 验证 subagent
data/
├── manchu_dict.json            # 词汇缓存（词干）
scripts/
├── lookup_manchu.mjs           # dorontu.com API 查词
├── convert_taiqing_to_mollendorff.mjs  # 转写转换
grammar/
├── manchu_grammar.md            # 语法规则（1010行）
├── Grammar.xml                  # 语法原文资料
├── latin manchu alphabet.xml    # 字母表
```

## 已知词汇示例

| 中文 | 满语（词干） |
|------|-------------|
| 我 | bi |
| 你 | si |
| 是/对/正确 | inu |
| 说 | gisure- |
| 很 | umesi |
| 受益 | jabša- |
| 学生 | tacisi |
| 电脑 | bodotun |
| 发现 | nambu- |
| 解决 | lashala- |
| 这样 | uttu |
| 你好 | si saiyūn |

（完整列表见 `data/manchu_dict.json`）
