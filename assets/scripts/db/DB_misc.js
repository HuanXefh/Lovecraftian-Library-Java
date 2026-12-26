/**
 * Database of miscellaneous uncategorized data.
 * @module lovec/db/DB_misc
 */


const db = {


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    block: {


        /**
         * Maps a block/unit name before change to the changed name.
         * Used when internal name of some block/unit is changed.
         * <br> `ROW`: namePrev, nameCur.
         * @type {F2Array<string, string>}
         */
        migration: [

            "lovec-unit0misc-loot", "loveclab-unit0misc-loot",

            "loveclab-env0tree0bush-rocky-furn", "loveclab-env0tree0bush-rocky-fern",

            "projreind-bliq0aux-primitive-pressure-valve", "projreind-bliq0aux-relief-valve",
            "projreind-bliq0stor-pressure-router", "projreind-bliq0aux-pressure-router",
            "projreind-pow0turb-primitive-steam-turbine", "projreind-pow0tor-primitive-steam-turbine",

        ],


        /**
         * Extra text information shown when mouse hovered over a tile, see {@link MDL_draw.extraInfo}.
         * Put string getters here to build final string. Yep, string only.
         * Tile won't be null here, and it's safe to return null, result will be skipped.
         * @type {Array<F2Function<Tile, Building, String|null>>}
         */
        extraInfo: [

            // Ore item info
            function(t, b) {
                let item = t.wallDrop() || t.drop();
                if(item == null) return null;
                let blk;
                if(t.overlay().itemDrop === item && t.overlay().wallOre) {
                    blk = t.overlay();
                } else if(t.block().itemDrop === item) {
                    blk = t.block();
                } else if(t.overlay().itemDrop === item) {
                    blk = t.overlay();
                } else {
                    blk = t.floor();
                };

                return String.multiline(
                    MDL_cond.isDepthOre(t.overlay()) ? null : (MDL_bundle.getTerm("lovec", "ore") + MDL_text.getColon() + item.localizedName.plain()),
                    MDL_bundle.getTerm("lovec", "ore-hardness") + MDL_text.getColon() + tryJsProp(blk, "dropHardness", item.hardness),
                );
            },

            // Ore liquid info
            function(t, b) {
                let liq = t.floor().liquidDrop;
                if(liq == null) return null;

                return String.multiline(
                    MDL_bundle.getTerm("lovec", "liquid") + MDL_text.getColon() + liq.localizedName.plain(),
                    MDL_bundle.getTerm("lovec", "liquid-multiplier") + MDL_text.getColon() + t.floor().liquidMultiplier.perc(),
                );
            },

            // Conveyor info
            function(t, b) {
                if(b == null || b.items == null || (!(b.block instanceof Conveyor) && !(b.block instanceof Duct) && !(b.block instanceof StackConveyor))) return null;
                let item = b.items.first();
                if(item == null) return null;

                return String.multiline(
                    MDL_bundle.getTerm("lovec", "item") + MDL_text.getColon() + item.localizedName.plain(),
                    !GLB_varGen.fuelItems.includes(item) ? null : (fetchStat("lovec", "rs0fuel-point").localized() + MDL_text.getColon() + MDL_fuel.getFuelPon(item)),
                    !GLB_varGen.fuelItems.includes(item) ? null : (fetchStat("lovec", "rs0fuel-level").localized() + MDL_text.getColon() + MDL_fuel.getFuelLvl(item)),
                );
            },

            // Puddle info
            function(t, b) {
                let puddle = Puddles.get(t);
                if(puddle == null) return null;

                return String.multiline(
                    MDL_bundle.getTerm("lovec", "puddle") + MDL_text.getColon() + puddle.liquid.localizedName.plain(),
                );
            },

        ],


        graph: {


            /**
             * Maps graph type to its init method.
             * See {@Link INTF_BLK_graphBlock}.
             * <br> `ROW`: graphType, initScr.
             * @type {F2Array<string, CFunction<LCGraph>>}
             */
            init: [

                "cable",
                function(graph) {
                    graph.graphData.overloadFrac = 0.0;
                    graph.graphData.overloadTimeCur = 0.0;
                    graph.graphData.maxPowProdAllowed = graph.getData(0).self.ex_getMaxPowProdAllowed();
                },

            ],


            /**
             * Maps graph type to its update method.
             * See {@Link INTF_BLK_graphBlock}.
             * <br> `ROW`: graphType, updateScr.
             * @type {F2Array<string, CFunction<LCGraph>>}
             */
            update: [

                "test",
                function(graph) {
                    if(GLB_timer.secTwo) print(graph);
                },

                "cable",
                function(graph) {
                    if(GLB_param.UPDATE_DEEP_SUPPRESSED || !isFinite(graph.graphData.maxPowProdAllowed) || graph.getSize() === 0) return;

                    let powProd = graph.getData(0).power.graph.getLastPowerProduced() / Time.delta;
                    if(GLB_timer.secHalf) {
                        graph.graphData.overloadFrac = Mathf.approach(graph.graphData.overloadFrac, powProd > GLB_var.param.powSourceStdProd ? 0.0 : Mathf.clamp(powProd / graph.getData(0).self.ex_getMaxPowProdAllowed()), 0.2);
                    };
                    if(graph.graphData.overloadFrac < 1.0 || powProd > GLB_var.param.powSourceStdProd) {
                        graph.graphData.overloadTimeCur = 0.0;
                    } else {
                        graph.graphData.overloadTimeCur += Time.delta;
                    };
                    if(graph.graphData.overloadTimeCur > GLB_var.timeParam.powTransOverloadTime) {
                        graph.each(
                            (ob, vert) => ob.isValid() && !ob.isPayload(),
                            (ob, vert) => ob.damagePierce(ob.maxHealth * GLB_var.param.shortCircuitDmgFrac / 30.0 * ob.block.delegee.transmitterOverloadDmgScl),
                        );
                    };
                },

                "torque-rod",
                function(graph) {
                    if(graph.getSize() === 0) return;
                    let rodProg = graph.getData(0).delegee.rodProg;
                    graph.each((ob, vert) => ob.delegee.rodProg = rodProg);
                },

            ],


        },


        /**
         * Maps depth level to a term.
         * See {@link INTF_ENV_depthOverlay}.
         * <br> `ROW`: lvl, [nameMod, bp].
         * <br> `BUNDLE`: `term.<nameMod>-term-<bp>.name`.
         * @type {F2Array<number, Tup2<string, BundlePiece>>}
         */
        depthName: [

            0, ["lovec", "depth-0"],
            1, ["lovec", "depth-1"],
            2, ["lovec", "depth-2"],
            3, ["lovec", "depth-3"],
            4, ["lovec", "depth-4"],

        ],


        /**
         * Filters for {@link BLK_wireNode} that select valid links.
         * <br> `ROW`: mode, boolF.
         * <br> `ARGS`: b, b_t.
         * @type {F2Array<string, F2Function<Building, Building, boolean>>}
         */
        nodeLinkFilter: [

            "any", (b, b_t) => true,
            "cons", (b, b_t) => MDL_cond.isPowerTransmitter(b.block) && !MDL_cond.isPowerTransmitter(b_t.block),
            "trans", (b, b_t) => MDL_cond.isPowerTransmitter(b.block) && MDL_cond.isPowerTransmitter(b_t.block),
            "self", (b, b_t) => b.block === b_t.block,
            "node", (b, b_t) => MDL_cond.isPowerNode(b.block) && MDL_cond.isPowerNode(b_t.block),
            "relay", (b, b_t) => MDL_cond.isPowerRelay(b_t.block),
            "remote-node", (b, b_t) => MDL_cond.isPowerRelay(b_t.block) || b.block === b_t.block,

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    mod: {


        /**
         * List of names of Lovec-based mods.
         * {@link GLB_param.MODDED} will be true if any of these exists, which enables extra mechanics.
         * You don't need to put your mod name here, just use write `dependencies` or `softDependencies` in your mod.json.
         * @type {Array<string>}
         * @lovecContentGen
         */
        lovecMod: [],


        /**
         * Maps a mod name to a mod family.
         * Contents of mods in the same family are highly associated with each other.
         * <br> `ROW`: nameMod, modFami.
         * @type {F2Array<string, string>}
         */
        modFami: [

            "loveclab", "lovec",
            "projreind", "lovec",

        ],


        /**
         * Overwrites the vanilla list of menu flyers.
         * @type {Array<UnitTypeGn>}
         */
        menuFlyer: [

            "crawler",
            "oct",
            "risso",

        ],


        /**
         * Sounds listed here will be loaded beforehand, otherwise it takes time to be loaded in game.
         * @type {Array<string>}
         */
        extraSound: [

            "se-meme-steel-pipe",

        ],


        /**
         * Used to set up draggable button group.
         * @type {Object<string, Array>}
         */
        dragButton: {


            /**
             * `ROW`: name, paramObj.
             * @type {F2Array<string, DragButtonParamObject>}
             */
            base: [


                "lovec-setting-recipe-icon",
                {
                    rowInd: 0,
                    icon: "lovec-icon-alt",
                    isToggle: true,
                    clickScr: function() {
                        Core.settings.put("lovec-draw0aux-recipe-icon", !fetchSetting("draw0aux-recipe-icon"));
                        GLB_param.forceLoadParam();
                    },
                    updateScr: function() {
                        this.setChecked(GLB_param.SHOULD_DRAW_RECIPE_ICON);
                    },
                },

                "lovec-info-recipe-dictionary",
                {
                    rowInd: 0,
                    icon: "lovec-icon-recipe-dictionary",
                    clickScr: function() {
                        fetchDialog("rcDictDatabase").self.ex_show();
                    },
                },

                "lovec-setting-unit-health",
                {
                    rowInd: 0,
                    icon: "lovec-icon-health",
                    isToggle: true,
                    clickScr: function() {
                        Core.settings.put("lovec-unit0stat-show", !fetchSetting("unit0stat-show"));
                        GLB_param.forceLoadParam();
                    },
                    updateScr: function() {
                        this.setChecked(GLB_param.SHOULD_DRAW_UNIT_STAT);
                    },
                },

                "lovec-setting-unit-range",
                {
                    rowInd: 0,
                    icon: "lovec-icon-range",
                    isToggle: true,
                    clickScr: function() {
                        Core.settings.put("lovec-unit0stat-range", !fetchSetting("unit0stat-range"));
                        GLB_param.forceLoadParam();
                    },
                    updateScr: function() {
                        this.setChecked(GLB_param.SHOULD_DRAW_UNIT_RANGE);
                    },
                },

                "lovec-setting-extra-info",
                {
                    rowInd: 0,
                    icon: "lovec-icon-extra-info",
                    isToggle: true,
                    clickScr: function() {
                        Core.settings.put("lovec-draw0aux-extra-info", !fetchSetting("draw0aux-extra-info"));
                        GLB_param.forceLoadParam();
                    },
                    updateScr: function() {
                        this.setChecked(GLB_param.SHOULD_SHOW_EXTRA_INFO);
                    },
                },

                "lovec-info-wave-enemies",
                {
                    rowInd: 0,
                    icon: "units",
                    clickScr: function() {
                        fetchDialog("waveInfo").self.ex_show(null);
                    },
                },

                "lovec-info-info-list",
                {
                    rowInd: 0,
                    icon: "lovec-icon-info-panel",
                    clickScr: function() {
                        UTIL_dragButtonInfoList.show();
                    },
                },

                "lovec-player-detach-camera",
                {
                    rowInd: 1,
                    icon: "lovec-icon-detach-camera",
                    isToggle: true,
                    updateScr: function() {
                        Core.settings.put("detach-camera", this.isChecked());
                        if(this.isChecked() && Vars.player.unit() != null) Vars.player.unit().apply(StatusEffects.unmoving, 5.0);
                    },
                },

                "lovec-player-dump-item-to-core",
                {
                    rowInd: 1,
                    icon: "lovec-icon-to-core",
                    clickScr: function() {
                        let unit = Vars.player.unit();
                        if(unit == null) return;
                        let b = unit.closestCore();
                        if(b == null || !b.within(unit, unit.range())) return;
                        FRAG_item.dropBuildItem(unit, b);
                    },
                },

                "lovec-player-teleport",
                {
                    rowInd: 2,
                    icon: "lovec-icon-teleport",
                    isToggle: true,
                    updateScr: function() {
                        if(!this.isChecked()) return;
                        if(!global.lovecUtil.fun.checkSandbox()) {
                            this.setChecked(false);
                            GLB_param.IS_TELEPORTING = false;
                            MDL_ui.showFadeInfo("lovec", "sandbox-only");
                            return;
                        };

                        GLB_param.IS_TELEPORTING = true;
                        if(Core.input.keyTap(KeyCode.mouseLeft)) {
                            let unit = Vars.player.unit();
                            let vec = Core.input.mouseWorld();
                            if(unit != null && unit.canPass(vec.x.toIntCoord(), vec.y.toIntCoord())) {
                                let vecPrev = new Vec2(unit.x, unit.y);
                                unit.set(vec);
                                MDL_effect.line(unit.x, unit.y, null, vecPrev, GLB_color.accent, 1.5);
                            };
                            this.setChecked(false);
                            GLB_param.IS_TELEPORTING = false;
                        } else if(Core.input.keyTap(KeyCode.mouseRight)) {
                            this.setChecked(false);
                            GLB_param.IS_TELEPORTING = false;
                        };
                    },
                },

                "lovec-player-team-change",
                {
                    rowInd: 2,
                    icon: "lovec-icon-flag",
                    clickScr: function() {
                        if(!global.lovecUtil.fun.checkSandbox()) {
                            MDL_ui.showFadeInfo("lovec", "sandbox-only");
                            return;
                        };
                        fetchDialog("teamChange").self.ex_show();
                    },
                },

                "lovec-player-cheat-production",
                {
                    rowInd: 2,
                    icon: "lovec-icon-infinity",
                    isToggle: true,
                    updateScr: function() {
                        if(!Vars.state.isGame()) {
                            this.setChecked(false);
                            return;
                        };
                        this.setChecked(Vars.state.rules.teams.get(Vars.player.team()).cheat);
                    },
                    clickScr: function() {
                        if(!global.lovecUtil.fun.checkSandbox()) {
                            MDL_ui.showFadeInfo("lovec", "sandbox-only");
                            return;
                        };
                        Vars.state.rules.teams.get(Vars.player.team()).cheat = !Vars.state.rules.teams.get(Vars.player.team()).cheat;
                    },
                },

            ],


            /**
             * Added only if `GLB_param.MODDED` is true.
             * <br> `ROW`: name, paramObj.
             * @type {F2Array<string, DragButtonParamObject>}
             */
            modded: [

                "lovec-player-take-loot",
                {
                    rowInd: 1,
                    icon: "lovec-icon-take-loot",
                    clickScr: function() {
                        let unit = Vars.player.unit();
                        if(unit == null) return;
                        let loot = Units.closest(null, unit.x, unit.y, GLB_var.range.lootPickRad, ounit => MDL_cond.isLoot(ounit));
                        if(loot == null) return;
                        if(FRAG_item.takeUnitLoot_global(unit, loot)) {
                            MDL_effect.itemTransfer(loot.x, loot.y, unit, null, null, true);
                        };
                    },
                },

                "lovec-player-drop-loot",
                {
                    rowInd: 1,
                    icon: "lovec-icon-drop-loot",
                    clickScr: function() {
                        let unit = Vars.player.unit();
                        if(unit == null) return;
                        if(unit.stack.amount > 0) {
                            Vars.net.client() ?
                                MDL_call.spawnLoot_client(unit.x, unit.y, unit.item(), unit.stack.amount) :
                                MDL_call.spawnLoot_server(unit.x, unit.y, unit.item(), unit.stack.amount);
                            FRAG_item.setUnitItem_global(unit, unit.item(), 0);
                        };
                    },
                },

                "lovec-player-destroy-loot",
                {
                    rowInd: 1,
                    icon: "lovec-icon-destroy-loot",
                    clickScr: function() {
                        let unit = Vars.player.unit();
                        if(unit == null) return;
                        let loot = Units.closest(null, unit.x, unit.y, GLB_var.range.lootPickRad, ounit => MDL_cond.isLoot(ounit));
                        if(loot == null) return;
                        FRAG_item.destroyLoot_global(loot);
                    },
                },

            ],


        },


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    search: {


        /**
         * Extra tags used for search.
         * <br> `ROW`: prefix, boolF.
         * @type {F2Array<string, F2Function<UnlockableContent, string, boolean>>}
         */
        tag: [

            "no:", (ct, str) => !ct.name.toLowerCase().includes(str) && !Strings.stripColors(ct.localizedName).toLowerCase().includes(str) && (Core.settings.getString("locale") !== "zh_CN" || !LIB_pinyin.fetchPinyin(Strings.stripColors(ct.localizedName)).toLowerCase().includes(str)),
            "mod:", (ct, str) => str.equalsAny("none", "vanilla", "mindustry") ? ct.minfo.mod == null : (ct.minfo.mod !== null && ct.minfo.mod.name === str),
            "type:", (ct, str) => ct.getContentType().toString() === str,
            "hardness:", (ct, str) => ct instanceof Item && ct.hardness == str,
            "group:", (ct, str) => db["search"]["group"].read(str, Function.airFalse)(ct),

        ],


        /**
         * Used for "group: xxx" tags.
         * <br> `ROW`: prefix, boolF.
         * @type {F2Array<string, FFunction<UnlockableContent, boolean>>}
         * @lovecContentGen
         */
        group: [

            "flammable", ct => ct.flammability != null && ct.flammability > 0.0,
            "explosive", ct => ct.explosiveness != null && ct.explosiveness > 0.0,
            "charged", ct => ct.charge != null && ct.charge > 0.0,
            "radioactive", ct => ct.radioactivity != null && ct.radioactivity > 0.0,
            "viscous", ct => ct.viscosity != null && ct.viscosity > GLB_var.param.clogViscThr,
            "coolant", ct => ct.coolanet != null && ct.coolant && ct.temperature != null && ct.temperature <= 0.5 && ct.flammability != null && ct.flammability < 0.1,

            "intermediate", ct => MDL_cond.isIntermediate(ct),
            "waste", ct => MDL_cond.isWaste(ct),

            "sand", ct => DB_item.db["group"]["sand"].includes(ct.name),
            "aggregate", ct => DB_item.db["group"]["aggregate"].includes(ct.name),

            "aqueous", ct => DB_fluid.db["group"]["aqueous"].includes(ct.name),
            "conductive", ct => DB_fluid.db["group"]["conductive"].includes(ct.name),
            "aux", ct => MDL_cond.isAuxiliaryFluid(ct),

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    lsav: {


        /**
         * Properties that are saved in a LSAV.
         * <br> `ROW`: header, def.
         * @type {F3Array<string, Object>}
         */
        header: [

            "useless-field", "ohno",
            "save-map", "!UNDEF",
            "save-revision", -1,

            "dynamic-pollution", 0.0,
            "lingering-pollution", 0.0,
            "bits", [],
            "bit-hash", [],
            "flags", [],

        ],


        /**
         * Properties here are safe (or required) to be set by client sides.
         * @type {Array<string>}
         */
        safe: [

            "bits",
            "bit-hash",

        ],


        /**
         * Properties that are saved in a PLSAV.
         * <br> `ROW`: header, def, arrMode.
         * @type {F3Array<string, Object>}
         */
        pHeader: [

            "save-map", "!UNDEF",

            "global-bits", [],
            "global-bit-hash", [],

            "sector-packet", [],

        ],


        /**
         * Safe properties in PLSAV.
         * @type {Array<string>}
         */
        pSafe: [

            "global-bits",
            "global-bit-hash",

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    texture: {


        /**
         * Icons populated in {@link GLB_varGen.icons} and {@link GLB_varGen.iconRegs}.
         * <br> `ROW`: name, regStr.
         * @type {F2Array<string, string>}
         */
        icon: [

            "ohno", "error",

            "boost", "lovec-icon-boost",
            "check", "lovec-icon-check",
            "cross", "lovec-icon-cross",
            "dot", "lovec-icon-dot",
            "dropLoot", "lovec-icon-drop-loot",
            "harvest", "lovec-icon-harvest",
            "play", "lovec-icon-play",
            "questionMark", "lovec-icon-question-mark",
            "swap", "lovec-icon-swap",
            "window", "lovec-icon-window",

        ],


        /**
         * Noise textures populated in {@link GLB_varGen.noiseTexs}.
         * <br> `ROW`: name, imgPath.
         * @type {F2Array<string, string>}
         */
        noise: [

            "caustics", "sprites/caustics.png",
            "clouds", "sprites/clouds.png",
            "distortAlpha", "sprites/distortAlpha.png",
            "fog", "sprites/fog.png",
            "noise", "sprites/noise.png",
            "noiseAlpha", "sprites/noiseAlpha.png",

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    drama: {


        chara: {


            /**
             * Colors used for characters in dialog flow.
             * <br> `ROW`: nameMod, nameChara, colorStr.
             * @type {F3Array<string, string, string>}
             */
            color: [

                "lovec", "earlan", "d4c0d8",

                "projreind", "shirone", "e2cad1",
                "projreind", "expe", "d6eaff",

            ],


        },


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


};


mergeDB(db, "DB_misc");


Vars.mods.eachEnabled(mod => {
    if(mod.meta.dependencies.contains("lovec") || mod.meta.softDependencies.contains("lovec")) {
        db["mod"]["lovecMod"].push(mod.name);
    };
});


Object.eachPair(DB_fluid.db["group"]["elementary"], (eleGrp, arr) => {
    db["search"]["group"].push(eleGrp, ct => arr.includes(ct.name));
});


exports.db = db;
