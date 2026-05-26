#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from "fs";
import { spawnSync } from "child_process";
import { Command } from "commander";
import { convert } from "./converter.js";

// Silently ignore EPIPE (e.g. when piped to `head` or `less` that exits early)
process.stdout.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code !== "EPIPE") throw err;
});
process.stderr.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code !== "EPIPE") throw err;
});

/**
 * Detect the best available troff renderer on the current platform.
 * Preference: mandoc (handles UTF-8/CJK well) → groff (Linux, newer versions)
 */
function detectRenderer(): { cmd: string; args: string[] } | null {
  // mandoc: available on macOS and many Linux distros
  const mandocCheck = spawnSync("mandoc", ["-V"], { stdio: "ignore" });
  if (mandocCheck.status === 0 || mandocCheck.error === undefined) {
    // verify mandoc is really there (status may be non-zero but present)
    const probe = spawnSync("which", ["mandoc"], { encoding: "utf8" });
    if (probe.status === 0) {
      return { cmd: "mandoc", args: ["-man", "-T", "utf8"] };
    }
  }
  // groff: common on Linux; use -K utf8 for input encoding (groff >= 1.22)
  const groffProbe = spawnSync("which", ["groff"], { encoding: "utf8" });
  if (groffProbe.status === 0) {
    return { cmd: "groff", args: ["-man", "-K", "utf8", "-T", "utf8"] };
  }
  return null;
}

const program = new Command();

program
  .name("md2troff")
  .description("Convert Markdown to troff man format")
  .version("0.1.0")
  .argument("[file]", "Markdown file to convert (reads stdin if omitted)")
  .option("-s, --section <n>", "man section number", "1")
  .option("--date <date>", "date string shown in footer (e.g. 2026-05-26)")
  .option("--source <source>", "source / project name shown in footer")
  .option("--manual <title>", "manual title shown in header", "User Commands")
  .option("-o, --output <file>", "write output to file instead of stdout")
  .option("-p, --preview", "render and open in pager (auto-detects mandoc/groff)")
  .action(async (file: string | undefined, opts) => {
    let markdown: string;

    if (file) {
      if (!existsSync(file)) {
        console.error(`md2troff: file not found: ${file}`);
        process.exit(1);
      }
      markdown = readFileSync(file, "utf8");
    } else {
      const chunks: Buffer[] = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk as Buffer);
      }
      markdown = Buffer.concat(chunks).toString("utf8");
    }

    const troff = convert(markdown, {
      section: opts.section,
      date: opts.date,
      source: opts.source,
      manual: opts.manual,
    });

    if (opts.preview) {
      const renderer = detectRenderer();
      if (!renderer) {
        console.error("md2troff: --preview requires mandoc or groff to be installed");
        process.exit(1);
      }
      const pager = process.env["PAGER"] ?? "less";
      // Pipe: troff → renderer → pager
      const renderProc = spawnSync(renderer.cmd, renderer.args, {
        input: troff,
        stdio: ["pipe", "pipe", "inherit"],
      });
      if (renderProc.status !== 0) {
        console.error(`md2troff: renderer '${renderer.cmd}' exited with error`);
        process.exit(1);
      }
      spawnSync(pager, [], {
        input: renderProc.stdout,
        stdio: ["pipe", "inherit", "inherit"],
      });
    } else if (opts.output) {
      writeFileSync(opts.output, troff, "utf8");
    } else {
      process.stdout.write(troff);
    }
  });

program.parseAsync(process.argv).catch((err: unknown) => {
  process.stderr.write((err instanceof Error ? err.message : String(err)) + "\n");
  process.exit(1);
});
