---
title: Getting Started
---
# Getting Started

## Installation

To use BloxdCodeTools, simply download [BloxdCodeTools.ts](https://github.com/ml76-coder/BloxdCodeTools/blob/main/src/BloxdCodeTools.ts) from the Github repository and add it into your code folder in Bloxd.io.
<br><br>
All functionalities are already inside BloxdCodeTools.ts and are ready for use directly.

## How to use the BloxdCodeTools

1. Import the BloxdCodeTools api class and/or functions
```ts 
import { BloxdCodeTools, BloxdCodeError } from './BloxdCodeTools.ts'
import { syncPlayerCache, syncLobbyCache, syncInternalCaches } from './BloxdCodeTools.ts'
import type { Coordinate } from './BloxdCodeTools.ts'
```
2. Access class methods
```ts
BloxdCodeTools.clamp(12,35,56)
```
3. Access BloxdCodeError and the exported functions as shown
```ts
throw new BloxdCodeError("<your error message>")
syncPlayerCache()
```
