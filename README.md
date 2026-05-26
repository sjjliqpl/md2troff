# md2troff

将 Markdown 文件转换为 troff man 格式的命令行工具，用 TypeScript 编写。支持 macOS 和 Linux。

## 安装

```bash
git clone https://github.com/sjjliqpl/md2troff.git
cd md2troff
npm install
npm run build
npm link          # 全局安装 md2troff 命令（可选）
```

## 用法

```
md2troff [OPTIONS] [file]
```

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `-s, --section <n>` | man 章节号 | `1` |
| `--date <date>` | 页脚日期 | 当天日期 |
| `--source <source>` | 来源/项目名（页脚） | 空 |
| `--manual <title>` | 手册标题（页眉） | `User Commands` |
| `-o, --output <file>` | 输出到文件 | stdout |
| `-p, --preview` | 自动渲染并用分页器预览 | — |

## 示例

```bash
# 自动探测渲染器并预览（推荐）
md2troff tool.md --preview

# 手动管道预览
md2troff tool.md | mandoc -man -T utf8 | less     # macOS / 有 mandoc 的 Linux
md2troff tool.md | groff -man -K utf8 -T utf8 | less  # Linux (groff >= 1.22)

# 指定章节号和项目名
md2troff -s 8 --source "My Project" admin.md -o admin.8

# 安装为 man 页后用 man 命令查看
md2troff docs/md2troff.1.md -o md2troff.1
sudo cp md2troff.1 /usr/local/share/man/man1/   # macOS / Linux
man md2troff
```

## 平台说明

| 平台 | 推荐渲染器 | 说明 |
|------|-----------|------|
| macOS | `mandoc` | 系统自带，`man` 命令底层已使用 |
| Linux | `mandoc` 或 `groff` | groff >= 1.22 支持 `-K utf8` 处理中文 |
| macOS groff 1.19.2 | ❌ 不推荐 | 不支持 UTF-8 输入，中文会乱码 |

**Linux man 页安装路径：**

```bash
# 安装到系统（需要 root）
sudo cp md2troff.1 /usr/share/man/man1/
sudo mandb

# 或安装到用户目录（无需 root）
mkdir -p ~/.local/share/man/man1
cp md2troff.1 ~/.local/share/man/man1/
mandb ~/.local/share/man   # 更新索引（部分发行版需要）
```

## 支持的 Markdown 元素

- 标题 H1 / H2 / H3 → `.TH` / `.SH` / `.SS`
- 段落 → `.PP`
- `**粗体**` → `\fBbold\fR`
- `*斜体*` → `\fIitalic\fR`
- `` `行内代码` `` → `\f(CWcode\fR`
- 代码块 → `.nf` ... `.fi`
- 无序列表 / 有序列表 → `.IP`
- 引用块 → `.RS 4` ... `.RE`
- 水平分割线 → 忽略
- 链接 → 只保留文字

## 项目结构

```
md2troff/
├── src/
│   ├── index.ts        # CLI 入口（含渲染器自动探测）
│   ├── converter.ts    # 核心转换逻辑
│   └── types.ts        # 类型定义
├── docs/
│   └── md2troff.1.md   # 用 Markdown 写的 man 页（自举）
├── test/fixtures/
│   └── sample.md       # 测试样本
└── md2troff.1          # 生成的 troff man 文件
```
