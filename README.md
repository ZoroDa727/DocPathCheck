# DocPathCheck

Find broken relative links and images in Markdown before merging a docs change. Runs offline with Node.js 22+ and no packages to install.

## Try it

Download and extract the source. From its root run:

    node check.mjs
    node check.mjs README.md CONTRIBUTING.md SECURITY.md
    node --test check.test.mjs

With no arguments the checker reads README.md. For a failing example, add `![logo](lost.png)` on line 2 of a new example.md and run `node check.mjs example.md`.

    example.md:2 missing lost.png

A nonzero exit code means the check failed. Paths resolve from each document. Paths above the working directory are flagged. The checker uses filesystem metadata and follows symbolic links.

## Scope

Supports common single-line inline links, including angle brackets and URL-encoded spaces. Skips web URLs, absolute URLs, fragment-only links and simple code spans or fenced blocks. It checks existence only. Reference definitions, nested parentheses, complex Markdown and heading validation are outside this first version.

## Roadmap

Next up are reference-style links and a machine-readable report. Each feature should include a failing example and a regression test.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
