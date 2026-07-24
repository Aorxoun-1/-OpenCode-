# zh2manju — 中文→满语翻译引擎

基于 OpenCode 的中文到满语（Manju gisun）自动翻译系统，使用穆麟德（Möllendorff）转写。

---

## 项目概述

本项目是一个以 AI Agent 驱动的满语翻译引擎。用户输入中文句子后，系统自动执行词汇查询、语法解析、句子生成、结果验证四个步骤，输出满语翻译及逐词语法拆解。

### 能力边界

- **输入**：中文单句或复句
- **输出**：满语穆麟德转写 + 语法拆解
- **不支持的场景**：段落级长文翻译、满语→中文翻译、满语语法教学（非翻译类咨询）
- **词汇覆盖**：约 62 条基础词汇（持续扩充中），现代词（手机/电脑/软件）和传统词均覆盖，缺词时自动调用 dorontu.com API 查询

---

## 项目结构

```
C:\Users\Administrator\Desktop\Manju Gisun\
├── .opencode/
│   ├── agents/
│   │   ├── translate.md        # 翻译 subagent：拆词→查缓存→API查词→语法→组句
│   │   └── verify.md           # 验证 subagent：词汇/语序/格助词/动词变形/完整性检查
│   ├── skills/
│   │   └── zh2manju/
│   │       ├── SKILL.md        # 技能入口，定义工作流和核心规则
│   │       └── evals/
│   │           ├── evals.json          # 16 个翻译质量测试用例（含 assertions）
│   │           ├── trigger_evals.json  # 20 条触发测试 query
│   │           └── eval_review.html    # 测试结果可视化
│   └── .gitignore
├── data/
│   └── manchu_dict.json        # 词汇缓存（词干形式，62 条）
├── grammar/
│   ├── manchu_grammar.md       # 结构化满语语法规则手册（1010行，17 节）
│   ├── Grammar.xml             # 语法原文资料
│   └── latin manchu alphabet.xml  # 满语字母表
├── scripts/
│   ├── lookup_manchu.mjs       # dorontu.com API 查词脚本（翻页/评分/选最佳匹配）
│   ├── convert_taiqing_to_mollendorff.mjs  # 太清→穆麟德转写转换器
│   ├── translate.mjs           # 独立翻译脚本（备用）
│   └── translate_direct.mjs    # 直译脚本（备用）
├── ref/
│   ├── sentence.xml             # 154 句满语例句（原始 XML）
│   ├── sentence_extracted.json  # 结构化例句数据
│   ├── sentence_library.md      # 例句库（带逐词对译）
│   ├── 对话.xml                 # 满语对话语料
│   ├── 转 Word_满文满语教程...   # 满语教程原文
│   └── add/                    # 附加参考
├── docs/
│   ├── word_order_reference.md  # 基于 154 句原始语料的语序分析
│   ├── 满语翻译引擎方案评审会议纪要.md
│   └── 满语翻译引擎实施方案.md
├── Möllendorff/
│   ├── gram2.xml               # 已转写为穆麟德的语法资料
│   └── gram3.xml
└── README.md                   # 本文件
```

---

## 翻译原理与工作流

整个翻译由 OpenCode 的主模型编排，分 4 步执行：

### 第 1 步：主模型预处理

1. 读取 `data/manchu_dict.json` 获取已知词汇
2. 对不在缓存中的词，用 bash 调用 `scripts/lookup_manchu.mjs <词>` 查询 dorontu.com API
3. 查词脚本自动翻页（最多 10 页），对返回结果按匹配度评分，选最佳匹配
4. 新词以**词干形式**写入缓存（如 `je-` 而非 `jembi`）
5. 读取 `grammar/manchu_grammar.md` 了解相关语法规则

### 第 2 步：调用 translate subagent 翻译

向 `translate` subagent 提交：
- 中文原句
- 已查到的词汇表
- 要求完整阅读语法文件后组句

### 第 3 步：调用 verify subagent 验证

向 `verify` subagent 提交：
- 中文原句
- 翻译结果
- 语法拆解
- 逐项验证：词汇来源、SOV 语序、格助词、动词变形、完整性

### 第 4 步：输出

输出满语句子和逐词语法拆解。

---

## 核心语法规则

### 转写

统一使用**穆麟德**（Möllendorff）：

| 穆麟德 | 太清（禁用） | 示例 |
|--------|-------------|------|
| ū | v | saiy**ū**n（非 saiy**v**n） |
| š | x | **š**un（非 **x**un） |
| c | q | **c**ooha（非 **q**ooha） |

### 语序

**SOV（主-宾-谓）**，动词始终在句末：

```
bi      simbe     buyembi
我      把你      爱
（主语） （宾语）   （动词）
```

### 格助词

| 格 | 助词 | 位置 | 示例 |
|----|------|------|------|
| 主格 | ∅ | 主语后 | irgen（人民） |
| 属格 | i / ni | 修饰语后 | sini gebu（你的名字） |
| 宾格 | be | 宾语后 | bithe **be** hv̆lambi（读书） |
| 位格 | de | 地点/时间后 | boo **de**（在家） |
| 从格 | ci | 起点后 | harbin **ci**（从哈尔滨） |
| 工具格 | i / ni | 工具后 | bodotun **i**（用电脑） |

### 动词时态

| 时态 | 构成 | 示例 |
|------|------|------|
| 现在将来时 | 词干 + -mbi | banjibu**mbi**（创造） |
| 一般过去时 | 词干 + -ha/-he/-ho | yabu**ha**（走了） |
| 现在进行时 | V + me + bi | dere be obo**me bi**（正在洗脸） |

### 疑问句

`-o` 直接附在疑问焦点词干末尾，**不借助 `inu`**：

| 正确 | 错误 |
|------|------|
| tacis**io**（是学生吗？） | tacisi **inuo** ✗ |
| jek**eo**（吃了吗？） | jeke **inuo** ✗ |

### 否定判断

用 `waka` 在句末：

```
bi    emu   horonggo age    waka
我    一个   帅       阿哥   不是
```

### inu 的使用限制

- 一般判断陈述**不加 `inu`**
- 只用于强调/定义语气，如：`sini gisurerengge umesi inu`（你说得很是）

### 原因从句（ofi / jakade）

原因从句在前，主句在后：

```
simbe  ofi    bi   teni   uttu   gisurere   dabala
因为    是你   我   才     这样   说了        罢啦
```

`ofi` 附在原因从句末尾，后接主句。**`ofi` 不能出现在全句末尾。**

### 语序速查

```
[连词] [主语] [时间状语] [地点/间接宾语] [直接宾语+be] [副词] [动词]
```

---

## 使用前提

### 环境要求

1. **OpenCode CLI**：本引擎以 OpenCode skill 运行，需要 OpenCode 环境
2. **Node.js**：`scripts/lookup_manchu.mjs` 依赖 Node.js fetch API（Node 18+）
3. **互联网**：dorontu.com API 需在线访问
4. **操作系统**：Windows（项目基于 Windows 开发，路径为 Windows 格式）

### 使用方式

用户只需在 OpenCode 对话中发送中文句子，系统自动触发翻译。无需斜杠命令或特殊标记。

**自动触发条件**：用户发中文句子 → skill 自动加载 → 执行 4 步工作流

---

## 翻译示例

### 示例 1：简单问候

**输入：** 你好

**输出：**
```
**满语翻译：** si saiyūn

**语法拆解：**
- si：你（主格）
- saiyūn：好/安好（问候语，已固化）
```

### 示例 2：否定判断

**输入：** 我不是学生

**输出：**
```
**满语翻译：** bi tacisi waka

**语法拆解：**
- bi：我（主格）
- tacisi：学生（主格∅，表语）
- waka：不是（否定判断词，句末）
```

### 示例 3：复合原因句

**输入：** 这些国家在历史上嫌弃你当过他们的主子，不是因为他们真的嫌弃这段历史，只是因为你现在不是他们的主子

**输出：**
```
**满语翻译：** ce mujangga ere suduri be hatambi ofi waka, damu si ne ceni ejen waka ofi, ere jergi gurun suduri de si ceni ejen bihe be hataha.

**语法拆解：**
- ce mujangga ere suduri be hatambi ofi waka：不是因为他们真的嫌弃这段历史（原因从句+ofi+waka）
  - ce：他们
  - mujangga：真的
  - ere suduri be：这段历史（宾格）
  - hatambi：嫌弃（现在时）
  - ofi：因为
  - waka：不是
- damu si ne ceni ejen waka ofi：只是你现在不是他们的主子
  - damu：只是
  - si ne：你现在
  - ceni ejen：他们的主子
  - waka：不是
  - ofi：因为
- ere jergi gurun suduri de si ceni ejen bihe be hataha：主句收尾
  - ere jergi gurun：这些国家（主语）
  - suduri de：在历史上（位格）
  - si ceni ejen bihe：你当过他们的主子（从句）
  - be：宾格标记从句
  - hataha：嫌弃了（过去时）
```

### 示例 4：平行结构（完整展示）

**输入：** 艰难的时代创造伟大的人民，伟大的人民创造伟大的时代，伟大的时代创造软弱的人民，软弱的人民创造艰难的时代。

**输出：**
```
**满语翻译：** joboshūn fon ambalinggū irgen be banjibumbi, ambalinggū irgen ambalinggū fon be banjibumbi, ambalinggū fon uhuken irgen be banjibumbi, uhuken irgen joboshūn fon be banjibumbi.

**语法拆解：**
- joboshūn fon：艰难的时代（主格，主语）
- ambalinggū irgen be：伟大的人民（宾格，宾语）
- banjibumbi：创造（banjibu- + -mbi）
- ambalinggū irgen：伟大的人民（主语）
- ambalinggū fon be：伟大的时代（宾语）
- uhuken irgen：软弱的人民（主语/宾语交替）
- joboshūn fon be：艰难的时代（宾语）

四个分句平行结构，SOV 语序，主语→宾语+be→动词（句末），分号分隔。
```

---

## 词汇系统

### 缓存策略

- 词汇存储在 `data/manchu_dict.json`
- 只存**词干**形式：
  - 动词：`je-`（吃，而非 `jembi`）、`hata-`（嫌弃，而非 `hatambi`）、`banjibu-`（创造，而非 `banjibumbi`）
  - 名词/代词/形容词：直接存原形（`gurun`/`ce`/`ambalinggū`）
- 语法变形由 AI 按规则实时执行

### 查词流程

1. 先在缓存中查找
2. 未命中则调 `scripts/lookup_manchu.mjs` 查询 dorontu.com API
3. API 返回后，脚本按匹配度评分，选最佳结果
4. 新词存入缓存供下次使用
5. 查不到时报错，询问用户

### 当前词汇量

62 条，覆盖：
- 基础词：我/你/是/很/书/读/说/家/朋友/学习
- 科技词：手机/电脑/软件/代码/数据/人工智能/互联网
- 生活词：吃饭/工作/喜欢/可爱/妹妹/三
- 语法词：这些/他们/只/真的/因为/主人
- 新增词：艰难/时代/创造/伟大/人民/软弱

---

## 测试系统

### 翻译质量测试（evals.json）

16 个测试用例，覆盖：

| ID | 名称 | 测试内容 | assertions |
|----|------|----------|------------|
| 1 | basic-greeting | 基本问候 | 含 si saiyūn、穆麟德 |
| 2 | question-prefix | 疑问句 -o | tacisio、无 inuo |
| 3 | sentence-api-lookup | 需查 API 补词 | SOV、bithe、hūla- |
| 4 | tech-vocabulary-phone | 科技词手机 | aššafun |
| 5 | tech-vocabulary-software | 科技词软件代码 | uhuktun、temge |
| 6 | daily-life-eating | 日常吃饭 | gucu、budalambi |
| 7 | tech-vocabulary-ai | AI 判断句 | mergetun、mergengge |
| 8 | question-tech | 编程疑问句 | -o 附动词词干 |
| 9 | negation-judgment | 否定判断 | waka 句末 |
| 10 | genitive-construction | 属格 | mini + gucu |
| 11 | past-tense | 过去时 | hūlaha |
| 12 | instrumental-case | 工具格 | bodotun + i |
| 13 | numeral-noun | 数词+名词 | ilan + bithe（单数） |
| 14 | locative-case | 位格 | boode、tacimbi |
| 15 | negative-question | 否定疑问 | wakao、无 inu |
| 16 | compound-tech-sentence | 复合科技句 | aššafun de、manju gisun |

最新测试结果：16 用例 / 58 断言 → **98.28% 通过率**。

### 触发测试（trigger_evals.json）

20 条 query（10 条应当触发翻译，10 条不应当触发），用于验证 skill description 的匹配精度。

---

## 文件详情

### grammar/manchu_grammar.md（1010 行）

结构化满语语法手册，17 节：
1. 元音和谐律
2. 格助词（主/属/宾/位/从/工具/经格）
3. 动词的时（5 种时态）
4. 动词的态（7 种态）
5. 动词的式（7 种式）
6. 副动词（10 种）
7. 形动词
8. 动名词
9. 能愿动词
10. 判断动词
11. 后置词
12. 连词
13. 代词
14. 数词
15. 常用词汇
16. 不规则动词表
17. 构词法

### ref/sentence_library.md（154 句）

从清代满语教材提取的 154 句真实例句，每句含满文转写、中文翻译和逐词对译。用于语序分析和验证。

### docs/word_order_reference.md

基于 154 句语料编写的语序指南，含 ofi 位置、damu 位置、waka 位置、从句作宾语结构等关键语法点的实际用例分析。

---

## 开发历史

- **Iteration-1**：基础翻译流水线搭建，测试通过率 78%
- **Iteration-2**：修复 inuo 问题，测试通过率 89%（+11%）
- **Iteration-3**：16 用例 / 58 断言，98.28% 通过率
- **关键决策**：放弃命令路由改 skill 驱动、穆麟德统一转写、疑问句不借 inu、ofi 原因从句前置

---

## 常见问题

**Q：翻译结果不对怎么办？**
A：检查是否缺词（缓存未命中且 API 查不到），或语法规则是否用错。可手动补充词汇到 `manchu_dict.json`。

**Q：为什么有些词查不到？**
A：dorontu.com API 的词典覆盖以清代满语为主，部分现代词汇（如"操作系统"）可能需要用构词法自建。

**Q：为什么不用 inu？**
A：满语 `inu` 只用于强调/定义语气，一般判断句（"我是学生"）不需要加。加了反而显得不自然。
