---
title: Guide For Syncing Functions
---
# Guide For Syncing Functions 

## Overview

`syncPlayerCache`,`syncLobbyCache` and `syncInternalCache`, also known as **syncing functions** are exported separately from BloxdCodeTools main class to serve a very important purpose.

## Basics

BloxdCodeTools uses **internal caches** that store live copies of the database values of custom ranks. Basically, they keep a **back-up** of the database values storing data about which player has what ranks. Hence, these functions serve to update the caches to sync with the database values, **in case** the database value was modified by coders externally and not by the class itself.

## Purpose

The internal caches boost performance when many players have custom ranks, since each time `onPlayerChat` is called to attach the custom rank to a player's chat message, it does not need to **repeatedly access the database** and can directly use the internal caches. This reduces **lag** experienced in crowded servers.

## Notes

- BloxdCodeTools already automatically performs **routine syncing** to ensure synchronization. This can cause lag, so if you are worried about performance and will not modify the database values outside of the class, feel free to disable periodic syncing or update the sync interval via {@link BloxdCodeTools.disablePeriodicSyncing | disablePeriodicSyncing } and {@link BloxdCodeTools.updateSyncInterval | updateSyncInterval }

- The default sync time is **120000 ms** (2min) and can be viewed via {@link BloxdCodeTools.defaultSyncInterval }. Note that modifying it will not modify the periodic syncing time. Use {@link BloxdCodeTools.updateSyncInterval | updateSyncInterval } to modify it.

- If you really, really want to modify the database values for maximum performance feel free to read about the `playerRegistry`, `ranks` and how BloxdCodeTools keeps track of their data in BloxdCodeTools.ts. (Sorry I didn't provide much info about this because it can cause **desynchronization issues** with the internal caches).

- Feel free to ask me about these functions via my contacts in the links above.
