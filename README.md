# BloxdCodeTools
## Overview

A simple utility library that provides pre-written systems for functionalities like custom ranks
and an assortment of high-level abstractions to Bloxd.io's Code API, making development easier for Bloxd.io coders.

## Installation

Simply download the singular file BloxdCodeTools.ts and add it into your project folder in the Bloxd.io sandbox environment. All functionalities are bundled in this single file and are ready for use off the bat.

## What’s Included

39 Class methods<br>
3 Functions for syncing the library’s internal caches<br>
1 Custom BloxdCodeError class<br>
(to signify errors coming solely from BloxdCodeTools)<br>
1 Type alias for 3D Coordinates

## Class Methods

Accessed via BloxdCodeTools.ClassMethod (where ClassMethod is the name of the method, e.g BloxdCodeTools.addRank)<br>
You may read the documentation for the library either from the Typescript file itself or via my Github page:<br>
https://ml76-coder.github.io/BloxdCodeTools (highly recommended)

## Functions

syncPlayerCache - Syncs internal object containing data for player-specific ranks<br>
syncLobbyCache - Syncs internal object containing data for lobby-only ranks<br>
syncInternalCaches - Syncs both player and lobby caches

## BloxdCodeError

A class used to signify errors raised by BloxdCodeTools itself, allowing coders to distinguish errors from the library to other errors with a different origin.

## Links to my accounts

Reddit: https://www.reddit.com/user/TheRogueViking/<br>
Discord: therogueviking_official<br>
Bloxdhub: https://bloxdhub.com/@TheRogueViking<br> 

Feel free to DM me about how to use the library/suggest improvements to the library.
