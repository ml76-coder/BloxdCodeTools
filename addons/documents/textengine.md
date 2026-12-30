---
title: Guide For Custom Text Engine
---
# Guide for BloxdCodeTools' Custom Text Engine

## Overview

You probably have already seen the custom text engine in BloxdCodeTools,
which provide their API via the class methods {@link BloxdCodeTools.parseFormattedText | parseFormattedText} and {@link BloxdCodeTools.parseFormatting | parseFormatting}.
<br>Well, if you are confused, here is a brief guide on how to use BloxdCodeTools's custom
text engine.

## Basics

Bloxd.io's Code API uses [CustomTextStyling](https://bloxd.io/docs/types#CustomTextStyling) for things like changing text to a certain color. They allow text to look green, bold, etc.
However, they are quite bulky, and require an object like `{str:"Your Text",style:"Your Style"}`
to display the text. 
<br>Well, my text engine enables you to perform all your styling in a **single string**,
saving **time and effort**. 
<br>It might seem complex at first, but with sufficient practice it can really 
save development time.

## Key Syntax

| Engine Style | [TextStyle](https://bloxd.io/docs/types#StyledText) Argument |
| --- | --- |
| c | color |
| fw | fontWeight |
| fsi | fontSize |
| fst | fontStyle |
| o | opacity |

| Section (separates text sections) |
| --- |
| \t |

## Examples

**Input (for parseFormattedText):**
<br>
```ts
BloxdCodeTools.parseFormattedText('/{c:'green'|fw:bold}Translucent Green Text\tMore text')
```
**Output:** `[{"str":"Translucent Green Text","style":{"color":"green","fontWeight":"bold"}},"More text"]`
<br><br>**Input (for parseFormatting):**
```ts
BloxdCodeTools.parseFormatting("c:'green'|fw:bold")
```
**Output:** `{"color":"green","fontWeight":"bold"}`

## Notes

- {@link BloxdCodeTools.parseFormattedText | parseFormattedText} and {@link BloxdCodeTools.parseFormatting | parseFormatting} both allow the formatting arguments do not require **inner quotations**, i.e, both `{c:green}` and `{c:'green'}` will parse the correct output.

- Sadly I haven't implemented functionality for [StyledIcon](https://bloxd.io/docs/types#StyledIcon) and the rest of the formatting styles (sorry).

- There may still be unresolved edge cases. Feel free to contact me via one of the links at the top of the page.
