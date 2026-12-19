# Diagram Syntax Guide — QA Studio လမ်းညွှန် (D2 & Mermaid Flowcharts)

> **ဖိုင်အမည်:** `diagram-syntax-guide.md`  
> **ရည်ရွယ်ချက်:** QA Studio အတွက် Text-based Diagram Language များကို လေ့လာရန် (**D2** ကို အဓိက 75–80%၊ **Mermaid Flowcharts** ကို အရန် 20–25% ဖော်ပြထားပါသည်)  
> **ဆက်စပ် လမ်းညွှန်:** စံ Markdown နှင့် GFM Syntax အတွက် သီးသန့် **`markdown-syntax-guide.md`** ကို ဖတ်ရှုပါ  
> **အရေးကြီး အခြေအနေ မှတ်ချက်:** လက်ရှိ QA Studio အက်ပ်တွင် **D2 နှင့် Mermaid Diagram များကို ပုံဖော်ပြသခြင်း (`Rendering`) မလုပ်ဆောင်နိုင်သေးပါ** — နှစ်မျိုးလုံးသည် စီမံကိန်းအဆင့် (`Planned`) ဖြစ်ပါသည်။ ထို့အပြင် QA Studio သည် D2 သို့မဟုတ် Mermaid Source Code ၏ Syntax ကို **အလိုအလျောက် မစစ်ဆေးပါ**။
> **Document Status:** Depar လက်ခံထားသော `markdown-syntax-guide.md` ကို အခြေခံပြီး ပြုစုနေသော Diagram Guide review draft ဖြစ်သည်။

---

## 1. လမ်းညွှန် ခြုံငုံသုံးသပ်ချက် (Overview & Scope)

ဤလမ်းညွှန်တွင် နည်းပညာဆိုင်ရာ စာရွက်စာတမ်းများ၌ Diagram များကို Plain Text ဖြင့် ရေးသားနည်းကို အဆင့်လိုက် ရှင်းပြထားပါသည်။

- **အပိုင်း A — D2 (အဓိက ဘာသာစကား / ~75–80%):** အခြေခံ Shapes/Connections မှ စ၍ Containers, Styling, Layout Engines, Icons/Images, SQL Tables/ERD, UML Classes, Sequence Diagrams နှင့် QA Studio နမူနာ 5 ခုအထိ ပါဝင်ပါသည်။
- **အပိုင်း B — Mermaid Flowcharts (အရန် ဘာသာစကား / ~20–25%):** **Flowchart အမျိုးအစား တစ်ခုတည်းသာ** ပါဝင်ပါသည်။ Mermaid ၏ Sequence, Class, State, ER, Gantt, GitGraph စသည့် အခြား Diagram အမျိုးအစားများကို ရည်ရွယ်ချက်ရှိရှိ မထည့်သွင်းထားပါ။
- **အပိုင်း C — နှိုင်းယှဉ်ချက်၊ Markdown ထည့်သွင်းနည်းနှင့် လုံခြုံရေး:** D2 နှင့် Mermaid ရွေးချယ်မှု၊ Fenced Code Block (`d2` / `mermaid`) အသုံးပြုပုံနှင့် SVG လုံခြုံရေး သတိပြုချက်များ ပါဝင်ပါသည်။

---

## အပိုင်း A — D2 (Primary Diagram Language)

### 2. D2 မိတ်ဆက် (Introduction to D2)

**D2 (Declarative Diagramming)** သည် ဆော့ဖ်ဝဲ Architecture၊ Workflow၊ Database Schema နှင့် Sequence Diagram များကို Plain Text ဖြင့် ရေးဆွဲနိုင်သည့် ခေတ်မီ Diagram Scripting Language တစ်ခုဖြစ်ပါသည်။

- **Export Formats:** SVG (Default), PNG, PDF, PPTX, GIF, MP4/WebM (FFmpeg `5.1+` ဖြင့်) နှင့် ASCII/Unicode စာသားပုံ (Beta — ELK သို့မဟုတ် TALA လိုအပ်သည်) တို့အဖြစ် ထုတ်ယူနိုင်ပါသည်။
- **တရားဝင် Playground:** ထည့်သွင်းစရာ မလိုဘဲ Browser တွင် <https://play.d2lang.com> ၌ စမ်းသပ်နိုင်ပါသည်။
- **2026-12-19 ဗားရှင်း snapshot:** D2 ၏ official GitHub Releases စာမျက်နှာတွင် လက်ရှိ နောက်ဆုံး Published Release သည် `v0.11.0` (2026-12-09) ဖြစ်ပါသည်။ `v0.10.1` release တွင် Sequence Diagrams v2 (`shape: sequence-diagram`), hyphenated shape/constraint names (`sql-table`, `primary-key`, `foreign-key`), `d2 validate` စသည့် ပြောင်းလဲမှုများ ပါဝင်လာပြီး `v0.11.0` တွင် SVG metadata၊ TALA routing နှင့် rendering အပိုင်းများ ထပ်မံတိုးတက်လာပါသည်။ လက်ရှိ Online CLI manual တွင် `v0.12.0` ရည်ညွှန်းချက်များလည်း တွေ့ရနိုင်သဖြင့် Manual/Release/Playground version မတူနိုင်ပါ။ သုတေသနအချိန်တွင် `play.d2lang.com` က `v0.10.0` ဟု ပြထားခဲ့သော်လည်း ယခု runtime ကို တိုက်ရိုက် ပြန်မစမ်းထားပါ။ Feature အသစ်များကို မိမိသုံးမည့် D2 ဗားရှင်းတွင် အတည်ပြုပါ။

### 3. Declarative Diagramming ဆိုတာ ဘာလဲ

**Declarative Diagramming** ဆိုတာ Diagram ကို ဘယ်လိုပုံဆွဲရမယ် (ဥပမာ x=120, y=240 နေရာမှာ သေတ္တာဆွဲပါ) ဆိုတဲ့ အဆင့်တွေကို သတ်မှတ်တာထက် **ဘယ်အရာတွေက ဘယ်လိုဆက်နွယ်နေတယ်** ဆိုတာကို ဖော်ပြတဲ့ နည်းလမ်းဖြစ်ပါသည်။

- Shape နေရာချထားခြင်းနှင့် မြားလမ်းကြောင်း ရွေးချယ်ခြင်းကို **Layout Engine** က အလိုအလျောက် စီမံပေးပါသည်။
- Text ဖိုင်ဖြစ်သဖြင့် Git Diff ကြည့်ရှုရန်နှင့် Code Review လုပ်ရန် အလွန်လွယ်ကူပါသည်။
- QA Studio ကဲ့သို့ ဘာသာပြန် လုပ်ငန်းစဉ်တွင် Object ID များကို မပြောင်းဘဲ Label စာသားကိုသာ တိုက်ရိုက် ပြင်ဆင်နိုင်ပါသည်။

### 4. D2 အခြေခံ Syntax (Basic Syntax)

D2 statement တစ်ကြောင်းစီသည် Shape ကြေညာချက်၊ Property သတ်မှတ်ချက် သို့မဟုတ် Connection ဖြစ်နိုင်ပါသည်။

```d2
# ဤသည်မှာ D2 Comment ဖြစ်ပါသည် (# ဖြင့် စတင်ပါ)
source: Source Markdown
translated: Translated Markdown

# Semicolon (;) ဖြင့် စာကြောင်းတစ်ကြောင်းတည်းတွင် ရေးနိုင်သည်
parser; validator

# Single hyphen (-) သည် Connection မဟုတ်ဘဲ Shape ID အစိတ်အပိုင်း ဖြစ်သည်
qa-studio

# Connection ကို double hyphen သို့မဟုတ် arrow ဖြင့် ရေးသည်
source -> parser
translated -> parser
parser -> validator
```

#### အရေးကြီးသော Syntax စည်းမျဉ်းများ

- **Comments:** `#` ဖြင့် စတင်သော စာသားများကို D2 Parser က လျစ်လျူရှုပါသည်။ ထို့ကြောင့် Hex color (`"#f4a261"`) ကဲ့သို့ `#` ပါသော တန်ဖိုးများကို **Double Quotes (`"..."`) ဖြင့် မဖြစ်မနေ ပတ်ရေးပါ**။
- **Quotes (`"..."` / `'...'`):** `label`, `style`, `shape` ကဲ့သို့ Reserved keyword များကို Object/Column key အဖြစ် သုံးလိုပါက Quotes ထည့်ပါ (`v0.10.0+` တွင် `service.STYLE: notes` အစား `service."STYLE": notes` ဟု ရေးရပါမည်)။ Single quotes သည် Variable substitution (`${var}`) ကို မလုပ်ဆောင်ပါ။
- **Configuration (`vars.d2-config`):** ဖိုင်အတွင်းမှ Layout engine, Theme, Padding, Title/Description စသည်တို့ကို သတ်မှတ်နိုင်ပါသည်။ *(Top-level setting များဖြစ်သည့် `theme`/`pad` တွင် CLI flag နှင့် environment variable က ဦးစားပေးမှု ရှိပြီး `vars.d2-config.data` ထဲရှိ ELK/Dagre option များတွင်မူ ဖိုင်အတွင်း တန်ဖိုးက CLI flag ထက် ဦးစားပေးမှု ရှိပါသည်။)*

### 5. Object Identifiers နှင့် Labels

D2 တွင် Object တိုင်း၌ **Key (Identifier)** နှင့် **Label (ပြသမည့် စာသား)** ရှိပါသည်။

```d2
# Key နှင့် Label တူညီသော ပုံစံ
Validator

# Key နှင့် Label ခွဲရေးသော ပုံစံ (ဘာသာပြန်ရန် အသင့်တော်ဆုံး)
src_doc: မူရင်း Markdown ဖိုင်
tr_doc: ဘာသာပြန် Markdown ဖိုင်

# Multi-line label (\n ဖြင့်)
note: "ပထမစာကြောင်း\nဒုတိယစာကြောင်း"

# Markdown block string (|md ... |)
summary: |md
  ### စစ်ဆေးမှု အနှစ်ချုပ်
  Heading နှင့် **Code Block** များကို<br/>မူရင်းအတိုင်း ထိန်းသိမ်းပါ။
|
```

- **Case-insensitive Keys:** `Parser` နှင့် `parser` သည် D2 တွင် **Object တစ်ခုတည်း** ကို ရည်ညွှန်းပါသည်။
- **မြန်မာ Unicode Label များ:** Technical ID/Key များကို အင်္ဂလိပ် ASCII (`src_doc`, `qa_api`) ဖြင့်သာ ထားပြီး ပြသမည့် Label တွင် မြန်မာ Unicode ကို ရွေးချယ် အသုံးပြုပါ။ *(သတိပြုရန်: `|md ... |` ထဲ၌ HTML tag သုံးပါက XML-valid ဖြစ်ရမည် — `<br>` အစား `<br/>` ဟု ရေးပါ။)*
- **Code Block String:** `|typescript ... |` သို့မဟုတ် `|json ... |` ဖြင့် Shape/Message ထဲတွင် Syntax-highlighted Code ပြနိုင်ပါသည်။

### 6. D2 Connections နှင့် Arrows

D2 တွင် Connection operator **4 မျိုး** အတိအကျ ရှိပါသည်။

| Operator | အဓိပ္ပာယ် |
| --- | --- |
| `--` | မျဉ်းရိုး (မြားခေါင်း မပါ) |
| `->` | ဘယ်မှ ညာသို့ မြား |
| `<-` | ညာမှ ဘယ်သို့ မြား |
| `<->` | နှစ်ဖက် မြား |

```d2
# Edge Label နှင့် Operator 4 မျိုး
user: အသုံးပြုသူ
ui: QA Studio UI
api: Validation API
cache: Cache
log: Audit Log

user -> ui: Markdown တင်သွင်း
ui <-> api: နှစ်ဖက် ချိတ်ဆက်မှု
api <- cache: Cache ပြန်ယူ
api -- log: ဆက်နွယ်မှု

# Connection Chaining (တစ်ကြောင်းတည်း ဆက်ရေးခြင်း)
ui -> api -> log

# Cycle (ပတ်လမ်းကြောင်း)
draft: မူကြမ်း
review: စစ်ဆေး
draft -> review -> draft: ပြန်ပြင်

# Repeated Connections (အဟောင်းကို မဖျက်ဘဲ အသစ်ထပ်ဆွဲသည်)
api -> log: write
api -> log: write

# Indexed Connection Reference (0 မှ စတင်သည်)
(api -> log)[0].style.stroke: blue
(api -> log)[1].style.stroke-dash: 3
```

#### အရေးကြီး စည်းမျဉ်း — Label မဟုတ်ဘဲ Key ဖြင့် ချိတ်ဆက်ပါ

```d2
be: Backend
fe: Frontend

# မှန်ကန်: ရှိပြီးသား Key များကို ချိတ်ဆက်
be -> fe

# မှားယွင်းတတ်: Label ဖြင့် ချိတ်ဆက်ပါက Shape အသစ် 2 ခု ထပ်ဖြစ်သွားမည်
# Backend -> Frontend
```

#### Arrowheads (မြားခေါင်း ပုံစံနှင့် အစွန်း Label များ)

`source-arrowhead` နှင့် `target-arrowhead` ဖြင့် မြားခေါင်းပုံစံနှင့် အစွန်း Label များ ပြောင်းလဲနိုင်ပါသည်။

- **ရွေးချယ်စရာ Arrowhead များ:** `triangle` (Default, `style.filled: false` ရ), `arrow`, `diamond`, `circle`, `box` (`style.filled: true` ရ), `cf-one`, `cf-one-required`, `cf-many`, `cf-many-required` (Crow's foot — ERD အတွက်), `cross`။

```d2
docs: Documents
trans: Translations

docs <-> trans: 1-to-many {
  source-arrowhead: 1 {
    shape: cf-one-required
  }
  target-arrowhead: N {
    shape: cf-many
  }
}
```

> **သတိပြုရန်:** `x -> y` ကဲ့သို့ Source ဘက်တွင် မြားခေါင်း endpoint မပါသော Connection အပေါ် `source-arrowhead.shape: diamond` သတ်မှတ်ပါက **အလုပ်မလုပ်ပါ**။ အစွန်းနှစ်ဖက်စလုံးတွင် Arrowhead shape သတ်မှတ်လိုပါက `<->` ကို သုံးပါ။

### 7. အခြေခံ Shapes များ (Common Shapes)

D2 တွင် Shape အမျိုးအစား သတ်မှတ်မထားပါက Default မှာ **`rectangle`** ဖြစ်ပါသည်။

**တရားဝင် Standard Shape များ:** `rectangle`, `square`, `page`, `parallelogram`, `document`, `cylinder`, `queue`, `package`, `step`, `callout`, `stored_data`, `person`, `diamond`, `oval`, `circle`, `hexagon`, `cloud`, `c4-person`။

**Special Shapes:** `sql-table` (သို့ `sql_table`), `class`, `image`, `text`, `code`။

```d2
translator: ဘာသာပြန်သူ {shape: person}
md_file: Markdown ဖိုင် {shape: document}
check: စစ်ဆေးပြီးလား {shape: diamond}
db: Database {shape: cylinder}
jobs: Job Queue {shape: queue}
cdn: Cloud CDN {shape: cloud}
note_box: QA မှတ်စု {shape: callout}
done: ပြီးစီး {shape: circle}

translator -> md_file -> check -> db
check -> jobs -> cdn -> done
```

> **1:1 Aspect Ratio:** **`circle`** နှင့် **`square`** သည် အမြဲတမ်း အနံနှင့် အမြင့် တူညီ (1:1) အောင် ထိန်းပေးပါသည်။ Label ရှည်ပါက အလိုအလျောက် ကြီးလာပြီး `width` / `height` ကို သီးခြား သတ်မှတ်ပါက ပိုကြီးသော တန်ဖိုးကို ယူပါသည်။

### 8. Containers နှင့် Nested Structures

ဆက်စပ်နေသော Shape များကို အုပ်စုဖွဲ့ရန် **Container** ကို သုံးပါသည်။ Dot Notation (`.`) နှင့် Nested Map (`{ ... }`) နှစ်မျိုးလုံး ရေးနိုင်ပါသည်။

```d2
# 1. Dot notation (အတိုချုံး နည်း)
server.parser
server.validator

# 2. Nested map + Shorthand / Explicit Container Labels
qa_platform: QA Studio Platform {
  frontend: Frontend Layer {
    editor: Markdown Editor
    preview: Sanitized Preview
  }
  backend: {
    label: Core Modules
    parser: Remark Parser
    checker: Structural Validator
  }

  frontend.editor -> backend.parser: Source & Translation
  backend.parser -> backend.checker: AST
}

# Cross-container connection
user: Translator {shape: person}
user -> qa_platform.frontend.editor: Edit Markdown
```

#### Parent Scope (`_`) ကို ရည်ညွှန်းခြင်း

Container တစ်ခု အတွင်းမှ အပြင်ဘက် Container သို့ ပြန်ချိတ်လိုပါက **`_`** (Parent namespace) ကို အသုံးပြုပါသည်။

```d2
shared: Shared Rules {
  schema: Validation Schema
}

modules: QA Modules {
  validator: Structural Validator
  # Parent (_) မှတစ်ဆင့် shared.schema သို့ ချိတ်ဆက်
  validator -> _.shared.schema: uses
}
```

### 9. Styling နှင့် Appearance (ပုံပန်းသဏ္ဌာန် အလှဆင်ခြင်း)

Object နှင့် Connection များကို **`style.*`** property များဖြင့် အလှဆင်နိုင်ပါသည်။

- **အဓိက Style Keywords:** `opacity` (`0`–`1`), `stroke`, `fill` (shape သာ), `fill-pattern` (`dots`, `lines`, `grain`, `none` — shape သာ), `stroke-width` (`0`–`15`), `stroke-dash` (`0`–`10`), `border-radius` (`0`–`20`, pill ပုံစံ `999`, orthogonal connection ကွေးထောင့်များတွင်လည်း သက်ရောက်), `shadow`, `3d` / `3D` (`rectangle`/`square` သာ), `multiple` (shape သာ), `double-border` (`rectangle`/`oval`/root), `font` (`mono`/`default`), `font-size` (`8`–`100`), `font-color`, `animated`, `bold`, `italic`, `underline`, `text-transform` (`uppercase`, `lowercase`, `title`, `capitalize`, `none`)။
- **Root-level Styles:** Diagram တစ်ခုလုံး နောက်ခံ/ဘောင်အတွက် `style.fill`, `style.fill-pattern`, `style.stroke`, `style.stroke-width`, `style.stroke-dash`, `style.double-border` တို့ သုံးနိုင်ပါသည်။
- **`sql-table` နှင့် `class` မှတ်ချက်:** `fill` သည် Header ကိုသာ ပြောင်းပြီး `stroke` က Body နောက်ခံအရောင်၊ `font-color` က Header စာသားအရောင်ကိုသာ ပြောင်းပါသည်။ Shape label များသည် Default **bold** ဖြစ်သဖြင့် `italic` မြင်သာစေရန် `bold: false` ထားပါ။

#### Reusable `classes:` နှင့် Precedence

Style များကို ထပ်ခါတလဲလဲ မရေးဘဲ **`classes:`** ထဲတွင် စုရေးပြီး ပြန်သုံးနိုင်ပါသည်။ ဦးစားပေးမှု အစီအစဉ်မှာ **Inline style > Class > Glob** ဖြစ်ပါသည်။

```d2
direction: right

style: {
  fill: "#f8fafc"
}

classes: {
  module: {
    style: {
      fill: "#dbeafe"
      stroke: "#1d4ed8"
      stroke-width: 2
      border-radius: 6
    }
  }
  planned: {
    style: {
      fill: "#fef3c7"
      stroke: "#b45309"
      stroke-dash: 4
    }
  }
}

parser: Remark Parser {class: module}
validator: Structural Validator {class: module}
renderer: Diagram Renderer (Planned) {class: planned}

parser -> validator -> renderer: AST / Code Blocks {
  style.stroke: "#475569"
}
```

> **Accessibility အကြံပြုချက်:** အဓိပ္ပာယ်ကို အရောင်တစ်ခုတည်းဖြင့် မခွဲခြားဘဲ Label စာသား (ဥပမာ `(Planned)`) နှင့် `stroke-dash` ကဲ့သို့ ပုံစံပါ တွဲဖက် အသုံးပြုပါ။

#### Themes (`vars.d2-config`)

`theme-id` (ဥပမာ `0` Default, `200` Dark Mauve, `300` Terminal, `303` C4) သို့မဟုတ် D2 `v0.10.0+` တွင် Named theme (`theme: Terminal`) သုံးနိုင်ပါသည်။ `dark-theme` ဖြင့် System dark mode အတွက် သီးခြား theme သတ်မှတ်နိုင်ပါသည်။ *(Terminal ကဲ့သို့ Special theme များသည် Font, Casing, Border radius ကိုပါ အလိုအလျောက် ပြောင်းလဲပါသည်။)*

### 10. Diagram Direction

Diagram စီးဆင်းမည့် လားရာကို `direction` ဖြင့် သတ်မှတ်ပါ။ Default မှာ **`down`** ဖြစ်ပြီး `down`, `up`, `right`, `left` တို့ကို အသုံးပြုနိုင်ပါသည်။ Container တစ်ခုချင်းစီ အတွင်း၌လည်း `direction` ခွဲထားနိုင်ပါသည်။ *(မှတ်ချက်: Container အတွင်း `direction` override လုပ်ဆောင်ပုံသည် Layout engine အပေါ် မူတည်ပြီး ကွဲပြားနိုင်ပါသည်။)*

```d2
direction: right

input: Source Input -> process: Processing -> output: Report

process: {
  direction: down
  parse: Parse AST -> check: Validate
}
```

### 11. Layout Engines နှင့် `layout:` Modes

D2 တွင် Diagram တစ်ခု၏ နေရာချထားမှုကို သတ်မှတ်ရာ၌ အဓိပ္ပာယ် မတူသော Setting နှစ်မျိုးကို ခွဲနားလည်ပါ။

1. **Layout Engine (`layout-engine` / `--layout`)** — Dagre, ELK, TALA တို့အနက် မည်သည့် engine က graph ကို နေရာချမည်ကို ရွေးချယ်ခြင်း။
2. **Layout Mode (`layout:`)** — `orthogonal`, `sequence`, `grid`, `cycle`, `hierarchical` ကဲ့သို့ Diagram အတွင်း Shape များ၏ အပြင်အဆင်ပုံစံကို ရွေးချယ်ခြင်း။ ဤ Syntax ကို လက်ရှိ official Layouts page တွင် ဖော်ပြထားသော်လည်း ထိုစာမျက်နှာ၌ `AI DRAFT` ဟု မှတ်သားထားသောကြောင့် version compatibility ကို စမ်းသပ်ပြီးမှ သုံးပါ။

#### A. Layout Engines

`vars.d2-config.layout-engine` သို့မဟုတ် CLI `--layout` ဖြင့် Engine ရွေးချယ်နိုင်ပါသည်။

| Layout Engine | အားသာချက် / အင်္ဂါရပ် | ကန့်သတ်ချက် / သတိပြုရန် |
| --- | --- | --- |
| **Dagre** | မြန်ဆန်ပြီး Directed / Hierarchical Diagram များအတွက် သင့်တော် | Development သည် 2018 မှစ၍ ရပ်နားနေသည်။ Multi-segment edge များသည် orthogonal မဟုတ်ဘဲ ကွေးနိုင်သည်။ |
| **ELK** | Active development ရှိသော graph-layout engine။ `layered`, `force`, `stress`, `mrtree`, `radial` algorithm များနှင့် `elk-edgeRouting` (`orthogonal` / `polyline`) စသည်တို့ကို ပံ့ပိုးသည်။ | D2 `v0.10.0+` တွင် Dagre/ELK graph တစ်ခုလျှင် 1,024-object/edge ကန့်သတ်ချက် ရှိသည်။ TALA-specific `top`, `left`, `near: <id>` အပြုအမူများကို မမျှော်လင့်ပါနှင့်။ |
| **TALA** | D2 ထဲတွင် ပါဝင်သော engine ဖြစ်ပြီး Software Architecture အတွက် orthogonal routing၊ `top` / `left` pinning နှင့် object-to-object `near` ကို ပံ့ပိုးသည်။ | Layout ပြောင်းလဲမှုသည် seed နှင့် graph အပေါ် မူတည်နိုင်ပြီး ကြီးမားသည့် graph များတွင် runtime ပိုကြာနိုင်သည်။ |

**ELK Configuration ဥပမာ:**

```d2
vars: {
  d2-config: {
    layout-engine: elk
    # ELK algorithm နှင့် edge routing ကို data ထဲတွင် သတ်မှတ်ပါ
    data: {
      elk-algorithm: layered
      elk-edgeRouting: orthogonal
    }
  }
}

client -> api -> db
api -> cache
```

#### B. Layout Modes (`layout:`)

Current official Layouts documentation တွင် အောက်ပါ mode များကို ဖော်ပြထားပါသည်။ `layout` ကို Diagram root သို့မဟုတ် Container အတွင်း သတ်မှတ်နိုင်သည်ဟု ဆိုထားပြီး Container များအလိုက် mode ရောစပ်သုံးနိုင်ပါသည်။

| Layout Mode | ရည်ရွယ်ချက် |
| --- | --- |
| `orthogonal` | မျဉ်းထောင့်မှန် လမ်းကြောင်းများဖြင့် လွတ်လပ်စွာ နေရာချခြင်း |
| `sequence` | Connection များကို အစဉ်လိုက် ပြသခြင်း |
| `grid` | Grid ပုံစံဖြင့် စီခြင်း |
| `cycle` | အလယ်ဗဟိုတစ်ခုကို ဝန်းရံသော Cycle ပုံစံ |
| `hierarchical` | အဆင့်လိုက် Level များဖြင့် စီခြင်း |

```d2
layout: orthogonal
direction: right

app -> api: Request
api -> cache: Lookup
api -> db: Cache miss
```

> **Default / Version ကွဲလွဲချက်:** D2 ၏ Layout Engines overview စာမျက်နှာအဟောင်းတွင် Dagre ကို Default engine ဟု ဖော်ပြထားသော်လည်း အသစ်ထွက် Layouts page (လက်ရှိ `AI DRAFT` ဟု ဖော်ပြထား) တွင် `layout` ကို မသတ်မှတ်ပါက `auto` သုံးပြီး TALA orthogonal routing လုပ်မည်ဟု ရေးထားသည်။ Engine နှင့် Mode ကို တစ်ခုတည်းဟု မယူဆပါနှင့်။ သုံးမည့် D2 release နှင့် `d2 layout` / `d2 validate` တို့ဖြင့် ပြန်စစ်ပါ။

> **ASCII Export:** D2 ASCII/Unicode export အတွက် Dagre မဟုတ်ဘဲ ELK သို့မဟုတ် TALA လိုအပ်သည်ဟု Documentation တွင် ဖော်ပြထားပါသည်။

### 12. Icons နှင့် Images

Architecture Diagram များကို နားလည်လွယ်စေရန် `icon` နှင့် `shape: image` ကို အသုံးပြုနိုင်ပါသည်။ D2 သည် `https://icons.d2lang.com` တွင် အခမဲ့ Icon များ စုစည်းပေးထားပါသည်။

```d2
direction: right

dev: Developer {
  icon: https://icons.d2lang.com/essentials%2F005-programmer.svg
  icon.near: outside-top-right
}

goal: Metrics {
  shape: image
  icon: https://icons.d2lang.com/essentials%2Fprofits.svg
}

dev -> goal: review {
  style.animated: true
}
```

- **`shape: image` Option များ:** Modern syntax သည် `shape: image { src: ./photo.png; fit: cover; position: center-right }` ဖြစ်သည်။ `fit` (`contain`, `cover`, `fill`, `none`, `scale-down`), `position` (`center`, `top-center`, `center-right` စသည်) နှင့် `icon.style.border-radius` ကို သတ်မှတ်နိုင်သည်။ အဟောင်း/လက်ရှိ ဥပမာများတွင် `icon: <URL>` ကို `shape: image` နှင့် တွဲသုံးသည့်ပုံစံလည်း ဆက်လက် လက်ခံထားသည်။
- **Positioning (`near`):** `icon.near` နှင့် `label.near` တွင် `top-left`, `top-center`, `bottom-right` စသည်တို့နှင့် `outside-` prefix (ဥပမာ `outside-top-right`, `outside-left-center`) များ သုံးနိုင်ပါသည်။
- **CLI လုံခြုံရေး မှတ်ချက် (v0.10.0+):** Local image path (`icon: ./local.png`) နှင့် Private network URL များသည် Default အနေဖြင့် ပိတ်ထားပြီး CLI တွင် `--allow-local-files` သို့မဟုတ် `--allow-private-network` ဖွင့်မှ ရပါသည်။ Untrusted web app များတွင် ယင်း flag များကို **လုံးဝ မဖွင့်သင့်ပါ**။

### 13. SQL Tables နှင့် ERD

Entity-Relationship Diagram (ERD) များကို **`shape: sql-table`** ဖြင့် ရေးဆွဲနိုင်ပါသည်။ *(Underscore ပုံစံ `sql_table` ကိုလည်း D2 က လက်ခံပါသည်။)*

```d2
users: {
  shape: sql-table
  id: uuid {constraint: primary-key}
  email: text {constraint: [unique; "NOT NULL"]}
  "label": text
}

memberships: {
  shape: sql-table {
    primary-key: [tenant_id; user_id]
  }
  tenant_id: uuid {constraint: foreign-key}
  user_id: uuid {constraint: foreign-key}
  role: text
}

memberships.user_id <-> users.id {
  source-arrowhead.shape: cf-many
  target-arrowhead.shape: cf-one-required
}
```

- **Constraint အတိုကောက်များ:** `primary-key` → `PK`, `foreign-key` → `FK`, `unique` → `UNQ`။ (အခြား စိတ်ကြိုက် constraint များကိုလည်း ရေးနိုင်ပါသည်။)
- **Array နှင့် Composite Key:** Constraint များစွာအတွက် `[primary-key; unique]` ဟု ရေးနိုင်ပြီး Composite Primary Key အတွက် `shape: sql-table { primary-key: [col1; col2] }` ဟု သတ်မှတ်နိုင်ပါသည်။
- **Reserved Keyword:** `label`, `style` ကဲ့သို့ keyword များကို Column name အဖြစ် သုံးပါက Quotes (`"label"`) ဖြင့် ပတ်ပါ။
- **Layout Engine မှတ်ချက်:** Column တစ်ခုချင်းစီ အတန်းတည့်တည့် (`memberships.user_id <-> users.id`) ချိတ်ဆက်ပေးသည့် Row routing ကို **TALA** က အကောင်းဆုံး ပံ့ပိုးပေးပါသည်။

### 14. UML Class Diagrams

**`shape: class`** ဖြင့် Object-Oriented Class Diagram များ ရေးဆွဲနိုင်ပါသည်။

- Key ထဲတွင် `(` ပါဝင်ပါက **Method** ဖြစ်ပြီး တန်ဖိုးသည် Return type ဖြစ်ပါသည် (တန်ဖိုး မပါပါက `void` ဖြစ်ပါသည်)။ `(` မပါပါက **Field** ဖြစ်ပါသည်။
- **Visibility Prefix များ:** မပါဝင်ခြင်း သို့မဟုတ် `+` (Public), `-` (Private), `\#` (Protected — **`#` ကို comment မဖြစ်စေရန် `\` ဖြင့် မဖြစ်မနေ Escape လုပ်ပါ**)။

```d2
direction: right

MarkdownValidator: {
  shape: class
  +strictMode: boolean
  -rules: "Rule[]"
  \#astCache: Map
  +validate(source string, target string): ValidationResult
  \#checkHeadings(): IssueList
  reset()
}

ValidationResult: {
  shape: class
  +passed: boolean
  +issues: "Issue[]"
}

MarkdownValidator -> ValidationResult: returns
```

### 15. Sequence Diagrams

Sequence Diagram သည် Participant (Actor) များအကြား Message များကို အချိန်အစဉ်လိုက် ပြသသည်။ D2 ၏ dedicated Sequence Diagram v2 ပုံစံတွင် Object တစ်ခုအပေါ် **`shape: sequence-diagram`** သတ်မှတ်ပါ။ `shape: sequence_diagram` (underscore) သည် Legacy spelling ဖြစ်ပြီး hyphenated spelling ကို ဦးစားပေးပါ။

```d2
validation: QA Studio Validation {
  shape: sequence-diagram
  shape.numbered: paired
  shape.mirrored: true

  reviewer: QA Reviewer
  ui: QA Studio UI
  parser: Remark Parser
  validator: Structural Validator

  reviewer -> ui.submit: Submit Source & Translated Markdown
  ui.submit -> parser.parse: Parse both documents
  parser.parse -> ui.submit: AST pair {style.stroke-dash: 3}
  ui.submit -> validator.run: Compare ASTs

  outcome: Validation Outcome {
    shape: edge-group
    shape.branched: true
    shape.numbered: true

    issues: Issues Found {
      validator.run -> ui.submit: Issue list (mismatch) {style.stroke-dash: 3}
      ui.submit -> reviewer: Show issue details
    }

    clean: No Issues {
      validator.run -> ui.submit: Passed status {style.stroke-dash: 3}
      ui.submit -> reviewer: Show ready status
    }
  }

  ui.note: "Diagram syntax is not checked by QA Studio" {shape: page}
}
```

#### အဓိက Feature များ

- **Message Ordering:** Source ထဲတွင် အပေါ်မှ အောက် ရေးထားသည့်အစဉ်အတိုင်း Message များ ပြသသည်။ Participant များကို ပထမဆုံး အသုံးပြုသည့်အစဉ်အတိုင်း ဘယ်မှညာ စီသည်။ Order ကို ထိန်းလိုပါက Participant များကို အရင် declare လုပ်ပါ။
- **Groups / Frames:** `shape: actor-group` သည် Participant များကို အုပ်စုဖွဲ့ပြီး `shape: edge-group` သည် Message များကို Frame အဖြစ် စုဖွဲ့သည်။ `shape.branched: true` ဖြင့် Edge Group တစ်ခုအတွင်း child တစ်ခုစီကို Branch အဖြစ် သတ်မှတ်နိုင်သည်။
- **Numbering:** `shape.numbered` တွင် `paired` (Default), `filled`, `tinted`, `inline`, `false` တို့ကို သုံးနိုင်သည်။ Branch Frame တွင် `shape.numbered: true` သတ်မှတ်ပါက Path တစ်ခုချင်းစီကို သီးခြား နံပါတ်တပ်နိုင်သည်။
- **Spans / Notes / Waits:** Actor child key (`API.req`) ကို ချိတ်ဆက်ခြင်းဖြင့် Span (activation bar) ဖန်တီးနိုင်သည်။ `shape: page` သည် Note ဖြစ်ပြီး `App -- App` သည် Wait ဖြစ်သည်။
- **Lifetimes:** `Worker.create` သို့ Message ပို့ခြင်းဖြင့် lifeline စပြီး `Worker.delete` ဖြင့် အဆုံးသတ်နိုင်သည်။ Span အဖြစ် `create` / `delete` ဟူသော အမည်ကို သုံးလိုပါက `Worker."create"` ဟု Quote ထည့်ပါ။
- **Timing:** Message `height` နှင့် `vertical-gap` ဖြင့် Slanted, Parallel, Out-of-order message များကို ဖော်ပြနိုင်သည်။ `vertical-gap: 0` သည် တစ်တန်းတည်း ပြသရန်၊ Negative တန်ဖိုးသည် အရင် Message မရောက်မီ နောက် Message စရန် အသုံးပြုနိုင်သည်။
- **Lost Message:** Receiving endpoint တွင် Cross (`target-arrowhead.shape: cross` သို့မဟုတ် ဦးတည်ချက်အလိုက် `source-arrowhead.shape: cross`) နှင့် `width` ကို သုံးပါ။
- **Mirroring:** `shape.mirrored: true` ဖြင့် Active Participant များကို အောက်ဘက်တွင် ပြသနိုင်သည်။

> **မရောထွေးရန်:** Section 11 တွင် ဖော်ပြသော `layout: sequence` သည် Graph ကို Sequence-style layout ဖြင့် စီသည့် **Layout Mode** ဖြစ်သည်။ ယခုအပိုင်းရှိ `shape: sequence-diagram` သည် Actor, Span, Message Frame, Branch များပါဝင်သည့် **Dedicated Sequence Diagram Object** ဖြစ်ပြီး နှစ်ခုသည် တူညီသော Syntax မဟုတ်ပါ။ `layout: sequence` ကို ဖော်ပြသော official Layouts page သည် လက်ရှိ `AI DRAFT` ဟု မှတ်သားထားသောကြောင့် သီးခြား version စစ်ဆေးပါ။

### 16. ရှုပ်ထွေးသော Architecture ပုံစံများ (Complex Architecture Patterns)

ကြီးမားသော ဆော့ဖ်ဝဲ Architecture များ ရေးသားရာတွင် အောက်ပါ D2 pattern များကို ပေါင်းစပ် အသုံးပြုနိုင်ပါသည်။

- **Title & Legend Positioning:** `title: System Overview { shape: text; near: top-center }` နှင့် `legend: { near: bottom-right }` ကဲ့သို့ `near` constants (`top-left`, `top-center`, `top-right`, `center-left`, `center-right`, `bottom-left`, `bottom-center`, `bottom-right`) သုံးပါ။
- **Composition (အနှစ်ချုပ် Overview):** ဖိုင်တစ်ခုတည်းတွင် အမြင်များစွာ ဖန်တီးရန် **`layers`** (သီးခြား board များ), **`scenarios`** (အခြေခံ diagram အပေါ် အပြောင်းအလဲ ထပ်တင်ခြင်း), နှင့် **`steps`** (တစ်ဆင့်ချင်း animation) တို့ ရှိပါသည်။
- **Modular Imports (`@file`):** ဘုံ class/service များကို သီးခြား `.d2` ဖိုင်ခွဲပြီး `shared: @./shared.d2` ဖြင့် ပြန်ခေါ်သုံးနိုင်ပါသည်။
- **`suspend` / `unsuspend`:** ကြီးမားသော Model တစ်ခုထဲမှ မလိုသေးသော အစိတ်အပိုင်းများကို ဖျောက်ထား၍ View ခွဲထုတ်ပြနိုင်ပါသည်။

### 17. အဆင့်မြင့် D2 Syntax နှင့် အဖြစ်များသော အမှားများ

#### Globs နှင့် Variables

```d2
# Variables & Substitutions
vars: {
  primary-fill: "#dbeafe"
}

# Wildcard globs (* = level 1, ** = nested, *** = global across layers/imports)
*.style.fill: ${primary-fill}

# Class filter glob (&class) — filters match before class styling applies
**.style.stroke-dash: 4 {
  &class: planned
}

# Connection glob (self-connections excluded)
* -> *

api; db; cache
legacy: Old Service {class: planned}
```

#### အဖြစ်များသော D2 အမှားများနှင့် ပြင်ဆင်နည်း

| အမှား | မှားယွင်းသော ပုံစံ | မှန်ကန်သော ပုံစံ |
| --- | --- | --- |
| Hex color တွင် Quotes မပါ | `a.style.fill: #f4a261` | `a.style.fill: "#f4a261"` |
| Label ဖြင့် ချိတ်ဆက်မိ | `be: Backend` ပြီး `Backend -> x` | `be -> x` (Key သုံးပါ) |
| Reserved keyword Quotes မပါ | `label: string` (SQL table ထဲ) | `"label": string` |
| Non-ASCII Colon အတု | `a： b` (Full-width `：`) | `a: b` (ASCII `:`) |
| `\|md` ထဲ `<br>` | `Line1<br>Line2` | `Line1<br/>Line2` (XML-valid) |
| Protected `#` Escape မလုပ် | `#secret: string` (Comment ဖြစ်) | `\#secret: string` |
| TALA-only Keyword ကို Dagre တွင် သုံး | Dagre ဖြင့် `top: 10; left: 20` | `layout-engine: tala` သုံးပါ |
| Source Arrowhead မရှိဘဲ ပုံပြောင်း | `x -> y { source-arrowhead.shape: diamond }` | `x <- y` သို့ `<->` သုံးပါ |

---

### 18. D2 နမူနာ အပြည့်အစုံ 5 ခု (Complete D2 Examples)

> **စစ်ဆေးမှု သတိပေးချက်:** ဤပတ်ဝန်းကျင်တွင် `d2` compiler မရှိသဖြင့် အောက်ပါ နမူနာ 5 ခုကို D2 တရားဝင် Documentation နှင့် ကိုယ်တိုင် တိုက်ဆိုင် စစ်ဆေးထားပါသည်။ အမှန်တကယ် Render လုပ်ရန် `https://play.d2lang.com` သို့မဟုတ် D2 CLI (`d2 validate`) ဖြင့် စမ်းသပ်ပါ။

#### နမူနာ 1 — ရိုးရှင်းသော လုပ်ငန်းစဉ် Diagram (QA Studio Translation Workflow)

**Use Case:** ဘာသာပြန်သူနှင့် QA စစ်ဆေးသူများအတွက် Source Markdown မှ Final Markdown အထိ ရိုးရှင်းသော အဆင့်ဆင့် စီးဆင်းမှုကို ပြသခြင်း။

```d2
direction: right

classes: {
  doc: {
    shape: document
    style: {
      fill: "#eff6ff"
      stroke: "#1d4ed8"
    }
  }
  action: {
    style: {
      fill: "#f0fdf4"
      stroke: "#15803d"
      border-radius: 6
    }
  }
}

source: "Source Markdown\n(မူရင်း ဖိုင်)" {class: doc}
translate: "ဘာသာပြန်ခြင်း\n(Translated Markdown)" {class: action}
qa_check: "QA Studio\nဖွဲ့စည်းပုံ စစ်ဆေး" {class: action}
fix: ပြန်လည် ပြင်ဆင် {class: action}
approved: အတည်ပြုပြီး {
  shape: circle
  style: {
    fill: "#dcfce7"
    stroke: "#166534"
  }
}

source -> translate: ဘာသာပြန်
translate -> qa_check: Submit Markdown
qa_check -> approved: အမှား မရှိ
qa_check -> fix: ကွဲလွဲချက် တွေ့ရှိ {style.stroke-dash: 3}
fix -> qa_check: ပြန်စစ်ဆေး
```

- **အဓိက Statement ရှင်းလင်းချက်:** `direction: right` ဖြင့် ဘယ်မှညာ စီးဆင်းစေပါသည်။ `classes:` ထဲ၌ `doc` နှင့် `action` style များ ခွဲထားပြီး ASCII Key (`source`, `qa_check`) နှင့် မြန်မာ Unicode Label ကို ခွဲရေးထားပါသည်။ `fix -> qa_check` သည် Cycle (ပြန်စစ်ဆေးမှု loop) ဖြစ်ပါသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ (Logical Structure):** `source` → `translate` → `qa_check` မှ လမ်းကြောင်း 2 ခွဲ (`approved` သို့ ဆက်သွား / `fix` သို့ dashed line ဖြင့် ပြန်ပြင်ပြီး `qa_check` သို့ ပြန်ဝင်)။

#### နမူနာ 2 — Software Architecture Diagram (QA Studio)

**Use Case:** QA Studio ၏ လက်ရှိ Baseline architecture နှင့် အနာဂတ် စီမံကိန်း (`Planned`) Diagram Rendering နယ်နိမိတ်ကို ရှင်းလင်းစွာ ခွဲပြခြင်း။ *(ChatGPT ၏ remote source review သည် `main` HEAD `2d02c5d00cf32961b7ade8d8d10b5b64aea448e9` (2026-12-19) ကို အခြေခံထားသည်။ Local working tree / browser runtime ကို စမ်းသပ်ထားခြင်း မဟုတ်ပါ။)*

```d2
vars: {
  d2-config: {
    layout-engine: elk
    title: "QA Studio Baseline Architecture"
  }
}

direction: right

classes: {
  active: {
    style: {
      fill: "#dbeafe"
      stroke: "#1e40af"
      border-radius: 6
    }
  }
  planned: {
    style: {
      fill: "#fef3c7"
      stroke: "#b45309"
      stroke-dash: 4
      border-radius: 6
    }
  }
}

user: ဘာသာပြန် / QA Reviewer {shape: person}

qa_app: "Next.js App Router (QA Studio)" {
  ui: "UI Layer (React + TypeScript)" {
    editor: "@uiw/react-md-editor" {class: active}
    preview: "@uiw/react-markdown-preview" {class: active}
    sanitizer: "rehype-sanitize" {class: active}
    diagram_out: "D2 / Mermaid Renderer (Planned)" {class: planned}
  }

  pipeline: Markdown Pipeline {
    parser: "unified + remark-parse + remark-gfm" {class: active}
    validator: "Structural Validator\n(lib/validate/)" {class: active}
  }

  ui.editor -> pipeline.parser: Source & Translated MD
  pipeline.parser -> pipeline.validator: AST
  pipeline.parser -> ui.preview: HTML Transform
  ui.preview -> ui.sanitizer: Sanitize HTML
  pipeline.parser -> ui.diagram_out: "code lang=d2|mermaid (Planned)" {
    style.stroke-dash: 4
  }
}

user -> qa_app.ui.editor: စာသား ထည့်သွင်း
qa_app.ui.sanitizer -> user: Safe Preview
qa_app.pipeline.validator -> user: Validation Report
```

- **အဓိက Statement ရှင်းလင်းချက်:** `vars.d2-config.layout-engine: elk` ဖြင့် nested containers နှင့် orthogonal routing ကို သန့်ရှင်းစေပါသည်။ `active` (အပြာ, မျဉ်းတောက်) နှင့် `planned` (အဝါ, မျဉ်းပြတ် + `(Planned)` စာသား) ကို အရောင်တစ်ခုတည်း မဟုတ်ဘဲ မျဉ်းပုံစံနှင့် စာသားပါ တွဲခွဲထားပါသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ (Logical Structure):** `user` မှ `editor` သို့ စာသားဝင်ပြီး `parser` က `validator` (report ပြန်), `preview` → `sanitizer` (safe HTML ပြန်), နှင့် `diagram_out` (စီမံကိန်းအဆင့်, dashed edge) တို့ဆီ ဖြန့်သွားပါသည်။

#### နမူနာ 3 — Nested Application Infrastructure Diagram

**Use Case:** Web application တစ်ခု၏ Cloud/Region/VPC/Subnet ကဲ့သို့ အထပ်ဆင့် Infrastructure တည်ဆောက်ပုံနှင့် Parent `_` ရည်ညွှန်းပုံ ပြသခြင်း။

```d2
vars: {
  d2-config: {
    layout-engine: elk
  }
}

direction: right

internet: Internet Users {shape: cloud}

monitoring: Observability {
  metrics: Metrics Collector {shape: hexagon}
}

prod: Production Cloud {
  edge: Edge Layer {
    cdn: CDN / WAF {shape: step}
    lb: Load Balancer {shape: oval}
    cdn -> lb
  }

  vpc: Application VPC {
    app_tier: App Tier {
      web: Next.js Server {style.multiple: true}
      worker: Background Worker
      web -> worker: enqueue
    }

    data_tier: Data Tier {
      cache: Redis Cache {shape: stored_data}
      db: Primary PostgreSQL {shape: cylinder}
    }

    app_tier.web -> data_tier.cache: read/write
    app_tier.web -> data_tier.db: SQL
    app_tier.worker -> data_tier.db: update jobs
  }

  edge.lb -> vpc.app_tier.web: HTTPS
  vpc.app_tier.web -> _.monitoring.metrics: telemetry
}

internet -> prod.edge.cdn: TLS
```

- **အဓိက Statement ရှင်းလင်းချက်:** `prod` အတွင်း `edge` နှင့် `vpc` (ထပ်ဆင့် `app_tier`, `data_tier`) ပါဝင်ပါသည်။ `style.multiple: true` ဖြင့် `web` instance အများအပြား (horizontal scaling) ကို ကိုယ်စားပြုပြီး `_.monitoring.metrics` ဖြင့် `prod` အပြင်ဘက်ရှိ `monitoring` သို့ ပြန်ချိတ်ထားပါသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ (Logical Structure):** `internet` → `prod.edge` (`cdn` → `lb`) → `prod.vpc.app_tier` (`web`, `worker`) → `prod.vpc.data_tier` (`cache`, `db`)။ `web` မှ `monitoring.metrics` သို့ အပြင်ဘက် telemetry လမ်းကြောင်း တစ်ခု ရှိပါသည်။

#### နမူနာ 4 — SQL Table / ERD (Hypothetical QA Application)

**Use Case:** *စိတ်ကူးယဉ် နမူနာ (Illustrative / Hypothetical)* — အနာဂတ်တွင် QA Studio ၌ Database သုံးမည်ဆိုပါက တည်ဆောက်နိုင်သည့် ဆက်နွယ်မှုပုံစံ ဖြစ်ပါသည်။ *(လက်ရှိ QA Studio Backend တွင် ဤ Database Schema ရှိသည်ဟု မဆိုလိုပါ။)*

```d2
direction: right

documents: {
  shape: sql-table
  id: uuid {constraint: primary-key}
  slug: text {constraint: unique}
  title: text
  source_md: text
  created_at: timestamptz
}

translations: {
  shape: sql-table
  id: uuid {constraint: primary-key}
  document_id: uuid {constraint: foreign-key}
  locale: text
  translated_md: text
  status: text
}

validation_runs: {
  shape: sql-table
  id: uuid {constraint: primary-key}
  translation_id: uuid {constraint: foreign-key}
  passed: boolean
  checked_at: timestamptz
}

validation_issues: {
  shape: sql-table
  id: uuid {constraint: primary-key}
  run_id: uuid {constraint: foreign-key}
  rule_type: text
  severity: text
  message: text
}

translations.document_id <-> documents.id: belongs to {
  source-arrowhead.shape: cf-many
  target-arrowhead.shape: cf-one-required
}

validation_runs.translation_id <-> translations.id: checks {
  source-arrowhead.shape: cf-many
  target-arrowhead.shape: cf-one-required
}

validation_issues.run_id <-> validation_runs.id: records {
  source-arrowhead.shape: cf-many
  target-arrowhead.shape: cf-one-required
}
```

- **အဓိက Statement ရှင်းလင်းချက်:** `shape: sql-table` ဖြင့် table 4 ခု သတ်မှတ်ပြီး `primary-key` (`PK`), `foreign-key` (`FK`), `unique` (`UNQ`) တို့ကို အတိုကောက် ပြသပါသည်။ `<->` နှင့် Crow's foot arrowhead (`cf-many`, `cf-one-required`) များဖြင့် many-to-one ဆက်နွယ်မှုကို အစွန်းနှစ်ဖက်လုံးတွင် မှန်ကန်စွာ ဖော်ပြထားပါသည်။ Column row-to-row routing အကောင်းဆုံး မြင်လိုပါက TALA engine ဖြင့် render လုပ်ပါ။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ (Logical Structure):** `documents` (1) ↔ `translations` (N), `translations` (1) ↔ `validation_runs` (N), `validation_runs` (1) ↔ `validation_issues` (N)။

#### နမူနာ 5 — Sequence Diagram (QA Studio Validation Pipeline)

**Use Case:** အသုံးပြုသူက Source + Translated Markdown တင်သွင်းချိန်မှ Validation Report ပြန်ရသည်အထိ အချိန်အစဉ်လိုက် အပြန်အလှန် ဆက်သွယ်မှုကို ပြသခြင်း။

```d2
validation: QA Studio Validation {
  shape: sequence-diagram
  shape.numbered: paired
  shape.mirrored: true

  reviewer: QA Reviewer
  ui: QA Studio UI
  parser: Remark Parser
  validator: Structural Validator

  reviewer -> ui.submit: Submit Source & Translated MD
  ui.submit -> parser.parse: Parse both documents
  parser.parse -> ui.submit: AST pair {style.stroke-dash: 3}
  ui.submit -> validator.run: Compare ASTs

  result: Validation Outcome {
    shape: edge-group
    shape.branched: true
    shape.numbered: true

    issues: Issues Found {
      validator.run -> ui.submit: Issue list (mismatch) {style.stroke-dash: 3}
      ui.submit -> reviewer: Show error details
    }

    clean: No Issues {
      validator.run -> ui.submit: Passed status {style.stroke-dash: 3}
      ui.submit -> reviewer: Show ready status
    }
  }

  ui.note: "D2/Mermaid syntax is not validated by QA Studio" {shape: page}
}
```

- **အဓိက Statement ရှင်းလင်းချက်:** `shape: sequence-diagram` သည် Dedicated Sequence Diagram v2 object ဖြစ်သည်။ `shape.numbered` သည် Message နံပါတ်ပုံစံကို သတ်မှတ်ပြီး `shape.mirrored` သည် Active Participant များကို အောက်ဘက်တွင် ပြသသည်။ `ui.submit`, `parser.parse`, `validator.run` တို့သည် Span များဖြစ်ပြီး `shape: edge-group` + `shape.branched: true` ဖြင့် `Issues Found` နှင့် `No Issues` Branch များကို အုပ်စုဖွဲ့ထားသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ (Logical Structure):** `reviewer` → `ui` → `parser` → `ui` → `validator` အစဉ်အတိုင်း စီးဆင်းပြီး `Validation Outcome` Frame အတွင်း ရလဒ် 2 မျိုး ခွဲပြသည်။

---

## အပိုင်း B — Mermaid Flowcharts (Secondary Language)

> **Scope မှတ်ချက်:** ဤအပိုင်းသည် **Mermaid Flowcharts တစ်မျိုးတည်း** ကိုသာ ရှင်းပြထားပါသည်။ Sequence, Class, State, ER, Gantt စသည့် အခြား Mermaid Diagram အမျိုးအစားများ မပါဝင်ပါ။

### 19. Mermaid Flowcharts မိတ်ဆက်နှင့် အခြေခံ Declarations

Mermaid Flowchart ကို **`flowchart`** (အကြံပြု) သို့မဟုတ် `graph` keyword + Direction ဖြင့် စတင် ကြေညာပါသည်။

```mermaid
flowchart LR
    A[Start] --> B[End]
```

#### Mermaid v13.0.0 (2026-12-16) ဗားရှင်း အပြောင်းအလဲ မှတ်ချက်

Mermaid **v13.0.0** သည် 2026-12-16 တွင် ထွက်ရှိခဲ့ပြီး DOM-free core (`@mermaid-js/core`) နှင့် modular plugin စနစ်သို့ ပြောင်းလဲခဲ့ပါသည်။

- **`flowchart` / `graph` syntax** သည် v12 မှ v13 သို့ ဆက်လက် အသုံးပြုနိုင်ပါသည်။
- Default ပြောင်းလဲချက်များ: `flowchart.curve` သည် `basis` မှ `rounded`၊ `maxEdges` သည် `500` မှ `5,000` ဖြစ်လာသည်။ HTML label plugin သည် ပုံမှန် `mermaid` package တွင် မပါဝင်တော့သဖြင့် Full HTML labels လိုပါက `@mermaid-js/plugin-html-labels` နှင့် DOMPurify ကို တမင်ထည့်သွင်း/မှတ်ပုံတင်ရမည်။ ELK layout, icons, interactions, math နှင့် hand-drawn look တို့သည် opt-in plugin များ ဖြစ်သွားသည်။
- **`securityLevel`:** `'strict'` (Default — `http:`, `https:`, `mailto:`, relative links ခွင့်ပြု၊ JS callback ပိတ်), `'stricter'` (relative links သာ), `'loose'` (JS callback ဖွင့် — မသုံးသင့်ပါ)။
- **တရားဝင် Sandbox:** <https://mermaid.live> (v13.0.0 run နေ)။

### 20. Directions (စီးဆင်းရာ လားရာ)

| Keyword | အဓိပ္ပာယ် |
| --- | --- |
| `TB` သို့မဟုတ် `TD` | အပေါ်မှ အောက် (Top to Bottom / Top Down) |
| `BT` | အောက်မှ အပေါ် (Bottom to Top) |
| `LR` | ဘယ်မှ ညာ (Left to Right) |
| `RL` | ညာမှ ဘယ် (Right to Left) |

### 21. Nodes, Labels နှင့် Shapes

Node ID တစ်ခုချင်းစီကို bracket ပုံစံအမျိုးမျိုးဖြင့် shape ပြောင်းနိုင်ပါသည်။ မြန်မာ Unicode စာသား သို့မဟုတ် ကွင်းစကွင်းပိတ် `()` ပါသော Label များကို **Double Quotes (`"..."`) ဖြင့် ပတ်ရေးပါ**။

| Shape | Classic Syntax | အသုံးပြုရာ |
| --- | --- | --- |
| Rectangle | `A[Label]` | ပုံမှန် လုပ်ဆောင်ချက် |
| Rounded | `A(Label)` | ဖြစ်ရပ် / ပျော့ပြောင်း box |
| Stadium | `A([Label])` | Start / End |
| Subroutine | `A[[Label]]` | Sub-process |
| Cylinder | `A[(Database)]` | Database / Storage |
| Circle / Double | `A((Text))` / `A(((Text)))` | Start / Stop အမှတ် |
| Asymmetric | `A>Label]` | Flag / Signal |
| Rhombus | `A{Question?}` | ဆုံးဖြတ်ချက် (Decision) |
| Hexagon | `A{{Label}}` | Preparation / Condition |
| Parallelogram | `A[/Input/]` / `A[\Output\]` | Input / Output |
| Trapezoid | `A[/Text\]` / `A[\Text/]` | Manual / Priority task |
| Ellipse | `A(-Text-)` | Ellipse node |

```mermaid
flowchart LR
    id1["မြန်မာ Unicode စာသား"]
    id2("`Bold **Markdown** String`")
    id3["Quoted #quot;text#quot; and #35;1"]
    id1 --> id2 --> id3
```

- **Entity Escapes:** `#quot;`, `#35;` (`#`) စသည်ဖြင့် အထူးသင်္ကေတ ဖော်ပြနိုင်ပါသည်။
- **Named Shapes (`v11.3.0+`):** `A@{ shape: cyl, label: "Database" }` ကဲ့သို့ shape အမည်ဖြင့်လည်း သတ်မှတ်နိုင်ပါသည်။

### 22. Connections, Arrows နှင့် Edge Labels

```mermaid
flowchart LR
    A --> B
    B --- C
    C -.-> D
    D ==> E
    E ~~~ F
    A --o G
    A --x H
    I <--> J
    K o--o L
    M x--x N
    A -->|Pipe label| P
    A -- Inline label --> Q
    A & B --> C & D
```

- **အဓိက Arrow များ:** `-->` (မြား), `---` (မျဉ်းရိုး), `-.->` (မျဉ်းပြတ်မြား), `==>` (မျဉ်းထူမြား), `~~~` (မမြင်ရသည့် မျဉ်း), `--o` (စက်ဝိုင်း), `--x` (ကြက်ခြေခတ်), `<-->`, `o--o`, `x--x`။
- **Minimum Link Length:** Rank ချဲ့ရန် dash/equals/dot ထပ်ထည့်နိုင်ပါသည် (ဥပမာ `---->`, `====>`, `-...->`)။
- **Edge IDs:** `A e1@--> B` ပုံစံဖြင့် Edge ကို ID ပေး၍ style/animation ပြင်နိုင်ပါသည်။

### 23. Decision Nodes နှင့် Branches

Rhombus (`{...}`) ဖြင့် အခြေအနေ စစ်ဆေးမှုကို ဆွဲပြီး Pipe label (`|Yes|`, `|No|`) ဖြင့် လမ်းကြောင်း ခွဲပါ။

```mermaid
flowchart TD
    A[Load File] --> B{Valid?}
    B -->|Yes| C[Approve]
    B -->|No| D[Fix Errors]
    D --> B
```

### 24. Subgraphs, Comments နှင့် Styling

**Subgraph** ဖြင့် Node များကို အုပ်စုဖွဲ့နိုင်ပြီး `end` ဖြင့် ပိတ်ပါ။ **Comment** ကို သီးသန့် စာကြောင်းတစ်ကြောင်းတွင် **`%%`** ဖြင့် စတင် ရေးသားပါ။

```mermaid
flowchart LR
    %% ဤသည်မှာ standalone line comment ဖြစ်ပါသည်
    subgraph check_group [Validation Checks]
        direction TB
        h[Headings] --> c[Code Blocks]
    end

    input[Markdown] --> check_group --> out[Report]

    classDef ok fill:#dcfce7,stroke:#166534,color:#14532d,stroke-width:2px
    class out ok
```

- **Subgraph `direction` ကန့်သတ်ချက်:** Subgraph အတွင်းရှိ Node တစ်ခုက အပြင်ဘက် Node သို့ တိုက်ရိုက် ချိတ်ဆက်ပါက Subgraph `direction` ကို **လျစ်လျူရှုပြီး** Parent graph direction ကိုသာ ယူပါမည်။ (`input --> check_group` ကဲ့သို့ Subgraph container သို့ ချိတ်လျှင် direction ဆက်ထိန်းထားပါသည်။)
- **Collapsible Subgraphs (`v11.17.0+`):** `check_group@{ view: collapsed }` ဖြင့် အတွင်း node များကို ခေါက်သိမ်းနိုင်ပါသည်။
- **`classDef` / `:::`:** `node:::className` သို့မဟုတ် `class node className` ဖြင့် style ပေးပါ။ External CSS `!important` အစား `classDef` ကိုသာ သုံးပါ။ အရောင်တစ်ခုတည်း မဟုတ်ဘဲ label/shape ဖြင့်ပါ အဓိပ္ပာယ် ခွဲပြပါ။

### 25. အဖြစ်များသော Mermaid Flowchart အမှားများ

| အမှား | မှားယွင်းသော ပုံစံ | မှန်ကန်သော ပုံစံ |
| --- | --- | --- |
| Lowercase `end` Node ID | `A --> end` (Syntax ပျက်) | `A --> End` သို့ `A --> e["end"]` |
| `---` နောက် `o`/`x` ကပ် | `A---oB` (circle edge ဖြစ်) | `A --- oB` (Space ခြားပါ) |
| Quotes မပါသော အထူးသင်္ကေတ | `A[Check (v1)]` | `A["Check (v1)"]` |
| Inline Comment ရေးမိ | `A --> B %% comment` | `%% comment` ကို သီးသန့် line ထားပါ |
| Subgraph `direction` ပြို | `outside --> innerNode` | `outside --> subgraphId` |
| မလုံခြုံသော JS Callback | `click A call fn()` (`loose`) | မသုံးပါနှင့် (`strict` ထားပါ) |

### 26. Mermaid Flowchart နမူနာ အပြည့်အစုံ 3 ခု

> **စစ်ဆေးမှု သတိပေးချက်:** ဤပတ်ဝန်းကျင်တွင် `mmdc` / Mermaid renderer မရှိသဖြင့် အောက်ပါ နမူနာ 3 ခုကို တရားဝင် Flowchart Documentation နှင့် တိုက်ဆိုင် စစ်ဆေးထားပါသည်။ <https://mermaid.live> တွင် render စမ်းသပ်ပါ။

#### နမူနာ 1 — Linear Workflow (စာရွက်စာတမ်း ထုတ်ဝေခြင်း)

**Use Case:** အဆင့်ဆင့် ပြတ်သားစွာ ဆက်သွားသည့် ရိုးရှင်းသော Documentation pipeline။

```mermaid
flowchart LR
    start([Start]) --> write["Markdown ရေးသား"]
    write --> review["Technical Review"]
    review --> publish["Publish Docs"]
    publish --> stop([End])
```

- **ရှင်းလင်းချက်:** `flowchart LR` ဖြင့် ဘယ်မှညာ ပြသပြီး Stadium shape `([...])` ကို Start/End၊ Rectangle `"..."` ကို Step အဖြစ် သုံးထားပါသည်။ `end` အစား `stop` ကို ID ထားသဖြင့် lowercase `end` error ကင်းပါသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ:** `start` → `write` → `review` → `publish` → `stop` (တစ်ကြောင်းတည်း စီးဆင်းမှု)။

#### နမူနာ 2 — Decision-Based Workflow (Retry Loop ပါဝင်)

**Use Case:** CI / Automated check အောင်မြင်မအောင်မြင်အပေါ် မူတည်၍ ပြန်ပြင်သည့် workflow။

```mermaid
flowchart TD
    %% Automated build and check flow
    push["Push Changes"] --> check["Run Checks"]
    check --> ok{"Checks Passed?"}
    ok -->|Yes| deploy["Deploy Site"]
    ok -->|No| fix["Fix Errors"]
    fix --> push
    deploy --> done([Complete])
```

- **ရှင်းလင်းချက်:** `flowchart TD` ဖြင့် အပေါ်မှအောက် စီးဆင်းစေပြီး `{...}` Diamond node မှ `|Yes|` နှင့် `|No|` 2 လမ်း ခွဲထားပါသည်။ `fix --> push` သည် loop ပြန်ဝင်သည့် လမ်းကြောင်းဖြစ်ပါသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ:** `push` → `check` → `ok` (Yes → `deploy` → `done`; No → `fix` → `push`)။

#### နမူနာ 3 — QA Studio Translation Review Workflow

**Use Case:** Source နှင့် Translated Markdown တင်သွင်းပြီး Structural Validation စစ်ဆေးသည့် လုပ်ငန်းစဉ်။

```mermaid
flowchart TD
    %% QA Studio review process
    load["Load Source & Translated MD"] --> parse["Parse AST (remark-gfm)"]

    subgraph checks [Structural Checks]
        direction TB
        c1["Heading Count & Levels"] --> c2["Code Blocks & Content"]
        c2 --> c3["Link & Image URLs"]
    end

    parse --> checks
    checks --> decision{"Errors found?"}
    decision -->|Yes| review["Review Issues (ပြန်ပြင်)"]
    review --> load
    decision -->|No| complete(["Complete (ပြီးစီး)"])
```

- **ရှင်းလင်းချက်:** Subgraph ID `checks` သို့သာ (`parse --> checks`, `checks --> decision`) ချိတ်ဆက်ထားသဖြင့် `direction TB` ကို ဆက်လက် ထိန်းထားနိုင်ပါသည်။ မြန်မာ Label များကို Double Quotes ဖြင့် ပတ်ထားသဖြင့် ကွင်းစကွင်းပိတ်နှင့် Unicode အန္တရာယ် ကင်းပါသည်။
- **မျှော်မှန်း ဖွဲ့စည်းပုံ:** `load` → `parse` → `checks` (3-step subgraph) → `decision` (Yes → `review` → `load`; No → `complete`)။

---

## အပိုင်း C — နှိုင်းယှဉ်ချက်၊ Markdown ထည့်သွင်းနည်းနှင့် လုံခြုံရေး

### 27. D2 နှင့် Mermaid Flowcharts နှိုင်းယှဉ်ချက်

ဘာသာစကား နှစ်ခုလုံးတွင် အားသာချက် ကိုယ်စီ ရှိသဖြင့် တစ်ခုက အခြားတစ်ခုထက် အမြဲတမ်း သာလွန်သည်ဟု မဆိုလိုပါ။

| အချက် | D2 | Mermaid Flowcharts |
| --- | --- | --- |
| **Syntax စတိုင်** | Declarative map/dot (`{}` နှင့် `key: label`) | ကျစ်လျစ်သော inline arrow/shape |
| **အသင့်တော်ဆုံး အသုံး** | System architecture, ERD (`sql-table`), UML Class, Nested infrastructure, Sequence | အမြန် Flowchart, Decision tree, GitHub/GitLab built-in docs |
| **Layout ထိန်းချုပ်မှု** | Engine 3 မျိုး (Dagre, ELK, TALA) + `classes` / `vars` | ရိုးရှင်း (v13 built-in layered / optional ELK plugin) |
| **Markdown Ecosystem** | သီးသန့် plugin/renderer လိုအပ်လေ့ရှိ | GitHub, GitLab, Notion စသည်တွင် built-in ပံ့ပိုးမှု ကျယ်ပြန့် |
| **စတင်လေ့လာရန်** | အလယ်အလတ် (feature များပြား) | လွယ်ကူမြန်ဆန် |

- **D2 ကို ရွေးချယ်သင့်ချိန်:** ရှုပ်ထွေးသော Architecture၊ SQL Table/ERD၊ UML Class သို့မဟုတ် Style/Class ပြန်သုံးရသည့် စနစ်ပုံကြီးများ ရေးဆွဲလိုသည့်အခါ။
- **Mermaid Flowcharts ကို ရွေးချယ်သင့်ချိန်:** GitHub/Wiki တွင် တိုက်ရိုက် မြင်ရသော ရိုးရှင်းသည့် Workflow သို့မဟုတ် Decision tree များ အမြန် ရေးလိုသည့်အခါ။

### 28. Markdown ထဲတွင် Diagram Code ထည့်သွင်းနည်း

Markdown စာရွက်စာတမ်းထဲတွင် Diagram များကို **Fenced Code Block** (`d2` သို့မဟုတ် `mermaid` Language Identifier) ဖြင့် ထည့်သွင်း ရေးသားပါသည်။ *(Fenced Code Block စည်းမျဉ်း အသေးစိတ်ကို `markdown-syntax-guide.md` တွင် ဖတ်ရှုပါ။)*

**D2 Fenced Code Block နမူနာ:**

````markdown
```d2
User -> QA Studio: Submit Markdown
QA Studio -> Validator: Compare documents
Validator -> Result: Return issues
```
````

**Mermaid Fenced Code Block နမူနာ:**

````markdown
```mermaid
flowchart TD
    A[Load Source] --> B[Validate]
    B --> C{Errors found?}
    C -->|Yes| D[Review Issues]
    C -->|No| E[Complete]
```
````

#### သီးခြား တာဝန် 4 ခုကို ခွဲခြား နားလည်ပါ

1. **Diagram Language Syntax:** `d2` သို့မဟုတ် `mermaid` စည်းမျဉ်းအတိုင်း Diagram source ရေးသားခြင်း။
2. **Markdown Parsing (`remark-parse` + `remark-gfm`):** Parser က ယင်း code block များကို `lang: "d2"` သို့မဟုတ် `lang: "mermaid"` ပါသော ရိုးရိုး `code` AST node အဖြစ်သာ မြင်ပါသည်။
3. **Diagram Rendering (`Planned`):** လက်ရှိ QA Studio အက်ပ်တွင် ယင်း block များကို ပုံအဖြစ် ပြောင်းလဲပြသခြင်း **မရှိသေးပါ**။ (စီမံကိန်းအဆင့်သာ ဖြစ်ပါသည်။)
4. **Structural Validation:** Source နှင့် Translated Markdown ကြားရှိ Code Block **အရေအတွက်၊ Language Identifier နှင့် အတွင်းစာသား အတိအကျ** ကိုသာ နှိုင်းယှဉ်စစ်ဆေးပြီး Diagram syntax မှန်မမှန်ကို **မစစ်ဆေးပါ**။

### 29. လုံခြုံရေးနှင့် Sanitization သတိပြုချက်များ

QA Studio ၏ Markdown Preview သည် `rehype-sanitize` ကို အသုံးပြုထားသော်လည်း အောက်ပါ အချက်များကို သတိပြုရန် အရေးကြီးပါသည်။

- **`rehype-sanitize` ကာကွယ်မှု အလိုအလျောက် မရပါ:** အနာဂတ်တွင် D2 (`@d2lang/d2`) သို့မဟုတ် Mermaid မှ ထုတ်ပေးသော SVG output ကို `rehype-sanitize` အဆင့် ပြီးနောက်မှ DOM ထဲသို့ ထည့်သွင်းပါက `rehype-sanitize` ၏ ကာကွယ်မှုကို **အလိုအလျောက် မရရှိပါ**။
- **Untrusted Input အဖြစ် သဘောထားပါ:** အသုံးပြုသူ တင်သွင်းလာသော Diagram source ကို မယုံကြည်ရသော Input အဖြစ် သဘောထားပြီး Renderer လုံခြုံရေး စနစ်များကို လုံးဝ မပိတ်ပါနှင့်။
- **ရှောင်ရှားရမည့် အချက်များ:** Mermaid `securityLevel: 'loose'` နှင့် JS `click` callback များ၊ Arbitrary HTML/JS execution၊ Sanitize မလုပ်ဘဲ `innerHTML` ဖြင့် SVG ထည့်သွင်းခြင်း၊ unknown external script များ load လုပ်ခြင်းနှင့် D2 server-side rendering တွင် `--allow-local-files` / `--allow-private-network` ဖွင့်ထားခြင်းများကို ရှောင်ရှားပါ။

*(မှတ်ချက်: QA Studio တွင် အနာဂတ် Diagram Rendering ကို မည်သည့် SVG sanitizer သို့မဟုတ် Web Worker/WASM architecture ဖြင့် တည်ဆောက်မည်ဆိုသည်ကို အတည်မပြုရသေးပါ။)*

### 30. အမြန်ကြည့် ဇယား (Quick Reference)

#### D2 အမြန်ကြည့်

| အရာ | Syntax |
| --- | --- |
| Shape / Label | `id: "မြန်မာ Label" {shape: cylinder}` |
| Connections | `--`, `->`, `<-`, `<->` |
| Edge Label | `a -> b: "Label"` |
| Container | `grp: Label { a -> b }` / `_.other` |
| Hex Style | `a.style.fill: "#dbeafe"` |
| Class | `classes: { c: { ... } }` → `a: {class: c}` |
| Direction / Engine | `direction: right` / `vars.d2-config.layout-engine: elk` |
| SQL Table / Class | `shape: sql-table` / `shape: class` |
| Sequence | `layout: sequence` (`edge-group`, `actor-group`) |

#### Mermaid Flowchart အမြန်ကြည့်

| အရာ | Syntax |
| --- | --- |
| Header | `flowchart TD` / `LR` / `BT` / `RL` |
| Nodes | `A["Rect"]`, `B("Round")`, `C(["Stadium"])`, `D{"Decision"}` |
| Arrows | `-->`, `---`, `-.->`, `==>`, `--o`, `--x`, `<-->` |
| Edge Label | `A -->\|Yes\| B` / `A -- Yes --> B` |
| Subgraph | `subgraph id [Title] ... end` |
| Comment | `%% comment` (သီးသန့် စာကြောင်း) |
| Styling | `classDef ok fill:#dcfce7,stroke:#166534,color:#14532d` |

### 31. ကိုးကားချက်များ၊ ကန့်သတ်ချက်များနှင့် စစ်ဆေးမှုမှတ်တမ်း

#### တရားဝင် ကိုးကားချက်များ

- **D2 Official Docs & Releases:**
  - Shapes: <https://d2lang.com/tour/shapes/>
  - Connections: <https://d2lang.com/tour/connections/>
  - Containers: <https://d2lang.com/tour/containers/>
  - Styles: <https://d2lang.com/tour/style/>
  - Layouts: <https://d2lang.com/tour/layouts/>
  - SQL Tables: <https://d2lang.com/tour/sql-tables/>
  - UML Classes: <https://d2lang.com/tour/uml-classes/>
  - Sequence Diagrams: <https://d2lang.com/tour/sequence-diagrams/>
  - Icons: <https://d2lang.com/tour/icons/>
  - Releases: <https://github.com/d2lang/d2/releases> (latest published CLI release observed: `v0.11.0`, 2026-12-09)
  - Sequence Diagrams v2 release notes: <https://d2lang.com/releases/0.10.1/>
  - CLI manual: <https://d2lang.com/tour/cli-manual/> (online manual version may be ahead of latest published release)
  - Playground: <https://play.d2lang.com> (research snapshot: `v0.10.0` / `d2.js 0.2.0`; not rechecked for this revision)
- **Mermaid Official Docs:**
  - Flowcharts Syntax: <https://mermaid.js.org/syntax/flowchart.html>
  - Live Editor: <https://mermaid.live> (Mermaid documentation shows `v13.0.0`; this revision's examples were not all rendered there)
  - v12 → v13 Migration: <https://mermaid.js.org/config/migration.html>
- **ဆက်စပ် လမ်းညွှန်:** `markdown-syntax-guide.md` (စံ Markdown နှင့် GFM လမ်းညွှန်)

#### မဖြေရှင်းရသေးသော နည်းပညာ မသေချာမှုများ (Unresolved Uncertainties)

- **D2 ဗားရှင်း ဦးတည်ချက်:** QA Studio က အနာဂတ်တွင် မည်သည့် D2 CLI / JS package version ကို သုံးမည် မသေချာသေးပါ။ 2026-12-19 အချိန်တွင် official GitHub Releases ၏ latest published CLI release သည် `v0.11.0` ဖြစ်သော်လည်း Online CLI manual တွင် `v0.12.0` references များ တွေ့ရသည်။ Playground သည် research snapshot အတွင်း `v0.10.0` ပြခဲ့ပြီး ယခု runtime version ကို ပြန်မစစ်ထားပါ။
- **Mermaid ဗားရှင်း ဦးတည်ချက်:** QA Studio က Mermaid `v12` လား `v13` (`@mermaid-js/core` + opt-in plugins) လား မသေချာသေးပါ။
- **မြန်မာ Unicode Font Shaping:** D2 SVG (custom `.ttf` embedding) နှင့် Mermaid v13 SVG rendering တို့တွင် မြန်မာ combining character များနှင့် Box အကျယ် တွက်ချက်မှု အတိအကျကို စမ်းသပ်ရန် လိုအပ်ပါသေးသည်။
- **QA Studio Runtime အကန့်အသတ်:** ChatGPT က `main` HEAD `2d02c5d00cf32961b7ade8d8d10b5b64aea448e9` ကို remote source အနေဖြင့် စစ်ဆေးပြီး parser, validator, editor/preview နှင့် dependency ဖိုင်များကို ဖတ်ရှုထားသည်။ သို့သော် Local working tree, QA Studio browser runtime, D2/Mermaid renderer integration တို့ကို စမ်းသပ်ထားခြင်း မဟုတ်ပါ။ Diagram rendering သည် Planned ဖြစ်ပြီး syntax validation မလုပ်ဆောင်သေးပါ။

#### နမူနာ စစ်ဆေးမှု မှတ်တမ်း (Validation Traceability)

- **Official Documentation Review:** D2 `v0.11.0` release information, D2 layout engine and layout-mode pages, Sequence Diagrams v2 documentation, SQL / image / globs references၊ Mermaid Flowchart syntax နှင့် v12 → v13 migration documentation တို့ကို 2026-12-19 တွင် ပြန်လည် စစ်ဆေးထားသည်။
- **Document-level Structural QA (Run):** Python 3.13 နှင့် `markdown-it-py 4.2.0` CommonMark mode + table / strikethrough plugins ဖြင့် parse လုပ်ခဲ့သည်။
  - Markdown Heading များ `61` ခု (H1 တစ်ခုတည်း) — heading level skip `0`, duplicate heading `0`။
  - Fenced Code Blocks `32` ခု (`d2`: `22`, `mermaid`: `8`, `markdown`: `2`) — unclosed fence `0`, unknown language tag `0`။
  - Markdown Tables `10` ခု — အများဆုံး column `3`, row column-count mismatch `0`။
  - D2 / Mermaid content weighting (Section A နှင့် B စာသားအရှည်): D2 `33,025` characters (`79.7%`), Mermaid Flowcharts `8,396` characters (`20.3%`)။
  - Static delimiter heuristic: D2 braces/brackets/parentheses/quotes mismatch `0`; Mermaid lowercase `end`, `---o` / `---x` adjacency နှင့် inline `%%` comment pattern `0`။ ဤ heuristic သည် Language Compiler အစားထိုး မဟုတ်ပါ။
  - `U+0000` count `0`; သုံးထားသော Zawgyi-pattern heuristic များတွင် match `0` (အပြည့်အစုံ Zawgyi detector မဟုတ်ပါ)။
- **Compiler-level Verification — Not Run:** ဤ environment တွင် D2 CLI, Mermaid CLI (`mmdc`) သို့မဟုတ် browser renderer မရှိသဖြင့် Diagram snippet များကို compiler ဖြင့် render မလုပ်ထားပါ။ D2 / Mermaid sample များသည် official documentation အပေါ် အခြေခံသည့် manual source review ဖြစ်ပြီး rendered appearance ကို verify လုပ်ပြီးဟု မဆိုလိုပါ။
- **Myanmar Font / Browser Rendering — Not Verified:** Browser အတွင်း Myanmar Unicode combining marks, font fallback, line wrapping နှင့် diagram width တို့ကို မစမ်းသပ်ရသေးပါ။ External Playground တွင်လည်း ဤ revision ၏ sample များအားလုံးကို စမ်းသပ်ထားခြင်း မဟုတ်ပါ။
