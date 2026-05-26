# md2troff

Convert Markdown files to troff man format.

## Synopsis

`md2troff [OPTIONS] [file]`

## Description

**md2troff** reads a Markdown file (or standard input) and outputs troff
source in *man* macro format, suitable for use as a Unix manual page.

The first `#` heading in the input is used as the command name in the `.TH`
header line. Level-2 headings (`##`) become `.SH` section headers; level-3
headings (`###`) become `.SS` subsection headers.

If no file argument is given, **md2troff** reads from standard input.

## Options

- `-s, --section <n>` — man section number (default: `1`)
- `--date <date>` — date string shown in the footer (e.g. `2026-05-26`)
- `--source <source>` — source or project name shown in the footer
- `--manual <title>` — manual title shown in the header (default: `User Commands`)
- `-o, --output <file>` — write output to a file instead of stdout
- `-p, --preview` — render with mandoc or groff and open in pager (auto-detected)
- `-V, --version` — print version number
- `-h, --help` — print help text

## Examples

Auto-detect renderer and open in pager (recommended):

```
md2troff tool.md --preview
```

Convert a Markdown file and preview it immediately (mandoc supports UTF-8/CJK):

```
md2troff tool.md | mandoc -man -T utf8 | less
```

On Linux with groff (version 1.22 or later):

```
md2troff tool.md | groff -man -K utf8 -T utf8 | less
```

Write the troff output to a file:

```
md2troff -s 1 --source "My Project" tool.md -o tool.1
```

Install and read as a man page:

```
md2troff docs/md2troff.1.md -o md2troff.1
sudo cp md2troff.1 /usr/local/share/man/man1/
man md2troff
```

Convert from standard input:

```
echo "# hello\n\n## Description\n\nSays hello." | md2troff -s 1
```

## Markdown Support

Supported Markdown elements and their troff output:

- `# H1` — `.TH` header and `.SH NAME`
- `## H2` — `.SH SECTION`
- `### H3` — `.SS Subsection`
- Paragraph — `.PP`
- `**bold**` — `\fBbold\fR`
- `*italic*` — `\fIitalic\fR`
- `` `inline code` `` — `\f(CWcode\fR`
- Fenced code block — `.nf` ... `.fi`
- Unordered list — `.IP \[bu] 4`
- Ordered list — `.IP N. 4`
- Blockquote — `.RS 4` ... `.RE`
- Horizontal rule — ignored
- Link — link text only, URL discarded

## See Also

groff(1), man(1), troff(1)

## Author

Generated with **md2troff** itself.
