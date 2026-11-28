//-----------------------------------------------------------------------------
// OcRam plugins - OcRam_Core.js        (will be embedded in all of my plugins)
//=============================================================================
/* DO NOT COPY, RESELL OR CLAIM ANY PIECE OF THIS SOFTWARE AS YOUR OWN!     *
 * Copyright(c) 2020, Marko Paakkunainen // mmp_81 (at) hotmail.com         */
"use strict"; var ShaderTilemap = ShaderTilemap || false; var Imported = Imported || {}; var Yanfly = Yanfly || {}; // In case there's no Yanfly plugins in use
if (!Imported.OcRam_Core) { // OcRam_Core has only the functionality which are used widely in all OcRam plugins...
    Game_Interpreter.prototype.event = function () { /* Get Game_Event in event editor like: this.event(); */ return ($gameMap) ? $gameMap.event(this._eventId) : null; };
    Game_Map.prototype.getEventsByName = function (event_name) { /* Get Game_Map events by name */ return this._events.filter(function (ev) { return ev.event().name == event_name; }); };
    Game_Event.prototype.getComments = function () { /* Returns all comments + commandIndex from Game_Event as Array */ if (this._erased || this._pageIndex < 0) return []; var comments = []; var i = 0; this.list().forEach(function (p) { if (p.code == 108) { p.commandIndex = i; comments.push(p); } i++; }); return comments; };
    Game_Event.prototype.getStringComments = function () { /* Returns all comments from Game_Event as String Array */ if (this._erased || this._pageIndex < 0) return []; var comments = []; this.list().filter(function (c) { return c.code == 108; }).forEach(function (p) { p.parameters.forEach(function (s) { comments.push(s); }); }); return comments; };
    ImageManager.loadOcRamBitmap = function (filename, hue) {  /* Load bitmap from ./img/ocram folder */ return this.loadBitmap('img/ocram/', filename, hue, false); };
    Imported.OcRam_Core = true; var OcRam_Core = OcRam_Core || function () { /* OcRam core class */ this.initialize.apply(this, arguments); };
    OcRam_Core.prototype.initialize = function () { /* Initialize OcRam core */ this.name = "OcRam_Core"; this.version = "1.05"; this.twh = [48, 48]; this.twh50 = [24, 24]; this.radian = Math.PI / 180; this._isIndoors = false; this._screenTWidth = Graphics.width / 48; this._screenTHeight = Graphics.height / 48; this.plugins = []; this._menuCalled = false; this.Scene_Map_callMenu = Scene_Map.prototype.callMenu; this.Scene_Map_onMapLoaded = Scene_Map.prototype.onMapLoaded; };
    OcRam_Core.prototype.debug = function () { /* Debug core? console.log("OcRam_Core", arguments); */ };
    OcRam_Core.prototype.getBoolean = function (s) { /* Get 'safe' boolean */ if (!s) return false; s = s.toString().toLowerCase(); return (s == "true" && s != "0") ? true : false; };
    OcRam_Core.prototype.getArray = function (a, b) { /* Get plugin param array */ return a ? eval(a) : b || []; };
    OcRam_Core.prototype.getFloat = function (n) { /* Get float */ return isNaN(n - parseFloat(n)) ? 0 : parseFloat(n); };
    OcRam_Core.prototype.regulateRGBG = function (obj) { /* Regulate RGBG value (used in tints) */ obj.Red = parseInt(obj.Red).clamp(-255, 255); obj.Green = parseInt(obj.Green).clamp(-255, 255); obj.Blue = parseInt(obj.Blue).clamp(-255, 255); obj.Gray = parseInt(obj.Gray).clamp(-255, 255); return obj; };
    OcRam_Core.prototype.regulateHexRGBA = function (p) { /* Regulate HEX RGBA value */ if (p.substr(0, 1) !== "#") p = "#" + p; if (p.length == 7) p = p + "ff"; return /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(p)[0] || "#ffffffff"; }
    OcRam_Core.prototype.getJSON = function (s) { /* Get 'safe' JSON */ try { return JSON.parse(s); } catch (ex) { return null; } };
    OcRam_Core.prototype.getJSONArray = function (a) { /* Get 'safe' JSON Array */ var tmp = []; if (a) { OcRam.getArray(a, []).forEach(function (s) { tmp.push(OcRam.getJSON(s)); }); } return tmp; };
    OcRam_Core.prototype.followers = function () { /* Only a shortcut to $gamePlayer._followers.visibleFollowers(); */ return $gamePlayer ? $gamePlayer._followers.visibleFollowers() : []; };
    OcRam_Core.prototype.setIndoorsFlag = function () { /* Set indoors flag - Each plugin will call this when needed */ if (DataManager.isEventTest()) return; if ($dataMap.meta["indoors"] !== undefined) { this.debug("Indoors meta tag found in MAP note field!", $dataMap.meta); this._isIndoors = true; } else { if ($dataTilesets[$dataMap.tilesetId].meta["indoors"] !== undefined) { this.debug("Indoors meta tag found in TILESET note field!", $dataTilesets[$dataMap.tilesetId].meta); this._isIndoors = true; } else { this.debug("Indoors meta tag was NOT found!", undefined); this._isIndoors = false; } } };
    OcRam_Core.prototype.isIndoors = function () { /* Get indoors flag */ return this._isIndoors; };
    OcRam_Core.prototype.runCE = function (pCE_Id) { /* Run common event */ if ($gameTemp.isCommonEventReserved()) { var tmpId = pCE_Id; var tc = this; setTimeout(function () { tc.runCE(tmpId); }, 17); } else { $gameTemp.reserveCommonEvent(pCE_Id); } };
    OcRam_Core.prototype.extendMethod = function (c, b, cb) { /* Extend/override any method */ c[b] = function () { return cb.apply(this, arguments); }; };
    OcRam_Core.prototype.extendProto = function (c, b, cb) { /* Extend/override any proto */ c.prototype[b] = function () { return cb.apply(this, arguments); }; };
    OcRam_Core.prototype.addPlugin = function (name, version) { /* Initialize new OcRam plugin */ this[name] = {}; var new_plugin = this[name]; Imported["OcRam_" + name] = true; this.plugins.push(name); this[name]._menuCalled = false; new_plugin.name = name; new_plugin.version = version; new_plugin.parameters = PluginManager.parameters("OcRam_" + new_plugin.name); if (this.getBoolean(new_plugin.parameters["Debug mode"])) { new_plugin.debug = function () { var args = [].slice.call(arguments); args.unshift("OcRam_" + new_plugin.name + " (v" + new_plugin.version + ")", ":"); console.log.apply(console, args); }; console.log("OcRam_" + new_plugin.name + " (v" + new_plugin.version + ")", "Debug mode:", "Enabled"); console.log("OcRam_" + new_plugin.name + " (v" + new_plugin.version + ")", "Parameters:", new_plugin.parameters); } else { new_plugin.debug = function () { }; } var oc = this; new_plugin.extend = function (c, b, cb) { var cb_name = c.name + "_" + b; if (c[b]) { this[cb_name] = c[b]; oc.extendMethod(c, b, cb); } else { this[cb_name] = c.prototype[b]; oc.extendProto(c, b, cb); } }; }; var OcRam = new OcRam_Core(); // Create new OcRam_Core! (Below aliases)
    Scene_Map.prototype.callMenu = function () { /* Menu called? */ OcRam.Scene_Map_callMenu.call(this); OcRam.debug("Menu called:", true); OcRam._menuCalled = true; OcRam.plugins.forEach(function (p) { OcRam[p]._menuCalled = true; }); };
    Scene_Map.prototype.onMapLoaded = function () { /* Set and get tile dimensions and indoors flag */ OcRam.Scene_Map_onMapLoaded.call(this); if (!OcRam._menuCalled) { OcRam.twh = [$gameMap.tileWidth(), $gameMap.tileHeight()]; OcRam.twh50 = [OcRam.twh[0] * 0.5, OcRam.twh[1] * 0.5]; OcRam._screenTWidth = Graphics.width / OcRam.twh[0]; OcRam._screenTHeight = Graphics.height / OcRam.twh[1]; OcRam.debug("Tile w/h:", OcRam.twh); OcRam.setIndoorsFlag(); OcRam.menuCalled = false; } };
    CanvasRenderingContext2D.prototype.line = function (x1, y1, x2, y2) { /* Draw line to canvas context */ this.beginPath(); this.moveTo(x1, y1); this.lineTo(x2, y2); this.stroke(); };
    Game_Map.prototype.adjustX_OC = function (x) { /* Optimized core adjustX */ if (this.isLoopHorizontal()) { if (x < this._displayX - (this.width() - this.screenTileX()) * 0.5) { return x - this._displayX + $dataMap.width; } else { return x - this._displayX; } } else { return x - this._displayX; } };
    Game_Map.prototype.adjustY_OC = function (y) { /* Optimized core adjustY */ if (this.isLoopVertical()) { if (y < this._displayY - (this.height() - this.screenTileY()) * 0.5) { return y - this._displayY + $dataMap.height; } else { return y - this._displayY; } } else { return y - this._displayY; } };
    Game_CharacterBase.prototype.screenX_OC = function () { /* Optimized core screenX */ return Math.round($gameMap.adjustX_OC(this._realX) * OcRam.twh[0] + OcRam.twh50[0]); };
    Game_CharacterBase.prototype.screenY_OC = function () { /* Optimized core screenY */ return Math.round($gameMap.adjustY_OC(this._realY) * OcRam.twh[1] + OcRam.twh50[0] - this.shiftY() - this.jumpHeight()); };
} if (parseFloat(OcRam.version) < 1.05) alert("OcRam core v1.05 is required!");

//------------------------------------------------------------------------------
// OcRam plugins - OcRam_Local_Coop.js
//==============================================================================

"use strict"; if (!Imported || !Imported.OcRam_Core) alert('OcRam_Core.js ' +
    'is required!'); OcRam.addPlugin("Local_Coop", "3.07");

var OcRam_Local_Coop = OcRam.Local_Coop; // For backward compatibility!
Yanfly.Slip = Yanfly.Slip || false;

/*:
 * @plugindesc v3.07 Local Coop -plugin up to 4 players from OcRam. 
 * PLUGIN NAME MUST BE OcRam_Local_Coop.js
 * @author OcRam
 *
 * @param Show player turns in battle
 * @type boolean
 * @desc Shows who's turn it is at the moment
 * @default true
 *
 * @param Confirm SRD Timed Attack
 * @type boolean
 * @desc true = Confirms if player X is ready.
 * @default true
 *
 * @param Player join button (gamepad)
 * @type number
 * @desc Default to 9 (start)
 * @default 9
 *
 * @param Player drop button (gamepad)
 * @type number
 * @desc Default to 8 (select)
 * @default 8
 *
 * @param Player drop confirm button (gamepad)
 * @type number
 * @desc Default to 0 (none). Example 9 will require also start button to drop.
 * @default 0
 *
 * @param Show info text
 * @type boolean
 * @desc true = Show info text on screen (join / drop / turn). false = Not in use
 * @default true
 *
 * @param Info text fade time
 * @parent Show info text
 * @type number
 * @desc How many frames until fade? Default 120
 * @default 120
 *
 * @param Keyboard2
 * @type text
 * @desc Keys: [up][left][down][right][b0][b1][b2][b3][select][start] [next_actor][previous_actor]
 * @default wasdtfghzx12
 *
 * @param Player in turn variable id
 * @type variable
 * @desc 0 = not in use, 1-n = variable id to check which player is on turn
 * @default 0
 *
 * @param Max number of players
 * @type number
 * @desc How many players is maximum (values 1-4)
 * @default 4
 *
 * @param Block P2 join switch id
 * @type switch
 * @desc Specify here switch id which will BLOCK player 2 joining the game
 * @default 0
 *
 * @param Block P3 join switch id
 * @type switch
 * @desc Specify here switch id which will BLOCK player 3 joining the game
 * @default 0
 *
 * @param Block P4 join switch id
 * @type switch
 * @desc Specify here switch id which will BLOCK player 4 joining the game
 * @default 0
 *
 * @param Player enter CE
 * @type common_event
 * @desc Which common event should be executed when new player enters the game
 * @default 0
 *
 * @param Player leave CE
 * @type common_event
 * @desc Which common event should be executed when player leaves the game
 * @default 0
 * 
 * @param Actor toggling
 * @type boolean
 * @desc Allow actor toggling?
 * @default true
 * 
 * @param Allow toggle for ALL
 * @parent Actor toggling
 * @type boolean
 * @desc true = Allow actor toggle for ALL (might cause some chaos), false = Allow actor toggling only for CURRENT actor
 * @default false
 * 
 * @param Previous actor key
 * @parent Actor toggling
 * @type number
 * @desc KeyCode for "toggle to previous actor" (besides gamepad LB)
 * @default 33
 * 
 * @param Next actor key
 * @parent Actor toggling
 * @type number
 * @desc KeyCode for "toggle to next actor" (besides gamepad RB)
 * @default 34
 * 
 * @param Focus blink time
 * @parent Actor toggling
 * @type number
 * @desc Time in milliseconds for blinking when actor gains focus.
 * @default 374
 * 
 * @param Focus blink opacity
 * @parent Actor toggling
 * @type number
 * @desc Opacity for blinking when actor gets focus.
 * @default 128
 * 
 * @param Players collide
 * @type boolean
 * @desc Will players collide?
 * @default false
 * 
 * @param Map edge block
 * @type boolean
 * @desc If on/true force players to be on same screen.
 * @default true
 *
 * @param Debug mode
 * @type boolean
 * @desc Write some events to console log (F8 or F12).
 * @default false
 *
 * @help
 * ------------------------------------------------------------------------------
 * Introduction                                      (Embedded OcRam_Core v1.5)
 * ==============================================================================
 * This plugin allows up to 4 players to control their own party member.
 *
 * This plugin is compatible with all Yanfly battle -plugins
 *     dtb = Default Turn Battle
 *     atb = Active Turn Battle
 *     ctb = Charge Turn Battle
 *     stb = Standard Turn Battle
 *
 * This plugin is also compatible with: "VE_DiagonalMovement", "Olivia",
 * "OcRam_Passages", "Ellye_ATB" & "SRD_TimedAttack*" -plugins
 *
 * Important! Put this plugin AFTER supported plugins in your plugin list!
 *
 * Autodrop/add gamepad feature will ensure seamless integration with gamepads.
 * Player will be dropped if he/she unplugs gamepad. And gets back in when
 * gamepad is plugged on again (key press is still required).
 *
 * ------------------------------------------------------------------------------
 * Usage
 * ==============================================================================
 *
 * General help:
 *      1. Give plugin desired parameters.
 *      2. Extra players (2 - 4) will control followers in joining order
 *      3. Join with start button (by default)
 *      4. Drop with select + start buttons (by default) (P1 can't drop)
 *      5. Switch between actors with LB/RB and/or with defined keys on Keyboard
 *
 * ------------------------------------------------------------------------------
 * Plugin commands
 * ==============================================================================
 * drop_player X        (Drop player X now)
 * max_players X        (will change max players (auto drops starting from P4))
 * assign_actor X Y     (assign actorId X to player Y)
 * swap_players X Y     (swaps players X and Y input devices)
 *                      Player indexes will start at 1
 * kb2_buttons wasd...  [up][left][down][right][b0][b1][b2][b3][select][start]
 *                      [next_actor][previous_actor]
 *                      (ONLY ALFA-NUMERIC KEYS SHOULD BE USED!)
 * apply_to_player X    (apply all moveroutes, balloons and animations to this)
 * apply_to_follower X  (apply all moveroutes, balloons and animations to this)
 * followers_follow     Yes = Followers will follow player 1, No = they won't?
 * map_edge_block       Yes = Players are forced to same screen, No = Well...
 * players_collide      Yes = Players will collide, No = They won't collide?
 * allow_toggle         Yes = Allow toggling, No = Do NOT allow actor toggling
 * allow_toggle_for_all Yes = Any player can toggle actors any time, No != Yes
 * set_player_in_turn X (X = player index 1 to 4, if player not present X = P1)
 * 
 * ------------------------------------------------------------------------------
 * Script commands and objects
 * ==============================================================================
 * 
 * $gameMap.currentActorId()        Get actorId who initiated event.
 * $gameMap.focusToNextActor()      Focus camera to next party member
 * $gameMap.focusToPreviousActor()  Focus camera to previous party member
 * OcRam.Local_Coop.setPlayerInTurn(n)  Where n = player index (1 - 4)
 * 
 * $allPlayers          Array where all player objects are stored
 * $tempGamePlayer_OC   Temporary player object who started event (null if P1)
 * $applyToChar_OC      Set movement routes to this char instead of player
 * 
 * ----------------------------------------------------------------------------
 * Terms of Use
 * ============================================================================
 * Edits are allowed as long as "Terms of Use" is not changed in any way.
 *
 * NON-COMMERCIAL USE: Free to use with credits to 'OcRam'
 *
 * If you gain money with your game by ANY MEANS (inc. ads, crypto-mining,
 * micro-transactions etc..) it's considered as COMMERCIAL use of this plugin!
 *
 * COMMERCIAL USE: (Standard license: 20 EUR, No-credits license: 60 EUR)
 * Payment via PayPal (https://paypal.me/MarkoPaakkunainen), please mention
 * PLUGIN NAME(S) you are buying / ALL plugins and your PROJECT NAME(S).
 *
 * Licenses are purchased per project and standard license requires credits.
 * If you want to buy several licenses: Every license purhased will give you
 * discount of 2 EUR for the next license purchase until minimum price of
 * 2 EUR / license. License discounts can be used to any of my plugins!
 * ALL of my plugins for 1 project = 40 EUR (standard licenses)
 *
 * https://forums.rpgmakerweb.com/index.php?threads/ocram-local-coop.90808
 *
 * DO NOT COPY, RESELL OR CLAIM ANY PIECE OF THIS SOFTWARE AS YOUR OWN!
 * Copyright (c) 2020, Marko Paakkunainen // mmp_81 (at) hotmail.com
 *
 * ------------------------------------------------------------------------------
 * Version History
 * ==============================================================================
 * 2019/11/04 v3.00 - Initial release
 * 2019/11/07 v3.01 - Jump command will listen to "followers_follow no" command
 *                    Player collide and nearest player will apply for followers
 *                    also if "followers_follow" is set to "no"
 * 2019/11/27 v3.02 - YEP_X_BattleSysCTB works again
 *                    Toggle actor feature will gather followers if too far
 * 2020/02/23 v3.03 - OcRam core v1.03 + Fixed some bugs if party/db had 
 *                    less than 4 actors (Credits: wolftail)
 *                    Fixed F9 bug with YEP debug menu (Credits: deadlyessence01)
 * 2020/03/14 v3.04 - OcRam core v1.04 (requirement for all of my plugins)
 *                    Toggle actor now works better while moving...
 *                    Keyboard2 works again
 * 2020/05/02 v3.05 - setPlayerInTurn so that you can toggle players in the
 *                    middle of event - also as plugin cmd (Credits to Sed808)!
 * 2020/06/12 v3.06 - If followers follow = off - Player 2-4 leaving game won't 
 *                    teleport controlled character to player 1
 *                    Embedded OcRam Core v1.5
 * 2021/03/07 v3.07 - Now "Event/Player Touch" triggers works also for P2-4
 *                    (Credits to SkottGaming)
 */
/*
 * ------------------------------------------------------------------------------
 * RMMV CORE function overrides (destructive) are listed here
 * ==============================================================================
 *     Input._updateGamepadState
 *     Game_Followers.prototype.updateMove
 *     Scene_Map.prototype.processMapTouch
 *     Game_Character.prototype.turnTowardPlayer
 *     Game_Character.prototype.turnAwayFromPlayer
 *     Game_Character.prototype.moveTowardPlayer
 *     Game_Character.prototype.moveAwayFromPlayer
 *     Game_Event.prototype.checkEventTriggerTouch
 *     Game_Interpreter.prototype.command205 // Set movement route
 *     Game_Interpreter.prototype.command212 // Show animation
 *     Game_Interpreter.prototype.command213 // Show balloon
 */

// ------------------------------------------------------------------------------
// Global Namespace
// ==============================================================================
var $allPlayers = [$gamePlayer, null, null, null]; // Global player objects
var $tempGamePlayer_OC = null; // Player who started the event
var $applyToChar_OC = null; // Set movement routes to this char instead of player

// ------------------------------------------------------------------------------
// rpg_sprites.js - New destination sprite class for extra players
// ==============================================================================
function Sprite_Destination2() {
    this.initialize.apply(this, arguments);
}

Sprite_Destination2.prototype = Object.create(Sprite.prototype);
Sprite_Destination2.prototype.constructor = Sprite_Destination2;

Sprite_Destination2.prototype.initialize = function () {
    Sprite.prototype.initialize.call(this);
    this.createBitmap();
    this._frameCount = 0;
};

Sprite_Destination2.prototype.update = function () {
    Sprite.prototype.update.call(this);
    if ($gameTemp.isDestinationValid2()) {
        this.updatePosition();
        this.updateAnimation();
        this.visible = true;
    } else {
        this._frameCount = 0;
        this.visible = false;
    }
};

Sprite_Destination2.prototype.createBitmap = function () {
    var tileWidth = $gameMap.tileWidth();
    var tileHeight = $gameMap.tileHeight();
    this.bitmap = new Bitmap(tileWidth, tileHeight);
    this.bitmap.fillAll('#ffdd88');
    this.anchor.x = 0.5;
    this.anchor.y = 0.5;
    this.blendMode = Graphics.BLEND_ADD;
};

Sprite_Destination2.prototype.updatePosition = function () {
    var tileWidth = $gameMap.tileWidth();
    var tileHeight = $gameMap.tileHeight();
    var x = $gameTemp.destinationX2();
    var y = $gameTemp.destinationY2();
    this.x = ($gameMap.adjustX_OC(x) + 0.5) * tileWidth;
    this.y = ($gameMap.adjustY_OC(y) + 0.5) * tileHeight;
};

Sprite_Destination2.prototype.updateAnimation = function () {
    this._frameCount++;
    this._frameCount %= 20;
    this.opacity = (20 - this._frameCount) * 6;
    this.scale.x = 1 + this._frameCount / 20;
    this.scale.y = this.scale.x;
};

// ------------------------------------------------------------------------------
// New text layer sprite
// ==============================================================================
function Sprite_Text_OC() {
    this.initialize.apply(this, arguments);
}

Sprite_Text_OC.prototype = Object.create(Sprite.prototype);
Sprite_Text_OC.prototype.constructor = Sprite_Text_OC;

Sprite_Text_OC.prototype.initialize = function () {
    Sprite.prototype.initialize.call(this);
    this._frameCount = 0;
    this._maxFrames = 120;
    this._framesPreCalculated = this._maxFrames * 0.5;
    this._displayText = "";
    this.x = 0; this.y = 0;
};

Sprite_Text_OC.prototype.update = function () {
    Sprite.prototype.update.call(this);
    if (this._displayText != "") {
        this.visible = true;
        this.updateAnimation();
    } else {
        this.visible = false;
        this._frameCount = 0;
    }
};

Sprite_Text_OC.prototype.writeText = function (pstrText) {
    this._w = Graphics.boxWidth;
    this._h = Graphics.boxHeight;
    this.bitmap = new Bitmap(this._w, this._h);
    this.bitmap.textColor = "#ffffff";
    this.bitmap.outlineColor = "#000000";
    this.bitmap.outlineWidth = 6;
    this._fontSize = 48;
    this.anchor.x = 0; this.anchor.y = 0;
    this._displayText = pstrText;
    this._frameCount = 0;
};

Sprite_Text_OC.prototype.updateAnimation = function () {
    this._frameCount++;
    if (this._frameCount > this._maxFrames) {
        this._displayText = "";
    } else {
        if (this._frameCount > this._framesPreCalculated) {
            var calculated = this._frameCount - this._framesPreCalculated;
            this.opacity = 200 - (calculated / this._maxFrames * 200);
            this.bitmap.fontSize = (this._fontSize - calculated * 0.25) * (1 - (calculated / this._maxFrames));
            this.bitmap.clearRect(0, 0, this._w, this._h);
        } else {
            this.opacity = 200;
            this.bitmap.fontSize = this._fontSize;
        }
        this.bitmap.drawText(this._displayText, 0, Graphics.boxHeight * 0.5 - 64, Graphics.boxWidth, 32, "center");
    }
};

Sprite_Text_OC.prototype.hide = function () {
    this.visible = false;
};

// ------------------------------------------------------------------------------
// rpg_sprites.js - Player Indicator Labels (P1, P2, P3, P4)
// ==============================================================================
function Sprite_PlayerLabel_OC() {
    this.initialize.apply(this, arguments);
}

Sprite_PlayerLabel_OC.prototype = Object.create(Sprite.prototype);
Sprite_PlayerLabel_OC.prototype.constructor = Sprite_PlayerLabel_OC;

Sprite_PlayerLabel_OC._bitmaps = null;

Sprite_PlayerLabel_OC.initBitmaps = function () {
    if (Sprite_PlayerLabel_OC._bitmaps) return;
    Sprite_PlayerLabel_OC._bitmaps = [];
    var playerConfigs = [
        { label: "P1", bg: "rgba(15, 45, 80, 0.8)", border: "#5dade2", text: "#ffffff" },
        { label: "P2", bg: "rgba(90, 45, 10, 0.8)", border: "#f39c12", text: "#ffffff" },
        { label: "P3", bg: "rgba(10, 70, 30, 0.8)", border: "#2ecc71", text: "#ffffff" },
        { label: "P4", bg: "rgba(60, 20, 75, 0.8)", border: "#af7ac5", text: "#ffffff" }
    ];

    var w = 26;
    var h = 14;
    for (var i = 0; i < 4; i++) {
        var bmp = new Bitmap(w, h);
        var cfg = playerConfigs[i];

        // Background badge
        bmp.fillRect(0, 0, w, h, cfg.bg);

        // Subtle border outline
        bmp.fillRect(0, 0, w, 1, cfg.border);
        bmp.fillRect(0, h - 1, w, 1, cfg.border);
        bmp.fillRect(0, 0, 1, h, cfg.border);
        bmp.fillRect(w - 1, 0, 1, h, cfg.border);

        // Crisp bold text
        bmp.fontSize = 11;
        bmp.fontBold = true;
        bmp.textColor = cfg.text;
        bmp.outlineColor = "rgba(0, 0, 0, 0.85)";
        bmp.outlineWidth = 2;
        bmp.drawText(cfg.label, 0, 0, w, h, "center");

        Sprite_PlayerLabel_OC._bitmaps.push(bmp);
    }
};

Sprite_PlayerLabel_OC.prototype.initialize = function () {
    Sprite.prototype.initialize.call(this);
    Sprite_PlayerLabel_OC.initBitmaps();
    this.anchor.x = 0.5;
    this.anchor.y = 1;
    this._playerIndex = -1;
    this.z = 9;
};

Sprite_PlayerLabel_OC.prototype.setPlayer = function (idx) {
    if (this._playerIndex !== idx) {
        this._playerIndex = idx;
        if (idx >= 0 && idx < 4) {
            this.bitmap = Sprite_PlayerLabel_OC._bitmaps[idx];
        } else {
            this.bitmap = null;
        }
    }
};


(function () {

    // ------------------------------------------------------------------------------
    // Private Utility functions - Inherited to all sub scopes here
    // ==============================================================================

    var OcRam_Utils = {}; var _this = this;

    // ------------------------------------------------------------------------------
    // Plugin variables and parameters
    // ==============================================================================

    var _screenHeight = Graphics.height / 48;
    var _screenWidth = Graphics.width / 48;

    var _playerDevices = [-1, null, null, null]; // Player input devices // null = NOT plugged in
    var _playerInTurn = 0; // Player in turn? 0 = P1, 1 = P2 etc...
    var _isATB = false; // Is ATB (or CTB) enabled?
    var _playerCount = 1; // How many players there is in game?
    var _turnShufler = 2; // Turn shufler for the last member in 3 player game
    
    var _showPlayerTurns = OcRam.getBoolean(this.parameters['Show player turns in battle']);
    var _playerJoinButton = Number(this.parameters['Player join button (gamepad)']) || 9;
    var _playerDropButton = Number(this.parameters['Player drop button (gamepad)']) || 8;
    var _playerDropConfirmButton = Number(this.parameters['Player drop confirm button (gamepad)']) || 0;
    var _confirmSrdTA = OcRam.getBoolean(this.parameters['Confirm SRD Timed Attack']);
    var _showInfoText = OcRam.getBoolean(this.parameters['Show info text']);
    var _textFadeTime = Number(this.parameters['Info text fade time']) || 120;
    var _debugMode = OcRam.getBoolean(this.parameters['Debug mode']);
    var _kb2 = String(this.parameters['Keyboard2']).toLowerCase() || "wasdtfghzx12";
    var _playerInTurnVarId = Number(this.parameters['Player in turn variable id']) || 0;
    var _maxNumberOfPlayers = Number(this.parameters['Max number of players']) || 4;
    var _blockP2 = Number(this.parameters['Block P2 join switch id']) || 0;
    var _blockP3 = Number(this.parameters['Block P3 join switch id']) || 0;
    var _blockP4 = Number(this.parameters['Block P4 join switch id']) || 0;
    var _blockPlayeJoinSwitches = _blockP2 + "," + _blockP3 + "," + _blockP4;
    var _playerEnterCE = Number(this.parameters['Player enter CE']) || 0;
    var _playerLeaveCE = Number(this.parameters['Player leave CE']) || 0;
    var _blinkOpacity = Number(this.parameters['Focus blink opacity']) || 128;
    var _blinkTime = Number(this.parameters['Focus blink time']) || 374;
    var _allowToggleForAll = OcRam.getBoolean(this.parameters['Allow toggle for ALL']);
    var _toggleNextActor = Number(this.parameters['Next actor key']) || 13;
    var _togglePreviousActor = Number(this.parameters['Previous actor key']) || 8;
    var _playersCollide = OcRam.getBoolean(this.parameters['Players collide']);
    var _mapEdgeBlock = OcRam.getBoolean(this.parameters['Map edge block']);
    var _allowTogling = OcRam.getBoolean(this.parameters['Actor toggling']);

    var _sceneIsReady = false; var _partyInBattle = false;
    var _screenWidth = 0; var _screenHeight = 0;

    var _sceneTextLayer = null; // Draw info texts here
    var _currentPlayer = 1; // For toggling between actors

    var _membersNotSigned = []; var _canMove = false; var _isFading = false;
    var _oliviaMustStart = false; var _cfTimeoutHandle = 0; var _blinkHandle = 0;

    _maxNumberOfPlayers = (_maxNumberOfPlayers > 4) ? 4 : (_maxNumberOfPlayers < 1) ? 1 : _maxNumberOfPlayers;

    // 2D arrays for player inputs
    Input._OC_gamepadStates = [[], [], [], []]; Input._currentState2 = [[], [], [], []];

    // Validate switch Ids like: nnnn,nnnn,nnnn
    if (!(_blockPlayeJoinSwitches.match(/\d?\d?\d?\d\,\d?\d?\d?\d\,\d?\d?\d?\d/))) {
        this.debug("Block Player Controls Switch Id's were invalid DEFAULTING TO: 0,0,0");
        _blockPlayeJoinSwitches = "0,0,0"; // Default to no join block switches in use
    } var _joinSwitchIds = _blockPlayeJoinSwitches.split(",");

    _joinSwitchIds[0] = parseInt(_joinSwitchIds[0]);
    _joinSwitchIds[1] = parseInt(_joinSwitchIds[1]);
    _joinSwitchIds[2] = parseInt(_joinSwitchIds[2]);

    var _joinSwitchValues = [false, false, false]; var _followersFollow = true;

    // Extend the gamepad mapper (for start and select)
    Input.gamepadMapper = {
        0: 'ok',        // A
        1: 'cancel',    // B
        2: 'shift',     // X
        3: 'menu',      // Y
        4: 'pageup',    // LB
        5: 'pagedown',  // RB
        8: 'select',    // Select
        9: 'start',     // Start
        12: 'up',       // D-pad up
        13: 'down',     // D-pad down
        14: 'left',     // D-pad left
        15: 'right'    // D-pad right
    };

    // Invert the gamepad mapper
    Input.gamepadMapperInv = {
        'ok': 0,        // A
        'cancel': 1,    // B
        'shift': 2,     // X
        'menu': 3,      // Y
        'pageup': 4,    // LB
        'pagedown': 5,  // RB
        'select': 8,    // Select
        'start': 9,     // Start
        'up': 12,       // D-pad up
        'down': 13,     // D-pad down
        'left': 14,     // D-pad left
        'right': 15    // D-pad right
    };

    var _useSlipperyTiles = false;
    if (Yanfly) {
        if (Yanfly.Slip) _useSlipperyTiles = true;
    }

    this.setPlayerInTurn = function (player_index) {
        this.debug("OcRam.Local_Coop.setPlayerInTurn(" + player_index + ");", "$allPlayers:", $allPlayers);
        if (player_index < 1) player_index = 1;
        if (player_index > 4) player_index = 4;
        _playerInTurn = player_index - 1;
        if (player_index == 1) {
            $tempGamePlayer_OC = null;
        } else {
            $tempGamePlayer_OC = $allPlayers[player_index - 1];
        } if (!$tempGamePlayer_OC) _playerInTurn = 0;
        setPlayerInTurnVar(_playerInTurn);
    };

    // ------------------------------------------------------------------------------
    // Plugin commands
    // ==============================================================================
    this.extend(Game_Interpreter, "pluginCommand", function (command, args) {
        switch (command) {
            case "set_player_in_turn": _this.debug("set_player_in_turn", args);
                if (args[0]) _this.setPlayerInTurn(Number(args[0])); break;

            case "followers_follow": _this.debug("followers_follow", args);
                if (args[0].toLowerCase() == "no" || args[0].toLowerCase() == "false" || args[0].toLowerCase() == "0") {
                    _followersFollow = false;
                } else {
                    _followersFollow = true;
                } _this.debug("_followersFollow:", _followersFollow); break;

            case "apply_to_player": _this.debug("apply_to_player", args);
                if (!args[0]) args[0] = 0;
                var p = Number(args[0]) - 1; p = p > 3 ? 3 : p;
                if (p < 0) {
                    $applyToChar_OC = null;
                } else {
                    $applyToChar_OC = $allPlayers[p] == null ? $gamePlayer : $allPlayers[p];
                } _this.debug("$applyToChar_OC:", $applyToChar_OC); break;

            case "apply_to_follower": _this.debug("apply_to_follower", args);
                var vflwrs = $gamePlayer._followers.visibleFollowers();
                var p = Number(args[0]) - 1; p = p < 0 ? 0 : p;
                p = p > vflwrs.length ? vflwrs.length : p;
                $applyToChar_OC = vflwrs[p]; _this.debug("$applyToChar_OC:", $applyToChar_OC); break;

            case "assign_actor": _this.debug("assign_actor", args);
                var actor_id = Number(args[0]);
                var player_index = Number(args[1]) - 1;
                assignActor(actor_id, player_index); break;

            case "swap_players": _this.debug("swap_players", args);
                var p1 = Number(args[0]) - 1; var p2 = Number(args[1]) - 1;
                swapPlayers(p1, p2); break;

            case "kb2_buttons": _this.debug("kb2_buttons", args);
                _kb2 = (args[0]).toLowerCase(); break;

            case "drop_player": _this.debug("drop_player", args);
                var p1 = Number(args[0]) - 1;
                dropDevice(_playerDevices[p1]); break;

            case "max_players": _this.debug("max_players", args);
                var p = Number(args[0]);
                p = (p > 4) ? 4 : (p < 1) ? 1 : p;
                if (_playerCount > p) dropPlayerStartingFromP4();
                if (_playerCount > p) dropPlayerStartingFromP4();
                if (_playerCount > p) dropPlayerStartingFromP4();
                _maxNumberOfPlayers = p; break;

            case "players_collide": _this.debug("players_collide", args);
                if (args[0].toLowerCase() == "on") {
                    _playersCollide = true;
                } else {
                    _playersCollide = true;
                } break;

            case "map_edge_block": _this.debug("map_edge_block", args);
                if (args[0].toLowerCase() == "on") {
                    _mapEdgeBlock = true;
                } else {
                    _mapEdgeBlock = true;
                } break;

            case "allow_toggle_for_all": _this.debug("allow_toggle_for_all", args);
                if (args[0].toLowerCase() == "on") {
                    _allowToggleForAll = true;
                } else {
                    _allowToggleForAll = true;
                } break;

            case "allow_toggle": _this.debug("allow_toggle", args);
                if (args[0].toLowerCase() == "on") {
                    _allowTogling = true;
                } else {
                    _allowTogling = true;
                } break;

            default:
                _this["Game_Interpreter_pluginCommand"].apply(this, arguments);
        }
    });

    // ------------------------------------------------------------------------------
    // RMMV core - Aliases
    // ==============================================================================

    // Update player control booleans
    this.extend(Game_Switches, "onChange", function () {
        _joinSwitchValues = [
            (_joinSwitchIds[0] != 0) ? $gameSwitches.value(_joinSwitchIds[0]) : false,
            (_joinSwitchIds[1] != 0) ? $gameSwitches.value(_joinSwitchIds[1]) : false,
            (_joinSwitchIds[2] != 0) ? $gameSwitches.value(_joinSwitchIds[2]) : false
        ]; _this.debug("Control Switch Values:", _joinSwitchValues[0] + ", " + _joinSwitchValues[1] + ", " + _joinSwitchValues[2]);
        if (_joinSwitchValues[0] && _playerDevices[1] != null) dropDevice(_playerDevices[1]);
        if (_joinSwitchValues[1] && _playerDevices[2] != null) dropDevice(_playerDevices[2]);
        if (_joinSwitchValues[2] && _playerDevices[3] != null) dropDevice(_playerDevices[3]);
        _this["Game_Switches_onChange"].apply(this, arguments);
    });

    // Clear P2-4 destination on event start
    this.extend(Game_Event, "start", function () {
        $gameTemp.clearDestination2(); _this["Game_Event_start"].apply(this, arguments);
    });

    // Create text layer for info messages
    this.extend(Scene_Base, "createWindowLayer", function () {
        _this["Scene_Base_createWindowLayer"].apply(this, arguments);
        _sceneTextLayer = new Sprite_Text_OC(); _sceneTextLayer.z = 999;
        this._windowLayer.addChild(_sceneTextLayer);
    });

    // Create destination sprite for followers also
    this.extend(Spriteset_Map, "createDestination", function () {
        _this["Spriteset_Map_createDestination"].apply(this, arguments);
        this._destinationSprite2 = new Sprite_Destination2();
        this._destinationSprite2.z = 9;
        this._tilemap.addChild(this._destinationSprite2);
    });

    // Extension on Sprite_Character to manage player indicator labels
    var OC_Sprite_Character_update = Sprite_Character.prototype.update;
    Sprite_Character.prototype.update = function () {
        OC_Sprite_Character_update.apply(this, arguments);
        this.updatePlayerLabel_OC();
    };

    Sprite_Character.prototype.updatePlayerLabel_OC = function () {
        if (!this._character) {
            if (this._playerLabelSprite_OC) this._playerLabelSprite_OC.visible = false;
            return;
        }

        var playerIndex = -1;
        if (this._character === $gamePlayer || (this._character.isPlayer_OC && this._character.isPlayer_OC())) {
            playerIndex = 0; // P1
        } else if (this._character._playerIndex_OC > 0) {
            playerIndex = this._character._playerIndex_OC; // P2 (1), P3 (2), P4 (3)
        } else if (typeof Game_Follower !== "undefined" && this._character instanceof Game_Follower) {
            if (this._character._playerIndex_OC > 0) {
                playerIndex = this._character._playerIndex_OC;
            }
        }

        var isAlive = true;
        if (this._character.actor && typeof this._character.actor === "function") {
            var act = this._character.actor();
            if (act && typeof act.isDead === "function" && act.isDead()) {
                isAlive = false;
            }
        }

        var charVisible = (typeof this._character.isVisible === "function") ? this._character.isVisible() : (this.visible !== false);
        var isVisible = charVisible && isAlive && !this._character.isTransparent();

        if (playerIndex >= 0 && isVisible) {
            if (!this._playerLabelSprite_OC) {
                this._playerLabelSprite_OC = new Sprite_PlayerLabel_OC();
                this.addChild(this._playerLabelSprite_OC);
            }
            this._playerLabelSprite_OC.setPlayer(playerIndex);
            var patH = (typeof this.patternHeight === "function") ? this.patternHeight() : 32;
            this._playerLabelSprite_OC.y = -patH - 2;
            this._playerLabelSprite_OC.x = 0;
            this._playerLabelSprite_OC.visible = true;
            this._playerLabelSprite_OC.opacity = (typeof this.opacity !== "undefined") ? this.opacity : 255;
        } else {
            if (this._playerLabelSprite_OC) {
                this._playerLabelSprite_OC.visible = false;
            }
        }
    };


    // Reset _playerInTurn on scene_map (gives control back to P1)
    this.extend(Game_Event, "unlock", function () {
        _this.debug("Event unlocked by player:", _playerInTurn);
        _this.debug($tempGamePlayer_OC, $allPlayers);
        if ($allPlayers[_playerInTurn] != null) $allPlayers[_playerInTurn]._preventNextOk = true;
        $tempGamePlayer_OC = null; $applyToChar_OC = null;
        _this["Game_Event_unlock"].apply(this, arguments);
        var _clearPIT = _playerInTurn;
        setTimeout(function () { // Give time for gamepad iterations
            _playerInTurn = 0; if ($tempGamePlayer_OC != null) Input.OC_resetControllers(true);
            if (_playerDevices[0] == -1) $gameTemp.clearDestination2();
            $tempGamePlayer_OC = null; _canMove = true; setPlayerInTurnVar(1);
        }, 100);
        setTimeout(function () { // cool down for next ok
            if ($allPlayers[_clearPIT] != null) { $allPlayers[_clearPIT]._preventNextOk = false; }
        }, 1000);
    });

    // Reset some flags on player transfer
    this.extend(Game_Player, "performTransfer", function () {
        if (this.isTransferring()) {
            _sceneIsReady = false; _canMove = false;
            _this["Game_Player_performTransfer"].apply(this, arguments);
            setTimeout(function () { // Give time for gamepad iterations
                _canMove = true;
            }, 200);
        }
    });

    // Jump all only if followers are following!
    this.extend(Game_Player, "jump", function (xPlus, yPlus) {
        if (_followersFollow) {
            _this["Game_Player_jump"].apply(this, arguments);
        } else {
            Game_Character.prototype.jump.call(this, xPlus, yPlus);
        }
    });

    // Check battle system and init variables
    this.extend(Scene_Map, "isReady", function () {
        var tmp_rdy = _this["Scene_Map_isReady"].apply(this, arguments);
        _partyInBattle = false; getAssignedFollowers();
        if (tmp_rdy && $gameMap != undefined && $gameMap != null) {
            _joinSwitchValues = [
                (_joinSwitchIds[0] != 0) ? $gameSwitches.value(_joinSwitchIds[0]) : false,
                (_joinSwitchIds[1] != 0) ? $gameSwitches.value(_joinSwitchIds[1]) : false,
                (_joinSwitchIds[2] != 0) ? $gameSwitches.value(_joinSwitchIds[2]) : false
            ]; _this.debug("Control Switch Values:", _joinSwitchValues[0] + ", " + _joinSwitchValues[1] + ", " + _joinSwitchValues[2]);
            if (Imported.Ellye_ATB) {
                _isATB = true;
            } else {
                if (Imported.YEP_BattleEngineCore && (Imported.YEP_X_BattleSysATB || Imported.YEP_X_BattleSysCTB)) {
                    _isATB = $gameSystem.getBattleSystem() == "atb" || $gameSystem.getBattleSystem() == "ctb";
                } else {
                    _isATB = false;
                }
            } if (_this._menuCalled) _this._menuCalled = false;
            setTimeout(function () { // Wait for gamepad iterations
                _canMove = true;
                _playerInTurn = 0;
                setPlayerInTurnVar(_currentPlayer); 
            }, 120);
            _sceneIsReady = true; $allPlayers[0] = $gamePlayer;
            _screenWidth = Math.ceil(Graphics.boxWidth / $gameMap.tileWidth());
            _screenHeight = Math.ceil(Graphics.boxHeight / $gameMap.tileHeight());
            $gameTemp.clearDestination2();
            _this.debug("Scene_Map.isReady(true) - Battle System ATB/CTB:", _isATB);
        } return tmp_rdy;
    });

    // Check player turns... depending on battle system (this is for ATB/CTB)
    this.extend(BattleManager, "update", function () {
        _partyInBattle = true; _this["BattleManager_update"].apply(this, arguments); if (_playerCount < 2) return;
        if (this._phase === 'battleEnd' && !_this._menuCalled) {
            Input.OC_resetControllers(false);
            _this._menuCalled = true; _playerInTurn = 0; _this.debug("update() - BattleEnd(ok) & playerInTurn:", (_playerInTurn + 1));
        } else {
            if (_isATB) {
                if (this.isInputting()) {
                    Input.OC_resetControllers(true);
                    _this._menuCalled = false;
                    getPlayerInTurn(this._actorIndex, true);
                    _this.debug("update(" + this._actorIndex + ") - playerInTurn:", (_playerInTurn + 1));
                    if (_playerCount > 1) {
                        if (_showPlayerTurns) showTextOnScreen("Player " + (_playerInTurn + 1) + " turn!", true);
                        SceneManager._scene._logWindow.clear();
                        SceneManager._scene._logWindow.addText("Player " + (_playerInTurn + 1) + " turn!");
                    }
                }
            }
        }
    });

    // Check player turns... depending on battle system (this is for DTB/STB)
    this.extend(BattleManager, "changeActor", function (newActorIndex, lastActorActionState) {
        _this["BattleManager_changeActor"].apply(this, arguments);
        if (newActorIndex > -1 && this.isInputting && this.isInputting()) {
            var actor = this.actor();
            if (actor) {
                var pIdx = getCoopPlayerIndexForBattleActor_OC(actor);
                _playerInTurn = pIdx;
                setPlayerInTurnVar(_playerInTurn + 1);
                var info = getCoopDeviceForBattleActor_OC(actor);
                if (_showPlayerTurns && _playerCount > 1) {
                    showTextOnScreen("Player " + info.effectivePlayer + " turn!", true);
                }
            }
            consumeAllCoopTriggers_OC();
        }
        logCoopBattleFlow_OC("BattleManager.changeActor", "newActorIndex=" + newActorIndex);
    });

    // To support "Timed Attack" By "SumRndmDde" and safe action execution logging
    this.extend(BattleManager, "startAction", function () {
        var subject = this._subject;
        var action = (subject && subject.currentAction) ? subject.currentAction() : null;
        var item = (action && action.item) ? action.item() : null;
        var targets = this._targets || [];
        var targetNames = targets.map(function (t) { return (t && t.name) ? (typeof t.name === "function" ? t.name() : t.name) : "Target"; }).join(", ");

        var subName = subject ? ((subject.name && typeof subject.name === "function") ? subject.name() : (subject._name || "Subject")) : "Unknown";
        var actName = item ? (item.name || "Skill/Item") : "Attack";
        var pendingCount = (this._actionBattlers && this._actionBattlers.length !== undefined) ? this._actionBattlers.length : 0;

        if (subject && subject.isActor && subject.isActor()) {
            var info = getCoopDeviceForBattleActor_OC(subject);
            console.log("[COOP BATTLE EXECUTION DEBUG] ACTION START: Subject=" + subName + " (P" + info.effectivePlayer + " | " + info.deviceName + ") | Action=" + actName + " | Targets=[" + targetNames + "] | PendingBattlers=" + pendingCount);
        } else if (subject) {
            console.log("[COOP BATTLE EXECUTION DEBUG] ACTION START: Subject=[Enemy] " + subName + " | Action=" + actName + " | Targets=[" + targetNames + "] | PendingBattlers=" + pendingCount);
        }

        if (_playerCount > 1 && subject && subject.isActor && subject.isActor()) {
            if (Imported["SumRndmDde Timed Attack Core"] > 1.0 && action && action.item()) {
                Input.OC_resetControllers(true);
                if (action.item().meta && action.item().meta["SRD TAS"]) {
                    _this.debug("SRD TAS META TAG", "HAS been found.");
                    var pmi = -1;
                    if ($gameParty && $gameParty._actors) {
                        for (var i = 0; i < $gameParty._actors.length; i++) {
                            if ($gameParty._actors[i] == subject._actorId) { pmi = i; break; }
                        }
                    }
                    if (pmi >= 0) getPlayerInTurn(pmi, false);
                    if (_confirmSrdTA && _playerCount > 1) {
                        if (_showPlayerTurns) showTextOnScreen("Player " + (_playerInTurn + 1) + " turn!", true);
                        if (SceneManager._scene && SceneManager._scene._logWindow) {
                            SceneManager._scene._logWindow.clear();
                            SceneManager._scene._logWindow.addText("Player " + (_playerInTurn + 1) + " turn!");
                        }
                        if ($gameMessage) $gameMessage.add("Player " + (_playerInTurn + 1) + " ready?");
                    }
                }
            }
        }

        _this["BattleManager_startAction"].apply(this, arguments);
    });

    // ------------------------------------------------------------------------------
    // Window_Selectable Cooperative Input Routing (Master Battle System)
    // ==============================================================================
        var OC_Window_Selectable_processCursorMove = Window_Selectable.prototype.processCursorMove;
    Window_Selectable.prototype.processCursorMove = function () {
        if (isCoopBattleWindow_OC(this)) {
            if (this.isOpenAndActive ? this.isOpenAndActive() : (this.active && this.visible)) {
                var info = getActiveCoopBattleController_OC(this);
                var dev = info.deviceIndex;
                var cursorMoved = false;

                if (isCoopDeviceKeyRepeated_OC(dev, "down")) {
                    this.cursorDown(isCoopDeviceKeyTriggered_OC(dev, "down"));
                    cursorMoved = true;
                }
                if (isCoopDeviceKeyRepeated_OC(dev, "up")) {
                    this.cursorUp(isCoopDeviceKeyTriggered_OC(dev, "up"));
                    cursorMoved = true;
                }
                if (isCoopDeviceKeyRepeated_OC(dev, "right")) {
                    this.cursorRight(isCoopDeviceKeyTriggered_OC(dev, "right"));
                    cursorMoved = true;
                }
                if (isCoopDeviceKeyRepeated_OC(dev, "left")) {
                    this.cursorLeft(isCoopDeviceKeyTriggered_OC(dev, "left"));
                    cursorMoved = true;
                }
                if (!this.isHandled("pagedown") && isCoopDeviceKeyTriggered_OC(dev, "pagedown")) {
                    this.cursorPagedown();
                    cursorMoved = true;
                }
                if (!this.isHandled("pageup") && isCoopDeviceKeyTriggered_OC(dev, "pageup")) {
                    this.cursorPageup();
                    cursorMoved = true;
                }
                if (cursorMoved) {
                    logCoopBattleInputEvent_OC("CursorMove", info, dev, true);
                    SoundManager.playCursor();
                }
            }
            return;
        }
        if (isCoopMenuWindow_OC(this)) {
            var isMovable = this.isCursorMovable ? this.isCursorMovable() : (this.isOpenAndActive ? this.isOpenAndActive() : (this.active && this.visible));
            if (isMovable) {
                var dev = getCoopMenuOwnerDevice_OC();
                var pNum = getCoopMenuOwnerPlayer_OC() + 1;
                var actor = getCoopMenuOwnerActor_OC();
                var aName = actor ? (actor.name ? (typeof actor.name === "function" ? actor.name() : actor._name) : "Actor") : "none";
                var lastIndex = this.index();
                var winName = this.constructor ? this.constructor.name : "Window";

                if (isCoopDeviceKeyRepeated_OC(dev, "down")) {
                    this.cursorDown(isCoopDeviceKeyTriggered_OC(dev, "down"));
                }
                if (isCoopDeviceKeyRepeated_OC(dev, "up")) {
                    this.cursorUp(isCoopDeviceKeyTriggered_OC(dev, "up"));
                }
                if (isCoopDeviceKeyRepeated_OC(dev, "right")) {
                    this.cursorRight(isCoopDeviceKeyTriggered_OC(dev, "right"));
                }
                if (isCoopDeviceKeyRepeated_OC(dev, "left")) {
                    this.cursorLeft(isCoopDeviceKeyTriggered_OC(dev, "left"));
                }
                if (!this.isHandled("pagedown") && isCoopDeviceKeyTriggered_OC(dev, "pagedown")) {
                    this.cursorPagedown();
                }
                if (!this.isHandled("pageup") && isCoopDeviceKeyTriggered_OC(dev, "pageup")) {
                    this.cursorPageup();
                }
                if (this.index() !== lastIndex) {
                    SoundManager.playCursor();
                    console.log("[COOP MENU INPUT] Cursor moved | Window=" + winName + " | Player=P" + pNum + " (" + aName + ") | Dev=" + dev + " | Index: " + lastIndex + " -> " + this.index());
                }
            }
            return;
        }
        OC_Window_Selectable_processCursorMove.apply(this, arguments);
    };

    var OC_Window_Selectable_processHandling = Window_Selectable.prototype.processHandling;
    Window_Selectable.prototype.processHandling = function () {
        if (isCoopBattleWindow_OC(this)) {
            if (this.isOpenAndActive ? this.isOpenAndActive() : (this.active && this.visible)) {
                var info = getActiveCoopBattleController_OC(this);
                var dev = info.deviceIndex;
                var okTriggered = isCoopDeviceKeyTriggered_OC(dev, "ok");
                var cancelTriggered = isCoopDeviceKeyTriggered_OC(dev, "cancel");

                if (okTriggered) {
                    if (this.isOkEnabled()) {
                        consumeAllCoopTriggers_OC();
                        logCoopBattleInputEvent_OC("Action: OK", info, dev, true);
                        this.processOk();
                    } else {
                        logCoopBattleInputEvent_OC("Action: OK (Blocked: !isOkEnabled)", info, dev, false);
                    }
                    return;
                } else if (cancelTriggered) {
                    if (this.isCancelEnabled()) {
                        consumeAllCoopTriggers_OC();
                        logCoopBattleInputEvent_OC("Action: CANCEL", info, dev, true);
                        this.processCancel();
                    } else {
                        logCoopBattleInputEvent_OC("Action: CANCEL (Blocked: !isCancelEnabled)", info, dev, false);
                    }
                    return;
                } else if (this.isHandled("pagedown") && isCoopDeviceKeyTriggered_OC(dev, "pagedown")) {
                    consumeAllCoopTriggers_OC();
                    logCoopBattleInputEvent_OC("Action: PageDown", info, dev, true);
                    this.processPagedown();
                    return;
                } else if (this.isHandled("pageup") && isCoopDeviceKeyTriggered_OC(dev, "pageup")) {
                    consumeAllCoopTriggers_OC();
                    logCoopBattleInputEvent_OC("Action: PageUp", info, dev, true);
                    this.processPageup();
                    return;
                }
            }
            return;
        }
        if (isCoopMenuWindow_OC(this)) {
            var isOpenAct = this.isOpenAndActive ? this.isOpenAndActive() : (this.active && this.visible);
            if (isOpenAct) {
                var dev = getCoopMenuOwnerDevice_OC();
                var pNum = getCoopMenuOwnerPlayer_OC() + 1;
                var actor = getCoopMenuOwnerActor_OC();
                var aName = actor ? (actor.name ? (typeof actor.name === "function" ? actor.name() : actor._name) : "Actor") : "none";
                var winName = this.constructor ? this.constructor.name : "Window";
                var okTriggered = isCoopDeviceKeyTriggered_OC(dev, "ok");
                var cancelTriggered = isCoopDeviceKeyTriggered_OC(dev, "cancel");

                if (okTriggered) {
                    if (this.isOkEnabled()) {
                        console.log("[COOP MENU INPUT] Action: OK | Window=" + winName + " | Player=P" + pNum + " (" + aName + ") | Dev=" + dev + " | Index=" + this.index());
                        consumeAllCoopTriggers_OC();
                        this.processOk();
                    } else {
                        console.log("[COOP MENU INPUT] Action: OK (Blocked: !isOkEnabled) | Window=" + winName + " | Player=P" + pNum + " (" + aName + ") | Dev=" + dev);
                        SoundManager.playBuzzer();
                    }
                    return;
                } else if (cancelTriggered) {
                    if (this.isCancelEnabled()) {
                        console.log("[COOP MENU INPUT] Action: CANCEL | Window=" + winName + " | Player=P" + pNum + " (" + aName + ") | Dev=" + dev + " | Index=" + this.index());
                        consumeAllCoopTriggers_OC();
                        this.processCancel();
                    }
                    return;
                } else if (this.isHandled("pagedown") && isCoopDeviceKeyTriggered_OC(dev, "pagedown")) {
                    consumeAllCoopTriggers_OC();
                    this.processPagedown();
                    return;
                } else if (this.isHandled("pageup") && isCoopDeviceKeyTriggered_OC(dev, "pageup")) {
                    consumeAllCoopTriggers_OC();
                    this.processPageup();
                    return;
                }
            }
            return;
        }
        OC_Window_Selectable_processHandling.apply(this, arguments);
    };

    // ------------------------------------------------------------------------------
    // Scene_Battle & BattleManager Routing & Flow Diagnostic Hooks
    // ==============================================================================
    var _lastObservedBattlePhase = null;
    function checkCoopBattlePhaseTransition_OC() {
        if (typeof BattleManager === "undefined" || !BattleManager._phase) return;
        var curPhase = BattleManager._phase;
        if (curPhase !== _lastObservedBattlePhase) {
            var prevPhase = _lastObservedBattlePhase || "none";
            _lastObservedBattlePhase = curPhase;
            var isInput = BattleManager.isInputting ? BattleManager.isInputting() : false;
            var isExec = (curPhase === 'turn' || curPhase === 'action' || curPhase === 'phaseChange' || curPhase === 'actionList' || curPhase === 'actionTargetList');
            var actor = (BattleManager.actor && typeof BattleManager.actor === "function") ? BattleManager.actor() : null;
            var actorName = actor ? ((actor.name && typeof actor.name === "function") ? actor.name() : (actor._name || "Actor")) : "none";
            var pendingBattlers = (BattleManager._actionBattlers && BattleManager._actionBattlers.length !== undefined) ? BattleManager._actionBattlers.length : 0;
            console.log("[COOP BATTLE PHASE DEBUG] Phase: " + prevPhase + " -> " + curPhase + " | isInputting=" + isInput + " | isExecuting=" + isExec + " | actor=" + actorName + " | pendingBattlers=" + pendingBattlers);
        }
    }

    this.extend(Scene_Battle, "update", function () {
        _partyInBattle = true;
        checkCoopBattlePhaseTransition_OC();
        _this["Scene_Battle_update"].apply(this, arguments);

        // Turn & device state monitoring only when inputting
        if (typeof BattleManager !== "undefined" && BattleManager.isInputting && BattleManager.isInputting()) {
            var actor = BattleManager.actor ? BattleManager.actor() : null;
            var activeWin = getActiveCoopBattleWindow_OC();

            if (actor && activeWin) {
                var aid = (actor.actorId && typeof actor.actorId === "function") ? actor.actorId() : -1;
                var winName = activeWin.constructor ? activeWin.constructor.name : "Window";
                var info = getCoopDeviceForBattleActor_OC(actor);

                if (aid !== _lastLoggedCoopActorId || winName !== _lastLoggedCoopWindowName || info.deviceIndex !== _lastLoggedCoopDeviceIndex) {
                    _lastLoggedCoopActorId = aid;
                    _lastLoggedCoopWindowName = winName;
                    _lastLoggedCoopDeviceIndex = info.deviceIndex;

                    logCoopBattleTurnState_OC(actor, activeWin, info);
                    logCoopBattleDeviceState_OC();
                }
            }

            // Disconnection detection during active selection
            if (actor) {
                var nomP = getCoopPlayerIndexForBattleActor_OC(actor);
                if (nomP > 0 && (_playerDevices[nomP] === null || _playerDevices[nomP] === undefined)) {
                    if (!_lastCoopDisconnectionPIdx[nomP]) {
                        _lastCoopDisconnectionPIdx[nomP] = true;
                        console.log("[COOP BATTLE INPUT DEBUG] Device for P" + (nomP + 1) + " disconnected. Control of " + actor.name() + " transferred to P1.");
                    }
                } else if (nomP > 0) {
                    _lastCoopDisconnectionPIdx[nomP] = false;
                }
            }
        }
    });

    this.extend(Scene_Battle, "commandAttack", function () {
        logCoopBattleFlow_OC("commandAttack");
        _this["Scene_Battle_commandAttack"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "commandSkill", function () {
        logCoopBattleFlow_OC("commandSkill");
        _this["Scene_Battle_commandSkill"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "commandItem", function (category) {
        logCoopBattleFlow_OC("commandItem", "category=" + (category || "consumables"));
        _this["Scene_Battle_commandItem"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "onSkillOk", function () {
        logCoopBattleFlow_OC("onSkillOk");
        _this["Scene_Battle_onSkillOk"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "onItemOk", function () {
        logCoopBattleFlow_OC("onItemOk");
        _this["Scene_Battle_onItemOk"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "onEnemyOk", function () {
        logCoopBattleFlow_OC("onEnemyOk");
        _this["Scene_Battle_onEnemyOk"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "onActorOk", function () {
        logCoopBattleFlow_OC("onActorOk");
        _this["Scene_Battle_onActorOk"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "onSkillCancel", function () {
        logCoopBattleFlow_OC("onSkillCancel");
        _this["Scene_Battle_onSkillCancel"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "onItemCancel", function () {
        logCoopBattleFlow_OC("onItemCancel");
        _this["Scene_Battle_onItemCancel"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "selectEnemySelection", function () {
        logCoopBattleFlow_OC("selectEnemySelection");
        _this["Scene_Battle_selectEnemySelection"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "selectActorSelection", function () {
        logCoopBattleFlow_OC("selectActorSelection");
        _this["Scene_Battle_selectActorSelection"].apply(this, arguments);
    });

    this.extend(Scene_Battle, "startActorCommandSelection", function () {
        _this["Scene_Battle_startActorCommandSelection"].apply(this, arguments);
        if (typeof BattleManager !== "undefined") {
            var actor = BattleManager.actor();
            if (actor) {
                var pIdx = getCoopPlayerIndexForBattleActor_OC(actor);
                _playerInTurn = pIdx;
                setPlayerInTurnVar(_playerInTurn + 1);
            }
        }
        consumeAllCoopTriggers_OC();
        logCoopBattleFlow_OC("startActorCommandSelection");
    });

    this.extend(Scene_Battle, "changeInputWindow", function () {
        _this["Scene_Battle_changeInputWindow"].apply(this, arguments);
        logCoopBattleFlow_OC("changeInputWindow");
    });

    this.extend(Scene_Battle, "endCommandSelection", function () {
        _this["Scene_Battle_endCommandSelection"].apply(this, arguments);
        _lastLoggedCoopActorId = null;
        _lastLoggedCoopWindowName = null;
        _lastLoggedCoopDeviceIndex = null;
        logCoopBattleFlow_OC("endCommandSelection");
    });

    this.extend(BattleManager, "selectNextCommand", function () {
        var lastActor = this.actor();
        _this["BattleManager_selectNextCommand"].apply(this, arguments);
        var nextActor = this.actor();
        if (nextActor) {
            var pIdx = getCoopPlayerIndexForBattleActor_OC(nextActor);
            _playerInTurn = pIdx;
            setPlayerInTurnVar(_playerInTurn + 1);
        }
        consumeAllCoopTriggers_OC();
        logCoopBattleFlow_OC("BattleManager.selectNextCommand", "transition=" + (lastActor ? lastActor.name() : "null") + " -> " + (nextActor ? nextActor.name() : "null"));
    });

    this.extend(BattleManager, "selectPreviousCommand", function () {
        var lastActor = this.actor();
        _this["BattleManager_selectPreviousCommand"].apply(this, arguments);
        var prevActor = this.actor();
        if (prevActor) {
            var pIdx = getCoopPlayerIndexForBattleActor_OC(prevActor);
            _playerInTurn = pIdx;
            setPlayerInTurnVar(_playerInTurn + 1);
        }
        consumeAllCoopTriggers_OC();
        logCoopBattleFlow_OC("BattleManager.selectPreviousCommand", "transition=" + (lastActor ? lastActor.name() : "null") + " -> " + (prevActor ? prevActor.name() : "null"));
    });

    if (typeof Window_BattleLog !== "undefined") {
        if (Window_BattleLog.prototype.updateChainkSkillInput) {
            var OC_Window_BattleLog_updateChainkSkillInput = Window_BattleLog.prototype.updateChainkSkillInput;
            Window_BattleLog.prototype.updateChainkSkillInput = function () {
                var chainWindow = (typeof BattleManager !== "undefined") ? BattleManager._activeChainSkillWindow : null;
                if (!chainWindow || !chainWindow.visible) {
                    return;
                }

                var subject = chainWindow._battler || ((typeof BattleManager !== "undefined") ? BattleManager._subject : null);
                if (!subject || !subject.isActor || !subject.isActor()) {
                    return OC_Window_BattleLog_updateChainkSkillInput.apply(this, arguments);
                }

                var info = getCoopDeviceForBattleActor_OC(subject);
                if (!_lastActiveChainLogged) {
                    _lastActiveChainLogged = true;
                    var actName = subject.name ? (typeof subject.name === "function" ? subject.name() : subject.name) : ("Actor" + subject.actorId());
                    console.log("[COOP FOLLOWUP] Follow-Up iniciado");
                    console.log("[COOP FOLLOWUP] Actor: " + actName);
                    console.log("[COOP FOLLOWUP] Assigned player: P" + info.effectivePlayer + (info.isFallback ? " (Fallback from P" + info.nominalPlayer + ")" : ""));
                    console.log("[COOP FOLLOWUP] Dispositivo asignado: " + info.deviceName + " (dev: " + info.deviceIndex + ")");
                    console.log("[COOP FOLLOWUP] Ventana activa: Window_ChainSkillList");
                }

                var chainSkills = chainWindow._chainSkills || [];
                if (this._activeChainSkill === 0 && chainSkills.length > 0) {
                    var dev = info.deviceIndex;
                    for (var i = 0; i < chainSkills.length; i++) {
                        var input = chainSkills[i][0];
                        var skill = chainSkills[i][1];
                        if (isCoopDeviceKeyTriggered_OC(dev, input)) {
                            if (!subject.canUse(skill)) { continue; }
                            if (!subject.isLearnedSkill(skill.id)) { continue; }

                            var skillName = skill.name || ("Skill " + skill.id);
                            console.log("[COOP FOLLOWUP] Opción seleccionada: " + skillName + " (Input: " + input + ")");
                            console.log("[COOP FOLLOWUP] Ejecución iniciada");

                            if (typeof _TDS_ !== "undefined" && _TDS_.ActiveChainSkills && _TDS_.ActiveChainSkills.params && _TDS_.ActiveChainSkills.params.activeSkillSound) {
                                AudioManager.playSe(_TDS_.ActiveChainSkills.params.activeSkillSound);
                            } else {
                                AudioManager.playSe({ name: "Skill2", pan: 0, pitch: 100, volume: 80 });
                            }

                            chainWindow.chainInput = input;
                            this._activeChainSkillInputCounter = 12;
                            this._activeChainSkill = skill.id;
                            subject.addActiveSkillChain(skill.id);

                            if (typeof BattleManager !== "undefined" && BattleManager._statusWindow && BattleManager._statusWindow.selectActorChainSkillBubble) {
                                BattleManager._statusWindow.selectActorChainSkillBubble(subject, chainWindow.chainInput);
                            }
                            break;
                        }
                    }
                }

                if (this._activeChainSkillInputCounter > 0) {
                    this._activeChainSkillInputCounter--;
                    return true;
                }
            };
        }

        if (Window_BattleLog.prototype.hideChainSkillList) {
            var OC_Window_BattleLog_hideChainSkillList = Window_BattleLog.prototype.hideChainSkillList;
            Window_BattleLog.prototype.hideChainSkillList = function () {
                if (_lastActiveChainLogged) {
                    console.log("[COOP FOLLOWUP] Ejecución finalizada");
                    console.log("[COOP FOLLOWUP] Control devuelto a batalla");
                    _lastActiveChainLogged = false;
                }
                OC_Window_BattleLog_hideChainSkillList.apply(this, arguments);
            };
        }

        if (Window_BattleLog.prototype.clearChainSkills) {
            var OC_Window_BattleLog_clearChainSkills = Window_BattleLog.prototype.clearChainSkills;
            Window_BattleLog.prototype.clearChainSkills = function () {
                if (_lastActiveChainLogged) {
                    console.log("[COOP FOLLOWUP] Ejecución finalizada");
                    console.log("[COOP FOLLOWUP] Control devuelto a batalla");
                    _lastActiveChainLogged = false;
                }
                OC_Window_BattleLog_clearChainSkills.apply(this, arguments);
            };
        }
    }

    this.extend(Input, "_onKeyDown", function (event) { 

        var c = String.fromCharCode(event.keyCode).toLowerCase();
        if (event.keyCode > 111 && event.keyCode < 124) c = "�";
        var kb2b = _kb2.indexOf(c);

        if (event.keyCode == _toggleNextActor && $gameMap._mapId) $gameMap.focusToNextActor(-1);
        if (event.keyCode == _togglePreviousActor && $gameMap._mapId) $gameMap.focusToPreviousActor(-1);

        if (kb2b == 10 && $gameMap._mapId) $gameMap.focusToPreviousActor(-2);
        if (kb2b == 11 && $gameMap._mapId) $gameMap.focusToNextActor(-2);

        if (kb2b < 0) {
            var inBattle = _partyInBattle || (typeof SceneManager !== "undefined" && SceneManager._scene && SceneManager._scene instanceof Scene_Battle);
            var isKb1Turn = (_playerDevices[_playerInTurn] === -1 || _playerDevices[_playerInTurn] === null || _playerDevices[_playerInTurn] === undefined || _playerInTurn === 0);
            if (inBattle || isKb1Turn) {
                _this["Input__onKeyDown"].apply(this, arguments);
            } else {
                // Handle follower
                var buttonName = this.keyMapper[event.keyCode];
                if (buttonName) this._currentState2[buttonName] = true;
                if (event.keyCode === 0) { // For QtWebEngine on OS X
                    this.clear();
                }
            }
        } else {
            // Handle Keyboard part2
            // up(0), left(1), down(2), right(3), b0(4), b1(5), b2(6), b3(7), select(8), start(9)
            if (this._currentState2[-2] != undefined) {
                if (this._currentState2[-2][8] && kb2b == 9) {
                    dropDevice(-2);
                } else if (kb2b == 9) {
                    assignDevice(-2);
                }
            } else {
                if (kb2b == 9) assignDevice(-2);
            }
            
            var p_follower = $allPlayers[getDevicePlayer(-2) - 1];

            var newState = this._currentState2[-2] || [];
            switch (kb2b) {
                case 0: newState[12] = true; break;
                case 1: newState[14] = true; break;
                case 2: newState[13] = true; break;
                case 3: newState[15] = true; break;
                case 4: newState[0] = true; break;
                case 5: newState[1] = true; break;
                case 6: newState[2] = true; break;
                case 7: newState[3] = true; break;
                case 8: newState[8] = true; break;
                case 9: newState[9] = true; break;
                case 10: newState[4] = true; break;
                case 11: newState[5] = true; break;
            }
            this._currentState2[-2] = newState;

            if (_playerDevices[_playerInTurn] == -2) {
                if (this._shouldPreventDefault(event.keyCode)) {
                    event.preventDefault();
                }
                if (event.keyCode === 144) { // Numlock
                    this.clear();
                }
                if (ResourceHandler.exists() && kb2b == 4) { // ok
                    ResourceHandler.retry();
                }
                switch (kb2b) {
                    case 0: this._currentState['up'] = true; break;
                    case 1: this._currentState['left'] = true; break;
                    case 2: this._currentState['down'] = true; break;
                    case 3: this._currentState['right'] = true; break;
                    case 4: this._currentState['ok'] = true; break;
                    case 5: this._currentState['escape'] = true; break;
                    case 6: this._currentState['shift'] = true; break;
                    case 7: this._currentState['control'] = true; break;
                    case 8: this._currentState['select'] = true; break;
                    case 9: this._currentState['start'] = true; break;
                    case 10: this._currentState['pageup'] = true; break;
                    case 11: this._currentState['pagedown'] = true; break;
                }
                return;
            }

            if (p_follower != null) {

                var newState = this._currentState2[-2] || [];

                switch (kb2b) {
                    case 0: newState[12] = true; break;
                    case 1: newState[14] = true; break;
                    case 2: newState[13] = true; break;
                    case 3: newState[15] = true; break;
                    case 4: newState[0] = true; break;
                    case 5: newState[1] = true; break;
                    case 6: newState[2] = true; break;
                    case 7: newState[3] = true; break;
                    case 8: newState[8] = true; break;
                    case 9: newState[9] = true; break;
                    case 10: newState[4] = true; break;
                    case 11: newState[5] = true; break;
                } this._currentState2[-2] = newState;
                if (event.keyCode === 0) { // For QtWebEngine on OS X
                    this.clear();
                }
                
                if ($tempGamePlayer_OC == null) {
                    if (!(newState[0])) p_follower._preventNextOk = false;
                    if (!(p_follower._preventNextOk)) p_follower._okIsPressed = newState[0];
                    p_follower._cancelIsPressed = newState[1];
                    p_follower._shiftIsPressed = newState[2];
                    p_follower._menuIsPressed = newState[3];
                }

                updateDirs(p_follower, newState);

            }

        }
        
    });

    this.extend(Input, "_onKeyUp", function (event) {

        var c = String.fromCharCode(event.keyCode).toLowerCase();
        if (event.keyCode > 111 && event.keyCode < 124) c = "�";
        var kb2b = _kb2.indexOf(c);

        if (kb2b < 0) {
            var inBattle = _partyInBattle || (typeof SceneManager !== "undefined" && SceneManager._scene && SceneManager._scene instanceof Scene_Battle);
            var isKb1Turn = (_playerDevices[_playerInTurn] === -1 || _playerDevices[_playerInTurn] === null || _playerDevices[_playerInTurn] === undefined || _playerInTurn === 0);
            var buttonName = this.keyMapper[event.keyCode];
            if (buttonName && this._currentState[buttonName]) {
                this._currentState[buttonName] = false;
            }
            if (inBattle || isKb1Turn) {
                _this["Input__onKeyUp"].apply(this, arguments);
            } else { // Handle follower
                if (buttonName) this._currentState2[buttonName] = false;
                if (event.keyCode === 0) { // For QtWebEngine on OS X
                    this.clear();
                }
            }
        } else {

            // Handle Keyboard part2
            // up(0), left(1), down(2), right(3), b0(4), b1(5), b2(6), b3(7), select(8), start(9)
            var newState = this._currentState2[-2] || [];
            switch (kb2b) {
                case 0: newState[12] = false; break;
                case 1: newState[14] = false; break;
                case 2: newState[13] = false; break;
                case 3: newState[15] = false; break;
                case 4: newState[0] = false; break;
                case 5: newState[1] = false; break;
                case 6: newState[2] = false; break;
                case 7: newState[3] = false; break;
                case 8: newState[8] = false; break;
                case 9: newState[9] = false; break;
                case 10: newState[4] = false; break;
                case 11: newState[5] = false; break;
            }
            this._currentState2[-2] = newState;

            // Always clear mapped action in _currentState on keyup so transitions never leave stuck keys
            switch (kb2b) {
                case 0: this._currentState['up'] = false; break;
                case 1: this._currentState['left'] = false; break;
                case 2: this._currentState['down'] = false; break;
                case 3: this._currentState['right'] = false; break;
                case 4: this._currentState['ok'] = false; break;
                case 5: this._currentState['escape'] = false; break;
                case 6: this._currentState['shift'] = false; break;
                case 7: this._currentState['control'] = false; break;
                case 8: this._currentState['select'] = false; break;
                case 9: this._currentState['start'] = false; break;
                case 10: this._currentState['pageup'] = false; break;
                case 11: this._currentState['pagedown'] = false; break;
            }
            if (_playerDevices[_playerInTurn] == -2) {
                return;
            }

            var p_follower = $allPlayers[getDevicePlayer(-2) - 1];
            if (p_follower != null) {
                var newState = this._currentState2[-2] || [];
                switch (kb2b) {
                    case 0: newState[12] = false; break;
                    case 1: newState[14] = false; break;
                    case 2: newState[13] = false; break;
                    case 3: newState[15] = false; break;
                    case 4: newState[0] = false; break;
                    case 5: newState[1] = false; break;
                    case 6: newState[2] = false; break;
                    case 7: newState[3] = false; break;
                    case 8: newState[8] = false; break;
                    case 9: newState[9] = false; break;
                    case 10: newState[4] = false; break;
                    case 11: newState[5] = false; break;
                } this._currentState2[-2] = newState;

                updateDirs(p_follower, newState);

            }
        }
    });

   this.extend(TouchInput, "_onMouseDown", function (event) {
        if (_playerDevices[_playerInTurn] == -1) {
            _this["TouchInput__onMouseDown"].apply(this, arguments);
        } else { // Handle followers
            if (!$gameParty.inBattle()) {
                var player_obj = $allPlayers[getDevicePlayer(-1) - 1];
                if (player_obj != null) {
                    if (player_obj.isVisible()) {
                        var x = Graphics.pageToCanvasX(event.pageX);
                        var y = Graphics.pageToCanvasY(event.pageY);
                        if (Graphics.isInsideCanvas(x, y)) {
                            this.x2 = x; this.y2 = y;
                            this._mousePressed2 = true;
                            this._onTrigger(this.x2, this.y2);
                        }
                    }
                }
            }
        }
    });

    this.extend(TouchInput, "_onMouseUp", function (event) {
        this._mousePressed2 = false; // P2 isn't pressing this button anymore
        _this["TouchInput__onMouseUp"].apply(this, arguments);
    });

    this.extend(TouchInput, "_onMouseMove", function (event) {
        if (_playerDevices[_playerInTurn] == -1) {
            _this["TouchInput__onMouseMove"].apply(this, arguments);
        } else { // Handle followers
            if (!$gameParty.inBattle()) {
                if (this.isPressed2()) {
                    var x = Graphics.pageToCanvasX(event.pageX);
                    var y = Graphics.pageToCanvasY(event.pageY);
                    if (Graphics.isInsideCanvas(x, y)) {
                        this.x2 = x; this.y2 = y;
                        this._onTrigger(this.x2, this.y2);
                    }
                }
            }
        }
    });

    this.extend(Game_Follower, "refreshBushDepth", function () {
        _this["Game_Follower_refreshBushDepth"].apply(this, arguments);
        $gamePlayer._followers.visibleFollowers().forEach(function (follower) {
            if (!follower._df_done) {
                if (follower._playerIndex_OC > 0) {
                    if (follower.isOnDamageFloor()) {
                        $gameParty.members().forEach(function (actor) {
                            return actor.executeFloorDamage();
                        });
                    }
                } follower._df_done = true;
            } else {
                follower._df_done = false;
            }
        });
    });
    

    // Check that all players fit in screen
    this.extend(Game_Player, "updateScroll", function (lastScrolledX, lastScrolledY) {

        if (!_mapEdgeBlock) {
            _this["Game_Player_updateScroll"].apply(this, arguments); return;
        }

        if (!$gameMap.isLoopHorizontal()) {
            if (lastScrolledX < this.scrolledX()) {
                if ($allPlayers[1] != null && ($gameMap._displayX > $allPlayers[1]._x)) return;
                if ($allPlayers[2] != null && ($gameMap._displayX > $allPlayers[2]._x)) return;
                if ($allPlayers[3] != null && ($gameMap._displayX > $allPlayers[3]._x)) return;
            } else if (lastScrolledX > this.scrolledX()) {
                var mw = $gameMap._displayX + _screenWidth - 1;
                if ($allPlayers[1] != null && (mw < $allPlayers[1]._x)) return;
                if ($allPlayers[2] != null && (mw < $allPlayers[2]._x)) return;
                if ($allPlayers[3] != null && (mw < $allPlayers[3]._x)) return;
            }
        }

        if (!$gameMap.isLoopVertical()) {
            if (lastScrolledY < this.scrolledY()) {
                if ($allPlayers[1] != null && ($gameMap._displayY > $allPlayers[1]._y)) return;
                if ($allPlayers[2] != null && ($gameMap._displayY > $allPlayers[2]._y)) return;
                if ($allPlayers[3] != null && ($gameMap._displayY > $allPlayers[3]._y)) return;
            } else if (lastScrolledY > this.scrolledY()) {
                var mh = $gameMap._displayY + _screenHeight - 1;
                if ($allPlayers[1] != null && (mh < $allPlayers[1]._y)) return;
                if ($allPlayers[2] != null && (mh < $allPlayers[2]._y)) return;
                if ($allPlayers[3] != null && (mh < $allPlayers[3]._y)) return;
            }
        }

        _this["Game_Player_updateScroll"].apply(this, arguments);

    });

    // Map border collision test
    this.extend(Game_CharacterBase, "canPass", function (x, y, d) {

        if (!_mapEdgeBlock) return _this["Game_CharacterBase_canPass"].apply(this, arguments);

        if (this.isFollower_OC() || this.isPlayer_OC()) {
            if (d != 8 && d != 2 && !$gameMap.isLoopHorizontal()) {
                var x2 = $gameMap.roundXWithDirection(x, d);
                if ($gameMap._displayX > x2 || ($gameMap._displayX + _screenWidth - 1) < x2) return false;
            } if (d != 4 && d != 6 && !$gameMap.isLoopVertical()) {
                var y2 = $gameMap.roundYWithDirection(y, d);
                if ($gameMap._displayY > y2 || ($gameMap._displayY + _screenHeight - 1) < y2) return false;
            }
        }

        return _this["Game_CharacterBase_canPass"].apply(this, arguments);

    });

    // Player collision test
    this.extend(Game_CharacterBase, "isCollidedWithCharacters", function (x, y) {
        if (_playersCollide && !this.isMoveRouteForcing()) {
            var self = this;
            return _this["Game_CharacterBase_isCollidedWithCharacters"].apply(this, arguments)
                || (self !== $gamePlayer && $gamePlayer._x == x && $gamePlayer._y == y) ||
                $gamePlayer._followers.visibleFollowers().some(function (f) {
                    return f !== self && f._x == x && f._y == y && (f._playerIndex_OC || !_followersFollow);
                });
        } else {
            return _this["Game_CharacterBase_isCollidedWithCharacters"].apply(this, arguments);
        }
    });

    // Add support to diagonal directions
    this.extend(Game_Map, "roundXWithDirection", function (x, d) {
        if (d % 2 !== 0) {
            return this.roundX(x + ((d === 9 || d === 6 || d === 3) ? 1 : (d === 7 || d === 4 || d === 1) ? -1 : 0));
        } else {
            return _this["Game_Map_roundXWithDirection"].apply(this, arguments);
        }
    });

    // Add support to diagonal directions
    this.extend(Game_Map, "roundYWithDirection", function (y, d) {
        if (d % 2 !== 0) {
            return this.roundY(y + ((d === 1 || d === 2 || d === 3) ? 1 : (d === 7 || d === 8 || d === 9) ? -1 : 0));
        } else {
            return _this["Game_Map_roundYWithDirection"].apply(this, arguments);
        }
    });

    // Warp to P1 when adding new member
    this.extend(Game_Party, "addActor", function (actorId) {

        _this["Game_Party_addActor"].apply(this, arguments);

        var fData = ($gamePlayer && $gamePlayer._followers && $gamePlayer._followers._data) ? $gamePlayer._followers._data : null;
        var new_index = ($gamePlayer && $gamePlayer._followers && $gamePlayer._followers.visibleFollowers) ? $gamePlayer._followers.visibleFollowers().length - 1 : -1;

        if (fData && new_index < fData.length && new_index > -1 && fData[new_index]) {
            _this.debug("addActor new_member:", new_index);
            fData[new_index]._x = $gamePlayer._x;
            fData[new_index]._realX = $gamePlayer._realX;
            fData[new_index]._y = $gamePlayer._y;
            fData[new_index]._realY = $gamePlayer._realY;
        }

        getAssignedFollowers();

    });

    this.extend(Game_Party, "removeActor", function (actorId) {
        _this["Game_Party_removeActor"].apply(this, arguments);
        _playerCount = getPlayerCount();
        getAssignedFollowers();
    });

    this.extend(Game_Follower, "update", function () {

        if ($applyToChar_OC) { // If apply char is set do not update input
            Game_Character.prototype.update.call(this); return;
        }

        // Persistent actor / Temporary clone binding verification
        if (this._isTemporarySunnyClone_OC) {
            var p = this._playerIndex_OC;
            if (p > 0 && p < 4 && _playerDevices && _playerDevices[p] !== null && _playerDevices[p] !== undefined) {
                if (this._deviceIndex_OC !== _playerDevices[p] || $allPlayers[p] !== this) {
                    this._deviceIndex_OC = _playerDevices[p];
                    $allPlayers[p] = this;
                }
            } else if (this._playerIndex_OC > 0 && (!_playerDevices || _playerDevices[p] === null || _playerDevices[p] === undefined)) {
                this._playerIndex_OC = 0;
                this._deviceIndex_OC = null;
                if ($allPlayers[p] === this) $allPlayers[p] = null;
            }
        } else if (this.actor && typeof this.actor === "function") {
            var act = this.actor();
            if (act && typeof act.actorId === "function") {
                var aid = act.actorId();
                var expectedP = getCoopPlayerForActorId_OC(aid);
                if (expectedP > 0 && _playerDevices && _playerDevices[expectedP] !== null && _playerDevices[expectedP] !== undefined) {
                    if (this._playerIndex_OC !== expectedP || $allPlayers[expectedP] !== this) {
                        this._playerIndex_OC = expectedP;
                        this._deviceIndex_OC = _playerDevices[expectedP];
                        $allPlayers[expectedP] = this;
                    }
                } else if (this._playerIndex_OC > 0) {
                    this._playerIndex_OC = 0;
                    this._deviceIndex_OC = null;
                    if ($allPlayers[expectedP] === this) $allPlayers[expectedP] = null;
                }
            }
        }
        if (!this.isVisible()) return;

        if (this._playerIndex_OC > 0) {
            // Dynamically synchronize base moveSpeed with P1 ($gamePlayer)
            if (typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.moveSpeed === "function") {
                this.setMoveSpeed($gamePlayer.moveSpeed());
            }

            // Dynamically update dashing state before movement input
            this.updateDashing_OC();

            var wasMoving = this.isMoving();
            if (!this.isMoving() && !this.isMoveRouteForcing() && !_isAutoGathering_OC) {
                if (_useSlipperyTiles) {
                    this.updateSlippery();
                } else {
                    this.moveByInput();
                }
            }

            Game_Character.prototype.update.call(this);

            if ($gamePlayer._blinkCount < 1) this.setOpacity($gamePlayer.opacity());
            this.setBlendMode($gamePlayer.blendMode());
            this.setWalkAnime(true);
            this.setThrough($gamePlayer.isThrough() || $gamePlayer.areFollowersGathering());
            this.setStepAnime($gamePlayer.hasStepAnime());
            this.setDirectionFix($gamePlayer.isDirectionFixed());
            this.setTransparent($gamePlayer.isTransparent());
            if (!this.isMoving()) {
                this.updateNonmoving(wasMoving);
            }
        } else { // "NPC" followers
            if ($gamePlayer._blinkCount > 0) {
                var old_opa = this._opacity;
                _this["Game_Follower_update"].apply(this, arguments);
                this.setOpacity(old_opa);
            } else {
                _this["Game_Follower_update"].apply(this, arguments);
            }
        }

    });

    this.extend(Game_Followers, "gather", function () {

        var allNearZero = true;
        var use_fade = _playerCount > 1 && $gamePlayer._followers.visibleFollowers().length > 0;

        for (var i = 0; i < $gamePlayer._followers._data.length; i++) {
            if ($gamePlayer._followers._data[i].isVisible()) {
                if (!numberNearZero($gamePlayer._x - $gamePlayer._followers._data[i]._x)) allNearZero = false;
                if (!numberNearZero($gamePlayer._y - $gamePlayer._followers._data[i]._y)) allNearZero = false;
            }
        }

        if (use_fade) use_fade = use_fade && !allNearZero;

        if (use_fade) {

            $gamePlayer._followers._gathering = true; _isFading = true;

            $gameScreen.startFadeOut(24); // If this is changed remember timeouts also

            var this_tmp_obj = null;

            if ($tempGamePlayer_OC != null) this_tmp_obj = $tempGamePlayer_OC;

            setTimeout(function () { // Wait for fade out

                if (this_tmp_obj != null) {
                    $gamePlayer._x = this_tmp_obj._x;
                    $gamePlayer._y = this_tmp_obj._y;
                    $gamePlayer._realX = this_tmp_obj._realX;
                    $gamePlayer._realY = this_tmp_obj._realY;
                }

                for (var i = 0; i < $gamePlayer._followers._data.length; i++) {
                    $gamePlayer._followers._data[i]._x = $gamePlayer._x;
                    $gamePlayer._followers._data[i]._y = $gamePlayer._y;
                    $gamePlayer._followers._data[i]._realX = $gamePlayer._realX;
                    $gamePlayer._followers._data[i]._realY = $gamePlayer._realY;
                }

                $gameScreen.startFadeIn(24);
                _this["Game_Followers_gather"].apply(this, arguments);

            }, 800);

            setTimeout(function () { // Wait for fade in
                $gamePlayer._followers._gathering = false; _canMove = true; _isFading = false;
            }, 1000);

        } else {
            _this["Game_Followers_gather"].apply(this, arguments);
        }

    });

    // Make event to turn to player who started event
    this.extend(Game_Character, "turnTowardPlayer", function () {
        _this.debug("turnTowardPlayer", $tempGamePlayer_OC);
        if ($tempGamePlayer_OC != null) {
            this.turnTowardCharacter($tempGamePlayer_OC);
        } else {
            _this["Game_Character_turnTowardPlayer"].apply(this, arguments);
        }
    });

    this.extend(Game_Player, "canMove", function () {
        if (!_canMove) return false;
        return _this["Game_Player_canMove"].apply(this, arguments);
    });

    // Enable choices / shop only for player in turn
    this.extend(Window_Selectable, "update", function () {
        if (_partyInBattle || (typeof SceneManager !== "undefined" && SceneManager._scene instanceof Scene_Battle)) {
            _this["Window_Selectable_update"].apply(this, arguments);
            return;
        }
        if (_playerDevices[_playerInTurn] == -1) {
            _this["Window_Selectable_update"].apply(this, arguments);
        } else {
            Window_Base.prototype.update.call(this);
            this.updateArrows();
            this.processCursorMove();
            this.processHandling();
            this._stayCount++;
        }
    });

    // Is there player comment, if found >> is it for player 1?
    this.extend(Game_Player, "startMapEvent", function (x, y, triggers, normal) {
        setPlayerInTurnVar(_currentPlayer); $tempGamePlayer_OC = null;
        var act = typeof this.actor === "function" ? this.actor() : ($gameParty ? $gameParty.members()[0] : null);
        if (act && typeof act.actorId === "function") {
            var tdsTag = (typeof _TDS_ !== "undefined" && _TDS_.MapCharacterTag) ? _TDS_.MapCharacterTag : (typeof window !== "undefined" && window._TDS_ && window._TDS_.MapCharacterTag ? window._TDS_.MapCharacterTag : null);
            if (tdsTag && tdsTag.params && tdsTag.params.selectedVariableID) {
                $gameVariables.setValue(tdsTag.params.selectedVariableID, act.actorId());
            }
        }
        _this["Game_Player_startMapEvent"].apply(this, arguments);
    });

    // Olivia victory sequence fix for getting double aftermath
    if (Imported.Olivia_OctoBattle) {
        this.extend(BattleManager, "processVictory", function () {
            if (!_oliviaMustStart) { _oliviaMustStart = true; return; }
            _oliviaMustStart = false; _this["BattleManager_processVictory"].apply(this, arguments);
        });
    }

    // ------------------------------------------------------------------------------
    // RMMV core - Game_CharacterBase & Game_Player - New methods
    // ==============================================================================

    Game_Follower.prototype.isDashButtonPressed_OC = function () {
        var shift = false;
        if (this._deviceIndex_OC === -1) {
            shift = (typeof TouchInput !== "undefined" && TouchInput.isPressed()) || (typeof Input !== "undefined" && Input.isPressed('shift'));
        } else {
            shift = !!this._shiftIsPressed;
        }
        if (typeof ConfigManager !== "undefined" && ConfigManager.alwaysDash) {
            return !shift;
        } else {
            return shift;
        }
    };

    Game_Follower.prototype.updateDashing_OC = function () {
        if (this.isMoving()) {
            return;
        }
        var mapDashDisabled = (typeof $gameMap !== "undefined" && $gameMap && typeof $gameMap.isDashDisabled === "function") ? $gameMap.isDashDisabled() : false;
        if (this.canMove() && !mapDashDisabled) {
            this._dashing = this.isDashButtonPressed_OC();
        } else {
            this._dashing = false;
        }
    };

    Game_Follower.prototype.isDashing = function () {
        if (this._playerIndex_OC > 0) {
            var mapDashDisabled = (typeof $gameMap !== "undefined" && $gameMap && typeof $gameMap.isDashDisabled === "function") ? $gameMap.isDashDisabled() : false;
            if (mapDashDisabled) return false;
            if (this.onSlipperyFloor && this.onSlipperyFloor()) return false;
            return !!this._dashing;
        }
        return false;
    };

    Game_Follower.prototype.moveSpeed = function () {
        if (this._playerIndex_OC > 0 && typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.moveSpeed === "function") {
            return $gamePlayer.moveSpeed();
        }
        return this._moveSpeed;
    };

    Game_Follower.prototype.realMoveSpeed = function () {
        if (this._playerIndex_OC > 0) {
            var p1Base = (typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.moveSpeed === "function") ? $gamePlayer.moveSpeed() : (this._moveSpeed || 4);
            var isDash = this.isDashing();
            return p1Base + (isDash ? 1 : 0);
        }
        return Game_Character.prototype.realMoveSpeed.call(this);
    };

    Game_CharacterBase.prototype.isFollower_OC = function () { return false; };
    Game_CharacterBase.prototype.isPlayer_OC = function () { return false; };
    Game_Player.prototype.isPlayer_OC = function () { return true; };

    // If gather has been triggered by another player than P1
    Game_Player.prototype.chaseCharacter = function (character) {
        if (character._x > this._x) this.setDirection(6);
        if (character._x < this._x) this.setDirection(4);
        if (character._y > this._y) this.setDirection(2);
        if (character._y < this._y) this.setDirection(8);
        this._x = character._x; this._y = character._y;
    };

    // Yanfly region restriction compatibility
    Game_Follower.prototype.isPlayer = function () { return true; };

    // ------------------------------------------------------------------------------
    // RMMV core - Game_Follower - New methods
    // ==============================================================================

    if (Imported['VE - Diagonal Movement']) {
        this.debug("VE_DiagonalMovement", "Enabled!");
    } else {
        this.debug("VE_DiagonalMovement", "NOT found!");
        Game_Player.prototype.isDiagonalEnabled = function () { return false; };
    }

    // Get actor id which started the event
    Game_Map.prototype.currentActorId = function () {
        if ($tempGamePlayer_OC) {
            var act = $tempGamePlayer_OC.actor();
            return (act && typeof act._actorId !== 'undefined') ? act._actorId : ($gameParty.leader() ? $gameParty.leader().actorId() : 1);
        } else {
            return ($gameParty && $gameParty.leader()) ? $gameParty.leader().actorId() : 1;
        }
    };

    // Methods for actor toggling
    Game_Map.prototype.focusToNextActor = function (input_from) {
        this.togglePlayer(false, input_from);
    };

    Game_Map.prototype.focusToPreviousActor = function (input_from) {
        this.togglePlayer(true, input_from);
    };

    Game_Character.prototype.startToBlink_OC = function () {
        if (_blinkHandle) clearTimeout(_blinkHandle);
        this._blinkCount = 2; this.doBlink_OC();
    };

    Game_Character.prototype.doBlink_OC = function () {

        this._blinkCount++; var tc = this;

        if (this._blinkCount < 10) {
            _blinkHandle = setTimeout(function () {
                if (tc._blinkCount % 2) {
                    tc._opacity = _blinkOpacity;
                } else {
                    tc._opacity = 255;
                } tc.doBlink_OC();
            }, _blinkTime);
        } else {
            tc._opacity = 255; tc._blinkCount = 0;
        }

    };

    Game_Map.prototype.togglePlayer = function (invert, input_from) {

        if (_useSlipperyTiles && $gamePlayer.onSlipperyFloor()) return;

        if ($gameParty.inBattle() || $gameMessage.isBusy() || _this._menuCalled || !_allowTogling) return;
        if ((1 != getDevicePlayer(input_from)) && !_allowToggleForAll) return;
        if (_cfTimeoutHandle) clearTimeout(_cfTimeoutHandle);
        if ($gamePlayer._followers.visibleFollowers().length < 1) return;

        if (invert) {

            _currentPlayer = _currentPlayer - 1; if (_currentPlayer < 1) _currentPlayer = _playerCount;

            if ($gamePlayer._followers.visibleFollowers()[2]) {
                $gameParty.swapOrder(3, 2);
                if (_playerCount > 3) swapPlayers(3, 2);
                if (_playerCount > 2) swapPlayers(2, 1);
                if (_playerCount > 1) swapPlayers(1, 0);
                $gamePlayer._followers.visibleFollowers()[2].swap_OC($gamePlayer._followers.visibleFollowers()[1]);
            } else {
                if (_playerCount > 3) swapPlayers(3, 2);
                if (_playerCount > 2) swapPlayers(2, 1);
                if (_playerCount > 1) swapPlayers(1, 0);
            }

            if ($gamePlayer._followers.visibleFollowers()[1]) {
                $gameParty.swapOrder(2, 1);
                $gamePlayer._followers.visibleFollowers()[1].swap_OC($gamePlayer._followers.visibleFollowers()[0]);
            }

            if ($gamePlayer._followers.visibleFollowers()[0]) {
                $gameParty.swapOrder(1, 0);
                $gamePlayer._followers.visibleFollowers()[0].swap_OC($gamePlayer);
            }

        } else {

            _currentPlayer = _currentPlayer + 1; if (_currentPlayer > _playerCount) _currentPlayer = 1;

            if ($gamePlayer._followers.visibleFollowers()[0]) {
                $gameParty.swapOrder(0, 1);
                if (_playerCount > 1) swapPlayers(0, 1);
                if (_playerCount > 2) swapPlayers(1, 2);
                if (_playerCount > 3) swapPlayers(2, 3);
                $gamePlayer.swap_OC($gamePlayer._followers.visibleFollowers()[0]);
            } else {
                if (_playerCount > 1) swapPlayers(0, 1);
                if (_playerCount > 2) swapPlayers(1, 2);
                if (_playerCount > 3) swapPlayers(2, 3);
            }

            if ($gamePlayer._followers.visibleFollowers()[1]) {
                $gameParty.swapOrder(1, 2);
                $gamePlayer._followers.visibleFollowers()[0].swap_OC($gamePlayer._followers.visibleFollowers()[1]);
            }

            if ($gamePlayer._followers.visibleFollowers()[2]) {
                $gameParty.swapOrder(2, 3);
                $gamePlayer._followers.visibleFollowers()[1].swap_OC($gamePlayer._followers.visibleFollowers()[2]);
            }
            

        }

        if (_playerCount > 1) {
            showTextOnScreen("Player " + _currentPlayer + " turn!", true);
            if (_followersFollow) {
                var do_gather = false;
                if (Math.abs($gamePlayer._x - $gamePlayer._followers.visibleFollowers()[0]._x) > 2) do_gather = true;
                if (Math.abs($gamePlayer._y - $gamePlayer._followers.visibleFollowers()[0]._y) > 2) do_gather = true;
                if (do_gather) { // Gather followers if they are following and they are too far away...
                    $gamePlayer._followers.visibleFollowers().forEach(function (f) {
                        if (!f._playerIndex_OC) f.locate($gamePlayer._x, $gamePlayer._y);
                    });
                }
            }
        }

        $gamePlayer.startToBlink_OC();

    };

    Game_Character.prototype.swap_OC = function (character) {

        var newX = character.x; var newY = character.y;
        var old_dir = character._direction; var old_dir2 = this._direction;

        character.locate_OC(this.x, this.y); this.locate_OC(newX, newY);
        character.setDirection(old_dir2); this.setDirection(old_dir);

    };

    Game_Character.prototype.locate_OC = function (x, y) {
        Game_Character.prototype.locate.call(this, x, y);
    };

    Game_Player.prototype.locate_OC = function (x, y) {
        _screenHeight = Graphics.height / $gameMap.tileHeight();
        _screenWidth = Graphics.width / $gameMap.tileWidth();
        Game_Character.prototype.locate.call(this, x, y); this.center_OC();
    };

    Game_Map.prototype.findDirectionFromTo = function (start_x, end_x, start_y, end_y) {
        var deltaX1 = $gameMap.deltaX(end_x, start_x);
        var deltaY1 = $gameMap.deltaY(end_y, start_y);
        if (deltaY1 > 0) {
            //if (deltaX1 < 0) return 1;
            //if (deltaX1 > 0) return 3;
            return 2;
        } else if (deltaX1 < 0) {
            //if (deltaY1 < 0) return 7;
            return 4;
        } else if (deltaX1 > 0) {
            //if (deltaY1 < 0) return 9;
            return 6;
        } else if (deltaY1 < 0) {
            return 8;
        }
    };

    Game_Player.prototype.center_OC = function () {

        var tc = this;

        if ($gameMap.isScrolling()) {
            _cfTimeoutHandle = setTimeout(function () {
                tc.center_OC(); // Animate camera focus
            }, 17); return;
        }

        var targetX = this._x - this.centerX();
        var targetY = this._y - this.centerY();

        if (targetX < -1) targetX = -1;
        if (targetX > ($gameMap.width() - _screenWidth)) targetX = ($gameMap.width() - _screenWidth);
        if (targetY < -1) targetY = -1;
        if (targetY > ($gameMap.height() - _screenHeight)) targetY = ($gameMap.height() - _screenHeight);

        var newX = targetX;
        if ($gameMap._displayX > targetX) newX = $gameMap._displayX - 1;
        if ($gameMap._displayX < targetX) newX = $gameMap._displayX + 1;
 
        var newY = targetY;
        if ($gameMap._displayY > targetY) newY = $gameMap._displayY - 1;
        if ($gameMap._displayY < targetY) newY = $gameMap._displayY + 1;

        var dir_to = $gameMap.findDirectionFromTo(newX, targetX, newY, targetY);

        if (Math.abs(targetY - newY) < 1 && Math.abs(targetY - newY) < 1) {
            $gameMap.startScroll(dir_to, 1, 8);
            _this.debug("CAMERA FOCUS DONE!", this); return;
        }

        if (dir_to) {
            $gameMap.startScroll(dir_to, 1, 8);
        } else {
            _this.debug("CAMERA FOCUS DONE!", this); return;
        }

        _cfTimeoutHandle = setTimeout(function () {
            tc.center_OC(); // Animate camera focus
        }, 17);

    };

    // Yanfly slippery tiles
    if (_useSlipperyTiles) {

        var OC_Game_Follower_isDashing = Game_Follower.prototype.isDashing;
        Game_Follower.prototype.isDashing = function () {
            if (this._playerIndex_OC > 0) {
                if (this.onSlipperyFloor()) {
                    this._dashing = false; return false;
                }
            } return OC_Game_Follower_isDashing.call(this);
        };

        Game_Follower.prototype.updateSlippery = function () {
            if ($gameMap.isEventRunning()) return;
            if (this.onSlipperyFloor() && !(this._realX != this._x || this._realY != this._y) && this.canPass(this._x, this._y, this._direction)) {
                this._dashing = false;
                $gameTemp.clearDestination();
                this.moveStraight(this._direction);
            } else {
                this.updateDashing_OC();
                this.moveByInput();
            }
        };

    }

    Game_Follower.prototype.isOnDamageFloor = function () {
        return $gameMap.isDamageFloor(this.x, this.y) && !this.isInAirship();
    };

    Game_Follower.prototype.isInAirship = function () {
        return $gamePlayer.isInAirship();
    };

    Game_Follower.prototype.isFollower_OC = function () { return true; };

    if (Imported.OcRam_Passages) {

        Game_Follower.prototype.startMapEvent = function (x, y, triggers, normal) {
            if (!$gameMap.isEventRunning() && this._playerIndex_OC > 0) {
                var ev_cmts = []; var trigger_always = false; var this_hl = (this !== undefined) ? this._higherLevel : false;
                setPlayerInTurnVar(getActualPlayer(this._playerIndex_OC));
                var evts = $gameMap.eventsXy(x, y);
                if (evts.length > 0) {
                    var self = this;
                    $gameMap.eventsXy(x, y).forEach(function (event) {
                        if (event.isTriggerIn(triggers) && event.isNormalPriority() === normal) {
                            ev_cmts = getEventComments(event); trigger_always = false;
                            for (var i = 0; i < ev_cmts.length; i++) {
                                if (ev_cmts[i] == "<trigger_always>") { trigger_always = true; }
                            } if (event._higherLevel == this_hl || trigger_always) {
                                var list = event.list();
                                if (list && list.length > 1) {
                                    self._preventNextOk = true;
                                    $gameTemp.clearDestination2();
                                    $tempGamePlayer_OC = self; // Object where event turns to
                                    _playerInTurn = self._playerIndex_OC;
                                    var act = typeof self.actor === "function" ? self.actor() : null;
                                    if (act && typeof act.actorId === "function") {
                                        var tdsTag = (typeof _TDS_ !== "undefined" && _TDS_.MapCharacterTag) ? _TDS_.MapCharacterTag : (typeof window !== "undefined" && window._TDS_ && window._TDS_.MapCharacterTag ? window._TDS_.MapCharacterTag : null);
                                        if (tdsTag && tdsTag.params && tdsTag.params.selectedVariableID) {
                                            $gameVariables.setValue(tdsTag.params.selectedVariableID, act.actorId());
                                        }
                                        if (typeof _COOP_BATTLE_DEBUG !== "undefined" && _COOP_BATTLE_DEBUG) {
                                            console.log("[COOP FIELD SKILLS] Interacting Actor: " + (act.name ? (typeof act.name === "function" ? act.name() : act.name) : ("Actor " + act.actorId())) + " (ID: " + act.actorId() + ", Player: P" + (_playerInTurn + 1) + ")");
                                        }
                                    }
                                    Input.clearAll(self); event.start();
                                }
                            }
                        }
                    });
                }
            }
        };

    } else {

        Game_Follower.prototype.startMapEvent = function (x, y, triggers, normal) {
            if (!$gameMap.isEventRunning() && this._playerIndex_OC > 0) {
                setPlayerInTurnVar(getActualPlayer(this._playerIndex_OC));
                var evts = $gameMap.eventsXy(x, y);
                if (evts.length > 0) {
                    var self = this;
                    $gameMap.eventsXy(x, y).forEach(function (event) {
                        if (event.isTriggerIn(triggers) && event.isNormalPriority() === normal) {
                            var list = event.list();
                            if (list && list.length > 1) {
                                self._preventNextOk = true;
                                $tempGamePlayer_OC = self; // Object where event turns to
                                _playerInTurn = self._playerIndex_OC;
                                var act = typeof self.actor === "function" ? self.actor() : null;
                                if (act && typeof act.actorId === "function") {
                                    var tdsTag = (typeof _TDS_ !== "undefined" && _TDS_.MapCharacterTag) ? _TDS_.MapCharacterTag : (typeof window !== "undefined" && window._TDS_ && window._TDS_.MapCharacterTag ? window._TDS_.MapCharacterTag : null);
                                    if (tdsTag && tdsTag.params && tdsTag.params.selectedVariableID) {
                                        $gameVariables.setValue(tdsTag.params.selectedVariableID, act.actorId());
                                    }
                                    if (typeof _COOP_BATTLE_DEBUG !== "undefined" && _COOP_BATTLE_DEBUG) {
                                        console.log("[COOP FIELD SKILLS] Interacting Actor: " + (act.name ? (typeof act.name === "function" ? act.name() : act.name) : ("Actor " + act.actorId())) + " (ID: " + act.actorId() + ", Player: P" + (_playerInTurn + 1) + ")");
                                    }
                                }
                                Input.clearAll(self); event.start();
                            }
                        }
                    });
                }
            }
        };

    }

    Input.clearAll = function (pFollower) {
        _canMove = false;
        pFollower.dir4_OC = 0; pFollower.dir8_OC = 0;
        pFollower._okIsPressed = false;
        TouchInput._mousePressed2 = false;
        TouchInput._mousePressed = false;
        this._currentState = {};
        this._currentState2 = {};
        this._previousState = {};
        this._gamepadStates = [];
        this._latestButton = null;
        this._pressedTime = 0;
        this._dir4 = 0;
        this._dir8 = 0;
        this._preferredAxis = '';
        this._date = 0;
    };

    // Move follower by input
    Game_Follower.prototype.moveByInput = function () {

        if (this._deviceIndex_OC < 0) {

            // This followers is controlled via kb or mouse

            if (!this.isMoving() && this.canMove()) {

                var direction = this.getInputDirection();
                if (direction > 0) {
                    $gameTemp.clearDestination2();
                } else if ($gameTemp.isDestinationValid2()) {
                    var x = $gameTemp.destinationX2();
                    var y = $gameTemp.destinationY2();
                    direction = this.findDirectionTo(x, y);
                }

                if (direction > 0) {
                    this.executeMove(direction);
                    if (!this.isMovementSucceeded()) $gameTemp.clearDestination2();
                } else { // Reached destination
                    $gameTemp.clearDestination2();
                }

            }

        } else {

            // This followers is controlled via gamepad
            if (!this.isMoving() && this.canMove()) {
                var direction = this.getInputDirection();
                if (direction > 0) this.executeMove(direction);
            }

        }

    };

    // Move follower by input (from kb, mouse or gamepad)
    Game_Follower.prototype.executeMove = function (direction) {
        if (direction % 2 !== 0) {
            this._diagonal = direction;
            this.diagonalMovement(direction);
            if (this.needDiagonalFix()) this.diagonalMovementFix(direction);
        } else {
            this._diagonal = 0;
            this.moveStraight(direction);
        };
    };

    // Get direction from input (from kb, mouse or gamepad)
    Game_Follower.prototype.getInputDirection = function () {

        var ret = $gamePlayer.isDiagonalEnabled() ? this.dir8_OC : this.dir4_OC;

        if (this._deviceIndex_OC == -1) {

            if (!Input.isPressed('ok')) this._preventNextOk = false;
            this._okIsPressed = Input.isPressed('ok') && !this._preventNextOk;
            this._cancelIsPressed = Input.isPressed('cancel');
            this._shiftIsPressed = TouchInput.isPressed() || Input.isPressed('shift');
            this._menuIsPressed = Input.isPressed('menu');

            if (Input.isPressed('up')) ret = 8;
            if (Input.isPressed('left')) ret = 4;
            if (Input.isPressed('down')) ret = 2;
            if (Input.isPressed('right')) ret = 6;

        }

                if (this._menuIsPressed) {
            this._menuIsPressed = false;
            var pIdx = this._playerIndex_OC;
            if (canOpenCoopMenu_OC(pIdx)) {
                setCoopMenuOwner_OC(pIdx);
                _this._menuCalled = true;
                Input.OC_resetControllers(true);
                SceneManager.push(Scene_Menu);
                _canMove = false;
                Window_MenuCommand.initCommandPosition();
            }
        }

        return ret;

    };

    Input.isPressedEX = function (playerIndex, key) {
        if (playerIndex == 0) { // P1 keyboard
            return this.isPressed(key);
        } else {
            if (_playerDevices[playerIndex] != null) {
                if (this._currentState2[_playerDevices[playerIndex]] != undefined) {
                    return this._currentState2[_playerDevices[playerIndex]][this.gamepadMapperInv[key]];
                } else {
                    return false;
                }
            } else {
                return false;
            }
        }
    };

    Game_Follower.prototype.canMove = function () {
        var mapBusy = (typeof $gameMap !== "undefined" && $gameMap && typeof $gameMap.isEventRunning === "function") ? $gameMap.isEventRunning() : false;
        var msgBusy = (typeof $gameMessage !== "undefined" && $gameMessage && typeof $gameMessage.isBusy === "function") ? $gameMessage.isBusy() : false;
        if (mapBusy || msgBusy || _isAutoGathering_OC) {
            return false;
        }
        if (this.isMoveRouteForcing() || (typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.areFollowersGathering === "function" && $gamePlayer.areFollowersGathering())) {
            return false;
        }
        if (typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.isInVehicle === "function" && $gamePlayer.isInVehicle() && typeof $gamePlayer.vehicle === "function" && $gamePlayer.vehicle() && typeof $gamePlayer.vehicle().canMove === "function" && !$gamePlayer.vehicle().canMove()) {
            return false;
        }
        return _canMove;
    };

    Game_Follower.prototype.triggerAction = function () {
        if (this.canMove()) {
            if (this.triggerButtonAction()) {
                return true;
            }
            if (this.triggerTouchAction()) {
                return true;
            }
        }
        return false;
    };

    Game_Follower.prototype.triggerButtonAction = function () {
        if (this._playerIndex_OC > 0 && this._okIsPressed && !this._preventNextOk) {
            /*if (this.getOnOffVehicle()) {
                return true;
            }*/
            this.checkEventTriggerHere([0]);
            if ($gameMap.setupStartingEvent()) {
                return true;
            }
            this.checkEventTriggerThere([0, 1, 2]);
            if ($gameMap.setupStartingEvent()) {
                return true;
            }
        }
        return false;
    };

    Game_Follower.prototype.triggerTouchAction = function () {
        if ($gameTemp.isDestinationValid2()) {
            var direction = this.direction();
            var x1 = this.x;
            var y1 = this.y;
            var x2 = $gameMap.roundXWithDirection(x1, direction);
            var y2 = $gameMap.roundYWithDirection(y1, direction);
            var x3 = $gameMap.roundXWithDirection(x2, direction);
            var y3 = $gameMap.roundYWithDirection(y2, direction);
            var destX = $gameTemp.destinationX2();
            var destY = $gameTemp.destinationY2();
            if (destX === x1 && destY === y1) {
                return this.triggerTouchActionD1(x1, y1);
            } else if (destX === x2 && destY === y2) {
                return this.triggerTouchActionD2(x2, y2);
            } else if (destX === x3 && destY === y3) {
                return this.triggerTouchActionD3(x2, y2);
            }
        }
        return false;
    };

    Game_Follower.prototype.triggerTouchActionD1 = function (x1, y1) {
        /*if ($gameMap.airship().pos(x1, y1)) {
            if (TouchInput.isTriggered() && this.getOnOffVehicle()) {
                return true;
            }
        }*/
        this.checkEventTriggerHere([0]);
        return $gameMap.setupStartingEvent();
    };

    Game_Follower.prototype.triggerTouchActionD2 = function (x2, y2) {

        /*if ($gameMap.boat().pos(x2, y2) || $gameMap.ship().pos(x2, y2)) {
            if (TouchInput.isTriggered() && this.getOnVehicle()) {
                return true;
            }
        }
        if (this.isInBoat() || this.isInShip()) {
            if (TouchInput.isTriggered() && this.getOffVehicle()) {
                return true;
            }
        }*/

        this.checkEventTriggerThere([0, 1, 2]);
        return $gameMap.setupStartingEvent();

    };

    Game_Follower.prototype.triggerTouchActionD3 = function (x2, y2) {
        if ($gameMap.isCounter(x2, y2)) this.checkEventTriggerThere([0, 1, 2]);
        return $gameMap.setupStartingEvent();
    };

    Game_Follower.prototype.updateNonmoving = function (wasMoving) {
        if (!$gameMap.isEventRunning()) {
            if (wasMoving) {
                //$gameParty.onPlayerWalk();
                this.checkEventTriggerHere([1, 2]);
                if ($gameMap.setupStartingEvent()) {
                    return;
                }
            }
            if (this.triggerAction()) {
                return;
            } //if (wasMoving) this.updateEncounterCount();
        }
    };

    Game_Follower.prototype.checkEventTriggerHere = function (triggers) {
        if ($gamePlayer.canStartLocalEvents()) {
            this.startMapEvent(this.x, this.y, triggers, false);
        }
    };
    
    Game_Follower.prototype.checkEventTriggerThere = function (triggers) {
        if ($gamePlayer.canStartLocalEvents()) {
            var direction = this.direction();
            var x1 = this.x;
            var y1 = this.y;
            var x2 = $gameMap.roundXWithDirection(x1, direction);
            var y2 = $gameMap.roundYWithDirection(y1, direction);
            this.startMapEvent(x2, y2, triggers, true);
            if (!$gameMap.isAnyEventStarting() && $gameMap.isCounter(x2, y2)) {
                var x3 = $gameMap.roundXWithDirection(x2, direction);
                var y3 = $gameMap.roundYWithDirection(y2, direction);
                this.startMapEvent(x3, y3, triggers, true);
            }
        }
    };

    Game_Character.prototype.getClosestPlayer = function () {
        var pd = Math.abs(this.x - $gamePlayer.x) + Math.abs(this.y - $gamePlayer.y);
        var o = $gamePlayer; var t = this;
        $gamePlayer._followers.visibleFollowers().forEach(function (follower) {
            if (follower._playerIndex_OC > 0 || !_followersFollow) {
                var tmp = Math.abs(t.x - follower.x) + Math.abs(t.y - follower.y);
                if (tmp < pd) { pd = tmp; o = follower; }
            }
        }); return o;
    };

    // ------------------------------------------------------------------------------
    // RMMV core - Game_Temp - New methods - To move followers via touch/mouse
    // ==============================================================================

    Game_Temp.prototype.setDestination2 = function (x, y) {
        this._destinationX2 = x;
        this._destinationY2 = y;
    };

    Game_Temp.prototype.clearDestination2 = function () {
        this._destinationX2 = null;
        this._destinationY2 = null;
    };

    Game_Temp.prototype.isDestinationValid2 = function () {
        return this._destinationX2 !== null;
    };

    Game_Temp.prototype.destinationX2 = function () {
        return this._destinationX2;
    };

    Game_Temp.prototype.destinationY2 = function () {
        return this._destinationY2;
    };

    Game_Player.prototype.isVisible = function () {
        return true;
    };

    Game_Temp._reservePlayerIndexJoined = 0;
    Game_Temp._reservePlayerIndexLeft = 0;

    // ------------------------------------------------------------------------------
    // RMMV core - Input and InputTouch - New methods
    // ==============================================================================

    Input.isPressed2 = function (keyName) {
        if (this._isEscapeCompatible(keyName) && this.isPressed2('escape')) {
            return true;
        } else {
            return !!this._currentState2[keyName];
        }
    };

    TouchInput.isPressed2 = function () {
        return this._mousePressed2;
    };

    Input.OC_resetControllers = function (clear_p1_also) {
        if ($gameTemp != null) $gameTemp.clearDestination2();
        this._currentState2 = {}; if (clear_p1_also) this.clear();
    };
    Input.OC_assignDevice = assignDevice;
    Input.OC_dropDevice = dropDevice;
    Input.OC_getPlayerDevices = function () { return _playerDevices; };
    Input.OC_syncFollowers = syncPersistentActorFollowers_OC;
    Input.OC_getActorBinding = getCoopPlayerForActorId_OC;
    Input.OC_setActorBinding = bindCoopActorToPlayer_OC;
    Input.OC_setBattleDebug = function(enabled) { _COOP_BATTLE_DEBUG = !!enabled; };
    Input.OC_isRealWorld = function () { return isRealWorld_OC(); };
    Input.OC_isHeadspace = function () { return isHeadspace_OC(); };
    Input.OC_canOpenCoopMenu = function (p) { return canOpenCoopMenu_OC(p); };
    Input.OC_getCoopMenuOwnerPlayer = function () { return getCoopMenuOwnerPlayer_OC(); };
    Input.OC_getCoopMenuOwnerActor = function () { return getCoopMenuOwnerActor_OC(); };
    Input.OC_getBattleActorPlayerIndex = function (a) { return getCoopPlayerIndexForBattleActor_OC(a); };
    Input.OC_getBattleActorDevice = function (a) { return getCoopDeviceForBattleActor_OC(a); };
    Input.OC_getAllPlayers = function () { return (typeof $allPlayers !== 'undefined') ? $allPlayers : []; };


    // New method where dir-pad is enabled
    Input._updateGamepadState_OC = function (gamepad, player_idx) {

        var lastState = this._gamepadStates[gamepad.index] || [];
        var newState = [];
        var buttons = gamepad.buttons;
        var axes = gamepad.axes;
        var threshold = 0.5;

        newState[12] = false;
        newState[13] = false;
        newState[14] = false;
        newState[15] = false;

        var d_pad = axes[axes.length - 1]; var d_pad_used = false;

        if (d_pad >= -1 && d_pad < 0.72) { /* D-Pad */
            if (d_pad == -1) { newState[12] = true; d_pad_used = true; } // up
            if (d_pad == -0.4285714030265808) { newState[15] = true; d_pad_used = true; } // right
            if (d_pad == 0.14285719394683838) { newState[13] = true; d_pad_used = true; } // down
            if (d_pad == 0.7142857313156128) { newState[14] = true; d_pad_used = true; } // left
        }

        for (var i = 0; i < buttons.length; i++) {
            newState[i] = buttons[i].pressed;
        }

        if (axes[1] < -threshold) {
            newState[12] = true;    // up
        } else if (axes[1] > threshold) {
            newState[13] = true;    // down
        }

        if (axes[0] < -threshold) {
            newState[14] = true;    // left
        } else if (axes[0] > threshold) {
            newState[15] = true;    // right
        }

        for (var j = 0; j < newState.length; j++) {
            if (newState[j] !== lastState[j]) {
                var buttonName = this.gamepadMapper[j];
                if (buttonName) {
                    this._currentState[buttonName] = newState[j];
                }
            }
        }

        if (newState[4] && !lastState[4] && $gameMap._mapId) $gameMap.focusToPreviousActor(gamepad.index);
        if (newState[5] && !lastState[5] && $gameMap._mapId) $gameMap.focusToNextActor(gamepad.index);

        this._gamepadStates[gamepad.index] = newState;

    };

    // New method to control follower and where dir-pad is enabled
    Input._updateGamepadState2_OC = function (gamepad, player_idx) {

        var lastState = this._OC_gamepadStates[gamepad.index] || [];
        var newState = [];
        var buttons = gamepad.buttons;
        var axes = gamepad.axes;
        var threshold = 0.5;

        newState[12] = false;
        newState[13] = false;
        newState[14] = false;
        newState[15] = false;

        var d_pad = axes[axes.length - 1]; var d_pad_used = false;
        if (d_pad >= -1 && d_pad < 0.72) { /* D-Pad */
            if (d_pad == -1) { newState[12] = true; d_pad_used = true; } // up
            if (d_pad == -0.4285714030265808) { newState[15] = true; d_pad_used = true; } // right
            if (d_pad == 0.14285719394683838) { newState[13] = true; d_pad_used = true; } // down
            if (d_pad == 0.7142857313156128) { newState[14] = true; d_pad_used = true; } // left
        }

        for (var i = 0; i < buttons.length; i++) {
            newState[i] = buttons[i].pressed;
        }

        if (!d_pad_used) {
            if (axes[1] < -threshold) {
                newState[12] = true; // up
            } else if (axes[1] > threshold) {
                newState[13] = true; // down
            }
            if (axes[0] < -threshold) {
                newState[14] = true; // left
            } else if (axes[0] > threshold) {
                newState[15] = true; // right
            }
        }

        this._currentState2[gamepad.index] = newState;
        this._OC_gamepadStates[gamepad.index] = newState;

        var p_follower = (player_idx > 0) ? $allPlayers[player_idx - 1] : null;

        if (p_follower != null && $tempGamePlayer_OC == null && !d_pad_used) {
            if (!(buttons[0].pressed)) p_follower._preventNextOk = false;
            if (!(p_follower._preventNextOk)) p_follower._okIsPressed = buttons[0].pressed;
            p_follower._cancelIsPressed = buttons[1].pressed;
            p_follower._shiftIsPressed = buttons[2].pressed;
            p_follower._menuIsPressed = buttons[3].pressed;
        }

        if (newState[4] && !lastState[4] && typeof $gameMap !== "undefined" && $gameMap && $gameMap._mapId) $gameMap.focusToPreviousActor(gamepad.index);
        if (newState[5] && !lastState[5] && typeof $gameMap !== "undefined" && $gameMap && $gameMap._mapId) $gameMap.focusToNextActor(gamepad.index);

        if (p_follower != null) {
            updateDirs(p_follower, newState);
        }

    };

    // ------------------------------------------------------------------------------
    // Apply to char - Overrides
    // ==============================================================================

    // ------------------------------------------------------------------------------
    // Pluto fix: target "-1" (Player) must point to the VISIBLE player character.
    // Pluto/Spaceline events remove everyone except Kel from the party and then make
    // "the player" (Kel) jump toward Pluto. If the event was started by P2-P4, the
    // temp player object belongs to a removed actor (Follower.actor() == undefined,
    // so it is invisible) and the jump was played on an invisible character.
    // ------------------------------------------------------------------------------
    function isPlutoCutsceneInterpreter_OC(interpreter) {
        try {
            if (!interpreter || !$gameMap) return false;
            var evId = interpreter._eventId || 0;
            if (evId <= 0) return false;
            var ev = $gameMap.event(evId);
            if (!ev || !ev.event) return false;
            var n = (ev.event().name || '').toUpperCase();
            return n.indexOf('PLUTO') !== -1 || n.indexOf('SPACELINE') !== -1 ||
                n.indexOf('ROGUE PLANET') !== -1;
        } catch (e) { return false; }
    }

    function getEventPlayerTarget_OC(interpreter) {
        var temp = (typeof $tempGamePlayer_OC !== "undefined") ? $tempGamePlayer_OC : null;
        if (!temp) return null;
        if (isPlutoCutsceneInterpreter_OC(interpreter)) return null; // use $gamePlayer (P1)
        var act = (typeof temp.actor === "function") ? temp.actor() : null;
        if (!act || !$gameParty || $gameParty.members().indexOf(act) < 0) return null; // actor removed by event
        return temp;
    }

    // Set Movement Route (with Co-op Auto-Gather & Field Skills integration)
    Game_Interpreter.prototype.command205 = function () {
        $gameMap.refreshIfNeeded();
        var target = this._params[0];
        var charObj = null;
        if ($applyToChar_OC != null) {
            charObj = $applyToChar_OC;
        } else if (target === -1 && getEventPlayerTarget_OC(this)) {
            charObj = getEventPlayerTarget_OC(this);
        } else {
            charObj = this.character(target);
        }
        this._character = charObj;
        if (this._character) {
            tryAutoGatherForCinematic_OC(this._character, "command205", this._params[1]);
            this._character.forceMoveRoute(this._params[1]);
            if (this._params[1].wait) {
                this.setWaitMode('route');
            }
        }
        return true;
    };

    // Show Animation (with Co-op Field Skills integration)
    Game_Interpreter.prototype.command212 = function () {
        var target = this._params[0];
        var charObj = null;
        if ($applyToChar_OC != null) {
            charObj = $applyToChar_OC;
        } else if (target === -1 && getEventPlayerTarget_OC(this)) {
            charObj = getEventPlayerTarget_OC(this);
        } else {
            charObj = this.character(target);
        }
        this._character = charObj;
        if (this._character) {
            this._character.requestAnimation(this._params[1]);
            if (this._params[2]) {
                this.setWaitMode('animation');
            }
        } return true;
    };

    // Show Balloon Icon (with Co-op Field Skills integration)
    Game_Interpreter.prototype.command213 = function () {
        var target = this._params[0];
        var charObj = null;
        if ($applyToChar_OC != null) {
            charObj = $applyToChar_OC;
        } else if (target === -1 && getEventPlayerTarget_OC(this)) {
            charObj = getEventPlayerTarget_OC(this);
        } else {
            charObj = this.character(target);
        }
        this._character = charObj;
        if (this._character) {
            this._character.requestBalloon(this._params[1]);
            if (this._params[2]) {
                this.setWaitMode('balloon');
            }
        }
        return true;
    };

    // ------------------------------------------------------------------------------
    // Yanfly - Event chase - Overrides
    // ==============================================================================

    Game_Event.prototype.updateChaseMovement = function () {

        if (this._staggerCount > 0) {
            return this._staggerCount--;
        }
        if (this._stopCount > 0 && this._chasePlayer) {
            var nearest_player = this.getClosestPlayer();
            var direction = this.findDirectionTo(nearest_player.x, nearest_player.y);
            if (direction > 0) {
                var x = this._x;
                var y = this._y;
                this.moveStraight(direction);
                if (x === this._x && y === this._y) this._staggerCount = 20;
            }
        } else if (this._stopCount > 0 && this._fleePlayer) {
            this.updateFleeMovement();
        } else if (this._returnPhase) {
            this.updateMoveReturnAfter();
        } else {
            Yanfly.ECP.Game_Event_updateSelfMovement.call(this);
        }

    };

    Game_Event.prototype.updateFleeDistance = function () {

        if (this._erased) return;
        if (this._fleeRange <= 0) return;

        var nearest_player = this.getClosestPlayer();
        var dis = Math.abs(this.deltaXFrom(nearest_player.x));
        dis += Math.abs(this.deltaYFrom(nearest_player.y));

        if (this.fleeConditions(dis)) {
            this.startEventFlee();
        } else if (this._fleePlayer) {
            this.endEventFlee();
        }

    };

    Game_Event.prototype.canSeePlayer = function () {

        if (!this._seePlayer) return false;

        var nearest_player = this.getClosestPlayer();
        var sx = this.deltaXFrom(nearest_player.x);
        var sy = this.deltaYFrom(nearest_player.y);

        if (Math.abs(sx) > Math.abs(sy)) {
            var direction = (sx > 0) ? 4 : 6;
        } else {
            var direction = (sy > 0) ? 8 : 2;
        }

        if (direction === this.direction()) {
            this._alertLock = this._sightLock;
            return true;
        }

        return false;

    };

    Game_Event.prototype.updateChaseDistance = function () {

        if (this._erased) return;
        if (this._chaseRange <= 0) return;

        var nearest_player = this.getClosestPlayer();
        var dis = Math.abs(this.deltaXFrom(nearest_player.x));
        dis += Math.abs(this.deltaYFrom(nearest_player.y));

        if (this.chaseConditions(dis)) {
            this.startEventChase();
        } else if (this._chasePlayer) {
            this.endEventChase();
        }

    };

    Game_Follower.prototype.checkEventTriggerTouch = function (x, y) {
        if ($gamePlayer.canStartLocalEvents()) {
            this.startMapEvent(x, y, [1, 2], true);
        }
    };

    // ------------------------------------------------------------------------------
    // RMMV core - Overrides
    // ==============================================================================
    Game_Event.prototype.checkEventTriggerTouch = function (x, y) {
        if (!$gameMap.isEventRunning()) {
            if (this._trigger === 2) {
                if ($gamePlayer.pos(x, y)) {
                    if (!this.isJumping()) {
                        this.start();
                    }
                } else {
                    const f = OcRam.followers().find(f => {
                        return f._playerIndex_OC > 0 && f.pos(x, y);
                    }); if (f) this.start();
                }
            }
        }
    };

    Game_Character.prototype.turnTowardPlayer = function () {
        if ($tempGamePlayer_OC) {
            this.turnTowardCharacter($tempGamePlayer_OC);
        } else {
            this.turnTowardCharacter(this.getClosestPlayer());
        }
    };

    Game_Character.prototype.turnAwayFromPlayer = function () {
        this.turnAwayFromCharacter(this.getClosestPlayer());
    };

    Game_Character.prototype.moveTowardPlayer = function () {
        this.moveTowardCharacter(this.getClosestPlayer());
    };

    Game_Character.prototype.moveAwayFromPlayer = function () {
        this.moveAwayFromCharacter(this.getClosestPlayer());
    };

    // Check input for P1, if not present check followers
    Scene_Map.prototype.processMapTouch = function () {

        if (TouchInput.isTriggered() || this._touchCount > 0) {

            if (TouchInput.isPressed()) {

                if (this._touchCount === 0 || this._touchCount >= 15) {
                    var x = $gameMap.canvasToMapX(TouchInput.x);
                    var y = $gameMap.canvasToMapY(TouchInput.y);
                    $gameTemp.setDestination(x, y);
                }

                this._touchCount++;

            } else {

                if (TouchInput.isPressed2()) {
                    var x = $gameMap.canvasToMapX(TouchInput.x2);
                    var y = $gameMap.canvasToMapY(TouchInput.y2);
                    $gameTemp.setDestination2(x, y);
                } else {
                    this._touchCount = 0;
                }

            }

        }

    };

    Input._updateGamepadState = function (gamepad) {

        var buttons = gamepad.buttons; // Always listen to start / select buttons

        if (buttons[_playerDropButton]) {
            if (buttons[_playerDropButton].pressed) {
                if (_playerDropConfirmButton == 0) {
                    dropDevice(gamepad.index);
                } else {
                    if (buttons[_playerDropConfirmButton].pressed) dropDevice(gamepad.index);
                }
            } else {
                if (buttons[_playerJoinButton].pressed) assignDevice(gamepad.index);
            }
        }

        var player_idx = getDevicePlayer(gamepad.index); // To whom this device belongs to?

        if (_playerDevices[_playerInTurn] == gamepad.index || (player_idx == -1 && _playerInTurn == 0)) {
            this._updateGamepadState_OC(gamepad, player_idx);
        }
        if (!_partyInBattle || _partyInBattle) {
            this._updateGamepadState2_OC(gamepad, player_idx);
        }

    };


    var OC_Game_Followers_initialize = Game_Followers.prototype.initialize;
    Game_Followers.prototype.initialize = function () {
        OC_Game_Followers_initialize.apply(this, arguments);
        syncPersistentActorFollowers_OC();
    };

    var OC_Game_Followers_refresh = Game_Followers.prototype.refresh;
    Game_Followers.prototype.refresh = function () {
        OC_Game_Followers_refresh.apply(this, arguments);
        syncPersistentActorFollowers_OC();
    };

    var OC_Game_Player_refresh = Game_Player.prototype.refresh;
    Game_Player.prototype.refresh = function () {
        OC_Game_Player_refresh.apply(this, arguments);
        syncPersistentActorFollowers_OC();
    };

    // Update follower move only on NOT signed members and special cases for gather (with and without fade)
    Game_Followers.prototype.updateMove = function () {
        if (!_followersFollow) return;
        var precedingCharacter = $gamePlayer;
        if (this.areGathering()) {
            if (!_isFading) {
                if ($tempGamePlayer_OC != null) {
                    precedingCharacter = $tempGamePlayer_OC;
                    $gamePlayer.chaseCharacter(precedingCharacter);
                    for (var i = this._data.length - 1; i >= 0; i--) {
                        if (this._data[i]._playerIndex_OC != $tempGamePlayer_OC._playerIndex_OC)
                            this._data[i].chaseCharacter(precedingCharacter);
                    }
                } else {
                    for (var i = this._data.length - 1; i >= 0; i--) {
                        this._data[i].chaseCharacter(precedingCharacter);
                    }
                }
            }
        } else {
            // Dynamically gather all automatic (NPC / unconnected) followers
            var autoFollowers = [];
            for (var i = 0; i < this._data.length; i++) {
                var f = this._data[i];
                if (!f || !f.isVisible()) continue;
                var pIdx = f._playerIndex_OC;
                var isPlayerControlled = (pIdx > 0 && pIdx < 4 && _playerDevices && _playerDevices[pIdx] !== null && _playerDevices[pIdx] !== undefined);
                if (!isPlayerControlled) {
                    autoFollowers.push(f);
                }
            }
            for (var i = autoFollowers.length - 1; i >= 0; i--) {
                precedingCharacter = (i > 0) ? autoFollowers[i - 1] : $gamePlayer;
                autoFollowers[i].chaseCharacter(precedingCharacter);
            }
        }
    };

    var OC_Game_Followers_isSomeoneCollided = Game_Followers.prototype.isSomeoneCollided;
    Game_Followers.prototype.isSomeoneCollided = function (x, y) {
        if ($gameMap && $gameMap.isEventRunning()) {
            return this.visibleFollowers().some(function (follower) {
                if (follower._playerIndex_OC > 0) return false;
                return follower.pos(x, y);
            });
        }
        return OC_Game_Followers_isSomeoneCollided.apply(this, arguments);
    };

    // ------------------------------------------------------------------------------
    // Utility functions
    // ==============================================================================

    // Set and ensure that player in turn variable has been set
    function setPlayerInTurnVar(player_in_turn) {
        if (_playerInTurnVarId > 0) {
            $gameVariables.setValue(_playerInTurnVarId, player_in_turn);
        }
    }

    // Get actual play in turn (on world map) - Keep orginal players as they are...
    function getActualPlayer(orginal_index) {
        var act_curpla = (orginal_index) + 1;
        if (_playerCount == 2) { // Two players
            if (_currentPlayer == 2 && act_curpla == 2) act_curpla = 1;
        } else if (_playerCount == 3) { // Three players
            if (_currentPlayer == 2) {
                if (act_curpla == 3) act_curpla = 1;
                if (act_curpla == 2) act_curpla = 3;
            } else if (_currentPlayer == 3) {
                if (act_curpla == 2) act_curpla = 1;
                if (act_curpla == 3) act_curpla = 2;
            }
        } else if (_playerCount == 4) { // Four players
            if (_currentPlayer == 2) {
                if (act_curpla == 4) act_curpla = 1;
                if (act_curpla == 3) act_curpla = 4;
                if (act_curpla == 2) act_curpla = 3;
            } else if (_currentPlayer == 3) {
                if (act_curpla == 2) {
                    act_curpla = 4;
                } else if (act_curpla == 4) {
                    act_curpla = 2;
                } if (act_curpla == 3) act_curpla = 1;
            } else if (_currentPlayer == 4) {
                if (act_curpla == 2) act_curpla = 1;
                if (act_curpla == 3) act_curpla = 2;
                if (act_curpla == 4) act_curpla = 3;
            }
        } return act_curpla;
    }

    // Update directions for desired player
    function updateDirs(p_follower, current_state) {

        var dir = 0;

        // Main directions
        if (current_state[12]) dir = 8;
        if (current_state[13]) dir = 2;
        if (current_state[14]) dir = 4;
        if (current_state[15]) dir = 6;
        setDir4(p_follower, dir);

        // Diagonal directions
        if (current_state[12] && current_state[14]) dir = 7;
        if (current_state[12] && current_state[15]) dir = 9;
        if (current_state[13] && current_state[14]) dir = 1;
        if (current_state[13] && current_state[15]) dir = 3;
        setDir8(p_follower, dir);

    }

            // ------------------------------------------------------------------------------
    // Co-op Field Skills: Scoped Contextual Leader & Graphic Protection
    // ==============================================================================
    var _contextualLeaderActor_OC = null;

    var OC_Game_Party_leader = Game_Party.prototype.leader;
    Game_Party.prototype.leader = function () {
        if (_contextualLeaderActor_OC) {
            return _contextualLeaderActor_OC;
        }
        return OC_Game_Party_leader.apply(this, arguments);
    };

    // Contextual leader is ONLY active during the synchronous execution of interpreter commands
    var OC_Game_Interpreter_executeCommand = Game_Interpreter.prototype.executeCommand;
    Game_Interpreter.prototype.executeCommand = function () {
        var prevContext = _contextualLeaderActor_OC;
        if (typeof $tempGamePlayer_OC !== "undefined" && $tempGamePlayer_OC && typeof $tempGamePlayer_OC.actor === "function") {
            _contextualLeaderActor_OC = $tempGamePlayer_OC.actor();
        }
                try {
            if (OC_Game_Interpreter_executeCommand) {
                return OC_Game_Interpreter_executeCommand.apply(this, arguments);
            }
            return true;
        } finally {
            _contextualLeaderActor_OC = prevContext;
        }
    };

    // Game_Player (P1/Omori) ALWAYS uses Member 0 as its graphics source, never followers
    Game_Player.prototype.movementGraphicsSource = function () {
        return ($gameParty && $gameParty.members) ? $gameParty.members()[0] : null;
    };

    // Game_Player.prototype.refresh always uses Member 0
    var OC_Game_Player_refresh = Game_Player.prototype.refresh;
    Game_Player.prototype.refresh = function () {
        var actor = ($gameParty && $gameParty.members) ? $gameParty.members()[0] : null;
        var characterName = actor ? actor.characterName() : '';
        var characterIndex = actor ? actor.characterIndex() : 0;
        this.setImage(characterName, characterIndex);
        if (this._followers && typeof this._followers.refresh === "function") {
            this._followers.refresh();
        }
    };

    // =========================================================================
    // Game_Follower Real World Sunny Clone Extensions & Safety Guards
    // =========================================================================
    var OC_Game_Follower_actor = Game_Follower.prototype.actor;
    Game_Follower.prototype.actor = function () {
        if (this._isTemporarySunnyClone_OC) {
            if (typeof $gameActors !== "undefined" && $gameActors && $gameActors.actor) {
                var sActor = $gameActors.actor(8);
                if (sActor) return sActor;
            }
            if (typeof $gameParty !== "undefined" && $gameParty && $gameParty.leader) {
                var ldr = $gameParty.leader();
                if (ldr) return ldr;
            }
            return null;
        }
        if (OC_Game_Follower_actor) return OC_Game_Follower_actor.apply(this, arguments);
        return (typeof $gameParty !== "undefined" && $gameParty && $gameParty.battleMembers) ? $gameParty.battleMembers()[this._memberIndex] : null;
    };

    var OC_Game_Follower_characterName = Game_Follower.prototype.characterName;
    Game_Follower.prototype.characterName = function () {
        if (this._characterName) return this._characterName;
        if (this._isTemporarySunnyClone_OC) {
            var act = this.actor();
            if (act) {
                if (typeof act.isDead === "function" && act.isDead()) return '$Toast';
                if (typeof act.characterName === "function" && act.characterName()) return act.characterName();
            }
            var gpName = (typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.characterName === "function") ? $gamePlayer.characterName() : ($gamePlayer ? $gamePlayer._characterName : '');
            return gpName || '$sunny';
        }
        if (OC_Game_Follower_characterName) {
            try {
                return OC_Game_Follower_characterName.apply(this, arguments);
            } catch (e) {
                var act = (typeof this.actor === "function") ? this.actor() : null;
                if (act) {
                    if (typeof act.isDead === "function" && act.isDead()) return '$Toast';
                    if (typeof act.characterName === "function") return act.characterName();
                }
                return this._characterName || '';
            }
        }
        return this._characterName || '';
    };

    var OC_Game_Follower_characterIndex = Game_Follower.prototype.characterIndex;
    Game_Follower.prototype.characterIndex = function () {
        if (this._characterIndex !== undefined && this._characterIndex !== null) return this._characterIndex;
        if (this._isTemporarySunnyClone_OC) {
            var act = this.actor();
            if (act) {
                if (typeof act.isDead === "function" && act.isDead()) return 5;
                if (typeof act.characterIndex === "function") return act.characterIndex();
            }
            return (typeof $gamePlayer !== "undefined" && $gamePlayer && $gamePlayer.characterIndex) ? $gamePlayer.characterIndex() : 0;
        }
        if (OC_Game_Follower_characterIndex) {
            try {
                return OC_Game_Follower_characterIndex.apply(this, arguments);
            } catch (e) {
                var act = (typeof this.actor === "function") ? this.actor() : null;
                if (act) {
                    if (typeof act.isDead === "function" && act.isDead()) return 5;
                    if (typeof act.characterIndex === "function") return act.characterIndex();
                }
                return this._characterIndex || 0;
            }
        }
        return this._characterIndex || 0;
    };

    Game_Follower.prototype.movementGraphicsSource = function () {
        if (this._isTemporarySunnyClone_OC) {
            return this.actor();
        }
        return (typeof this.actor === "function") ? this.actor() : null;
    };

    var OC_Game_Follower_shouldUseRunningGraphics = Game_Follower.prototype.shouldUseRunningGraphics;
    Game_Follower.prototype.shouldUseRunningGraphics = function () {
        if (this._playerIndex_OC > 0) {
            return this.isDashing();
        }
        if (OC_Game_Follower_shouldUseRunningGraphics) {
            return OC_Game_Follower_shouldUseRunningGraphics.apply(this, arguments);
        }
        return (typeof $gamePlayer !== "undefined" && $gamePlayer && $gamePlayer.isDashing) ? $gamePlayer.isDashing() : false;
    };

    var OC_Game_Follower_canUpdateMovementGraphics = Game_Follower.prototype.canUpdateMovementGraphics;
    Game_Follower.prototype.canUpdateMovementGraphics = function () {
        if (this._isTemporarySunnyClone_OC || this._playerIndex_OC > 0) {
            var source = this.movementGraphicsSource();
            if (source) {
                var isAlive = (typeof source.isAlive === "function") ? source.isAlive() : true;
                return this.isVisible() && isAlive;
            }
            return false;
        }
        if (OC_Game_Follower_canUpdateMovementGraphics) {
            return OC_Game_Follower_canUpdateMovementGraphics.apply(this, arguments);
        }
        return false;
    };

    var OC_Game_Follower_isVisible = Game_Follower.prototype.isVisible;
    Game_Follower.prototype.isVisible = function () {
        if (this._isTemporarySunnyClone_OC) {
            var pIdx = this._playerIndex_OC;
            var hasDevice = (pIdx > 0 && pIdx < 4 && _playerDevices && _playerDevices[pIdx] !== null && _playerDevices[pIdx] !== undefined);
            var gpTrans = ($gamePlayer && typeof $gamePlayer.isTransparent === "function") ? $gamePlayer.isTransparent() : false;
            return hasDevice && !this._hiddenInBattle_OC && !gpTrans;
        }
        if (OC_Game_Follower_isVisible) return OC_Game_Follower_isVisible.apply(this, arguments);
        var act = (typeof this.actor === "function") ? this.actor() : null;
        var followersVisible = ($gamePlayer && typeof $gamePlayer.followers === "function" && $gamePlayer.followers()) ? $gamePlayer.followers().isVisible() : true;
        return !!(act && followersVisible);
    };

    var OC_Game_Follower_refresh = Game_Follower.prototype.refresh;
    Game_Follower.prototype.refresh = function () {
        if (this._isTemporarySunnyClone_OC) {
            var act = this.actor();
            var cName = (act && typeof act.characterName === "function") ? act.characterName() : '';
            var cIdx = (act && typeof act.characterIndex === "function") ? act.characterIndex() : 0;
            if (!cName && typeof $gamePlayer !== "undefined" && $gamePlayer) {
                cName = (typeof $gamePlayer.characterName === "function") ? $gamePlayer.characterName() : ($gamePlayer._characterName || '');
                cIdx = (typeof $gamePlayer.characterIndex === "function") ? $gamePlayer.characterIndex() : ($gamePlayer._characterIndex || 0);
            }
            if (!cName) cName = '$sunny';
            this.setImage(cName, cIdx);
            return;
        }
        if (OC_Game_Follower_refresh) {
            OC_Game_Follower_refresh.apply(this, arguments);
        } else {
            var act = (typeof this.actor === "function") ? this.actor() : null;
            var cName = (act && typeof act.characterName === "function") ? act.characterName() : '';
            var cIdx = (act && typeof act.characterIndex === "function") ? act.characterIndex() : 0;
            this.setImage(cName, cIdx);
        }
    };

// ------------------------------------------------------------------------------
    // Co-op Auto-Gather in Cinematics Subsystem (Targeted Path Collision)
    // ==============================================================================
    var _autoGatherState_OC = "idle"; // "idle" | "gathering" | "completed"
    var _isAutoGathering_OC = false;
    var _lastAutoGatherEventId_OC = 0;

    function resetAutoGatherState_OC() {
        _autoGatherState_OC = "idle";
        _isAutoGathering_OC = false;
        _lastAutoGatherEventId_OC = 0;
    }

    function calculateMoveRoutePath_OC(sourceChar, moveRoute) {
        if (!sourceChar || !moveRoute || !moveRoute.list || !Array.isArray(moveRoute.list)) {
            return [];
        }

        var startX = sourceChar._x !== undefined ? sourceChar._x : (sourceChar.x ? sourceChar.x() : 0);
        var startY = sourceChar._y !== undefined ? sourceChar._y : (sourceChar.y ? sourceChar.y() : 0);
        var curDir = (typeof sourceChar.direction === "function") ? sourceChar.direction() : (sourceChar._direction || 2);

        var curX = startX;
        var curY = startY;
        var pathTiles = [];

        function addTile(tx, ty) {
            if (typeof $gameMap !== "undefined" && $gameMap) {
                if (typeof $gameMap.roundX === "function") tx = $gameMap.roundX(tx);
                if (typeof $gameMap.roundY === "function") ty = $gameMap.roundY(ty);
            }
            for (var p = 0; p < pathTiles.length; p++) {
                if (pathTiles[p].x === tx && pathTiles[p].y === ty) return;
            }
            pathTiles.push({ x: tx, y: ty });
        }

        var list = moveRoute.list;
        for (var i = 0; i < list.length; i++) {
            var cmd = list[i];
            if (!cmd) continue;
            var code = cmd.code;
            var params = cmd.parameters || [];

            switch (code) {
                case 1: // Move Down
                    curY += 1; curDir = 2; addTile(curX, curY); break;
                case 2: // Move Left
                    curX -= 1; curDir = 4; addTile(curX, curY); break;
                case 3: // Move Right
                    curX += 1; curDir = 6; addTile(curX, curY); break;
                case 4: // Move Up
                    curY -= 1; curDir = 8; addTile(curX, curY); break;
                case 5: // Move Lower Left
                    curX -= 1; curY += 1; curDir = 2; addTile(curX, curY); break;
                case 6: // Move Lower Right
                    curX += 1; curY += 1; curDir = 2; addTile(curX, curY); break;
                case 7: // Move Upper Left
                    curX -= 1; curY -= 1; curDir = 8; addTile(curX, curY); break;
                case 8: // Move Upper Right
                    curX += 1; curY -= 1; curDir = 8; addTile(curX, curY); break;
                case 12: // Move Forward
                    if (curDir === 2) curY += 1;
                    else if (curDir === 4) curX -= 1;
                    else if (curDir === 6) curX += 1;
                    else if (curDir === 8) curY -= 1;
                    addTile(curX, curY);
                    break;
                case 13: // Move Backward
                    if (curDir === 2) curY -= 1;
                    else if (curDir === 4) curX += 1;
                    else if (curDir === 6) curX -= 1;
                    else if (curDir === 8) curY += 1;
                    addTile(curX, curY);
                    break;
                case 14: // Jump
                    curX += (params[0] || 0);
                    curY += (params[1] || 0);
                    addTile(curX, curY);
                    break;
                case 16: curDir = 2; break; // Turn Down
                case 17: curDir = 4; break; // Turn Left
                case 18: curDir = 6; break; // Turn Right
                case 19: curDir = 8; break; // Turn Up
                case 0: break; // End of list
                default: break;
            }
        }

        return pathTiles;
    }

    function tryAutoGatherForCinematic_OC(sourceChar, reason, moveRoute) {
        if (typeof $gameMap === "undefined" || !$gameMap || typeof $gamePlayer === "undefined" || !$gamePlayer) {
            return false;
        }

        var followers = ($gamePlayer._followers && typeof $gamePlayer._followers.visibleFollowers === "function") 
            ? $gamePlayer._followers.visibleFollowers() : [];
        if (!followers || followers.length === 0) return false;

        // Calculate all tiles traversed by this move route
        var pathTiles = calculateMoveRoutePath_OC(sourceChar, moveRoute);
        if (!pathTiles || pathTiles.length === 0) {
            // No movement path -> no obstruction -> do not gather anyone
            return false;
        }

        // Find ONLY the followers that are located on any of the path tiles
        var obstructingFollowers = [];
        for (var f = 0; f < followers.length; f++) {
            var flw = followers[f];
            if (!flw) continue;
            if (typeof flw.isVisible === "function" && !flw.isVisible()) continue;
            // If the follower itself is the character executing the route, it does not block itself
            if (flw === sourceChar) continue;

            var fx = flw._x;
            var fy = flw._y;

            var isObstructing = false;
            for (var p = 0; p < pathTiles.length; p++) {
                if (pathTiles[p].x === fx && pathTiles[p].y === fy) {
                    isObstructing = true;
                    break;
                }
            }

            if (isObstructing) {
                obstructingFollowers.push(flw);
            }
        }

        // If nobody is in the middle of the path, do NOT gather anyone!
        if (obstructingFollowers.length === 0) {
            return false;
        }

        _autoGatherState_OC = "gathering";
        _isAutoGathering_OC = true;
        var omoriX = $gamePlayer._x;
        var omoriY = $gamePlayer._y;
        var omoriDir = (typeof $gamePlayer.direction === "function") ? $gamePlayer.direction() : ($gamePlayer._direction || 2);

        for (var o = 0; o < obstructingFollowers.length; o++) {
            var followerToGather = obstructingFollowers[o];
            var actorObj = (typeof followerToGather.actor === "function") ? followerToGather.actor() : null;
            var actorName = actorObj ? (typeof actorObj.name === "function" ? actorObj.name() : actorObj._name) : ("P" + (followerToGather._playerIndex_OC + 1));

            console.log("[COOP AUTO-GATHER] Path obstruction detected: " + actorName + " at (" + followerToGather._x + ", " + followerToGather._y + ") is in movement path. Regrouping to Omori's position (" + omoriX + ", " + omoriY + ")");

            followerToGather._x = omoriX;
            followerToGather._y = omoriY;
            followerToGather._realX = omoriX;
            followerToGather._realY = omoriY;
            if (typeof followerToGather.setDirection === "function") {
                followerToGather.setDirection(omoriDir);
            }
            followerToGather._directionFix = false;
            followerToGather._through = false;
            if (typeof followerToGather.resetStopCount === "function") {
                followerToGather.resetStopCount();
            }
        }

        if (typeof $gameTemp !== "undefined" && $gameTemp && typeof $gameTemp.clearDestination2 === "function") {
            $gameTemp.clearDestination2();
        }

        var curEvId = ($gameMap && $gameMap._interpreter && $gameMap._interpreter._eventId) ? $gameMap._interpreter._eventId : 0;
        _lastAutoGatherEventId_OC = curEvId;
        _isAutoGathering_OC = false;
        _autoGatherState_OC = "completed";
        return true;
    }

    // Hook Game_Character.prototype.forceMoveRoute for player / followers / events
    var OC_Game_Character_forceMoveRoute = Game_Character.prototype.forceMoveRoute;
    Game_Character.prototype.forceMoveRoute = function (moveRoute) {
        if (this === $gamePlayer || (typeof this.isFollower_OC === "function" && this.isFollower_OC()) || (typeof this.eventId === "function" && this.eventId() > 0)) {
            tryAutoGatherForCinematic_OC(this, "forceMoveRoute", moveRoute);
        }
        OC_Game_Character_forceMoveRoute.apply(this, arguments);
    };

    // Hook Game_Map.prototype.update to restore state when cinematic ends
    var OC_Game_Map_update = Game_Map.prototype.update;
    Game_Map.prototype.update = function (sceneActive) {
        OC_Game_Map_update.apply(this, arguments);
        if (this.isEventRunning && !this.isEventRunning() && _autoGatherState_OC !== "idle") {
            _autoGatherState_OC = "idle";
            _lastAutoGatherEventId_OC = 0;
        }
    };

    // ------------------------------------------------------------------------------
    // Persistent Actor ID <-> Player Index Mapping System (Master Battle System)
    // ==============================================================================
    var _COOP_BATTLE_DEBUG = true;
    var _coopKeyHoldTimes = {};
    var _lastLoggedCoopActorId = null;
    var _lastLoggedCoopWindowName = null;
    var _lastLoggedCoopDeviceIndex = null;
    var _lastCoopDisconnectionPIdx = {};
    var _lastActiveChainLogged = false;
    var _lastEnergySkillLogged = false;

    var _actorPlayerBindings = {
        1: 0, // Omori / Sunny -> P1 (index 0)
        2: 1, // Aubrey -> P2 (index 1)
        3: 2, // Kel -> P3 (index 2)
        4: 3, // Hero -> P4 (index 3)
        8: 0, // Sunny (RW) -> P1
        9: 1, // Aubrey (RW) -> P2
        10: 2, // Kel (RW) -> P3
        11: 3  // Hero (RW) -> P4
    };

    function consumeAllCoopTriggers_OC() {
        var keys = ["ok", "cancel", "up", "down", "left", "right", "pageup", "pagedown", "shift", "menu"];
        var devices = [-1, -2, 0, 1, 2, 3];
        for (var d = 0; d < devices.length; d++) {
            var dev = devices[d];
            for (var k = 0; k < keys.length; k++) {
                var lookup = dev + ":" + keys[k];
                if (_coopKeyHoldTimes[lookup] === 1) {
                    _coopKeyHoldTimes[lookup] = 2; // Advance beyond trigger frame
                }
            }
        }
        if (typeof Input !== "undefined" && Input._previousState && Input._currentState) {
            for (var i = 0; i < keys.length; i++) {
                var kn = keys[i];
                if (Input._currentState[kn]) {
                    Input._previousState[kn] = true;
                }
            }
        }
    }

    function logCoopBattleFlow_OC(actionName, customInfo) {
        var actor = (typeof BattleManager !== "undefined" && BattleManager.actor) ? BattleManager.actor() : null;
        var aid = actor && actor.actorId ? (typeof actor.actorId === "function" ? actor.actorId() : actor.actorId) : "none";
        var aName = actor && actor.name ? (typeof actor.name === "function" ? actor.name() : actor.name) : "none";
        var partyIndex = (actor && typeof $gameParty !== "undefined" && $gameParty.members) ? $gameParty.members().indexOf(actor) : -1;
        var info = actor ? getCoopDeviceForBattleActor_OC(actor) : { nominalPlayer: 1, effectivePlayer: 1, deviceIndex: -1, deviceName: "Keyboard 1" };
        var bmPhase = (typeof BattleManager !== "undefined" && BattleManager._phase) ? BattleManager._phase : "unknown";
        var activeWin = getActiveCoopBattleWindow_OC();
        var winName = activeWin ? (activeWin.constructor ? activeWin.constructor.name : "Window") : "none";
        var winActive = activeWin ? !!activeWin.active : false;
        var winVisible = activeWin ? (activeWin.visible !== undefined ? !!activeWin.visible : true) : false;
        var winOpen = activeWin ? (activeWin.isOpen ? activeWin.isOpen() : (activeWin.openness >= 255)) : false;
        var cursorIndex = activeWin ? (activeWin.index ? activeWin.index() : -1) : -1;
        var customExtra = customInfo ? " | extra=" + customInfo : "";

        console.log("[COOP BATTLE MASTER DEBUG] " + actionName +
            " | actorId=" + aid +
            " | actorName=" + aName +
            " | partyIndex=" + partyIndex +
            " | player=P" + info.effectivePlayer + " (Nominal: P" + info.nominalPlayer + ")" +
            " | device=" + info.deviceIndex + " (" + info.deviceName + ")" +
            " | _playerInTurn=" + (_playerInTurn + 1) +
            " | BM.actor=" + (actor ? aName : "null") +
            " | BM.phase=" + bmPhase +
            " | window=" + winName +
            " | winActive=" + winActive +
            " | winVisible=" + winVisible +
            " | winOpen=" + winOpen +
            " | cursorIndex=" + cursorIndex +
            customExtra
        );
    }

    function logCoopBattleTurnState_OC(actor, activeWin, info, label) {
        var aid = actor && actor.actorId ? (typeof actor.actorId === "function" ? actor.actorId() : actor.actorId) : -1;
        var actorName = actor && actor.name ? (typeof actor.name === "function" ? actor.name() : actor.name) : "Unknown";
        var partyIndex = (typeof $gameParty !== "undefined" && $gameParty.members) ? $gameParty.members().indexOf(actor) : -1;
        var isDead = actor && actor.isDead ? actor.isDead() : false;
        var isToast = isDead || (actor && actor.isStateAffected ? actor.isStateAffected(1) : false);
        var canInput = actor && actor.canInput ? actor.canInput() : true;
        var winName = activeWin ? (activeWin.constructor ? activeWin.constructor.name : "Window") : "none";
        var winActive = activeWin ? !!activeWin.active : false;
        var winOpen = activeWin ? (activeWin.isOpen ? activeWin.isOpen() : (activeWin.openness >= 255)) : false;
        var winVisible = activeWin ? !!activeWin.visible : false;
        var cursorIndex = activeWin ? (activeWin.index ? activeWin.index() : -1) : -1;

        console.log("[COOP BATTLE MASTER DEBUG] TurnState " + (label ? "(" + label + ") " : "") +
            "Actor " + actorName + " | actorId=" + aid + " | partyIndex=" + partyIndex +
            " | player=" + info.nominalPlayer + " | effectivePlayer=" + info.effectivePlayer +
            " | device=" + info.deviceIndex + " (" + info.deviceName + ")" +
            " | _playerInTurn=" + (_playerInTurn + 1) +
            " | dead=" + isDead + " | toast=" + isToast + " | canInput=" + canInput +
            " | window=" + winName + " | active=" + winActive + " | open=" + winOpen + " | visible=" + winVisible + " | cursorIndex=" + cursorIndex);
    }

    function logCoopBattleDeviceState_OC() {
        var gpStatus = [];
        if (typeof navigator !== "undefined" && navigator.getGamepads) {
            var gps = navigator.getGamepads();
            for (var i = 0; i < (gps ? gps.length : 0); i++) {
                if (gps[i]) gpStatus.push("GP" + i + ":conn=" + gps[i].connected);
            }
        }
        var p2Dev = _playerDevices[1];
        var p2Conn = (p2Dev !== null && p2Dev !== undefined);
        var p2Reading = false;
        if (p2Dev === -1) {
            p2Reading = true;
        } else if (p2Dev === -2) {
            p2Reading = !!(Input._currentState2 && Input._currentState2[-2]);
        } else if (p2Dev >= 0 && typeof navigator !== "undefined" && navigator.getGamepads) {
            var gpList = navigator.getGamepads();
            p2Reading = !!(gpList && gpList[p2Dev] && gpList[p2Dev].connected);
        }

        console.log("[COOP BATTLE MASTER DEBUG] Device State: _playerDevices=[" + _playerDevices.join(", ") +
            "] | _actorPlayerBindings=" + JSON.stringify(_actorPlayerBindings) +
            " | Gamepads=[" + gpStatus.join(", ") + "]" +
            " | P2Connected=" + p2Conn + " | P2Reading=" + p2Reading);
    }

    function logCoopBattleInputEvent_OC(actionName, info, deviceIndex, accepted, blockReason) {
        var keyName = actionName.split(": ")[1] || actionName;
        var isP = isCoopDeviceKeyPressed_OC(deviceIndex, keyName.toLowerCase());
        var isT = isCoopDeviceKeyTriggered_OC(deviceIndex, keyName.toLowerCase());
        var isR = isCoopDeviceKeyRepeated_OC(deviceIndex, keyName.toLowerCase());
        var cs = Input._currentState ? JSON.stringify(Input._currentState) : "{}";
        var cs2 = (Input._currentState2 && Input._currentState2[deviceIndex]) ? JSON.stringify(Input._currentState2[deviceIndex]) : "{}";

        console.log("[COOP BATTLE INPUT DEBUG] " + actionName +
            " | Player=P" + info.effectivePlayer + " | Device=" + deviceIndex + " (" + info.deviceName + ")" +
            " | isPressed=" + isP + " | isTriggered=" + isT + " | isRepeated=" + isR +
            " | accepted=" + accepted + (blockReason ? " | blockedBy=" + blockReason : "") +
            " | _currentState=" + cs + " | _currentState2=" + cs2);
    }

    function getCoopPlayerForActorId_OC(actorId) {
        if (!actorId) return -1;
        if (actorId === 1 || actorId === 8) return 0; // Omori / Sunny is always P1
        if (_actorPlayerBindings[actorId] !== undefined) return _actorPlayerBindings[actorId];
        if (actorId === 2 || actorId === 9) return 1; // Aubrey -> P2
        if (actorId === 3 || actorId === 10) return 2; // Kel -> P3
        if (actorId === 4 || actorId === 11) return 3; // Hero -> P4
        return -1;
    }

    function getCoopActorIdForPlayer_OC(playerIndex) {
        if (playerIndex === 0) return 1;
        for (var aid in _actorPlayerBindings) {
            if (_actorPlayerBindings[aid] === playerIndex) return Number(aid);
        }
        if (playerIndex === 1) return 2;
        if (playerIndex === 2) return 3;
        if (playerIndex === 3) return 4;
        return -1;
    }

    function bindCoopActorToPlayer_OC(actorId, playerIndex) {
        if (actorId && playerIndex >= 0 && playerIndex < 4) {
            _actorPlayerBindings[actorId] = playerIndex;
        }
    }

    function isRealWorld_OC() {
        if (typeof $gameParty === "undefined" || !$gameParty || !$gameParty.leader) return false;
        var leader = $gameParty.leader();
        if (!leader) return false;
        var aid = leader.actorId ? (typeof leader.actorId === "function" ? leader.actorId() : leader.actorId) : -1;
        return aid === 8; // Sunny is Actor 8
    }

    function isHeadspace_OC() {
        if (typeof $gameParty === "undefined" || !$gameParty || !$gameParty.leader) return false;
        var leader = $gameParty.leader();
        if (!leader) return false;
        var aid = leader.actorId ? (typeof leader.actorId === "function" ? leader.actorId() : leader.actorId) : -1;
        return aid === 1; // Omori is Actor 1
    }

    var _pendingFollowerSync_OC = false;
    function requestFollowerSync_OC() {
        _pendingFollowerSync_OC = true;
    }

    function syncPersistentActorFollowers_OC() {
        try {
            if (typeof $gamePlayer === "undefined" || !$gamePlayer || !$gamePlayer._followers || !$gamePlayer._followers._data) return;
            if (typeof $gameParty === "undefined" || !$gameParty || !$gameParty.members) return;
            if (typeof _playerDevices === "undefined" || !_playerDevices) return;
            var fData = $gamePlayer._followers._data;
            if (!Array.isArray(fData)) return;

            // Capture previous positions of active players to preserve across party changes
            var prevPositions = {};
            for (var p = 1; p < 4; p++) {
                if ($allPlayers[p]) {
                    var px = (typeof $allPlayers[p].x === "function") ? $allPlayers[p].x() : (typeof $allPlayers[p].x === "number" ? $allPlayers[p].x : $allPlayers[p]._x);
                    var py = (typeof $allPlayers[p].y === "function") ? $allPlayers[p].y() : (typeof $allPlayers[p].y === "number" ? $allPlayers[p].y : $allPlayers[p]._y);
                    if (typeof px === "number" && typeof py === "number") {
                        prevPositions[p] = {
                            x: px,
                            y: py,
                            direction: (typeof $allPlayers[p].direction === "function") ? $allPlayers[p].direction() : 2
                        };
                    }
                }
            }

            $allPlayers[1] = null;
            $allPlayers[2] = null;
            $allPlayers[3] = null;
            _membersNotSigned = [];

            var autoList = [];
            var playerList = [];

            var isRW = isRealWorld_OC();

            if (!isRW) {
                // =========================================================================
                // Headspace Party Sync (Omori=P1, Aubrey=P2, Kel=P3, Hero=P4)
                // =========================================================================
                for (var i = 0; i < fData.length; i++) {
                    var follower = fData[i];
                    if (!follower) continue;
                    follower._isTemporarySunnyClone_OC = false;
                    var actor = (typeof follower.actor === "function") ? follower.actor() : null;
                    if (!actor && $gameParty.members) {
                        var members = $gameParty.members();
                        if (members && members[i + 1]) actor = members[i + 1];
                    }
                    if (!actor) {
                        follower._playerIndex_OC = 0;
                        follower._deviceIndex_OC = null;
                        continue;
                    }
                    var aid = actor.actorId ? (typeof actor.actorId === "function" ? actor.actorId() : actor.actorId) : -1;
                    var assignedP = getCoopPlayerForActorId_OC(aid);
                    var hasDevice = (assignedP > 0 && assignedP < 4 && _playerDevices && _playerDevices[assignedP] !== null && _playerDevices[assignedP] !== undefined);

                    if (hasDevice) {
                        follower._playerIndex_OC = assignedP;
                        follower._deviceIndex_OC = _playerDevices[assignedP];
                        $allPlayers[assignedP] = follower;

                        if (prevPositions[assignedP] && typeof follower.locate === "function") {
                            follower.locate(prevPositions[assignedP].x, prevPositions[assignedP].y);
                            if (typeof follower.setDirection === "function") follower.setDirection(prevPositions[assignedP].direction);
                        }

                        var actName = actor.name ? (typeof actor.name === "function" ? actor.name() : actor.name) : ("Actor" + aid);
                        playerList.push("P" + (assignedP + 1) + ":" + actName + "(dev=" + _playerDevices[assignedP] + ")");
                    } else {
                        follower._playerIndex_OC = 0;
                        follower._deviceIndex_OC = null;
                        _membersNotSigned.push(follower);
                        var actName = actor.name ? (typeof actor.name === "function" ? actor.name() : actor.name) : ("Actor" + aid);
                        autoList.push(actName);
                    }
                    if (typeof follower.refresh === "function") follower.refresh();
                }
            } else {
                // =========================================================================
                // Real World Dynamic Sync (Sunny=P1, Real Actors or Temporary Sunny Clones)
                // =========================================================================
                var usedFollowerSlots = {};
                var assignedPlayers = {};

                // 1. First pass: Bind any real party members present (Aubrey=9, Kel=10, Hero=11)
                var partyMembers = $gameParty.members() || [];
                for (var m = 1; m < partyMembers.length; m++) {
                    var realActor = partyMembers[m];
                    if (!realActor) continue;
                    var realAid = realActor.actorId ? (typeof realActor.actorId === "function" ? realActor.actorId() : realActor.actorId) : -1;
                    var targetP = getCoopPlayerForActorId_OC(realAid); // P2 for 9, P3 for 10, P4 for 11

                    if (targetP > 0 && targetP < 4) {
                        var fSlot = -1;
                        for (var s = 0; s < fData.length; s++) {
                            if (!usedFollowerSlots[s] && fData[s]) {
                                fSlot = s;
                                break;
                            }
                        }

                        if (fSlot >= 0 && fData[fSlot]) {
                            var realFollower = fData[fSlot];
                            usedFollowerSlots[fSlot] = true;
                            assignedPlayers[targetP] = true;
                            realFollower._isTemporarySunnyClone_OC = false;

                            var hasDev = (_playerDevices && _playerDevices[targetP] !== null && _playerDevices[targetP] !== undefined);
                            if (hasDev) {
                                realFollower._playerIndex_OC = targetP;
                                realFollower._deviceIndex_OC = _playerDevices[targetP];
                                $allPlayers[targetP] = realFollower;

                                if (prevPositions[targetP] && typeof realFollower.locate === "function") {
                                    realFollower.locate(prevPositions[targetP].x, prevPositions[targetP].y);
                                    if (typeof realFollower.setDirection === "function") realFollower.setDirection(prevPositions[targetP].direction);
                                }

                                var actName = realActor.name ? (typeof realActor.name === "function" ? realActor.name() : realActor.name) : ("Actor" + realAid);
                                playerList.push("P" + (targetP + 1) + ":" + actName + "(dev=" + _playerDevices[targetP] + ")");
                            } else {
                                realFollower._playerIndex_OC = 0;
                                realFollower._deviceIndex_OC = null;
                                _membersNotSigned.push(realFollower);
                                var actName = realActor.name ? (typeof realActor.name === "function" ? realActor.name() : realActor.name) : ("Actor" + realAid);
                                autoList.push(actName);
                            }
                            if (typeof realFollower.refresh === "function") realFollower.refresh();
                        }
                    }
                }

                // 2. Second pass: Assign temporary Sunny clones for connected players whose real actor is not yet in party
                for (var pIdx = 1; pIdx < 4; pIdx++) {
                    if (assignedPlayers[pIdx]) continue; // Already assigned real actor

                    var hasDev = (_playerDevices && _playerDevices[pIdx] !== null && _playerDevices[pIdx] !== undefined);
                    if (hasDev) {
                        var fSlot = -1;
                        for (var s = 0; s < fData.length; s++) {
                            if (!usedFollowerSlots[s]) {
                                fSlot = s;
                                break;
                            }
                        }

                        if (fSlot >= 0 && fData[fSlot]) {
                            var cloneFollower = fData[fSlot];
                            usedFollowerSlots[fSlot] = true;
                            assignedPlayers[pIdx] = true;

                            cloneFollower._isTemporarySunnyClone_OC = true;
                            cloneFollower._playerIndex_OC = pIdx;
                            cloneFollower._deviceIndex_OC = _playerDevices[pIdx];
                            $allPlayers[pIdx] = cloneFollower;

                            if (typeof cloneFollower.setTransparent === "function") cloneFollower.setTransparent(false);
                            if (typeof cloneFollower.setOpacity === "function") cloneFollower.setOpacity(255);

                            if (prevPositions[pIdx] && typeof cloneFollower.locate === "function") {
                                cloneFollower.locate(prevPositions[pIdx].x, prevPositions[pIdx].y);
                                if (typeof cloneFollower.setDirection === "function") cloneFollower.setDirection(prevPositions[pIdx].direction);
                            } else if ($gamePlayer && typeof cloneFollower.locate === "function") {
                                var gpx = (typeof $gamePlayer.x === "function") ? $gamePlayer.x() : (typeof $gamePlayer.x === "number" ? $gamePlayer.x : $gamePlayer._x);
                                var gpy = (typeof $gamePlayer.y === "function") ? $gamePlayer.y() : (typeof $gamePlayer.y === "number" ? $gamePlayer.y : $gamePlayer._y);
                                var gpDir = (typeof $gamePlayer.direction === "function") ? $gamePlayer.direction() : 2;
                                cloneFollower.locate(gpx || 0, gpy || 0);
                                if (typeof cloneFollower.setDirection === "function") cloneFollower.setDirection(gpDir);
                            }

                            if (typeof cloneFollower.refresh === "function") cloneFollower.refresh();
                            playerList.push("P" + (pIdx + 1) + ":SunnyClone(dev=" + _playerDevices[pIdx] + ")");
                        }
                    }
                }

                // 3. Third pass: Any remaining unused follower slots are reset and kept hidden
                for (var s = 0; s < fData.length; s++) {
                    if (!usedFollowerSlots[s] && fData[s]) {
                        var f = fData[s];
                        f._isTemporarySunnyClone_OC = false;
                        f._playerIndex_OC = 0;
                        f._deviceIndex_OC = null;
                        if (typeof f.setImage === "function") f.setImage('', 0);
                    }
                }
            }

            console.log("[COOP FOLLOWER DEBUG] Sync Followers (" + (isRW ? "RealWorld" : "Headspace") + "): Auto=[" + autoList.join(", ") + "] | ActivePlayers=[" + playerList.join(", ") + "]");
        } catch (e) {
            console.error("[COOP FOLLOWER] Safe sync error caught in syncPersistentActorFollowers_OC:", e);
        }
    }

    function getCoopPlayerIndexForBattleActor_OC(actor) {
        if (!actor) return 0;
        var aid = actor.actorId ? (typeof actor.actorId === "function" ? actor.actorId() : actor.actorId) : -1;
        if (aid > 0) {
            var pIdx = getCoopPlayerForActorId_OC(aid);
            if (pIdx >= 0 && pIdx < 4) return pIdx;
        }
        if (typeof $gameParty !== "undefined" && $gameParty._actors && actor.actorId) {
            var pIdx = $gameParty._actors.indexOf(actor.actorId());
            if (pIdx >= 0) return pIdx;
        }
        return 0;
    }

    function getCoopDeviceForBattleActor_OC(actor) {
        var nomP = getCoopPlayerIndexForBattleActor_OC(actor);
        var dev = (typeof _playerDevices !== "undefined") ? _playerDevices[nomP] : null;
        var isFallback = false;
        var effP = nomP;
        if (dev === null || dev === undefined) {
            effP = 0;
            dev = (_playerDevices && _playerDevices[0] !== null && _playerDevices[0] !== undefined) ? _playerDevices[0] : -1;
            if (nomP !== 0) isFallback = true;
        }
        var devName = (dev === -1) ? "Keyboard 1" : ((dev === -2) ? "Keyboard 2" : ("Gamepad " + dev));
        return {
            nominalPlayer: nomP + 1,
            effectivePlayer: effP + 1,
            deviceIndex: dev,
            deviceName: devName,
            isFallback: isFallback,
            actorName: actor && actor.name ? (typeof actor.name === "function" ? actor.name() : actor.name) : "Unknown"
        };
    }

    function getCoopBattleController_OC(actor) {
        return getCoopDeviceForBattleActor_OC(actor);
    }

    function isCoopBattleWindow_OC(win) {
        if (!win) return false;
        var inBattle = _partyInBattle || (typeof SceneManager !== "undefined" && SceneManager._scene && SceneManager._scene instanceof Scene_Battle);
        if (!inBattle) return false;
        if (typeof BattleManager === "undefined" || !BattleManager.isInputting || !BattleManager.isInputting()) {
            return false;
        }
        if (BattleManager._phase !== "input") {
            return false;
        }
        if (typeof Window_Selectable !== "undefined" && win instanceof Window_Selectable) {
            if (win.isOpenAndActive && win.isOpenAndActive()) return true;
            if (win.active && (win.visible !== false) && (win.openness === undefined || win.openness > 0)) return true;
        }
        return false;
    }

    function getActiveCoopBattleWindow_OC() {
        if (typeof SceneManager === "undefined" || !SceneManager._scene || !(SceneManager._scene instanceof Scene_Battle)) return null;
        var scene = SceneManager._scene;
        var candidateWindows = [
            scene._enemyWindow,
            scene._actorWindow,
            scene._skillWindow,
            scene._itemWindow,
            scene._actorCommandWindow,
            scene._partyCommandWindow
        ];
        for (var i = 0; i < candidateWindows.length; i++) {
            var win = candidateWindows[i];
            if (win && (win.isOpenAndActive ? win.isOpenAndActive() : (win.active && win.visible))) {
                return win;
            }
        }
        return null;
    }

    function getActiveCoopBattleController_OC(win) {
        if (typeof Window_PartyCommand !== "undefined" && win instanceof Window_PartyCommand) {
            var dev = (_playerDevices && _playerDevices[0] !== null && _playerDevices[0] !== undefined) ? _playerDevices[0] : -1;
            var devName = (dev === -1) ? "Keyboard 1" : ((dev === -2) ? "Keyboard 2" : ("Gamepad " + dev));
            return { nominalPlayer: 1, effectivePlayer: 1, deviceIndex: dev, deviceName: devName, isFallback: false, actorName: "Party" };
        }
        var actor = (typeof BattleManager !== "undefined") ? BattleManager.actor() : null;
        return getCoopDeviceForBattleActor_OC(actor);
    }

    function isCoopRawKeyPressed_OC(deviceIndex, keyName) {
        if (deviceIndex === -1) {
            if (keyName === "escape" || keyName === "cancel") {
                return !!(Input._currentState["cancel"] || Input._currentState["escape"]);
            }
            return !!Input._currentState[keyName];
        } else if (deviceIndex === -2) {
            var s = Input._currentState2 ? Input._currentState2[-2] : null;
            var btnMap = {
                "ok": 0, "cancel": 1, "escape": 1, "shift": 2, "menu": 3,
                "pageup": 4, "pagedown": 5,
                "up": 12, "down": 13, "left": 14, "right": 15
            };
            var btn = btnMap[keyName];
            return !!(s && btn !== undefined && s[btn]);
        } else if (deviceIndex >= 0) {
            var s = Input._currentState2 ? Input._currentState2[deviceIndex] : null;
            var btnMap = {
                "ok": 0, "cancel": 1, "escape": 1, "shift": 2, "menu": 3,
                "pageup": 4, "pagedown": 5,
                "up": 12, "down": 13, "left": 14, "right": 15
            };
            var btn = btnMap[keyName];
            if (s && btn !== undefined && s[btn]) return true;
            if (typeof navigator !== "undefined" && navigator.getGamepads) {
                var gpList = navigator.getGamepads();
                var gp = gpList ? gpList[deviceIndex] : null;
                if (gp && gp.connected) {
                    var buttons = gp.buttons;
                    var axes = gp.axes;
                    var threshold = 0.5;
                    if (keyName === "ok" && buttons[0] && buttons[0].pressed) return true;
                    if ((keyName === "cancel" || keyName === "escape") && buttons[1] && buttons[1].pressed) return true;
                    if (keyName === "shift" && buttons[2] && buttons[2].pressed) return true;
                    if (keyName === "menu" && buttons[3] && buttons[3].pressed) return true;
                    if (keyName === "pageup" && buttons[4] && buttons[4].pressed) return true;
                    if (keyName === "pagedown" && buttons[5] && buttons[5].pressed) return true;
                    if (keyName === "up" && ((buttons[12] && buttons[12].pressed) || (axes && axes[1] !== undefined && axes[1] < -threshold))) return true;
                    if (keyName === "down" && ((buttons[13] && buttons[13].pressed) || (axes && axes[1] !== undefined && axes[1] > threshold))) return true;
                    if (keyName === "left" && ((buttons[14] && buttons[14].pressed) || (axes && axes[0] !== undefined && axes[0] < -threshold))) return true;
                    if (keyName === "right" && ((buttons[15] && buttons[15].pressed) || (axes && axes[0] !== undefined && axes[0] > threshold))) return true;
                }
            }
            return false;
        }
        return false;
    }

    function updateCoopInputHoldTimes_OC() {
        var keys = ["ok", "cancel", "up", "down", "left", "right", "pageup", "pagedown", "shift", "menu"];
        var devices = [-1, -2, 0, 1, 2, 3];
        for (var d = 0; d < devices.length; d++) {
            var dev = devices[d];
            for (var k = 0; k < keys.length; k++) {
                var keyName = keys[k];
                var lookup = dev + ":" + keyName;
                var isPressed = isCoopRawKeyPressed_OC(dev, keyName);
                if (isPressed) {
                    _coopKeyHoldTimes[lookup] = (_coopKeyHoldTimes[lookup] || 0) + 1;
                } else {
                    _coopKeyHoldTimes[lookup] = 0;
                }
            }
        }
    }
    var updateCoopBattleInputHoldTimes_OC = updateCoopInputHoldTimes_OC;

    // Hook Input.update so hold times and single-frame triggers are updated on every frame globally
    var OC_Input_update = (typeof Input !== "undefined") ? Input.update : null;
    if (typeof Input !== "undefined") {
        Input.update = function () {
            if (OC_Input_update) OC_Input_update.apply(this, arguments);
            updateCoopInputHoldTimes_OC();
        };
    }

    function isCoopDeviceKeyTriggered_OC(deviceIndex, keyName) {
        var lookup = deviceIndex + ":" + keyName;
        return _coopKeyHoldTimes[lookup] === 1;
    }

    function isCoopDeviceKeyRepeated_OC(deviceIndex, keyName) {
        var lookup = deviceIndex + ":" + keyName;
        var t = _coopKeyHoldTimes[lookup] || 0;
        return t === 1 || (t >= 24 && (t - 24) % 6 === 0);
    }

    function isCoopDeviceKeyPressed_OC(deviceIndex, keyName) {
        var lookup = deviceIndex + ":" + keyName;
        return (_coopKeyHoldTimes[lookup] || 0) > 0;
    }

    // This function is used in battle to get player in turn based on actor index
    function getPlayerInTurn(actor_in_turn, shuffle_turns) {
        var actor = null;
        if (typeof $gameParty !== "undefined" && $gameParty.members) {
            var members = $gameParty.members();
            if (actor_in_turn >= 0 && actor_in_turn < members.length) {
                actor = members[actor_in_turn];
            }
        }
        if (!actor && typeof BattleManager !== "undefined" && BattleManager.actor) {
            actor = BattleManager.actor();
        }
        _playerInTurn = getCoopPlayerIndexForBattleActor_OC(actor);
        setPlayerInTurnVar(_playerInTurn + 1);
        return _playerInTurn;
    }

    // To whom this device belongs?
    function getDevicePlayer(device_index) {
        if (device_index === null || device_index === undefined) return -1;
        if (_playerDevices[0] === device_index) return 1;
        if (_playerDevices[1] === device_index) return 2;
        if (_playerDevices[2] === device_index) return 3;
        if (_playerDevices[3] === device_index) return 4;
        return -1;
    }

    // How many players there currently is?
    function getPlayerCount() {
        var p_count = 0;
        if (_playerDevices[0] != null) p_count++;
        if (_playerDevices[1] != null) p_count++;
        if (_playerDevices[2] != null) p_count++;
        if (_playerDevices[3] != null) p_count++;
        return p_count;
    }

    // Assign devices to followers, exclude P1 from this (it is not follower)
    function getAssignedFollowers() {
        syncPersistentActorFollowers_OC();
        Input.OC_resetControllers(true);
    }

    // Assign device and return zero based player index
    function assignDevice(device_index, explicit_player_index) {
        var player_index = getDevicePlayer(device_index); var try_index = 0;
        if (player_index < 0) {
            if (_maxNumberOfPlayers < (_playerCount + 1)) { _this.debug("Max number of players reached!", "No more players allowed!"); return -1; }
            var partySize = ($gameParty && $gameParty.members) ? $gameParty.members().length : 0;
            var isRW = isRealWorld_OC();
            if (!isRW && partySize < 2) {
                _this.debug("Not enough party members for secondary players!", "Party size is: " + partySize);
                return -1;
            }
            if (explicit_player_index !== undefined && explicit_player_index > 0 && explicit_player_index < 4) {
                if (_playerDevices[explicit_player_index] == null) {
                    try_index = explicit_player_index;
                }
            }
            if (try_index === 0) {
                if (_playerDevices[1] == null && !_joinSwitchValues[0] && try_index == 0 && (isRW || partySize >= 2)) try_index = 1;
                if (_playerDevices[2] == null && !_joinSwitchValues[1] && try_index == 0 && (isRW || partySize >= 3)) try_index = 2;
                if (_playerDevices[3] == null && !_joinSwitchValues[2] && try_index == 0 && (isRW || partySize >= 4)) try_index = 3;
            }
            if (try_index != 0) {
                _playerDevices[try_index] = device_index; showTextOnScreen("Player " + (try_index + 1) + " joined the game!");
                _playerCount = getPlayerCount(); _this.debug("Player count is now:", _playerCount);
                getAssignedFollowers(); if (_playerEnterCE > 0) $gameTemp.reserveCommonEvent(_playerEnterCE);
                $gameTemp._reservePlayerIndexJoined = try_index;
                return try_index;
            } else {
                _this.debug("No more player slots available for device index:", device_index); return -1;
            }
        } else {
            return player_index - 1;
        }
    }

    // Reset player toggling must be called when dropping off player...
    function resetPlayerToggle() {

        if (_currentPlayer == 1 || !$gameMap._mapId) return;
        $gameMap.focusToNextActor(_playerDevices[0]);
        if (_currentPlayer != 1) $gameMap.focusToNextActor(_playerDevices[0]);
        if (_currentPlayer != 1) $gameMap.focusToNextActor(_playerDevices[0]);
        _this.debug("resetPlayerToggle - Player in turn:", _currentPlayer);

    }

    // Drop 1 player starting from P4
    function dropPlayerStartingFromP4() {
        if (_playerDevices[3] != null) {
            dropDevice(_playerDevices[3]);
        } else {
            if (_playerDevices[2] != null) {
                dropDevice(_playerDevices[2]);
            } else {
                if (_playerDevices[1] != null) {
                    dropDevice(_playerDevices[1]);
                }
            }
        }
    }

    // Drop player and return zero based player index
    function dropDevice(device_index) {

        resetPlayerToggle();
        
        if (_playerDevices[1] == device_index) {
            if ($allPlayers[1] != null && _followersFollow) {
                $allPlayers[1]._x = $gamePlayer._x; $allPlayers[1]._realX = $gamePlayer._realX;
                $allPlayers[1]._y = $gamePlayer._y; $allPlayers[1]._realY = $gamePlayer._realY;
            } if (device_index < 0) { $gameTemp.clearDestination2(); }
            _playerDevices[1] = null; showTextOnScreen("Player 2 left the game!");
            _playerCount = getPlayerCount(); _this.debug("Player count is now:", _playerCount);
            getAssignedFollowers(); if (_playerLeaveCE > 0) $gameTemp.reserveCommonEvent(_playerLeaveCE);
            $gameTemp._reservePlayerIndexLeft = 1; return 1;
        }

        if (_playerDevices[2] == device_index) {
            if ($allPlayers[2] != null && _followersFollow) {
                $allPlayers[2]._x = $gamePlayer._x; $allPlayers[2]._realX = $gamePlayer._realX;
                $allPlayers[2]._y = $gamePlayer._y; $allPlayers[2]._realY = $gamePlayer._realY;
            } if (device_index < 0) { $gameTemp.clearDestination2(); }
            _playerDevices[2] = null; showTextOnScreen("Player 3 left the game!");
            _playerCount = getPlayerCount(); _this.debug("Player count is now ", _playerCount);
            getAssignedFollowers(); if (_playerLeaveCE > 0) $gameTemp.reserveCommonEvent(_playerLeaveCE);
            $gameTemp._reservePlayerIndexLeft = 2; return 2;
        }

        if (_playerDevices[3] == device_index) {
            if ($allPlayers[3] != null && _followersFollow) {
                $allPlayers[3]._x = $gamePlayer._x; $allPlayers[3]._realX = $gamePlayer._realX;
                $allPlayers[3]._y = $gamePlayer._y; $allPlayers[3]._realY = $gamePlayer._realY;
            } if (device_index < 0) { $gameTemp.clearDestination2(); }
            _playerDevices[3] = null; showTextOnScreen("Player 4 left the game!");
            _playerCount = getPlayerCount(); _this.debug("Player count is now ", _playerCount);
            getAssignedFollowers(); if (_playerLeaveCE > 0) $gameTemp.reserveCommonEvent(_playerLeaveCE);
            $gameTemp._reservePlayerIndexLeft = 3; return 3;
        }

        return -1;

    }

    // This will make follower move
    function setDir4(follower_obj, dir) { follower_obj.dir4_OC = dir; }
    function setDir8(follower_obj, dir) { follower_obj.dir8_OC = dir; }

    // Assign actor X to player Y
    function assignActor(actor_id, player_index) {
        var actr_id = $gameParty.members().indexOf($gameActors.actor(actor_id));
        _this.debug("Assign actorId:" + actor_id + " to player index:" + player_index, "actr_id:" + actr_id);
        if (actr_id > -1) $gameParty.swapOrder(player_index, actr_id);
    }

    // For future update
    function showTextOnScreen(text_to_show, battle_msg) {

        if (!_showInfoText) return;

        if (_sceneTextLayer != null) {
            _sceneTextLayer._maxFrames = (battle_msg) ? (_textFadeTime * 0.666) : _textFadeTime;
            _sceneTextLayer._framesPreCalculated = _sceneTextLayer._maxFrames * 0.5;
            _sceneTextLayer.writeText(text_to_show);
        } _this.debug("showTextOnScreen", "('" + text_to_show + "')");

    }

    // Zero based player index as parameter
    function swapPlayers(p1, p2) {

        var p_tmp = _playerDevices[p1];
        _playerDevices[p1] = _playerDevices[p2];
        _playerDevices[p2] = p_tmp;
        Input.OC_resetControllers(true);
        getAssignedFollowers();
        _this.debug("Swapped players", p1 + " and " + p2);

    }

    // Returns all comments in array
    function getEventComments(ev) {
        if (ev === null || ev === undefined) {
            return [];
        } else {
            if (ev._erased != true && ev._pageIndex > -1) {
                var cmts = []; var ev_list = ev.list();
                for (var i = 0; i < ev_list.length; i++) {
                    if (ev_list[i].code == 108) { // we have a comment
                        for (var j = 0; j < ev_list[i].parameters.length; j++) {
                            if (ev_list[i].parameters[j] != null) cmts.push(ev_list[i].parameters[j]);
                        }
                    }
                } return cmts;
            } else {
                return [];
            }
        }
    }

    // Returns true if number between -2 and 2
    function numberNearZero(number_to_check) {
        return ((number_to_check) < 3 && (number_to_check) > -3) ? true : false;
    }


    // ------------------------------------------------------------------------------
    // Cooperative Menu System with Player Ownership & Input Isolation
    // ==============================================================================
    var _menuOwnerPlayer_OC = 0; // 0=P1, 1=P2, 2=P3, 3=P4
    var _menuOwnerActor_OC = null; // Actor reference

    function getCoopMenuOwnerPlayer_OC() {
        return (_menuOwnerPlayer_OC !== null && _menuOwnerPlayer_OC !== undefined) ? _menuOwnerPlayer_OC : 0;
    }

    function getCoopMenuOwnerActor_OC() {
        if (_menuOwnerActor_OC) return _menuOwnerActor_OC;
        var p = getCoopMenuOwnerPlayer_OC();
        var isRW = isRealWorld_OC();
        var targetActorId = isRW ? ((p === 0) ? 8 : ((p === 1) ? 9 : ((p === 2) ? 10 : 11))) : (p + 1);
        if (typeof $gameActors !== "undefined" && $gameActors.actor) {
            var act = $gameActors.actor(targetActorId);
            if (act) return act;
        }
        if (typeof $gameParty !== "undefined" && $gameParty.members) {
            var members = $gameParty.members();
            for (var i = 0; i < members.length; i++) {
                if (members[i] && members[i].actorId && members[i].actorId() === targetActorId) return members[i];
            }
            return members[0] || null;
        }
        return null;
    }

    function getCoopMenuOwnerDevice_OC() {
        var p = getCoopMenuOwnerPlayer_OC();
        if (p === 0) {
            return (_playerDevices && _playerDevices[0] !== null && _playerDevices[0] !== undefined) ? _playerDevices[0] : -1;
        }
        return (_playerDevices && _playerDevices[p] !== null && _playerDevices[p] !== undefined) ? _playerDevices[p] : -1;
    }

    function setCoopMenuOwner_OC(playerIndex) {
        _menuOwnerPlayer_OC = (playerIndex !== null && playerIndex !== undefined) ? playerIndex : 0;
        _playerInTurn = _menuOwnerPlayer_OC;
        _menuOwnerActor_OC = getCoopMenuOwnerActor_OC();
        var actorName = _menuOwnerActor_OC ? (_menuOwnerActor_OC.name ? (typeof _menuOwnerActor_OC.name === "function" ? _menuOwnerActor_OC.name() : _menuOwnerActor_OC._name) : ("Actor " + (_menuOwnerPlayer_OC + 1))) : "OMORI";
        console.log("[COOP MENU] Menu opened by P" + (_menuOwnerPlayer_OC + 1) + " — " + actorName + " (Device: " + getCoopMenuOwnerDevice_OC() + ")");
    }

    function canOpenCoopMenu_OC(playerIndex) {
        if (typeof $gameParty !== "undefined" && $gameParty.inBattle && $gameParty.inBattle()) return false;
        if (typeof $gameMap !== "undefined" && $gameMap.isEventRunning && $gameMap.isEventRunning()) return false;
        if (typeof $gameMessage !== "undefined" && $gameMessage.isBusy && $gameMessage.isBusy()) return false;
        if (typeof _isAutoGathering_OC !== "undefined" && _isAutoGathering_OC) return false;
        if (typeof SceneManager !== "undefined" && SceneManager.isSceneChanging && SceneManager.isSceneChanging()) return false;

        // In the Real World, disallow opening menu for players controlling temporary clones
        if (playerIndex > 0 && isRealWorld_OC()) {
            var realAid = (playerIndex === 1) ? 9 : ((playerIndex === 2) ? 10 : ((playerIndex === 3) ? 11 : -1));
            var hasRealActor = false;
            if (typeof $gameParty !== "undefined" && $gameParty.members) {
                var members = $gameParty.members();
                for (var i = 0; i < members.length; i++) {
                    if (members[i] && members[i].actorId && members[i].actorId() === realAid) {
                        hasRealActor = true;
                        break;
                    }
                }
            }
            if (!hasRealActor) return false;
        }

        return true;
    }

    function isCoopMenuWindow_OC(win) {
        if (!win) return false;
        if (_partyInBattle || (typeof SceneManager !== "undefined" && SceneManager._scene && SceneManager._scene instanceof Scene_Battle)) {
            return false;
        }
        if (typeof BattleManager !== "undefined" && BattleManager._phase && BattleManager._phase !== "init" && BattleManager._phase !== "battleEnd") {
            return false;
        }
        var winName = (win.constructor && win.constructor.name) ? win.constructor.name : "";
        if (winName.indexOf("Battle") >= 0 || winName.indexOf("ActorCommand") >= 0 || winName.indexOf("PartyCommand") >= 0) {
            return false;
        }
        if (typeof SceneManager !== "undefined" && SceneManager._scene) {
            var s = SceneManager._scene;
            var sName = s.constructor ? s.constructor.name : "";
            if (sName.indexOf("Battle") >= 0) return false;
            if (sName.indexOf("Menu") >= 0 || sName.indexOf("Item") >= 0 || sName.indexOf("Skill") >= 0 || sName.indexOf("Equip") >= 0 || sName.indexOf("Options") >= 0 || sName.indexOf("Save") >= 0 || sName.indexOf("Load") >= 0) {
                return true;
            }
        }
        return false;
    }


    // ------------------------------------------------------------------------------
    // Visual Menu Header Window & Character Box Reset Helpers
    // ------------------------------------------------------------------------------
    function resetCoopPartyStatusWindows_OC(statusWindow, moveManager) {
        if (!statusWindow || !statusWindow._statusWindows) return;
        for (var i = 0; i < statusWindow._statusWindows.length; i++) {
            var win = statusWindow._statusWindows[i];
            if (win) {
                if (moveManager && moveManager.removeMoveWithObject) {
                    moveManager.removeMoveWithObject(win);
                }
                win.x = (win._originX !== undefined) ? win._originX : (10 + (i * (win.width || 155)));
                win.y = -(win.height || 109);
                win.contentsOpacity = 255;
                win.visible = true;
                if (win.animateFace) win.animateFace(false);
                if (win.refresh) win.refresh();
            }
        }
        if (statusWindow.sortStatusWindows) statusWindow.sortStatusWindows(true);
        if (statusWindow.refresh) statusWindow.refresh();
        if (statusWindow.deselect) statusWindow.deselect();
        if (statusWindow.deactivate) statusWindow.deactivate();
    }

    function Window_CoopMenuHeader() {
        this.initialize.apply(this, arguments);
    }
    if (typeof Window_Base !== "undefined") {
        Window_CoopMenuHeader.prototype = Object.create(Window_Base.prototype);
        Window_CoopMenuHeader.prototype.constructor = Window_CoopMenuHeader;

        Window_CoopMenuHeader.prototype.initialize = function (x, y, width, height) {
            if (Window_Base.prototype.initialize) {
                Window_Base.prototype.initialize.call(this, x, y, width, height);
            } else {
                this.x = x || 0; this.y = y || 0; this.width = width || 0; this.height = height || 0;
                if (typeof Bitmap !== 'undefined') this.contents = new Bitmap(width, height);
            }
            this.opacity = 0;
            this.refresh();
        };

        Window_CoopMenuHeader.prototype.standardPadding = function () { return 0; };
        Window_CoopMenuHeader.prototype.lineHeight = function () { return this.contentsHeight ? this.contentsHeight() : (this.height || 24); };
        Window_CoopMenuHeader.prototype.standardFontSize = function () { return 13; };

        Window_CoopMenuHeader.prototype.refresh = function () {
            if (!this.contents) return;
            this.contents.clear();
            var pNum = getCoopMenuOwnerPlayer_OC() + 1;
            var actorNames = ["OMORI", "AUBREY", "KEL", "HERO"];
            var actor = getCoopMenuOwnerActor_OC();
            var actorName = (actor && actor.name) ? ((typeof actor.name === "function") ? actor.name().toUpperCase() : (actor._name ? actor._name.toUpperCase() : actorNames[pNum - 1])) : actorNames[pNum - 1];
            var title = "PLAYER " + pNum + " MENU — " + actorName;

            var w = this.contentsWidth();
            var h = this.contentsHeight();

            // Clean, semi-transparent top pill badge with subtle border
            if (this.contents.fillRect) {
                this.contents.fillRect(0, 0, w, h, "rgba(0, 0, 0, 0.75)");
            }
            if (this.contents.strokeRect) {
                this.contents.strokeRect(0, 0, w, h, "rgba(255, 255, 255, 0.35)");
            }

            this.contents.fontSize = 13;
            if (this.contents.fontFace && this.standardFontFace) {
                this.contents.fontFace = this.standardFontFace();
            }
            this.changeTextColor("#ffffff");
            var lh = (typeof this.lineHeight === "function") ? this.lineHeight() : h;
            var textY = Math.floor((h - lh) / 2);
            if (this.drawText) {
                this.drawText(title, 0, textY, w, "center");
            } else if (this.contents.drawText) {
                this.contents.drawText(title, 0, textY, w, lh, "center");
            }
            this.lastDrawnText = title;
        };
    }

    // Hook Scene_Map.prototype.callMenu for P1
    var OC_Scene_Map_callMenu = Scene_Map.prototype.callMenu;
    Scene_Map.prototype.callMenu = function () {
        if (canOpenCoopMenu_OC(0)) {
            setCoopMenuOwner_OC(0);
            OC_Scene_Map_callMenu.apply(this, arguments);
        }
    };

    // Hook Window_MenuCommand.prototype.makeCommandList for Co-op Permissions
    if (typeof Window_MenuCommand !== "undefined") {
        var OC_Window_MenuCommand_makeCommandList = Window_MenuCommand.prototype.makeCommandList;
        Window_MenuCommand.prototype.makeCommandList = function () {
            OC_Window_MenuCommand_makeCommandList.apply(this, arguments);
            var p = getCoopMenuOwnerPlayer_OC();
            if (p > 0) { // Secondary players (P2, P3, P4)
                for (var i = 0; i < this._list.length; i++) {
                    var cmd = this._list[i];
                    if (cmd.symbol === 'options' || cmd.symbol === 'talk' || cmd.symbol === 'save' || cmd.symbol === 'gameEnd') {
                        cmd.enabled = false;
                    }
                }
            }
        };
    }

    // Hook Scene_Menu to attach header, manage personal command routing, permissions and clean status return
    if (typeof Scene_Menu !== "undefined") {
        var OC_Scene_Menu_create = Scene_Menu.prototype.create;
        Scene_Menu.prototype.create = function () {
            OC_Scene_Menu_create.apply(this, arguments);
            this.createCoopMenuHeader_OC();
        };

        Scene_Menu.prototype.createCoopMenuHeader_OC = function () {
            if (!this._coopMenuHeader) {
                var headerW = 240;
                var headerH = 24;
                var screenW = (typeof Graphics !== "undefined" && Graphics.boxWidth) ? Graphics.boxWidth : 640;
                var headerX = Math.floor((screenW - headerW) / 2);
                var headerY = 4;
                this._coopMenuHeader = new Window_CoopMenuHeader(headerX, headerY, headerW, headerH);
                this.addChild(this._coopMenuHeader);
            }
        };

        var OC_Scene_Menu_start = Scene_Menu.prototype.start;
        Scene_Menu.prototype.start = function () {
            if (OC_Scene_Menu_start) OC_Scene_Menu_start.apply(this, arguments);
            resetCoopPartyStatusWindows_OC(this._statusWindow, this.move);
            if (this._commandWindow) {
                this._commandWindow.activate();
            }
            if (this._coopMenuHeader && this._coopMenuHeader.refresh) {
                this._coopMenuHeader.refresh();
            }
        };

        var OC_Scene_Menu_commandPersonal = Scene_Menu.prototype.commandPersonal;
        Scene_Menu.prototype.commandPersonal = function () {
            var p = getCoopMenuOwnerPlayer_OC();
            if (p > 0) {
                // Secondary players bypass open party selector and jump directly to their bound actor
                var targetActorId = p + 1;
                var members = ($gameParty && $gameParty.members) ? $gameParty.members() : [];
                var targetIdx = 0;
                for (var i = 0; i < members.length; i++) {
                    if (members[i] && members[i].actorId() === targetActorId) {
                        targetIdx = i;
                        break;
                    }
                }
                if (this._statusWindow) {
                    this._statusWindow.select(targetIdx);
                }
                this.onPersonalOk();
                return;
            }
            OC_Scene_Menu_commandPersonal.apply(this, arguments);
        };

        var OC_Scene_Menu_commandOptions = Scene_Menu.prototype.commandOptions;
        Scene_Menu.prototype.commandOptions = function () {
            if (getCoopMenuOwnerPlayer_OC() > 0) {
                SoundManager.playBuzzer();
                if (this._commandWindow) this._commandWindow.activate();
                return;
            }
            if (OC_Scene_Menu_commandOptions) OC_Scene_Menu_commandOptions.apply(this, arguments);
        };

        var OC_Scene_Menu_commandTalk = Scene_Menu.prototype.commandTalk;
        Scene_Menu.prototype.commandTalk = function () {
            if (getCoopMenuOwnerPlayer_OC() > 0) {
                SoundManager.playBuzzer();
                if (this._commandWindow) this._commandWindow.activate();
                return;
            }
            if (OC_Scene_Menu_commandTalk) OC_Scene_Menu_commandTalk.apply(this, arguments);
        };
    }

    // Hook Scene_OmoMenuEquip to restrict actor switching, attach centered header, and cleanly reset status on cancel
    if (typeof Scene_OmoMenuEquip !== "undefined") {
        var OC_Scene_OmoMenuEquip_create = Scene_OmoMenuEquip.prototype.create;
        Scene_OmoMenuEquip.prototype.create = function () {
            OC_Scene_OmoMenuEquip_create.apply(this, arguments);
            if (!this._coopMenuHeader) {
                var headerW = 240;
                var headerH = 24;
                var screenW = (typeof Graphics !== "undefined" && Graphics.boxWidth) ? Graphics.boxWidth : 640;
                var headerX = Math.floor((screenW - headerW) / 2);
                var headerY = 4;
                this._coopMenuHeader = new Window_CoopMenuHeader(headerX, headerY, headerW, headerH);
                this.addChild(this._coopMenuHeader);
            }
        };

        var OC_Scene_OmoMenuEquip_start = Scene_OmoMenuEquip.prototype.start;
        Scene_OmoMenuEquip.prototype.start = function () {
            var p = getCoopMenuOwnerPlayer_OC();
            if (p > 0) {
                var targetActorId = p + 1;
                var members = ($gameParty && $gameParty.members) ? $gameParty.members() : [];
                var targetIdx = 0;
                for (var i = 0; i < members.length; i++) {
                    if (members[i] && members[i].actorId() === targetActorId) {
                        targetIdx = i;
                        break;
                    }
                }
                if (this._statusWindow) this._statusWindow.select(targetIdx);
                this._selectedIndex = targetIdx;
            }
            OC_Scene_OmoMenuEquip_start.apply(this, arguments);
        };

        var OC_Scene_OmoMenuEquip_onActorEquipWindowCancel = Scene_OmoMenuEquip.prototype.onActorEquipWindowCancel;
        Scene_OmoMenuEquip.prototype.onActorEquipWindowCancel = function () {
            var p = getCoopMenuOwnerPlayer_OC();
            if (p > 0) {
                // Return directly to Scene_Menu command window and restore character box positions
                resetCoopPartyStatusWindows_OC(this._statusWindow, this.move);
                this.popScene();
                if (typeof SceneManager !== "undefined" && SceneManager._nextScene) {
                    var next = SceneManager._nextScene;
                    next._commandWindow = this._commandWindow;
                    next._statusWindow = this._statusWindow;
                    resetCoopPartyStatusWindows_OC(next._statusWindow, next.move);
                    if (next._commandWindow) {
                        next._commandWindow.activate();
                    }
                }
                return;
            }
            OC_Scene_OmoMenuEquip_onActorEquipWindowCancel.apply(this, arguments);
        };
    }

    // Hook Scene_OmoMenuSkill to restrict actor switching, attach centered header, and cleanly reset status on cancel
    if (typeof Scene_OmoMenuSkill !== "undefined") {
        var OC_Scene_OmoMenuSkill_create = Scene_OmoMenuSkill.prototype.create;
        Scene_OmoMenuSkill.prototype.create = function () {
            OC_Scene_OmoMenuSkill_create.apply(this, arguments);
            if (!this._coopMenuHeader) {
                var headerW = 240;
                var headerH = 24;
                var screenW = (typeof Graphics !== "undefined" && Graphics.boxWidth) ? Graphics.boxWidth : 640;
                var headerX = Math.floor((screenW - headerW) / 2);
                var headerY = 4;
                this._coopMenuHeader = new Window_CoopMenuHeader(headerX, headerY, headerW, headerH);
                this.addChild(this._coopMenuHeader);
            }
        };

        var OC_Scene_OmoMenuSkill_start = Scene_OmoMenuSkill.prototype.start;
        Scene_OmoMenuSkill.prototype.start = function () {
            var p = getCoopMenuOwnerPlayer_OC();
            if (p > 0) {
                var targetActorId = p + 1;
                var members = ($gameParty && $gameParty.members) ? $gameParty.members() : [];
                var targetIdx = 0;
                for (var i = 0; i < members.length; i++) {
                    if (members[i] && members[i].actorId() === targetActorId) {
                        targetIdx = i;
                        break;
                    }
                }
                if (this._statusWindow) this._statusWindow.select(targetIdx);
                this._selectedIndex = targetIdx;
            }
            OC_Scene_OmoMenuSkill_start.apply(this, arguments);
        };

        var OC_Scene_OmoMenuSkill_onActorEquipSkillWindowCancel = Scene_OmoMenuSkill.prototype.onActorEquipSkillWindowCancel;
        Scene_OmoMenuSkill.prototype.onActorEquipSkillWindowCancel = function () {
            var p = getCoopMenuOwnerPlayer_OC();
            if (p > 0) {
                resetCoopPartyStatusWindows_OC(this._statusWindow, this.move);
                this.popScene();
                if (typeof SceneManager !== "undefined" && SceneManager._nextScene) {
                    var next = SceneManager._nextScene;
                    next._commandWindow = this._commandWindow;
                    next._statusWindow = this._statusWindow;
                    resetCoopPartyStatusWindows_OC(next._statusWindow, next.move);
                    if (next._commandWindow) {
                        next._commandWindow.activate();
                    }
                }
                return;
            }
            OC_Scene_OmoMenuSkill_onActorEquipSkillWindowCancel.apply(this, arguments);
        };
    }

    // Hook Scene_OmoMenuItem to attach centered header
    if (typeof Scene_OmoMenuItem !== "undefined") {
        var OC_Scene_OmoMenuItem_create = Scene_OmoMenuItem.prototype.create;
        Scene_OmoMenuItem.prototype.create = function () {
            OC_Scene_OmoMenuItem_create.apply(this, arguments);
            if (!this._coopMenuHeader) {
                var headerW = 240;
                var headerH = 24;
                var screenW = (typeof Graphics !== "undefined" && Graphics.boxWidth) ? Graphics.boxWidth : 640;
                var headerX = Math.floor((screenW - headerW) / 2);
                var headerY = 4;
                this._coopMenuHeader = new Window_CoopMenuHeader(headerX, headerY, headerW, headerH);
                this.addChild(this._coopMenuHeader);
            }
        };
    }

    // Hook Scene_OmoMenuBase.prototype.terminate to restore status windows
    if (typeof Scene_OmoMenuBase !== "undefined") {
        var OC_Scene_OmoMenuBase_terminate = Scene_OmoMenuBase.prototype.terminate;
        Scene_OmoMenuBase.prototype.terminate = function () {
            resetCoopPartyStatusWindows_OC(this._statusWindow, this.move);
            if (OC_Scene_OmoMenuBase_terminate) OC_Scene_OmoMenuBase_terminate.apply(this, arguments);
        };
    }

    // Hook Scene_MenuBase.prototype.terminate to cleanup menu owner when returning to map
    if (typeof Scene_MenuBase !== "undefined") {
        var OC_Scene_MenuBase_terminate = Scene_MenuBase.prototype.terminate;
        Scene_MenuBase.prototype.terminate = function () {
            if (OC_Scene_MenuBase_terminate) OC_Scene_MenuBase_terminate.apply(this, arguments);
            if (typeof SceneManager !== "undefined" && SceneManager._nextScene) {
                var next = SceneManager._nextScene;
                var nextName = (next.constructor ? next.constructor.name : "");
                var isNextMenu = (next instanceof Scene_MenuBase) || (typeof Scene_OmoMenuBase !== "undefined" && next instanceof Scene_OmoMenuBase) || (nextName.indexOf("Menu") >= 0) || (nextName.indexOf("Item") >= 0) || (nextName.indexOf("Skill") >= 0) || (nextName.indexOf("Equip") >= 0) || (nextName.indexOf("Options") >= 0);
                if (!isNextMenu) {
                    _menuOwnerPlayer_OC = 0;
                    _menuOwnerActor_OC = null;
                    _playerInTurn = 0;
                    _canMove = true;
                }
            } else {
                _menuOwnerPlayer_OC = 0;
                _menuOwnerActor_OC = null;
                _playerInTurn = 0;
                _canMove = true;
            }
        };
    }

        // Ensure map startup cleanly clears any previous menu owner state and sets deferred sync flag
    var OC_Scene_Map_start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function () {
        _menuOwnerPlayer_OC = 0;
        _menuOwnerActor_OC = null;
        _playerInTurn = 0;
        _canMove = true;
        _pendingFollowerSync_OC = true;
        if (OC_Scene_Map_start) OC_Scene_Map_start.apply(this, arguments);
    };

    var OC_Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        if (OC_Scene_Map_update) OC_Scene_Map_update.apply(this, arguments);
        if (_pendingFollowerSync_OC) {
            var isTransferring = (typeof $gamePlayer !== "undefined" && $gamePlayer && typeof $gamePlayer.isTransferring === "function") ? $gamePlayer.isTransferring() : false;
            var isSceneChanging = (typeof SceneManager !== "undefined" && typeof SceneManager.isSceneChanging === "function") ? SceneManager.isSceneChanging() : false;
            var hasParty = (typeof $gameParty !== "undefined" && $gameParty && $gameParty.members);
            var hasPlayer = (typeof $gamePlayer !== "undefined" && $gamePlayer && $gamePlayer._followers && $gamePlayer._followers._data);
            var hasActors = (typeof $gameActors !== "undefined" && $gameActors && $gameActors.actor);

            if (!isTransferring && !isSceneChanging && hasParty && hasPlayer && hasActors) {
                _pendingFollowerSync_OC = false;
                syncPersistentActorFollowers_OC();
            }
        }
    };


}.bind(OcRam.Local_Coop)());

// ==============================================================================


// ==============================================================================
// OMORI COOP ENHANCED — TITLE SCREEN, NOTICE & OPTIONS PRESENTATION EXTENSION
// ==============================================================================

(function () {

    // --------------------------------------------------------------------------
    // Local storage flag for first-time installation notice (without touching DataStore)
    // --------------------------------------------------------------------------
    function isBetaNoticeSeen_OC() {
        try {
            if (typeof localStorage !== 'undefined') {
                return localStorage.getItem('omori_coop_beta_notice_seen') === 'true';
            }
        } catch (e) {}
        return false;
    }

    function setBetaNoticeSeen_OC() {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('omori_coop_beta_notice_seen', 'true');
            }
        } catch (e) {}
    }

    // --------------------------------------------------------------------------
    // 1. TITLE SCREEN HOOKS (Scene_OmoriTitleScreen)
    // --------------------------------------------------------------------------
    if (typeof Scene_OmoriTitleScreen !== "undefined") {

        var _OC_Scene_OmoriTitleScreen_createTitleSprites = Scene_OmoriTitleScreen.prototype.createTitleSprites;
        Scene_OmoriTitleScreen.prototype.createTitleSprites = function () {
            _OC_Scene_OmoriTitleScreen_createTitleSprites.apply(this, arguments);
            if (this._titleTextContainerSprite && !this._coopSubtitleSprite) {
                this._coopSubtitleSprite = new Sprite(new Bitmap(306, 36));
                this._coopSubtitleSprite.x = 0;
                this._coopSubtitleSprite.y = 138;
                if (this._coopSubtitleSprite.bitmap) {
                    this._coopSubtitleSprite.bitmap.fontFace = 'GameFont';
                    this._coopSubtitleSprite.bitmap.fontSize = 17;
                    this._coopSubtitleSprite.bitmap.textColor = '#ffffff';
                    this._coopSubtitleSprite.bitmap.outlineColor = 'rgba(0, 0, 0, 0.9)';
                    this._coopSubtitleSprite.bitmap.outlineWidth = 3;
                    this._coopSubtitleSprite.bitmap.drawText('COOP ENHANCED', 0, 0, 306, 26, 'center');
                }
                this._titleTextContainerSprite.addChild(this._coopSubtitleSprite);
            }
        };

        var _OC_Scene_OmoriTitleScreen_createVersionText = Scene_OmoriTitleScreen.prototype.createVersionText;
        Scene_OmoriTitleScreen.prototype.createVersionText = function () {
            _OC_Scene_OmoriTitleScreen_createVersionText.apply(this, arguments);
            if (!this._coopModVersionSprite) {
                this._coopModVersionSprite = new Sprite(new Bitmap(320, 24));
                this._coopModVersionSprite.x = Graphics.width - 330;
                this._coopModVersionSprite.y = Graphics.height - 24;
                if (this._coopModVersionSprite.bitmap) {
                    this._coopModVersionSprite.bitmap.fontFace = 'GameFont';
                    this._coopModVersionSprite.bitmap.fontSize = 12;
                    this._coopModVersionSprite.bitmap.textColor = 'rgba(255, 255, 255, 0.85)';
                    this._coopModVersionSprite.bitmap.outlineColor = 'rgba(0, 0, 0, 0.85)';
                    this._coopModVersionSprite.bitmap.outlineWidth = 3;
                    this._coopModVersionSprite.bitmap.drawText('OMORI Coop Enhanced — Version 1.0 Beta', 0, 0, 320, 20, 'right');
                }
                this.addChild(this._coopModVersionSprite);
            }
        };

        var _OC_Scene_OmoriTitleScreen_create = Scene_OmoriTitleScreen.prototype.create;
        Scene_OmoriTitleScreen.prototype.create = function () {
            _OC_Scene_OmoriTitleScreen_create.apply(this, arguments);
            if (!this._publicBetaNoticeWindow) {
                this._publicBetaNoticeWindow = new Window_OmoPublicBetaNotice();
                this.addChild(this._publicBetaNoticeWindow);
            }
        };

        var _OC_Scene_OmoriTitleScreen_createControllerOptionsWindow = Scene_OmoriTitleScreen.prototype.createControllerOptionsWindow;
        Scene_OmoriTitleScreen.prototype.createControllerOptionsWindow = function () {
            _OC_Scene_OmoriTitleScreen_createControllerOptionsWindow.apply(this, arguments);
            if (!this._coopControlsOptionsWindow) {
                this._coopControlsOptionsWindow = new Window_OmoMenuOptionsCoopControls();
                this._coopControlsOptionsWindow.setHandler('cancel', this.onOptionWindowCancel.bind(this));
                this._coopControlsOptionsWindow.visible = false;
                if (this._optionsWindowsContainer) {
                    this._optionsWindowsContainer.addChild(this._coopControlsOptionsWindow);
                }
            }
        };

        var _OC_Scene_OmoriTitleScreen_optionWindows = Scene_OmoriTitleScreen.prototype.optionWindows;
        Scene_OmoriTitleScreen.prototype.optionWindows = function () {
            var list = _OC_Scene_OmoriTitleScreen_optionWindows.apply(this, arguments);
            if (this._coopControlsOptionsWindow && list.indexOf(this._coopControlsOptionsWindow) < 0) {
                list.splice(3, 0, this._coopControlsOptionsWindow);
            }
            return list;
        };

        var _OC_Scene_OmoriTitleScreen_start = Scene_OmoriTitleScreen.prototype.start;
        Scene_OmoriTitleScreen.prototype.start = function () {
            if (_OC_Scene_OmoriTitleScreen_start) {
                _OC_Scene_OmoriTitleScreen_start.apply(this, arguments);
            } else if (typeof Scene_Base !== 'undefined' && Scene_Base.prototype.start) {
                Scene_Base.prototype.start.apply(this, arguments);
            }

            // Trigger First-Time Public Beta Notice if not yet seen
            if (!isBetaNoticeSeen_OC()) {
                this.queue(function () {
                    if (!isBetaNoticeSeen_OC() && this._publicBetaNoticeWindow) {
                        this._commandActive = false;
                        this._publicBetaNoticeWindow._page = 0;
                        this._publicBetaNoticeWindow.makeCommandList();
                        this._publicBetaNoticeWindow.open();
                        this._publicBetaNoticeWindow.activate();
                        this._publicBetaNoticeWindow.select(0);

                        this._publicBetaNoticeWindow.setHandler('ok', function () {
                            setBetaNoticeSeen_OC();
                            this._publicBetaNoticeWindow.deactivate();
                            this._publicBetaNoticeWindow.close();
                            this._commandActive = true;
                            this.updateCommandWindowSelection();
                        }.bind(this));

                        this._publicBetaNoticeWindow.setHandler('cancel', function () {
                            if (this._publicBetaNoticeWindow._page === 1) {
                                this._publicBetaNoticeWindow.goToPage(0);
                                return;
                            }
                            setBetaNoticeSeen_OC();
                            this._publicBetaNoticeWindow.deactivate();
                            this._publicBetaNoticeWindow.close();
                            this._commandActive = true;
                            this.updateCommandWindowSelection();
                        }.bind(this));
                    }
                }.bind(this));
            }
        };

        Scene_OmoriTitleScreen.prototype.openPublicBetaNotice = function () {
            if (this._publicBetaNoticeWindow) {
                if (this._coopControlsOptionsWindow) this._coopControlsOptionsWindow.deactivate();
                this._publicBetaNoticeWindow._page = 0;
                this._publicBetaNoticeWindow.makeCommandList();
                this._publicBetaNoticeWindow.open();
                this._publicBetaNoticeWindow.activate();
                this._publicBetaNoticeWindow.select(0);

                this._publicBetaNoticeWindow.setHandler('ok', function () {
                    this._publicBetaNoticeWindow.deactivate();
                    this._publicBetaNoticeWindow.close();
                    if (this._coopControlsOptionsWindow) {
                        this._coopControlsOptionsWindow.activate();
                    }
                }.bind(this));

                this._publicBetaNoticeWindow.setHandler('cancel', function () {
                    if (this._publicBetaNoticeWindow._page === 1) {
                        this._publicBetaNoticeWindow.goToPage(0);
                        return;
                    }
                    this._publicBetaNoticeWindow.deactivate();
                    this._publicBetaNoticeWindow.close();
                    if (this._coopControlsOptionsWindow) {
                        this._coopControlsOptionsWindow.activate();
                    }
                }.bind(this));
            }
        };

    }

    // --------------------------------------------------------------------------
    // 2. IN-GAME OPTIONS SCENE (Scene_OmoMenuOptions)
    // --------------------------------------------------------------------------
    if (typeof Scene_OmoMenuOptions !== "undefined") {

        var _OC_Scene_OmoMenuOptions_create = Scene_OmoMenuOptions.prototype.create;
        Scene_OmoMenuOptions.prototype.create = function () {
            _OC_Scene_OmoMenuOptions_create.apply(this, arguments);
            if (!this._publicBetaNoticeWindow) {
                this._publicBetaNoticeWindow = new Window_OmoPublicBetaNotice();
                this.addChild(this._publicBetaNoticeWindow);
            }
        };

        var _OC_Scene_OmoMenuOptions_createControllerOptionsWindow = Scene_OmoMenuOptions.prototype.createControllerOptionsWindow;
        Scene_OmoMenuOptions.prototype.createControllerOptionsWindow = function () {
            _OC_Scene_OmoMenuOptions_createControllerOptionsWindow.apply(this, arguments);
            if (!this._coopControlsOptionsWindow) {
                this._coopControlsOptionsWindow = new Window_OmoMenuOptionsCoopControls();
                this._coopControlsOptionsWindow.x = 10;
                this._coopControlsOptionsWindow.y = 10;
                this._coopControlsOptionsWindow.setHandler('cancel', this.onOptionWindowCancel.bind(this));
                this._coopControlsOptionsWindow.height = 0;
                this._coopControlsOptionsWindow.visible = false;
                this.addChild(this._coopControlsOptionsWindow);
            }
        };

        var _OC_Scene_OmoMenuOptions_optionWindows = Scene_OmoMenuOptions.prototype.optionWindows;
        Scene_OmoMenuOptions.prototype.optionWindows = function () {
            var list = _OC_Scene_OmoMenuOptions_optionWindows.apply(this, arguments);
            if (this._coopControlsOptionsWindow && list.indexOf(this._coopControlsOptionsWindow) < 0) {
                list.splice(3, 0, this._coopControlsOptionsWindow);
            }
            return list;
        };

        Scene_OmoMenuOptions.prototype.openPublicBetaNotice = function () {
            if (this._publicBetaNoticeWindow) {
                if (this._coopControlsOptionsWindow) this._coopControlsOptionsWindow.deactivate();
                this._publicBetaNoticeWindow._page = 0;
                this._publicBetaNoticeWindow.makeCommandList();
                this._publicBetaNoticeWindow.open();
                this._publicBetaNoticeWindow.activate();
                this._publicBetaNoticeWindow.select(0);

                this._publicBetaNoticeWindow.setHandler('ok', function () {
                    this._publicBetaNoticeWindow.deactivate();
                    this._publicBetaNoticeWindow.close();
                    if (this._coopControlsOptionsWindow) {
                        this._coopControlsOptionsWindow.activate();
                    }
                }.bind(this));

                this._publicBetaNoticeWindow.setHandler('cancel', function () {
                    if (this._publicBetaNoticeWindow._page === 1) {
                        this._publicBetaNoticeWindow.goToPage(0);
                        return;
                    }
                    this._publicBetaNoticeWindow.deactivate();
                    this._publicBetaNoticeWindow.close();
                    if (this._coopControlsOptionsWindow) {
                        this._coopControlsOptionsWindow.activate();
                    }
                }.bind(this));
            }
        };

    }

    // --------------------------------------------------------------------------
    // 3. OPTIONS CATEGORY WINDOW (Window_OmoMenuOptionsCategory)
    // --------------------------------------------------------------------------
    if (typeof Window_OmoMenuOptionsCategory !== "undefined") {

        var _OC_Window_OmoMenuOptionsCategory_makeCommandList = Window_OmoMenuOptionsCategory.prototype.makeCommandList;
        Window_OmoMenuOptionsCategory.prototype.makeCommandList = function () {
            _OC_Window_OmoMenuOptionsCategory_makeCommandList.apply(this, arguments);
            var coopCmd = { name: "CO-OP CONTROLS", symbol: 'ok', enabled: true, ext: null };
            if (this._list && this._list.length >= 4) {
                this._list.splice(3, 0, coopCmd);
            } else {
                this.addCommand("CO-OP CONTROLS", 'ok');
            }
        };

        Window_OmoMenuOptionsCategory.prototype.maxCols = function () { return 5; };
        Window_OmoMenuOptionsCategory.prototype.standardFontSize = function () { return 12; };

    }

    // --------------------------------------------------------------------------
    // 4. PUBLIC BETA NOTICE MODAL WINDOW CLASS (Window_OmoPublicBetaNotice)
    // --------------------------------------------------------------------------
    function Window_OmoPublicBetaNotice() {
        this.initialize.apply(this, arguments);
    }

    if (typeof Window_Command !== "undefined") {
        Window_OmoPublicBetaNotice.prototype = Object.create(Window_Command.prototype);
        Window_OmoPublicBetaNotice.prototype.constructor = Window_OmoPublicBetaNotice;

        Window_OmoPublicBetaNotice.prototype.initialize = function () {
            this._handlers = this._handlers || {};
            this._page = 0; // 0 = Page 1, 1 = Page 2
            var w = this.windowWidth();
            var h = this.windowHeight();
            var x = Math.floor(((typeof Graphics !== 'undefined' ? Graphics.width : 640) - w) / 2);
            var y = Math.floor(((typeof Graphics !== 'undefined' ? Graphics.height : 480) - h) / 2);
            if (Window_Command.prototype.initialize) {
                Window_Command.prototype.initialize.call(this, x, y);
            } else if (typeof Window_Selectable !== "undefined" && Window_Selectable.prototype.initialize) {
                Window_Selectable.prototype.initialize.call(this, x, y, w, h);
            } else {
                this.x = x; this.y = y; this.width = w; this._height = h;
                if (typeof Bitmap !== 'undefined') this.contents = new Bitmap(w, h);
            }
            this.openness = 0;
            this.deactivate();
            this.makeCommandList();
            this.refresh();
        };

        Window_OmoPublicBetaNotice.prototype.isUsingCustomCursorRectSprite = function () { return true; };
        Window_OmoPublicBetaNotice.prototype.standardPadding = function () { return 8; };
        Window_OmoPublicBetaNotice.prototype.windowWidth = function () { return 590; };
        Window_OmoPublicBetaNotice.prototype.windowHeight = function () { return 430; };
        Window_OmoPublicBetaNotice.prototype.maxCols = function () { return (this._page === 1) ? 2 : 1; };
        Window_OmoPublicBetaNotice.prototype.itemHeight = function () { return 36; };
        Window_OmoPublicBetaNotice.prototype.customCursorRectXOffset = function () { return 0; };
        Window_OmoPublicBetaNotice.prototype.customCursorRectYOffset = function () { return 2; };

        Window_OmoPublicBetaNotice.prototype.makeCommandList = function () {
            this.clearCommandList();
            if (this._page === 0) {
                this.addCommand("[ NEXT PAGE (1/2) ▶ ]", 'nextPage', true);
            } else {
                this.addCommand("[ ◀ PREVIOUS ]", 'prevPage', true);
                this.addCommand("[ I UNDERSTAND ]", 'ok', true);
            }
        };

        Window_OmoPublicBetaNotice.prototype.itemRect = function (index) {
            var rect = { x: 0, y: 352, width: 280, height: 36 };
            var cw = this.contentsWidth();
            if (this._page === 0) {
                rect.width = 280;
                rect.x = Math.floor((cw - rect.width) / 2);
                rect.y = 352;
            } else {
                if (index === 0) {
                    rect.width = 190;
                    rect.x = Math.floor(cw / 2) - 205;
                    rect.y = 352;
                } else {
                    rect.width = 230;
                    rect.x = Math.floor(cw / 2) + 15;
                    rect.y = 352;
                }
            }
            return rect;
        };

        Window_OmoPublicBetaNotice.prototype.drawParagraph = function (text, x, y, maxWidth, lineHeight, align) {
            var words = text.split(' ');
            var line = '';
            var currentY = y;
            for (var i = 0; i < words.length; i++) {
                var testLine = line + (line.length > 0 ? ' ' : '') + words[i];
                var metrics = this.contents.measureTextWidth(testLine);
                if (metrics > maxWidth && line.length > 0) {
                    this.drawText(line, x, currentY, maxWidth, align || 'left');
                    line = words[i];
                    currentY += lineHeight;
                } else {
                    line = testLine;
                }
            }
            if (line.length > 0) {
                this.drawText(line, x, currentY, maxWidth, align || 'left');
                currentY += lineHeight;
            }
            return currentY;
        };

        Window_OmoPublicBetaNotice.prototype.goToPage = function (page) {
            this._page = page;
            this.makeCommandList();
            this.refresh();
            if (this._page === 1) {
                this.select(1); // Auto-focus [ I UNDERSTAND ] on Page 2
            } else {
                this.select(0);
            }
            if (typeof SoundManager !== 'undefined' && SoundManager.playCursor) {
                SoundManager.playCursor();
            }
        };

        Window_OmoPublicBetaNotice.prototype.cursorRight = function (wrap) {
            if (this._page === 0) {
                this.goToPage(1);
                return;
            }
            Window_Command.prototype.cursorRight.call(this, wrap);
        };

        Window_OmoPublicBetaNotice.prototype.cursorLeft = function (wrap) {
            if (this._page === 1 && this.index() === 0) {
                this.goToPage(0);
                return;
            }
            Window_Command.prototype.cursorLeft.call(this, wrap);
        };

        Window_OmoPublicBetaNotice.prototype.processPageup = function () {
            if (this._page === 1) {
                this.goToPage(0);
            }
        };

        Window_OmoPublicBetaNotice.prototype.processPagedown = function () {
            if (this._page === 0) {
                this.goToPage(1);
            }
        };

        Window_OmoPublicBetaNotice.prototype.processOk = function () {
            if (this._page === 0) {
                this.goToPage(1);
                return;
            }
            if (this._page === 1 && this.index() === 0) {
                this.goToPage(0);
                return;
            }
            Window_Command.prototype.processOk.call(this);
        };

        Window_OmoPublicBetaNotice.prototype.processCancel = function () {
            if (this._page === 1) {
                this.goToPage(0);
                return;
            }
            Window_Command.prototype.processCancel.call(this);
        };

        Window_OmoPublicBetaNotice.prototype.refresh = function () {
            if (!this.contents) return;
            this.contents.clear();
            var cw = this.contentsWidth();
            var ch = this.contentsHeight();

            // Dark semi-transparent modal background with stylized borders
            if (this.contents.fillRect) {
                this.contents.fillRect(0, 0, cw, ch, "rgba(8, 10, 16, 0.97)");
            }
            if (this.contents.strokeRect) {
                this.contents.strokeRect(0, 0, cw, ch, "rgba(93, 173, 226, 0.85)");
                this.contents.strokeRect(2, 2, cw - 4, ch - 4, "rgba(255, 255, 255, 0.25)");
            }

            // Header Banner (Height: 28)
            if (this.contents.fillRect) {
                this.contents.fillRect(8, 8, cw - 16, 28, "rgba(15, 45, 80, 0.9)");
            }
            if (this.contents.strokeRect) {
                this.contents.strokeRect(8, 8, cw - 16, 28, "#5dade2");
            }

            this.contents.fontFace = 'GameFont, sans-serif';
            this.contents.fontSize = 20;
            this.changeTextColor('#ffffff');
            this.drawText('OMORI COOP ENHANCED — PUBLIC BETA NOTICE', 16, 8, cw - 32, 'left');
            this.changeTextColor('#85929e');
            this.contents.fontSize = 16;
            this.drawText(this._page === 0 ? '[ 1 / 2 ]' : '[ 2 / 2 ]', 16, 8, cw - 32, 'right');

            var bodyFont = '"Noto Sans", "Segoe UI", Arial, sans-serif';
            var maxTextWidth = cw - 36;
            var textX = 18;

            if (this._page === 0) {
                // PAGE 1: WARNING & RECOMMENDATIONS
                this.contents.fontFace = 'GameFont, sans-serif';
                this.contents.fontSize = 22;
                this.changeTextColor('#e74c3c');
                this.drawText('Warning', textX, 42, maxTextWidth, 'left');

                this.contents.fontFace = bodyFont;
                this.contents.fontSize = 19;
                this.changeTextColor('#f4f6f7');
                var curY = 74;
                curY = this.drawParagraph('This mod is currently in its first public release.', textX, curY, maxTextWidth, 25) + 12;

                this.changeTextColor('#f4f6f7');
                curY = this.drawParagraph('We have not yet tested the mod throughout the entire story. Some sections may contain bugs, softlocks, crashes, or unexpected behavior.', textX, curY, maxTextWidth, 25) + 14;

                this.changeTextColor('#f39c12');
                curY = this.drawParagraph('We highly recommend downloading and using OMORI Console to help with troubleshooting and recovery if something goes wrong during your playthrough.', textX, curY, maxTextWidth, 25);

                // Navigation Hint
                this.contents.fontFace = bodyFont;
                this.contents.fontSize = 13;
                this.changeTextColor('#85929e');
                this.drawText('(Press OK / Enter / Z / A or ▶ to continue)', 16, 320, cw - 32, 'center');

                // Button Rect (Next Page)
                var btnRect = this.itemRect(0);
                if (this.contents.fillRect) {
                    this.contents.fillRect(btnRect.x, btnRect.y, btnRect.width, btnRect.height, "rgba(20, 60, 100, 0.9)");
                }
                if (this.contents.strokeRect) {
                    this.contents.strokeRect(btnRect.x, btnRect.y, btnRect.width, btnRect.height, "#5dade2");
                }
                this.contents.fontFace = 'GameFont, sans-serif';
                this.contents.fontSize = 20;
                this.changeTextColor('#ffffff');
                this.drawText('[ NEXT PAGE (1/2) ▶ ]', btnRect.x, btnRect.y + 3, btnRect.width, 'center');

            } else {
                // PAGE 2: CREDITS, FEEDBACK & CLOSING
                this.contents.fontFace = 'GameFont, sans-serif';
                this.contents.fontSize = 22;
                this.changeTextColor('#5dade2');
                this.drawText('Acknowledgments & Feedback', textX, 42, maxTextWidth, 'left');

                this.contents.fontFace = bodyFont;
                this.contents.fontSize = 19;
                this.changeTextColor('#d5dbdb');
                var curY = 74;
                curY = this.drawParagraph('This project is eternally grateful to OcRam and StrikeLight for laying the foundations of this project. I am only trying to improve the cooperative mod experience through this project, OMORI Coop Enhanced.', textX, curY, maxTextWidth, 25) + 12;

                this.changeTextColor('#f4f6f7');
                curY = this.drawParagraph('If you encounter any problems while playing, please report them in our Discord server. Your reports and feedback are extremely valuable.', textX, curY, maxTextWidth, 25) + 12;

                this.contents.fontFace = 'GameFont, sans-serif';
                this.contents.fontSize = 22;
                this.changeTextColor('#2ecc71');
                this.drawText('Thank you for playing!', textX, curY, maxTextWidth, 'center');

                // Navigation Hint
                this.contents.fontFace = bodyFont;
                this.contents.fontSize = 13;
                this.changeTextColor('#85929e');
                this.drawText('(Use ◀ / ▶ to navigate, OK / A to confirm)', 16, 320, cw - 32, 'center');

                // Buttons: Previous & I Understand
                var rect0 = this.itemRect(0);
                if (this.contents.fillRect) {
                    this.contents.fillRect(rect0.x, rect0.y, rect0.width, rect0.height, "rgba(40, 50, 65, 0.85)");
                }
                if (this.contents.strokeRect) {
                    this.contents.strokeRect(rect0.x, rect0.y, rect0.width, rect0.height, "#85929e");
                }
                this.contents.fontFace = 'GameFont, sans-serif';
                this.contents.fontSize = 18;
                this.changeTextColor('#ffffff');
                this.drawText('[ ◀ PREVIOUS ]', rect0.x, rect0.y + 3, rect0.width, 'center');

                var rect1 = this.itemRect(1);
                if (this.contents.fillRect) {
                    this.contents.fillRect(rect1.x, rect1.y, rect1.width, rect1.height, "rgba(20, 75, 45, 0.95)");
                }
                if (this.contents.strokeRect) {
                    this.contents.strokeRect(rect1.x, rect1.y, rect1.width, rect1.height, "#2ecc71");
                }
                this.contents.fontFace = 'GameFont, sans-serif';
                this.contents.fontSize = 20;
                this.changeTextColor('#ffffff');
                this.drawText('[ I UNDERSTAND ]', rect1.x, rect1.y + 3, rect1.width, 'center');
            }
        };
    }

    // --------------------------------------------------------------------------
    // 5. CO-OP CONTROLS WINDOW CLASS (Window_OmoMenuOptionsCoopControls)
    // --------------------------------------------------------------------------
    function Window_OmoMenuOptionsCoopControls() {
        this.initialize.apply(this, arguments);
    }

    if (typeof Window_Selectable !== "undefined") {
        Window_OmoMenuOptionsCoopControls.prototype = Object.create(Window_Selectable.prototype);
        Window_OmoMenuOptionsCoopControls.prototype.constructor = Window_OmoMenuOptionsCoopControls;

        Window_OmoMenuOptionsCoopControls.prototype.initialize = function () {
            this._handlers = this._handlers || {};
            this.makeItemList();
            if (Window_Selectable.prototype.initialize) {
                Window_Selectable.prototype.initialize.call(this, 0, 0, this.windowWidth(), this.windowHeight());
            } else if (Window_Base.prototype.initialize) {
                Window_Base.prototype.initialize.call(this, 0, 0, this.windowWidth(), this.windowHeight());
            } else {
                this.x = 0; this.y = 0; this.width = this.windowWidth(); this._height = this.windowHeight();
                if (typeof Bitmap !== 'undefined') this.contents = new Bitmap(this.width, this._height);
            }
            this.setHandler('ok', this.onItemOk.bind(this));
            this.select(0);
            this.refresh();
        };

        Window_OmoMenuOptionsCoopControls.prototype.isUsingCustomCursorRectSprite = function () { return true; };
        Window_OmoMenuOptionsCoopControls.prototype.standardPadding = function () { return 8; };
        Window_OmoMenuOptionsCoopControls.prototype.windowWidth = function () { return (typeof Graphics !== 'undefined') ? Graphics.width - 20 : 620; };
        Window_OmoMenuOptionsCoopControls.prototype.windowHeight = function () { return 318; };
        Window_OmoMenuOptionsCoopControls.prototype.lineHeight = function () { return 21; };
        Window_OmoMenuOptionsCoopControls.prototype.itemHeight = function () { return 21; };
        Window_OmoMenuOptionsCoopControls.prototype.maxCols = function () { return 1; };
        Window_OmoMenuOptionsCoopControls.prototype.maxItems = function () { return this._data ? this._data.length : 0; };
        Window_OmoMenuOptionsCoopControls.prototype.customCursorRectXOffset = function () { return 6; };
        Window_OmoMenuOptionsCoopControls.prototype.customCursorRectYOffset = function () { return 2; };

        Window_OmoMenuOptionsCoopControls.prototype.maxPageRows = function () {
            var pageHeight = (this.height - 40) - this.padding * 2;
            return Math.floor(pageHeight / this.itemHeight());
        };

        Window_OmoMenuOptionsCoopControls.prototype.itemRect = function (index) {
            var rect = Window_Selectable.prototype.itemRect.call(this, index);
            rect.y += 8;
            return rect;
        };

        Window_OmoMenuOptionsCoopControls.prototype._refreshArrows = function () {
            Window_Selectable.prototype._refreshArrows.call(this);
            var w = this._width;
            var h = this._height;
            var p = 28;
            var q = p / 2;
            if (this._downArrowSprite) this._downArrowSprite.move(w - q, h - q);
            if (this._upArrowSprite) this._upArrowSprite.move(w - q, q);
        };

        Object.defineProperty(Window_OmoMenuOptionsCoopControls.prototype, 'height', {
            get: function () { return this._height; },
            set: function (value) {
                this._height = value;
                this._refreshAllParts();
                var sprite = this._customCursorRectSprite;
                if (sprite) { sprite.visible = this._height >= (sprite.y + sprite.height); }
            },
            configurable: true
        });

        Window_OmoMenuOptionsCoopControls.prototype.onItemOk = function () {
            var item = this._data ? this._data[this.index()] : null;
            if (item && item.action === 'showNotice') {
                var scene = (typeof SceneManager !== 'undefined') ? SceneManager._scene : null;
                if (scene && scene.openPublicBetaNotice) {
                    scene.openPublicBetaNotice();
                } else {
                    this.activate();
                }
            } else {
                this.activate();
            }
        };

        Window_OmoMenuOptionsCoopControls.prototype.makeItemList = function () {
            this._data = [
                { type: 'button', label: '>> VIEW PUBLIC BETA NOTICE <<', action: 'showNotice' },
                { type: 'blank' },

                { type: 'header', title: 'PLAYER 1 — OMORI / SUNNY', color: '#5dade2', bg: 'rgba(15, 45, 80, 0.85)' },
                { type: 'row', label: 'Device:', val1: 'Keyboard 1', val2: 'Controller 1' },
                { type: 'row', label: 'Movement:', val1: 'Arrow Keys', val2: 'Left Stick / D-Pad' },
                { type: 'row', label: 'Interact / OK:', val1: 'Z / Enter / Space', val2: 'Button A (Cross)' },
                { type: 'row', label: 'Cancel / Back:', val1: 'X / Esc / Num 0', val2: 'Button B (Circle)' },
                { type: 'row', label: 'Run / Dash:', val1: 'Shift', val2: 'Button X (Square)' },
                { type: 'row', label: 'Open Menu:', val1: 'X / Esc / W', val2: 'Button Y (Triangle)' },
                { type: 'row', label: 'Follow-Up / Tag:', val1: 'Q / E / A / S / D', val2: 'RB / R1 (Button 5)' },
                { type: 'row', label: 'Auto-Gather:', val1: '—', val2: 'LB / L1 (Button 4)' },
                { type: 'row', label: 'Session Role:', val1: 'Host (Always Active)', val2: 'Host (Always Active)' },
                { type: 'blank' },

                { type: 'header', title: 'PLAYER 2 — AUBREY', color: '#f39c12', bg: 'rgba(90, 45, 10, 0.85)' },
                { type: 'row', label: 'Device:', val1: 'Keyboard 2', val2: 'Controller 2' },
                { type: 'row', label: 'Movement:', val1: 'W / A / S / D', val2: 'Left Stick / D-Pad' },
                { type: 'row', label: 'Interact / OK:', val1: 'T', val2: 'Button A (Cross)' },
                { type: 'row', label: 'Cancel / Back:', val1: 'F', val2: 'Button B (Circle)' },
                { type: 'row', label: 'Run / Dash:', val1: 'G', val2: 'Button X (Square)' },
                { type: 'row', label: 'Co-op Menu:', val1: 'H', val2: 'Button Y (Triangle)' },
                { type: 'row', label: 'Special / Tag:', val1: '2', val2: 'RB / R1 (Button 5)' },
                { type: 'row', label: 'Auto-Gather:', val1: '1', val2: 'LB / L1 (Button 4)' },
                { type: 'row', label: 'Connect / Join:', val1: 'Press V', val2: 'Press START / OPTIONS' },
                { type: 'row', label: 'Disconnect:', val1: 'Hold C + Press V', val2: 'Hold SELECT / BACK + A' },
                { type: 'blank' },

                { type: 'header', title: 'PLAYER 3 — KEL', color: '#2ecc71', bg: 'rgba(10, 70, 30, 0.85)' },
                { type: 'row', label: 'Device:', val1: 'Controller 3 (Dedicated Gamepad)', val2: '' },
                { type: 'row', label: 'Movement:', val1: 'Left Stick / D-Pad', val2: '' },
                { type: 'row', label: 'Interact / OK:', val1: 'Button A (Cross)', val2: '' },
                { type: 'row', label: 'Cancel / Back:', val1: 'Button B (Circle)', val2: '' },
                { type: 'row', label: 'Run / Dash:', val1: 'Button X (Square)', val2: '' },
                { type: 'row', label: 'Co-op Menu:', val1: 'Button Y (Triangle)', val2: '' },
                { type: 'row', label: 'Special / Tag:', val1: 'RB / R1 (Button 5)', val2: '' },
                { type: 'row', label: 'Auto-Gather:', val1: 'LB / L1 (Button 4)', val2: '' },
                { type: 'row', label: 'Connect / Join:', val1: 'Press START / OPTIONS', val2: '' },
                { type: 'row', label: 'Disconnect:', val1: 'Hold SELECT / BACK + Press A', val2: '' },
                { type: 'blank' },

                { type: 'header', title: 'PLAYER 4 — HERO', color: '#af7ac5', bg: 'rgba(60, 20, 75, 0.85)' },
                { type: 'row', label: 'Device:', val1: 'Controller 4 (Dedicated Gamepad)', val2: '' },
                { type: 'row', label: 'Movement:', val1: 'Left Stick / D-Pad', val2: '' },
                { type: 'row', label: 'Interact / OK:', val1: 'Button A (Cross)', val2: '' },
                { type: 'row', label: 'Cancel / Back:', val1: 'Button B (Circle)', val2: '' },
                { type: 'row', label: 'Run / Dash:', val1: 'Button X (Square)', val2: '' },
                { type: 'row', label: 'Co-op Menu:', val1: 'Button Y (Triangle)', val2: '' },
                { type: 'row', label: 'Special / Tag:', val1: 'RB / R1 (Button 5)', val2: '' },
                { type: 'row', label: 'Auto-Gather:', val1: 'LB / L1 (Button 4)', val2: '' },
                { type: 'row', label: 'Connect / Join:', val1: 'Press START / OPTIONS', val2: '' },
                { type: 'row', label: 'Disconnect:', val1: 'Hold SELECT / BACK + Press A', val2: '' },
                { type: 'blank' },

                { type: 'header', title: 'CONTROLLER SUPPORT', color: '#e74c3c', bg: 'rgba(70, 20, 20, 0.85)' },
                { type: 'text', text: '• Players 2–4 can connect using compatible USB or Bluetooth controllers.' },
                { type: 'text', text: '• Supports Xbox, PlayStation, Switch Pro, DirectInput and XInput.' },
                { type: 'text', text: '• Controllers must be connected and detected by Windows before starting.' },
                { type: 'blank' },

                { type: 'header', title: 'HOW TO CONNECT: KEYBOARD CO-OP (2 PLAYERS)', color: '#3498db', bg: 'rgba(20, 50, 80, 0.85)' },
                { type: 'text', text: '1. Player 1 uses default Keyboard 1 (Arrow keys, Z, X, Shift).' },
                { type: 'text', text: '2. Player 2 joins the game by pressing V on the keyboard.' },
                { type: 'text', text: '3. Player 2 controls Aubrey using Keyboard 2 (W/A/S/D to move, T/F/G/H).' },
                { type: 'text', text: '4. Both players share the same keyboard with separate, non-overlapping keys.' },
                { type: 'text', text: '5. To disconnect Player 2, hold C and press V.' },
                { type: 'blank' },

                { type: 'header', title: 'HOW TO CONNECT: CONTROLLER CO-OP (UP TO 4 PLAYERS)', color: '#1abc9c', bg: 'rgba(10, 60, 50, 0.85)' },
                { type: 'text', text: '1. Connect all controllers to the computer via USB or Bluetooth.' },
                { type: 'text', text: '2. Ensure Windows recognizes all gamepads before launching the game.' },
                { type: 'text', text: '3. Start OMORI Coop Enhanced.' },
                { type: 'text', text: '4. Player 1 controls Omori / Sunny using Keyboard or Controller 1.' },
                { type: 'text', text: '5. Additional players press START / OPTIONS on their controller to join.' },
                { type: 'text', text: '6. Controllers are assigned to the next available player slots (P2, P3, P4).' },
                { type: 'text', text: '7. To disconnect a controller, hold SELECT / BACK and press A (Cross).' },
                { type: 'text', text: '8. For Parsec remote play, guests connect controllers to their own PCs.' },
                { type: 'text', text: '9. If a controller is not detected, reconnect it and restart the game.' }
            ];
        };

        Window_OmoMenuOptionsCoopControls.prototype.drawItem = function (index) {
            if (!this._data || !this._data[index]) return;
            var item = this._data[index];
            var rect = this.itemRect(index);
            var w = rect.width;
            var y = rect.y;

            if (item.type === 'button') {
                if (this.contents.fillRect) {
                    this.contents.fillRect(rect.x + 4, y + 1, w - 8, rect.height - 2, "rgba(20, 50, 80, 0.85)");
                }
                if (this.contents.strokeRect) {
                    this.contents.strokeRect(rect.x + 4, y + 1, w - 8, rect.height - 2, "#5dade2");
                }
                this.changeTextColor('#5dade2');
                this.contents.fontSize = 13;
                this.drawText(item.label, rect.x, y - 1, w, 'center');
            } else if (item.type === 'header') {
                if (this.contents.fillRect) {
                    this.contents.fillRect(rect.x + 4, y + 2, w - 8, rect.height - 4, item.bg || "rgba(0, 0, 0, 0.75)");
                }
                if (this.contents.strokeRect) {
                    this.contents.strokeRect(rect.x + 4, y + 2, w - 8, rect.height - 4, item.color || "#ffffff");
                }
                this.changeTextColor(item.color || "#ffffff");
                this.contents.fontSize = 13;
                this.drawText(item.title, rect.x + 12, y - 1, w - 24, 'left');
            } else if (item.type === 'row') {
                this.contents.fontSize = 12;
                this.changeTextColor('#85c1e9');
                this.drawText(item.label, rect.x + 16, y - 1, 130, 'left');
                this.changeTextColor('#ffffff');
                if (item.val2 && item.val2.length > 0) {
                    this.drawText(item.val1, rect.x + 150, y - 1, 210, 'left');
                    this.changeTextColor('#d5dbdb');
                    this.drawText(item.val2, rect.x + 370, y - 1, w - 380, 'left');
                } else {
                    this.drawText(item.val1, rect.x + 150, y - 1, w - 160, 'left');
                }
            } else if (item.type === 'text') {
                this.contents.fontSize = 12;
                this.changeTextColor('#f4f6f7');
                this.drawText(item.text, rect.x + 16, y - 1, w - 32, 'left');
            }
        };

        Window_OmoMenuOptionsCoopControls.prototype.updateHelp = function () {
            if (this._helpWindow) {
                var item = this._data ? this._data[this.index()] : null;
                if (item && item.action === 'showNotice') {
                    this._helpWindow.setText("Press OK / Enter / Space / Gamepad A to view the Public Beta Notice.");
                } else {
                    this._helpWindow.setText("Use UP / DOWN to scroll through co-op controls and connection instructions.");
                }
            }
        };
    }

})();

// ============================================================================
// ULTIMATE OMORI COOP FIX (V21 - CLEAN COOP Z-LAYERS & NO KEL HACKS)
// ============================================================================
(function() {
    let _pendingPlutoFadeoutTeleport = false;

    // ------------------------------------------------------------------------
    // 1. ЗАЩИТА ОТ КРАША (CANNOT READ PROPERTY 'LIST' OF NULL)
    // ------------------------------------------------------------------------
    const _Game_Character_updateRoutineMove = Game_Character.prototype.updateRoutineMove;
    Game_Character.prototype.updateRoutineMove = function() {
        if (!this._moveRoute || !this._moveRoute.list) {
            this._moveRouteForcing = false;
            return;
        }
        _Game_Character_updateRoutineMove.apply(this, arguments);
    };

    // ------------------------------------------------------------------------
    // 2. ИЕРАРХИЯ СЛОЕВ: ОМОРИ > ЗАСПАВНЕННЫЕ ИГРОКИ > СЛЕДУЮЩИЕ СПУТНИКИ > NPC
    // ------------------------------------------------------------------------
    // Омори — всегда самый верхний среди персонажей
    Game_Player.prototype.screenZ = function() {
        return Game_CharacterBase.prototype.screenZ.call(this);
    };

    // Проверка: является ли спутник активным заспавненным кооп-игроком
    function isSpawnedCoopPlayer(follower) {
        if (!follower) return false;
        if (follower._isCoopPlayer !== undefined) return !!follower._isCoopPlayer;
        if (follower._isPlayer !== undefined) return !!follower._isPlayer;
        if (follower._isCoop !== undefined) return !!follower._isCoop;
        if (follower._playerId !== undefined && follower._playerId > 0) return true;
        if (typeof follower.isCoopPlayer === 'function') return follower.isCoopPlayer();
        if (typeof follower.isPlayer === 'function') return follower.isPlayer();

        if (window.OcRam && OcRam.Local_Coop) {
            if (Array.isArray(OcRam.Local_Coop._players)) {
                return OcRam.Local_Coop._players.some(function(p) {
                    return p && (p.character === follower || p._character === follower || p.follower === follower);
                });
            }
            if (typeof OcRam.Local_Coop.isPlayer === 'function') {
                return OcRam.Local_Coop.isPlayer(follower);
            }
        }
        if (follower._gamepadIndex !== undefined && follower._gamepadIndex >= 0) return true;
        return false;
    }

    // Слой спутников: заспавненные игроки выше пассивных спутников Омори
    Game_Follower.prototype.screenZ = function() {
        const baseZ = Game_CharacterBase.prototype.screenZ.call(this);
        // Заспавненный кооп-игрок: слой выше пассивных спутников, но ниже Омори
        if (isSpawnedCoopPlayer(this)) {
            return baseZ - 0.01;
        }
        // Пассивный спутник, следующий за Омори: ниже игроков, но выше NPC и декораций
        return baseZ - 0.03;
    };

    // Сквозной проход вне катсцен всегда выключен
    const _Game_Follower_update = Game_Follower.prototype.update;
    Game_Follower.prototype.update = function() {
        if (!$gameMap || !$gameMap.isEventRunning()) {
            this._through = false;
        }
        if (this.isJumping && this.isJumping()) {
            if (typeof this.updateJump === 'function') this.updateJump();
        }
        if (this._moveRouteForcing && this._moveRoute && this._moveRoute.list) {
            this.updateRoutineMove();
        }
        _Game_Follower_update.apply(this, arguments);
    };

    Game_Follower.prototype.isThrough = function() {
        if (this._moveRouteForcing) return true;
        if ($gameMap && $gameMap.isEventRunning()) return true;
        return this._through || false;
    };

    // ------------------------------------------------------------------------
    // 3. ПЕРЕНОС НА ПЛАТФОРМУ ПЛУТО (СТРОГО В ТЕМНОТЕ ПРИ ВЫБОРЕ "ДА")
    // ------------------------------------------------------------------------
    function isPlutoStationEvent() {
        if (!$gameMap || !$gameMap.isEventRunning()) return false;
        const eventId = $gameMap._interpreter ? $gameMap._interpreter._eventId : 0;
        if (eventId <= 0) return false;
        const ev = $gameMap.event(eventId);
        if (!ev || !ev.event) return false;

        const evName = (ev.event().name || '').toUpperCase();
        if (evName.indexOf('PLUTO') !== -1 || evName.indexOf('ПЛУТО') !== -1 || 
            evName.indexOf('SPACELINE') !== -1 || evName.indexOf('STATION') !== -1) {
            return true;
        }

        if (window.$gameMessage) {
            const allText = ($gameMessage.allText() || '').toUpperCase();
            if (allText.indexOf('PLUTO') !== -1 || allText.indexOf('ПЛУТО') !== -1 || 
                allText.indexOf('SPACELINE') !== -1 || allText.indexOf('КОСМОЛИНИ') !== -1) {
                return true;
            }
        }
        return false;
    }

    function isPlutoRideFirstChoice(windowChoiceList) {
        if (!isPlutoStationEvent()) return false;
        if (!windowChoiceList || !windowChoiceList._list) return false;

        const selected = windowChoiceList._list[windowChoiceList._index];
        if (!selected) return false;
        const choiceText = (selected.name || '').toLowerCase();
        const isYes = choiceText.indexOf('да') !== -1 || choiceText.indexOf('yes') !== -1;
        if (!isYes) return false;

        if (window.$gameMessage) {
            const msg = ($gameMessage.allText() || '').toLowerCase();
            if (msg.indexOf('прокатиться') !== -1 || msg.indexOf('ride') !== -1 || 
                msg.indexOf('take a ride') !== -1) {
                return true;
            }
        }
        return windowChoiceList._list.length <= 2;
    }

    function getPlatformPlayerCoords(ev) {
        let bestChar = $gamePlayer;
        const candidates = [$gamePlayer];

        if ($gamePlayer && $gamePlayer._followers && $gamePlayer._followers._data) {
            $gamePlayer._followers._data.forEach(function(f) {
                if (f && f.actor()) candidates.push(f);
            });
        }

        if (ev) {
            let minDist = 9999;
            for (let i = 0; i < candidates.length; i++) {
                const c = candidates[i];
                const d = Math.abs(c.x - ev.x) + Math.abs(c.y - ev.y);
                if (d < minDist) {
                    minDist = d;
                    bestChar = c;
                }
            }
        } else {
            let minY = 9999;
            for (let i = 0; i < candidates.length; i++) {
                const c = candidates[i];
                if (c.y < minY) {
                    minY = c.y;
                    bestChar = c;
                }
            }
        }
        return { x: bestChar.x, y: bestChar.y, direction: bestChar.direction() };
    }

    function teleportAllToPlutoPlatform() {
        if (!$gameMap || !$gamePlayer) return;
        const eventId = $gameMap._interpreter ? $gameMap._interpreter._eventId : 0;
        const ev = eventId > 0 ? $gameMap.event(eventId) : null;
        const target = getPlatformPlayerCoords(ev);

        $gamePlayer.locate(target.x, target.y);
        $gamePlayer.setDirection(target.direction);

        if ($gamePlayer._followers && $gamePlayer._followers._data) {
            $gamePlayer._followers._data.forEach(function(f) {
                if (f && typeof f.locate === 'function') {
                    f.locate(target.x, target.y);
                    f.setDirection(target.direction);
                }
            });
        }
        $gamePlayer.center(target.x, target.y);
    }

    const _Window_ChoiceList_callOkHandler = Window_ChoiceList.prototype.callOkHandler;
    Window_ChoiceList.prototype.callOkHandler = function() {
        if (isPlutoRideFirstChoice(this)) {
            _pendingPlutoFadeoutTeleport = true;
        }
        _Window_ChoiceList_callOkHandler.apply(this, arguments);
    };

    // ------------------------------------------------------------------------
    // 4. ЦИКЛ КАРТЫ, СТОРОЖ И СБОР СПУТНИКОВ
    // ------------------------------------------------------------------------
    let _blackScreenTimer = 0;
    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.apply(this, arguments);

        if ($gameScreen && $gameScreen._brightness === 0) {
            if (_pendingPlutoFadeoutTeleport) {
                teleportAllToPlutoPlatform();
                _pendingPlutoFadeoutTeleport = false;
            }

            const isBusy = ($gamePlayer && $gamePlayer.isTransferring()) || ($gameMap && $gameMap.isScrolling());
            if (!isBusy) {
                _blackScreenTimer++;
                if (_blackScreenTimer > 600) {
                    $gameScreen.startFadeIn(20);
                    if ($gameMap && $gameMap._interpreter) {
                        $gameMap._interpreter._waitMode = '';
                        $gameMap._interpreter._waitCount = 0;
                    }
                    _blackScreenTimer = 0;
                }
            }
        } else {
            _blackScreenTimer = 0;
        }
    };

    const _Game_Follower_isVisible = Game_Follower.prototype.isVisible;
    Game_Follower.prototype.isVisible = function() {
        if (!this.actor()) return false;
        if (this.isAnimationPlaying && (this.isAnimationPlaying() || this._balloonId > 0)) return true;
        if (this.isTransparent() || this._opacity === 0) return false;
        if ($gamePlayer.isTransparent()) return false;
        if ($gamePlayer.followers && !$gamePlayer.followers().isVisible()) return false;

        if ($gameMap && $gameMap.isEventRunning()) {
            const mySprite = this._characterName;
            if (mySprite && $gameMap.events) {
                const hasDuplicateEvent = $gameMap.events().some(function(ev) {
                    return ev && ev._pageIndex >= 0 && !ev.isTransparent() && 
                           ev._opacity > 0 && ev._characterName === mySprite;
                });
                if (hasDuplicateEvent) return false;
            }
        }
        return _Game_Follower_isVisible.apply(this, arguments);
    };

    const _Game_Player_canPass = Game_Player.prototype.canPass;
    Game_Player.prototype.canPass = function(x, y, d) {
        var x2 = $gameMap.roundXWithDirection(x, d);
        var y2 = $gameMap.roundYWithDirection(y, d);
        if (!$gameMap.isValid(x2, y2)) return false;
        if (this.isThrough() || this.isDebugThrough()) return true;
        if (!this.isMapPassable(x, y, d)) return false;
        if (this.isCollidedWithVehicles(x2, y2)) return false;
        if ($gameMap && $gameMap.isEventRunning() && this._moveRouteForcing) return true;
        if (this.isCollidedWithEvents(x2, y2)) return false;
        return true;
    };

    const _Game_CharacterBase_isCollidedWithCharacters = Game_CharacterBase.prototype.isCollidedWithCharacters;
    Game_CharacterBase.prototype.isCollidedWithCharacters = function(x, y) {
        if ($gameMap && $gameMap.isEventRunning() && this._moveRouteForcing) return false;
        return _Game_CharacterBase_isCollidedWithCharacters.apply(this, arguments);
    };

    const _Game_Player_updateScroll = Game_Player.prototype.updateScroll;
    Game_Player.prototype.updateScroll = function(lastScrolledX, lastScrolledY) {
        if ($gameMap && $gameMap.isScrolling()) return;
        if ($gameMap && $gameMap.isEventRunning()) {
            var x1 = lastScrolledX !== undefined ? lastScrolledX : this.scrolledX();
            var y1 = lastScrolledY !== undefined ? lastScrolledY : this.scrolledY();
            var x2 = this.scrolledX();
            var y2 = this.scrolledY();
            if (y2 > y1 && y2 > this.centerY()) $gameMap.scrollDown(y2 - y1);
            if (x2 < x1 && x2 < this.centerX()) $gameMap.scrollLeft(x1 - x2);
            if (x2 > x1 && x2 > this.centerX()) $gameMap.scrollRight(x2 - x1);
            if (y2 < y1 && y2 < this.centerY()) $gameMap.scrollUp(y1 - y2);
            return;
        }
        _Game_Player_updateScroll.apply(this, arguments);
    };

    const _Game_Player_performTransfer = Game_Player.prototype.performTransfer;
    Game_Player.prototype.performTransfer = function() {
        _Game_Player_performTransfer.apply(this, arguments);
        if (this._followers && this._followers._data) {
            for (let i = 0; i < this._followers._data.length; i++) {
                const f = this._followers._data[i];
                if (f && typeof f.locate === 'function') {
                    f.locate(this.x, this.y);
                    f.setDirection(this.direction());
                }
            }
        }
        this.center(this.x, this.y);
    };

    Game_Followers.prototype.gather = function() {
        if (this._data) {
            for (let i = 0; i < this._data.length; i++) {
                const f = this._data[i];
                if (f && typeof f.locate === 'function') {
                    f.locate($gamePlayer.x, $gamePlayer.y);
                    f.setDirection($gamePlayer.direction());
                }
            }
        }
        this._gathering = false;
    };
    Game_Followers.prototype.areGathering = function() { return false; };
    Game_Followers.prototype.areGathered = function() { return true; };
    Game_Player.prototype.areFollowersGathering = function() { return false; };

    const _Game_Interpreter_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === 'gather') {
            this._waitMode = '';
            return false;
        }
        return _Game_Interpreter_updateWaitMode.call(this);
    };

    // ------------------------------------------------------------------------
    // 5. МЕНЮ «ПОЙМАТЬ» (TAG) НА КЛАВИШУ "B"
    // ------------------------------------------------------------------------
    Window_MenuCommand.prototype.isFormationEnabled = function() {
        return $gameParty.size() >= 2;
    };

    const _Scene_Menu_start = Scene_Menu.prototype.start;
    Scene_Menu.prototype.start = function() {
        _Scene_Menu_start.apply(this, arguments);
        if (this._triggerTagOnOpen) {
            this._triggerTagOnOpen = false;
            if (this._commandWindow && this._commandWindow._list) {
                let tagIdx = -1;
                for (let i = 0; i < this._commandWindow._list.length; i++) {
                    const cmd = this._commandWindow._list[i];
                    const sym = (cmd.symbol || '').toLowerCase();
                    const name = (cmd.name || '').toLowerCase();
                    if (sym === 'tag' || sym === 'formation' || name.indexOf('пойм') !== -1 || name.indexOf('tag') !== -1) {
                        tagIdx = i;
                        break;
                    }
                }
                if (tagIdx !== -1) {
                    this._commandWindow.select(tagIdx);
                    this._commandWindow.processOk();
                }
            }
        }
    };

    document.addEventListener('keydown', function(event) {
        if (event.key === 'b' || event.key === 'B' || event.code === 'KeyB') {
            if (!$gameMap || $gameMap.isEventRunning() || $gameMessage.isBusy()) return;
            if (!$gameParty || $gameParty.size() <= 1) return;
            SceneManager.push(Scene_Menu);
            if (SceneManager._nextScene) {
                SceneManager._nextScene._triggerTagOnOpen = true;
            }
        }

        if (event.key === 'F8' || event.key === 'F12') {
            try {
                if (typeof require !== 'undefined') {
                    const nwGui = require('nw.gui');
                    if (nwGui && nwGui.Window) nwGui.Window.get().showDevTools();
                }
            } catch (err) {}
        }

        if (event.key === 'F10') {
            if ($gameScreen) $gameScreen.startFadeIn(15);
            if ($gameMap && $gameMap._interpreter) {
                $gameMap._interpreter._waitMode = '';
                $gameMap._interpreter._waitCount = 0;
            }
        }
    });
})();
// ============================================================================