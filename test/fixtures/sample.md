# greet

A friendly greeting tool for the command line.

## Synopsis

`greet [OPTIONS] NAME`

## Description

The **greet** command prints a personalized greeting to standard output.
It supports multiple languages and can be used in scripts or interactively.

This is a second paragraph to test `.PP` output.

## Options

- `-l, --lang <lang>` — set the language (default: *en*)
- `-n, --count <n>` — repeat the greeting N times
- `-q, --quiet` — suppress all output

## Examples

Greet the world in English:

```
greet World
```

Greet in French, three times:

```
greet --lang fr --count 3 Monde
```

## Exit Status

Returns **0** on success, **1** if an unknown language is specified.

## See Also

`echo`(1), `printf`(1)
