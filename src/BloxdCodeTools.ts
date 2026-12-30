import type { ChatTags, NameTagInfo, CustomTextStyling } from "@bloxd"
import { setInterval, clearInterval, IntervalId } from "@plugins/helpers"

// Written by TheRogueViking, 2026
/** 
 * Custom error for BloxdCodeTools.
 * This makes it easier for coders to identify the error's origin.
**/
export class BloxdCodeError extends Error {
    constructor(message: string) {
        super(`from BloxdCodeTools: ${message}`);
    }
}

// Initialise ranks
const previousLobbyRanks = api.getLobbyDbValue("ranks")
const previousPlayerRanks = api.getLobbyDbValue("playerRegistry")
const previousPlayerRankswithId = {}

const isPopulatedWithRanks = (ranks: string,type: string) => {
    try {
        const parsed = JSON.parse(ranks)
        if (typeof parsed !== "object" || parsed === null) return false
        if (type === "array") {
            return Array.isArray(parsed) && parsed.length > 0
        }
        if (type === "object") {
            const proto = Object.getPrototypeOf(parsed)
            return !Array.isArray(parsed) &&
                (proto === Object.prototype || proto === null) &&
                Object.keys(parsed).length > 0
        }
        return false
    } catch {
        return false
    }
}

// Warn about pre-existing dbvalues
if (typeof previousLobbyRanks === 'string' && isPopulatedWithRanks(previousLobbyRanks,"object")) { 
    api.sendMessage(api.myId,[{str:"Warning:\nStale lobby rank data was found upon code reload.\n\
Check the book titled 'Lobby Rank Data' that has been given to you.\n\
You can override them using BloxdCodeTools.deleteLobbyRanks\n\
or BloxdCodeTools.mergeStaleRanks to merge the stale ranks with the current ranks\n\
(may override current ranks for certain players).",style:{color:"red"}}])
    api.giveItem(api.myId,'Book',1,{customAttributes:{pages:[previousLobbyRanks,"","","","","","","","",""]},customDisplayName:"Lobby Rank Data"})
} else {
    api.setLobbyDbValue("ranks",'{}')
}
if (typeof previousPlayerRanks === 'string' && isPopulatedWithRanks(previousPlayerRanks,"array")) {
    for (const playerId of JSON.parse(previousPlayerRanks as string)) {
        previousPlayerRankswithId[playerId] = api.getPlayerDbValue(playerId,"rank")
    }
    api.sendMessage(api.myId,[{str:"Warning:\nStale player rank data was found upon code reload.\n\
Check the book titled 'Player Rank Data' that has been given to you.\n\
You can override them using BloxdCodeTools.deletePlayerRanks\n\
or BloxdCodeTools.mergeStaleRanks to merge the stale ranks with the current ranks\n\
(may override current ranks for certain players).",style:{color:"red"}}])
    api.giveItem(api.myId,'Book',1,{customAttributes:{pages:[JSON.stringify(previousPlayerRankswithId),"","","","","","","","",""]},customDisplayName:"Player Rank Data"})
} else{
    api.setLobbyDbValue("playerRegistry",'[]') // Player registry stores the ids of players that have player-specific ranks since we need to manually loop through each playerDbValue by hand
} 

// Initialise caches

// Chat caches
declare global {
    var lobbyRankCache: Record<string, ChatTags>; // Caches ranks tied solely to lobby
    var playerRankCache: Record<string, ChatTags>; // Caches ranks tied solely to a specific player
    var cacheSyncId: IntervalId | null; // The id of the setInterval used to periodically refresh the caches based on the db values
}


/** Syncs internal lobby cache to database */
export function syncLobbyCache() {
    globalThis.lobbyRankCache = JSON.parse(api.getLobbyDbValue("ranks") as string)
}
/** Syncs internal player cache to database */
export function syncPlayerCache() {
    const playerRegistry = JSON.parse(api.getLobbyDbValue("playerRegistry") as string)
    globalThis.playerRankCache = {}
    for (const id of playerRegistry) {
        globalThis.playerRankCache[id] = JSON.parse(api.getPlayerDbValue(id,"rank") as string)
    }
}

/** Syncs internal caches to database */
export function syncInternalCaches() {
    syncLobbyCache()
    syncPlayerCache()
}

syncInternalCaches()

globalThis.cacheSyncId = setInterval(syncInternalCaches,120000) // Syncs internal cache periodically


// Applies the rank (albeit might cause some overhead)
// The lobby rank holds superiority to the player rank
onPlayerChat = (playerId) => {
    return [...(lobbyRankCache[playerId]??[]),...(playerRankCache[playerId]??[]) // 
    ]
}

/** A type signifying a 3d coordinate (mostly for type safety) */
export type Coordinate = [number,number,number]

// Main BloxdCodeTools class
export class BloxdCodeTools {
    static readonly #floatingTextProperties= // Properties of mesh used for floating text
    { width: 0.0001, height: 0.0001, depth: 0.0001, diffuseColor: [0,0,0]}
    static readonly #noTextSpecified = {content:[{str:"No text specified",style:{color:"red"}}]}
    /** 
     * Default interval in which the internal caches for custom ranks are periodically synced at. 
     * You may disable periodic syncing via BloxdCodeTools.disablePeriodicSyncing for performance reasons
     * (Note: If you are already modifying the db values for the custom ranks outside of BloxdCodeTools, 
     * I encourage you not to disable periodic syncing so as to prevent internal desynchronization).
     **/
    static defaultSyncInterval = 120000 

    /** 
    * Available format types and their respective native Bloxd API style conversions 
    * (Use this for BloxdCodeTools' custom formatting engine).
    * Use them as normally as you would with traditional StyledText objects (e.g o:0.5 for 0.5 opacity).
    */
    static readonly availableFormatTypes = {
        "c":"color",
        "fw":"fontWeight",
        "fsi":"fontSize",
        "fst":"fontStyle",
        "o":"opacity"
    } as const

    /** Version number */
    static readonly version = "0.2.0-alpha" as const 
    /** Get version */
    static getVersion = () => this.version
    /** List the methods available in BloxdCodeTools */
    static listAvailableMethods() {
        return Object.getOwnPropertyNames(this).filter(method => 
            method !== "constructor" && 
            method !== "length" &&
            method !== "name" &&
            method !== "prototype" && 
            typeof (this as any)[method] === "function"
        )
    }

    // Conversion utility functions
    /** Converts object to string */
    static convertObjToStr = (obj: object) => JSON.stringify(obj)
    /** Converts string to object */
    static convertStrToObj = (str: string) => JSON.parse(str)
    /** Clears records like {} */
    static clearRecord = (r: Record<PropertyKey,unknown>) => Object.keys(r).forEach(key=> delete r[key])

    // Number functions
    /** 
     * Clamps a number within a certain range 
     * @example BloxdCodeTools.clamp(12,35,56) => 35
     */
    static clamp(value: number,min: number, max: number) {
        if (min > max) throw new BloxdCodeError("min cannot exceed max")
        return value < min ? min : (value > max ? max : value) // I know it is basically unreadable but it is for efficiency
    }
    /** Adds the numbers in a list together */
    static sum = (a: number[]) => a.reduce((sum,e) => sum + e,0)
    /** 
     * Calculates euclidean distance between two points 
     * @param {Coordinate} a - a coordinate in 3d space
     * @param {Coordinate} b - a second coordinate in 3d space
     * @returns {number} The Euclidean distance between the two coordinates
    */
    static getDistance = (a: Coordinate, b: Coordinate) => Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
    /**
     * Rounds a number to a certain number of decimal places
     * @param {number} number
     * @param {number} dp 
     * @returns {number} The rounded number
     */
    static roundTo = (number: number,dp: number) => Math.round(number*(10**dp)) / (10**dp)

    // String utility functions
    /**
     * Checks if there are only alphabets in the string. 
     * This also supports unicode characters
     * from other languages other than English.
    */
    static isAlpha = (str: string) => str.trim() !== "" && /^\p{L}+$/u.test(str)
    /**  
     * Checks if the string is a number.
     * Numbers include integers and decimals.
     */
    static isNumber = (str: string) => str.trim() !== "" && /^-?\d+(\.\d+)?$/.test(str)
    /** Checks if the string is an integer.*/
    static isInteger = (str: string) => str.trim() !== "" && /^-?\d+$/.test(str)
    /** 
     * Checks if the string contains letters and/or digits.
     * This does not include decimals or negative numbers.
    */
    static isAlNum = (str: string) =>  str.trim() !== "" && /^[\p{L}\d]+$/u.test(str)
    // ** Checks if the string only has lower case letters */
    static isLower = (str: string) => /^\p{Ll}+$/u.test(str);
    // ** Checks if the string only has upper case letters */
    static isUpper = (str: string) => /^\p{Lu}+$/u.test(str);
    
    /** Capitalizes a string */
    static capitalize = (str: string) => str.trim().replace(/^./u,c => c.toUpperCase())
    /** Titles a string */
    static title = (str: string) => str.trim() !== "" ? str.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()) : str
    /** Removes quotation characters from string */
    static removeQuote = (str: string) => str.trim() !== "" ? str.replace(/^[\s"']+|[\s"']+$/g, "") : str
    /** Removes prefix from string */
    static removePrefix = (str: string, prefix: string) => prefix !== "" && str.startsWith(prefix) ? str.slice(prefix.length) : str
    /** Removes suffix from string */
    static removeSuffix = (str: string, suffix: string) => suffix !== "" && str.endsWith(suffix) ? str.slice(0,-suffix.length) : str

    // Text related code
    /**
     * Creates floating text
     * at specified coordinates.
     * Returns id of floating text.
     * @param {number} x
     * @param {number} y
     * @param {number} z
     * @param {NameTagInfo} text - the text to be displayed
     * @returns {string} entityId of the floating text mesh
     */
    static createFloatingText(x: number,y: number,z: number,text: NameTagInfo = this.#noTextSpecified) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) throw new BloxdCodeError("x, y and z must be numbers")
        const id = api.attemptCreateMeshEntity("Box",this.#floatingTextProperties)
        if (!id) throw new BloxdCodeError("Unable to create floating text")
        api.setPosition(id,x+0.5,y,z+0.5)
        try {  api.setTargetedPlayerSettingForEveryone(id,"nameTagInfo",text,true) } // Sets the nametag info for the tiny box
        catch (e) { throw new BloxdCodeError(e)}
        return id
    }
    /**
     * Updates the text displayed by the floating text
     * @param {string} id - entityId of floating text mesh
     * @param {NameTagInfo} text - the new text to be displayed
     */
    static updateFloatingText(id: string,text: NameTagInfo = this.#noTextSpecified) {
        try { api.setTargetedPlayerSettingForEveryone(id,"nameTagInfo",text,true)
        } catch (e) { throw new BloxdCodeError(e) }
    }
    /**
     * Deletes a floating text entity
     * @param {string} id - entityId of floating text mesh
     */ 
    static deleteFloatingText(id: string) {
        try { api.deleteMeshEntity(id) } 
        catch (e) { throw new BloxdCodeError(e) }
    } 
    /**
     * Gives an entity a name tag. 
     * NOTE: This will override any pre-existing nametags. 
     * @param {string} id - id of player/entity to override nametag
     * @param {NameTagInfo} nameTag - nameTag to override with. Uses NameTagInfo type (Read Bloxd API for reference).
     */
    static addNameTag(id:string,nameTag:NameTagInfo) {
        if (!nameTag) throw new BloxdCodeError("Specify the nametag")
        if (!id) throw new BloxdCodeError("Specify the id of the entity/player")
        try {  api.setTargetedPlayerSettingForEveryone(id,"nameTagInfo",nameTag,true) }
        catch (e) { throw new BloxdCodeError(e)}
    }
    /** 
     * Parses BloxdCodeTools' custom formatting into an object as part of the style argument in StyledText
     * @example BloxdCodeTools.parseFormatting("c:'green'|o:0.5") => {color:'green',opacity:0.5}
     * @param {string} formatList - a list of formats present in the /{} format used in BloxdCodeTools custom text formatting
     * @returns {Record<string,number|string>} an object containing the converted styles
     */
    static parseFormatting(formatList:string) {
        const subFormats = formatList.split("|")
        const style: Record<string,number|string> = {}
        for (const subFormat of subFormats) { // Loops through each sub format like c:'green'
            if (!subFormat.includes(":")) throw new BloxdCodeError("Formatting must have colon")

            const colonIndex = subFormat.indexOf(":") // Separate formatting string into the type and the value e.g c, green
            const formatType = subFormat.slice(0,colonIndex).trim()
            const format = this.removeQuote(subFormat.slice(colonIndex+1)).trim()

            const convertedFormat = this.availableFormatTypes[formatType] // Convert to native bloxd io style type

            if (!convertedFormat) throw new BloxdCodeError(`Invalid format type: ${formatType}`)
            style[convertedFormat] = this.isNumber(format) ? Number(format) : format  // Converts the string to the number if possible
        }
        return style
    }
    /**
     * Custom text parser for efficiently styling text.
     * Makes it such that coders do not need to use bulky CustomTextStyling;
     * and can instead use formatting tags like /{c:"green"} directly in a string.
     * This function helps to convert this formatted string 
     * into the native CustomTextStyling format used in bloxd.
     * @example BloxdCodeTools.parseFormattedText("/{c:'green'|o:0.5}Green and Translucent\tTest") 
     * @param {string} text - formatted text to be converted
     * @returns {CustomTextStyling} converted CustomTextStyling object from the formatted string
    */
    static parseFormattedText(text: string) {
        const converted: CustomTextStyling = [] // The parsed CustomTextStyling object
        let currentStyle = ""
        let currentSubstring = ""
        let inFormattingSubstring = false // Flag for whether the parser is currently parsing for formatting or text
        
        // Helper function to convert the strings into StyledText and add to converted list
        const flushConvertedSection = () => {
            if (!currentStyle && !currentSubstring) return 

            converted.push(currentStyle !== "" 
                ? {str:currentSubstring,style:this.parseFormatting(currentStyle)}
                : currentSubstring
            )
            currentStyle = ""
            currentSubstring = ""
        }
        
        for (let i = 0;i < text.length;i++) {
            const char = text[i]
            if (char === "/" && text[i+1] === "{") { // Add the previous text since we hit a formatting indicator
                flushConvertedSection()
                inFormattingSubstring = true 
                i++  // Skip the next { to jump straight to the actual content
                continue
            }
            if (char === "\t" && !inFormattingSubstring) { // Add the previous text since we hit a section break \t
                flushConvertedSection()
                continue
            }
            if (char === "}" && inFormattingSubstring) { // End the formatting
                inFormattingSubstring = false
                continue
            }
            // Append normal text or formatting substring
            if (inFormattingSubstring) {
                currentStyle += char
            } else {
                currentSubstring += char
            }
        }
        // Tells the coder that the formatting wasn't completed
        if (inFormattingSubstring) throw new BloxdCodeError("Unclosed formatting } detected") 
        flushConvertedSection() // Ensure no leftover content
        return converted
    }
    // Custom ranks
    /**
     * Gives a player a custom rank(s). 
     * savedToLobby=true if you want the custom rank to be saved only to the lobby.
     * NOTE: This will override previous ranks (if any).
     * @example
     * BloxdCodeTools.addRank(api.myId,[{str:"[Custom Rank 2]",style:{color:"gold"}}]) 
     * @param {string} playerId - id of player to give custom rank to
     * @param {CustomTextStyling} rank - array of ranks to give to the player
     * @param {boolean} [savedToLobby] - optional argument for setting the ranks to be saved only to this lobby. Defaults to false
    */
    static addRank(playerId:string,rank:CustomTextStyling,savedToLobby:boolean = false) {
        if (!playerId) throw new BloxdCodeError("Specify the playerId")
        if (!Array.isArray(rank) || rank.length === 0) throw new BloxdCodeError("rank must an array (read up about CustomTextStyling)")
        const r: ChatTags = [rank]
        try {
            if (savedToLobby) {
                const ranks = JSON.parse(api.getLobbyDbValue("ranks") as string)
                ranks[playerId] = r
                api.setLobbyDbValue("ranks",JSON.stringify(ranks))
                syncLobbyCache()
            } else { 
                api.setPlayerDbValue(playerId,"rank",JSON.stringify(r)) 
                // Add player to registry for player ranks
                const registry = JSON.parse(api.getLobbyDbValue("playerRegistry") as string)
                // In case the player already has a rank
                if (!registry.includes(playerId)) registry.push(playerId);
                api.setLobbyDbValue("playerRegistry",JSON.stringify(registry))
                syncPlayerCache()
            }
        } catch (e) { throw new BloxdCodeError(e)}
    }   
    /**
    * Get the custom rank(s) of a player.
    * savedToLobby=true if your custom rank was saved only to the lobby.
    * @param {string} playerId - id of player with the rank
    * @param {boolean} [savedToLobby] - optional argument specifying the rank is saved only to this lobby. Defaults to false
    * @returns {CustomTextStyling} an array containing the rank(s) of the player
    */
    static getRank(playerId:string,savedToLobby:boolean = false) {
        if (!playerId) throw new BloxdCodeError("Specify the playerId")
        if (savedToLobby) {
            const rank = JSON.parse(api.getLobbyDbValue("ranks") as string)[playerId]
            if (rank !== undefined) return rank[0]
            throw new BloxdCodeError("Custom rank was not saved to the lobby")
        } else {
            let rank: string 
            try { rank = api.getPlayerDbValue(playerId,"rank") as string
            } catch (e) {throw new BloxdCodeError("Custom rank was not saved to the player")}
            return JSON.parse(rank)[0]
        }
    }
    /** Get all lobby ranks */
    static getLobbyRanks = () => JSON.parse(api.getLobbyDbValue("ranks") as string)
    /** Get all player ranks */
    static getPlayerRanks() {
        const playerRanks = {}
        const playerRegistry = JSON.parse(api.getLobbyDbValue("playerRegistry") as string)
        for (const id of playerRegistry) {
            playerRanks[id] = JSON.parse(api.getPlayerDbValue(id,"rank") as string)
        }
        return playerRanks
    }
    /** 
     * Update the custom rank(s) of a player
     * @example BloxdCodeTools.updateRank(api.myId,[{str:"[Custom Rank 2]",style:{color:"gold"}}],true,true) => CustomTextStyling 
     * @param {string} playerId - id of player with the rank
     * @param {CustomTextStyling} rank - new rank(s) to update with
     * @param {boolean} [savedToLobby] - optional argument specifying the rank is saved only to this lobby. Defaults to false.
     * @param {boolean} [returnOldRanks] - optional argument specifiying to return the old ranks of this type
     * @returns {CustomTextStyling} - The old rank(s) if specified
    */
    static updateRank(playerId:string,rank:CustomTextStyling,savedToLobby:boolean = false,returnOldRanks:boolean = false) {
        if (!playerId) throw new BloxdCodeError("Specify the playerId")
        if (!Array.isArray(rank) || rank.length === 0 || rank.some(item => item === null || typeof item !== "object")) throw new BloxdCodeError("rank must an array (read up about CustomTextStyling)")
        let oldRank: string | ChatTags;
        if (savedToLobby) {
            const ranks = JSON.parse(api.getLobbyDbValue("ranks") as string)
            oldRank = ranks[playerId]
            if (oldRank === undefined) throw new BloxdCodeError("Custom rank was not saved to the lobby")
            ranks[playerId] = [rank]
            api.setLobbyDbValue("ranks",JSON.stringify(ranks));
            syncLobbyCache()
        } else {
            try { oldRank = api.getPlayerDbValue(playerId,"rank") as string
            } catch (e) {throw new BloxdCodeError("Custom rank was not saved to the player") }
            api.setPlayerDbValue(playerId,"rank",JSON.stringify([rank]))
            oldRank = JSON.parse(oldRank)
            syncPlayerCache()
        }
        if (returnOldRanks) return oldRank[0]
    } 
    /**
     * Remove custom rank(s) of a player
     * @param {string} playerId - id of player with the rank
     * @param {boolean} [savedToLobby] - optional argument specifying the rank is saved only to this lobby. Defaults to false.
     */
    static removeRank(playerId:string,savedToLobby:boolean = false) {
        if (!playerId) throw new BloxdCodeError("Specify the playerId")
        if (savedToLobby) {
            const ranks = JSON.parse(api.getLobbyDbValue("ranks") as string)
            const rank = ranks[playerId]
            if (rank === undefined) throw new BloxdCodeError("Custom rank was not saved to the lobby")
            delete ranks[playerId]
            api.setLobbyDbValue("ranks",JSON.stringify(ranks))
            syncLobbyCache()
        } else {
            try { api.getPlayerDbValue(playerId,"rank")
            } catch (e) {throw new BloxdCodeError("Custom rank was not saved to the player")}
            api.deletePlayerDbValue(playerId,"rank")
            // Remove player from registry for player ranks
            const updatedRegistry = JSON.parse(api.getLobbyDbValue("playerRegistry") as string).filter(id=>id!==playerId)
            api.setLobbyDbValue("playerRegistry",JSON.stringify(updatedRegistry))
            syncPlayerCache()
        }
    }
    /**
     * Deletes all custom ranks for lobby
     * @param {boolean} [returnValues] - optional argument specifiying to return the values that were previously stored. Defaults to false
     * @returns {Record<string, ChatTags> | undefined}
    */
    static deleteLobbyRanks(returnValues: boolean = false) {
        const lobbyRanks = JSON.parse(api.getLobbyDbValue("ranks") as string)
        api.setLobbyDbValue("ranks",'{}')
        syncLobbyCache()
        if (returnValues) return lobbyRanks
    }
    /**
     * Deletes all custom ranks for player
     * @param {boolean} [returnValues] - optional argument specifiying to return the values that were previously stored. Defaults to false
     * @returns {Record<string, ChatTags> | undefined}
    */
    static deletePlayerRanks(returnValues: boolean = false) {
        const playerRanks = {}
        const playerRegistry = JSON.parse(api.getLobbyDbValue("playerRegistry") as string) 
        for (const id of playerRegistry) { // Iterate through player registry for ids that have player-specific ranks
            playerRanks[id] = JSON.parse(api.getPlayerDbValue(id,"rank") as string)
            api.deletePlayerDbValue(id,"rank")
        }
        api.setLobbyDbValue("playerRegistry","[]")
        syncPlayerCache()
        if (returnValues) return playerRanks
    }
    /**
     * Deletes all custom ranks for both lobby and players
     * @param {boolean} [returnValues] - optional argument specifiying to return the values that were previously stored. Defaults to false
     * @returns {Record<string, Record<string, ChatTags>> | undefined}
    */
    static deleteAllRanks(returnValues: boolean = false) {
        const lobbyRanks = this.deleteLobbyRanks(returnValues)
        const playerRanks = this.deletePlayerRanks(returnValues)
        if (returnValues) return {"Lobby":lobbyRanks,"Player":playerRanks}
    }
    /** 
     * Disables cache syncing. 
     * Warning: This can cause desynchronization if you attempt to modify 
     * the db values for custom ranks yourself and not through BloxdCodeTools native API.
     */
    static disablePeriodicSyncing() {
        if (globalThis.cacheSyncId === null) {
            api.log("Periodic syncing has already been disabled")
            return
        }
        clearInterval(globalThis.cacheSyncId)
        globalThis.cacheSyncId = null
    }
    /**
     * Enables cache syncing.
     * @param {number} [ms] - time in milliseconds for the sync interval
     */
    static enablePeriodicSyncing(ms: number = this.defaultSyncInterval) {
        if (globalThis.cacheSyncId !== null) {
            api.log("Periodic syncing has already been enabled")
            return
        }
        if (!Number.isSafeInteger(ms) || ms <= 0) {
            api.log("ms must be a positive integer.\nReverting to the default sync interval.\nYou may update the sync interval via BloxdCodeTools.updateSyncInterval")
            ms = this.defaultSyncInterval
        }
        globalThis.cacheSyncId = setInterval(syncInternalCaches, ms)
    }
    /** 
     * Updates cache syncing interval for ranks
     * @param {number} [ms] - time in milliseconds. Leave it blank to reset the interval (or re-enable it) to the default value of 120000ms (2min).
     **/
    static updateSyncInterval(ms: number = this.defaultSyncInterval) {
        if (!Number.isSafeInteger(ms) || ms <= 0) throw new BloxdCodeError("ms must be a positive integer")
        clearInterval(globalThis.cacheSyncId)
        globalThis.cacheSyncId = setInterval(syncInternalCaches, ms)
    }
    /**
     * Merges stale rank data.
     * To use this class method, hold the book containing the stale player or lobby rank data.
     * @param {string} bookType - The type of book (Player/Lobby) - case-insensitive 
     */
    static mergeStaleRanks(bookType: string) {
        const lower = bookType.toLowerCase()
        if (lower !== "player" && lower !== "lobby") throw new BloxdCodeError("bookType must be either Player or Lobby (case-insensitive)")
        const itemAttributes = api.getHeldItem(api.myId).attributes
        if (itemAttributes?.customDisplayName !== `${BloxdCodeTools.capitalize(lower)} Rank Data` 
            || typeof JSON.parse(itemAttributes?.customAttributes?.pages[0]) !== "object") throw new BloxdCodeError(`Please hold a book containing the stale ${lower} rank data`)
        if (lower === "lobby") {
            const ranks = JSON.parse(api.getLobbyDbValue("ranks") as string)
            api.setLobbyDbValue("ranks",JSON.stringify({...ranks,...JSON.parse(previousLobbyRanks as string)}))
            syncLobbyCache()
        } else {
            for (const playerId of JSON.parse(previousPlayerRanks as string)) {
                api.setPlayerDbValue(playerId,"rank",previousPlayerRankswithId[playerId])
            }
            syncPlayerCache()
        }
        api.log("Merged stale ranks")
    }
}