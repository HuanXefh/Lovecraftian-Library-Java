/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Mainly used for recipe registration to TMI.
     * @module lovec/mod/MOD_tmi
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ base ------------------------------> */


    /** @type {boolean} */
    const ENABLED = fetchMod("tmi") != null;
    exports.ENABLED = ENABLED;


    /** @type {Object<string, Class>} */
    const classes = {};
    if(ENABLED) {
        classes.TooManyItems = fetchClass("tmi.TooManyItems");

        classes.Recipe = fetchClass("tmi.recipe.Recipe");
        classes.RecipeItemGroup = fetchClass("tmi.recipe.RecipeItemGroup");
        classes.RecipeParser = fetchClass("tmi.recipe.RecipeParser");
        classes.RecipeType = fetchClass("tmi.recipe.RecipeType");

        classes.AttributeCrafterParser = fetchClass(SLCVersionResolver.mainVer <= 8 ? "tmi.recipe.parser.AttributeCrafterParser" : "tmi.recipe.parser.GenericCrafterParser");
        classes.BeamDrillParser = fetchClass("tmi.recipe.parser.BeamDrillParser");
        classes.DrillParser = fetchClass("tmi.recipe.parser.DrillParser");
        classes.GenericCrafterParser = fetchClass("tmi.recipe.parser.GenericCrafterParser");
        classes.PumpParser = fetchClass("tmi.recipe.parser.PumpParser");
        classes.ThermalGeneratorParser = fetchClass("tmi.recipe.parser.ThermalGeneratorParser");
        classes.WallCrafterParser = fetchClass("tmi.recipe.parser.WallCrafterParser");

        classes.HeatMark = fetchClass("tmi.recipe.types.HeatMark");
        classes.PowerMark = fetchClass("tmi.recipe.types.PowerMark");
        classes.RecipeItem = fetchClass("tmi.recipe.types.RecipeItem");
        classes.RecipeItemType = fetchClass("tmi.recipe.types.RecipeItemType");
    };
    exports.classes = classes;


    /**
     * Gets the corresponding TMI recipe type by name.
     * @param {string} typeStr
     * @return {tmi.recipe.RecipeType}
     */
    const getTmiRcType = function(typeStr) {
        return tryVal(classes.RecipeType[typeStr], classes.RecipeType.factory);
    };
    exports.getTmiRcType = getTmiRcType;


    /**
     * Gets TMI recipe item for `ct_gn`.
     * @param {ContentGn} ct_gn
     * @return {tmi.recipe.types.RecipeItem}
     */
    const getTmiCt = function(ct_gn) {
        if(typeof ct_gn === "string") {
            switch(ct_gn) {
                case "power" : return classes.PowerMark.INSTANCE;
                case "heat" : return classes.HeatMark.INSTANCE;
            };
        };
        let ct = MDL_content.getCt(ct_gn, null, true);
        if(ct == null) {
            printObj(ct_gn);
            throw new Error("Cannot resolve content for TMI: " + ct_gn);
        };
        return classes.TooManyItems.itemsManager.getItem(ct);
    };
    exports.getTmiCt = getTmiCt;


    /**
     * Creates a new empty recipe to be registered later.
     * @param {string} typeStr
     * @param {ContentGn} ct_gn - Owner of the recipe.
     * @param {number|unset} [time]
     * @param {boolean|unset} [reqBooster]
     * @return {tmi.recipe.Recipe}
     */
    const makeRawRc = function(typeStr, ct_gn, time, reqBooster) {
        let rawRc = new classes.Recipe(getTmiRcType(typeStr), getTmiCt(ct_gn), tryVal(time, 0.0));
        if(reqBooster) {
            rawRc.setBaseEff(0.0);
        };
        return rawRc;
    };
    exports.makeRawRc = makeRawRc;


    /**
     * Adds a raw recipe to TMI recipe manager, which should be completed before registration.
     * @param {tmi.recipe.Recipe} rawRc
     * @return {void}
     */
    const regisRc = function(rawRc) {
        classes.TooManyItems.recipesManager.addRecipe(rawRc, true);
    };
    exports.regisRc = regisRc;


    /**
     * Adds a recipe parser to TMI recipe manager, which is created with {@link extend} from `obj`.
     * @param {Object} obj
     * @return {tmi.recipe.RecipeParser}
     */
    const regisParser = function(obj) {
        processClassLoader(null, GLB_var.extendInd.tmi);
        // noinspection JSValidateTypes
        /** @type {tmi.recipe.RecipeParser} */
        let rcParser = extend(classes.RecipeParser, obj);
        processClassLoader(null, GLB_var.extendInd.tmi);
        classes.TooManyItems.recipesManager.registerParser(rcParser);
        return rcParser;
    };
    exports.regisParser = regisParser;


    /* <------------------------------ recipe ------------------------------> */


    /**
     * Adds a consumption term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {ContentGn} ct_gn
     * @param {number} amt
     * @param {boolean|unset} [isContinuous]
     * @return {tmi.recipe.Recipe}
     */
    const addCons = function(rawRc, ct_gn, amt, isContinuous) {
        !isContinuous ?
            rawRc.addMaterialFloat(getTmiCt(ct_gn), amt) :
            rawRc.addMaterialPersec(getTmiCt(ct_gn), amt);
        return rawRc;
    };
    exports.addCons = addCons;


    /**
     * Adds a power consumption term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {number} amt
     * @return {tmi.recipe.Recipe}
     */
    const addConsPow = function(rawRc, amt) {
        rawRc
        .addMaterialPersec(getTmiCt("power"), amt)
        .setType(classes.RecipeItemType.POWER);
        return rawRc;
    };
    exports.addConsPow = addConsPow;


    /**
     * Adds an Erekir heat consumption term to the raw recipe.
     * Not used in ProjReind.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {number} amt
     * @return {tmi.recipe.Recipe}
     */
    const addConsHeatErekir = function(rawRc, amt) {
        rawRc
        .addMaterial(getTmiCt("heat"), amt)
        .setType(classes.RecipeItemType.POWER)
        .floatFormat();
        return rawRc;
    };
    exports.addConsHeatErekir = addConsHeatErekir;


    /**
     * Adds a liquid booster term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {ContentGn} ct_gn
     * @param {number} amt
     * @param {number} boostEffc
     * @return {tmi.recipe.Recipe}
     */
    const addConsBooster = function(rawRc, ct_gn, amt, boostEffc) {
        rawRc
        .addMaterialPersec(getTmiCt(ct_gn), amt)
        .setType(classes.RecipeItemType.BOOSTER)
        .setOptional()
        .setEfficiency(boostEffc)
        .boostAndConsFormat(boostEffc);
        return rawRc;
    };
    exports.addConsBooster = addConsBooster;


    /**
     * Adds an alternate consumption term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {tmi.recipe.RecipeItemGroup} rcGrp
     * @param {ContentGn} ct_gn
     * @param {number} amt
     * @param {boolean|unset} [isContinuous]
     * @return {tmi.recipe.Recipe}
     */
    const addConsAlter = function(rawRc, rcGrp, ct_gn, amt, isContinuous) {
        let rcStack = !isContinuous ?
            rawRc.addMaterialFloat(getTmiCt(ct_gn), amt) :
            rawRc.addMaterialPersec(getTmiCt(ct_gn), amt);
        rcStack.setGroup(rcGrp);
        return rawRc;
    };
    exports.addConsAlter = addConsAlter;


    /**
     * Adds a production term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {ContentGn} ct_gn
     * @param {number} amt
     * @param {boolean|unset} [isContinuous]
     * @return {tmi.recipe.Recipe}
     */
    const addProd = function(rawRc, ct_gn, amt, isContinuous) {
        let rcStack = !isContinuous ?
            rawRc.addProductionFloat(getTmiCt(ct_gn), amt) :
            rawRc.addProductionPersec(getTmiCt(ct_gn), amt);
        if(MDL_cond.isWaste(ct_gn)) {
            rcStack.setType(classes.RecipeItemType.GARBAGE);
        };
        return rawRc;
    };
    exports.addProd = addProd;


    /**
     * Adds a power production term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {number} amt
     * @return {tmi.recipe.Recipe}
     */
    const addProdPow = function(rawRc, amt) {
        rawRc
        .addProductionPersec(getTmiCt("power"), amt)
        .setType(classes.RecipeItemType.POWER);
        return rawRc;
    };
    exports.addProdPow = addProdPow;


    /**
     * Adds an Erekir heat consumption term to the raw recipe.
     * Not used in ProjReind.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {number} amt
     * @return {tmi.recipe.Recipe}
     */
    const addProdHeatErekir = function(rawRc, amt) {
        rawRc
        .addProduction(getTmiCt("heat"), amt)
        .setType(classes.RecipeItemType.POWER)
        .floatFormat();
        return rawRc;
    };
    exports.addProdHeatErekir = addProdHeatErekir;


    /**
     * Adds an attribute term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {tmi.recipe.RecipeItemGroup} rcGrp
     * @param {ContentGn} ct_gn
     * @param {number} val
     * @param {number} size
     * @param {boolean|unset} [reqAttr]
     * @param {ENumber|unset} [attrRcType]
     * @param {boolean|unset} [hideEffc]
     * @return {tmi.recipe.Recipe}
     */
    const addAttr = function(rawRc, rcGrp, ct_gn, val, size, reqAttr, attrRcType, hideEffc) {
        let rcStack = rawRc
        .addMaterial(getTmiCt(ct_gn), attrRcType === AttrRecipeTypes.PROP ? 1 : attrRcType === AttrRecipeTypes.WALL ? size : Math.pow(size, 2))
        .setType(classes.RecipeItemType.ATTRIBUTE)
        .setOptional(tryVal(!reqAttr, true))
        .setEfficiency(tryVal(val, 1.0))
        .setGroup(rcGrp);
        if(!hideEffc) {
            rcStack.setFormat({format(f) {
                return ((reqAttr ? "" : "+") + tryVal(val, 0.0).perc(0)).color(tryVal(val, 0.0) > 0.0 ? GLB_color.heal : GLB_color.remove);
            }});
        };
        return rawRc;
    };
    exports.addAttr = addAttr;


    /**
     * Adds a mining tile term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {tmi.recipe.RecipeItemGroup} rcGrp
     * @param {BlockGn} blk_gn
     * @param {number} realEffc
     * @param {number} amt
     * @return {tmi.recipe.Recipe}
     */
    const addMineTile = function(rawRc, rcGrp, blk_gn, realEffc, amt) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        if(blk == null || blk.itemDrop == null) return rawRc;
        rawRc
        .addMaterial(getTmiCt(blk), amt)
        .setType(classes.RecipeItemType.ATTRIBUTE)
        .setEfficiency(realEffc)
        .emptyFormat()
        .setGroup(rcGrp);
        return rawRc;
    };
    exports.addMineTile = addMineTile;


    /**
     * Adds an optional consumption term to the raw recipe.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {tmi.recipe.RecipeItemGroup} rcGrp
     * @param {ContentGn} ct_gn
     * @param {number} amt
     * @param {number} mtp
     * @param {boolean|unset} [isContinuous]
     * @param {boolean|unset} [reqOpt]
     * @return {tmi.recipe.Recipe}
     */
    const addOpt = function(rawRc, rcGrp, ct_gn, amt, mtp, isContinuous, reqOpt) {
        let rcStack = !isContinuous ?
            rawRc.addMaterialFloat(getTmiCt(ct_gn), amt) :
            rawRc.addMaterialPersec(getTmiCt(ct_gn), amt);
        rcStack
        .setType(classes.RecipeItemType.BOOSTER)
        .setOptional(!reqOpt)
        .setEfficiency(mtp)
        .setGroup(rcGrp)
        .setFormat({format(f) {
            return (!isContinuous ? amt.amount() : ((amt * 60.0).amount() + "/"  + StatUnit.seconds.localized())) + "\n" + ((reqOpt ? "" : "+") + mtp.perc(0)).color(mtp > 0.0 ? GLB_color.heal : GLB_color.remove);
        }});
        return rawRc;
    };
    exports.addOpt = addOpt;


    /**
     * Generic parse method for most factory blocks.
     * Should be called on CLIENT LOAD, otherwise consumers added by {@link setConsumer} won't be parsed.
     * @param {Block} blk
     * @param {tmi.recipe.Recipe} rawRc
     * @param {number|unset} [boostEffc]
     * @return {void}
     */
    const baseParse = function(blk, rawRc, boostEffc) {
        // Handle consumers
        blk.consumers.forEachFast(cons => {
            switch(cons.getClass()) {
                case ConsumePower :
                    addConsPow(rawRc, cons.usage);
                    break;
                case ConsumeItems :
                    for(let itemStack of cons.items) {
                        addCons(rawRc, itemStack.item, itemStack.amount);
                    };
                    break;
                case ConsumeLiquid :
                    cons.booster ?
                        addConsBooster(rawRc, cons.liquid, cons.amount, tryVal(boostEffc, 1.0)) :
                        addCons(rawRc, cons.liquid, cons.amount, true);
                    break;
                case ConsumeLiquids :
                    for(let liqStack of cons.liquids) {
                        addCons(rawRc, liqStack.liquid, liqStack.amount, true);
                    };
                    break;
            };
            if(cons.ex_setTmiRc != null) {
                cons.ex_setTmiRc(blk, rawRc, boostEffc);
            };
        });

        // Handle production fields
        if(blk.outputItems != null) for(let itemStack of blk.outputItems) {
            addProd(rawRc, itemStack.item, itemStack.amount);
        };
        if(blk.outputLiquids != null) for(let liqStack of blk.outputLiquids) {
            addProd(rawRc, liqStack.liquid, liqStack.amount, true);
        };

        // Handle content template fields
        if(checkCreatedByTemp(blk)) {
            // Handle pressure/vacuum production
            if(blk.self.ex_isSubInsOf("INTF_BLK_pressureProducer") && !blk.delegee.presProd.fEqual(0.0)) {
                addProd(rawRc, blk.delegee.presProd > 0.0 ? "loveclab-aux0aux-pressure" : "loveclab-aux0aux-vacuum", Math.abs(blk.delegee.presProd), true);
            };
        };
    };
    exports.baseParse = baseParse;


    /**
     * Builds the sub info table of `rawRc`.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {string|CFunction<Table>} str0tableM
     * @param {boolean|unset} [shouldPrepend]
     * @return {tmi.recipe.Recipe}
     */
    const addSubInfo = function(rawRc, str0tableM, shouldPrepend) {
        typeof str0tableM !== "string" ?
            (shouldPrepend ? rawRc.prependSubInfo(str0tableM) : rawRc.appendSubInfo(str0tableM)) :
            (shouldPrepend ? rawRc.prependSubInfo(tb => {tb.add(str0tableM).left(); tb.row()}) : rawRc.appendSubInfo(tb => {tb.row(); tb.add(str0tableM).left()}));
        return rawRc;
    };
    exports.addSubInfo = addSubInfo;


    /**
     * Builds sub info for optional input.
     * @param {tmi.recipe.Recipe} rawRc
     * @param {RecipeIo4Array} opt
     * @return {tmi.recipe.Recipe}
     */
    const addSubInfo_opt = function(rawRc, opt) {
        if(opt.length === 0) return rawRc;
        addSubInfo(rawRc, tb => {
            tb.row();
            tb.table(Styles.none, tb1 => {
                let i = 0;
                opt.forEachRow(4, (ct, amt, p, mtp) => {
                    tb1.add("[" + Strings.fixed(i / 4.0 + 1.0, 0) + "]").center().color(GLB_color.accent).padRight(36.0);
                    MDL_table.rcCtIcon(tb1, ct, amt, p, false, {padRight: 72.0});
                    tb1.add(MDL_text.getStat(
                        MDL_bundle.getTerm("lovec", "efficiency-multiplier"),
                        mtp.perc(0),
                    )).center().padRight(6.0);
                    tb1.row();
                    i += 4;
                }, true);
            }).row();
            MDL_table.br(tb);
        });
        return rawRc;
    };
    exports.addSubInfo_opt = addSubInfo_opt;


    /* <------------------------------ registration ------------------------------> */


    /**
     * Registers recipes for dynamic attribute factory (or miner).
     * @param {INTFBLKDynamicAttributeBlock} blk
     * @param {F2Array<string, string>} attrRsArr
     * @param {string|unset} [typeStrOverwrite]
     * @return {void}
     */
    const regisRc_dynamicAttributeBlock = function(blk, attrRsArr, typeStrOverwrite) {
        if(!ENABLED) return;

        MDL_event.onLoad(() => {
            let rawRc, rcGrp, rs;
            attrRsArr.forEachRow(2, (nameAttr, nameRs) => {
                rs = MDL_content.getCt(nameRs, ContentGetModes.RS);
                if(rs == null) return;

                rawRc = makeRawRc(tryVal(typeStrOverwrite, "factory"), blk, blk.self.ex_getCraftTime(), true);
                rcGrp = new classes.RecipeItemGroup();
                baseParse(blk, rawRc);
                MDL_attr.getBlkAttrArr(nameAttr).forEachRow(3, (oblk, attrVal, nameAttr) => {
                    addAttr(rawRc, rcGrp, oblk, attrVal, blk.size, true, blk.delegee.attrRcType);
                });
                addProd(rawRc, rs, blk.self.ex_getDynaAttrProdSpd(rs) / (rs instanceof Liquid ? 60.0 : (1.0 / blk.self.ex_getCraftTime())), rs instanceof Liquid);

                rawRc.complete();
                regisRc(rawRc);
            }, true);
        });
    };
    exports.regisRc_dynamicAttributeBlock = regisRc_dynamicAttributeBlock;


    /**
     * Registers extra recipes for {@link BLK_terrainDynamicDrill}.
     * @param {BLKTerrainDynamicDrill} blk
     * @param {ObjectMap<string, ObjectMap<string, string>>} terItemMapMap
     * @return {void}
     */
    const regisRc_terrainDynamicDrill = function(blk, terItemMapMap) {
        if(!ENABLED) return;

        MDL_event.onLoad(() => {
            terItemMapMap.each((nameItem, terItemMap) => {
                let item = MDL_content.getCt(nameItem, ContentGetModes.RS);
                if(item == null) return;
                let oreGrpMap = new ObjectMap();
                let rawRc, rcGrp, rs;
                terItemMap.each((ter, nameRs) => {
                    rs = MDL_content.getCt(nameRs, ContentGetModes.RS);
                    if(rs == null) return;
                    rcGrp = oreGrpMap.get(rs);
                    if(rcGrp == null) {
                        rcGrp = new classes.RecipeItemGroup();
                        oreGrpMap.put(rs, rcGrp);
                    };

                    rawRc = makeRawRc("collecting", blk, blk.drillTime / Math.pow(blk.size, 2), true);
                    baseParse(blk, rawRc, Math.pow(blk.liquidBoostIntensity, 2));
                    Vars.content.blocks().each(
                        oblk => oblk.itemDrop === item && ((oblk instanceof OverlayFloor) ? !oblk.wallOre : (oblk instanceof Floor)),
                        oblk => addMineTile(rawRc, rcGrp, oblk, blk.drillTime / blk.getDrillTime(item), blk.size),
                    );
                    addProd(rawRc, rs, 1);
                    addSubInfo(rawRc, MDL_text.getStat(fetchStat("lovec", "blk-terreq").localized(), MDL_terrain.getTerBundle(ter)));

                    rawRc.complete();
                    regisRc(rawRc);
                });
            });
        });
    };
    exports.regisRc_terrainDynamicDrill = regisRc_terrainDynamicDrill;


    /**
     * Registers recipes fpr {@link BLK_rangeWallDrill}.
     * @param {BLKRangeWallDrill} blk
     * @return {void}
     */
    const regisRc_rangeWallDrill = function thisFun(blk) {
        if(!ENABLED) return;

        MDL_event.onLoad(() => {
            let oreGrpMap = new ObjectMap();
            let rawRc, rcGrp, blkTarget;
            thisFun.modeBlksMap[blk.mineMode].forEachFast(oblk => {
                if(!blk.self.ex_canMine(oblk, oblk.itemDrop, 1.0)) return;

                blkTarget = null;
                if(blk.shouldDropPay) {
                    blkTarget = MDL_content.getCt(SLCDBFileHandler.read("item-payload-block", oblk.itemDrop.name, null), ContentGetModes.BLK);
                    if(blkTarget == null) return;
                };
                rcGrp = oreGrpMap.get(oblk.itemDrop);
                if(rcGrp == null) {
                    rcGrp = new classes.RecipeItemGroup();
                    oreGrpMap.put(oblk.itemDrop, rcGrp);
                };

                rawRc = blkTarget == null ?
                    makeRawRc("collecting", blk, blk.drillTime, true) :
                    makeRawRc("collecting", blk, blk.drillTime * blkTarget.requirements[0] / Math.pow(blk.range, 2), true);
                baseParse(blk, rawRc, blk.optionalBoostIntensity);
                addMineTile(rawRc, oreGrpMap.get(oblk.itemDrop), oblk, blk.drillTime / blk.getDrillTime(oblk.itemDrop), Math.pow(blk.range, 2));
                !blk.shouldDropPay ?
                    addProd(rawRc, oblk.itemDrop, Math.pow(blk.range, 2)) :
                    addProd(rawRc, blkTarget, 1);

                rawRc.complete();
                regisRc(rawRc);
            });
        });
    }
    .setProp({
        /**
         * @memberof regisRc_rangeWallDrill
         * @type {Object<string, Array<Block>>}
         */
        modeBlksMap: (function() {
            let obj = {};
            MDL_event.onInit(() => {
                obj.floor = Vars.content.blocks().select(blk => blk.itemDrop != null && blk instanceof Floor && !blk.wallOre).toArray();
                obj.wall = Vars.content.blocks().select(blk => blk.itemDrop != null && (blk.solid || (blk instanceof Floor && blk.wallOre))).toArray();
                obj.both = obj.floor.concat(obj.wall);
            });
            return obj;
        })(),
    });
    exports.regisRc_rangeWallDrill = regisRc_rangeWallDrill;


    /**
     * Registers building recipe for {@link BLK_constructionCore}.
     * @param {BLKConstructionCore} blk
     * @return {void}
     */
    const regisRc_constructionCore = function(blk) {
        if(!ENABLED) return;

        MDL_event.onLoad(() => {
            let blksReq = blk.self.ex_calcBlksReq([]);
            let rawRc = makeRawRc("building", blk.delegee.placeBlk, blk.constructionTimeReq);

            blksReq.forEachRow(2, (oblk, amt) => {
                addCons(rawRc, oblk, amt);
            });
            addSubInfo(rawRc, tb => {
                tb.row();
                blk.self.ex_buildConstructionPlan(tb);
            });

            rawRc.complete();
            regisRc(rawRc);
        });
    };
    exports.regisRc_constructionCore = regisRc_constructionCore;


    /**
     * Registers item output for {@link BLK_crop}.
     * @param {BLKCrop} blk
     * @return {void}
     */
    const regisRc_crop = function(blk) {
        if(!ENABLED) return;

        MDL_event.onLoad(() => {
            let
                i = 0,
                iCap = blk.delegee.cropData.iCap(),
                rawRc,
                item,
                amt,
                p;

            while(i < iCap) {
                item = blk.delegee.cropData[i].item;
                amt = blk.delegee.cropData[i].amt;
                p = blk.delegee.cropData[i].p;
                if(item != null && amt * p > 0.0) {
                    rawRc = makeRawRc("factory", blk, blk.self.ex_calcStageTotalTime(i) - blk.self.ex_calcStageTotalTime(blk.delegee.cropData[i].stageTo));
                    addProd(rawRc, item, amt * p);

                    rawRc.complete();
                    regisRc(rawRc);
                };
                i++;
            };
        });
    };
    exports.regisRc_crop = regisRc_crop;


    /**
     * Registers liquid output for {@link BLK_rainCollector}.
     * @param {BLKRainCollector} blk
     * @return {void}
     */
    const regisRc_rainCollector = function(blk) {
        if(!ENABLED) return;

        MDL_event.onLoad(() => {
            let rawRc;
            Vars.content.weathers().each(
                wea => wea instanceof RainWeather,
                wea => {
                    rawRc = makeRawRc("collecting", blk, 300.0);

                    baseParse(blk, rawRc);
                    addProd(rawRc, wea.liquid, blk.delegee.liqProdRate, true);

                    rawRc.complete();
                    regisRc(rawRc);
                },
            );
        });
    };
    exports.regisRc_rainCollector = regisRc_rainCollector;


    /**
     * Registers recipes for the recipe factory.
     * @param {BLKRecipeFactory} blk
     * @param {RecipeModule} rcMdl
     * @return {void}
     */
    const regisRc_recipeFactory = function thisFun(blk) {
        if(!ENABLED) return;

        if(thisFun.tmpSeq.size === 0) {
            Vars.content.items().each(item => thisFun.tmpSeq.add(item));
            Vars.content.liquids().each(liq => thisFun.tmpSeq.add(liq));
        };

        let
            rawRc,
            ciAlterChecked,
            biAlterChecked,
            amtCi,
            amtBi,
            amtCo,
            amtBo,
            rcGrp;

        MDL_event.onLoadDelayTask(5.0, () => {
            CLS_recipe.getBlkRcsMap().get(blk).forEachFast(rc => {
                rawRc = makeRawRc("factory", blk, blk.craftTime * rc.rcTimeScl);

                // Power
                if(blk.consPower != null) {
                    addConsPow(rawRc, blk.consPower.usage);
                };

                // Erekir heat
                if(rc.erekirHeatReq > 0.0) addConsHeatErekir(rawRc, rc.erekirHeatReq);
                if(rc.erekirHeatProd > 0.0) addProdHeatErekir(rawRc, rc.erekirHeatProd);

                // Regular IO
                ciAlterChecked = false;
                biAlterChecked = false;
                thisFun.tmpSeq.each(ct0 => {
                    amtCi = 0.0;
                    amtBi = 0.0;
                    amtCo = 0.0;
                    amtBo = 0.0;

                    // CI
                    rc.ci.forEachRow(2, (tmp, amt) => {
                        if(!(tmp instanceof Array)) {
                            if(tmp === ct0) amtCi += amt;
                        } else if(!ciAlterChecked) {
                            rcGrp = new classes.RecipeItemGroup();
                            tmp.forEachRow(2, (tmp1, amt1) => {
                                addConsAlter(rawRc, rcGrp, tmp1, amt1, true);
                            });
                            ciAlterChecked = true;
                        };
                    });

                    // BI
                    rc.bi.forEachRow(3, (tmp, amt, p) => {
                        if(!(tmp instanceof Array)) {
                            if(tmp === ct0) amtBi += amt * p;
                        } else if(!biAlterChecked) {
                            rcGrp = new classes.RecipeItemGroup();
                            tmp.forEachRow(3, (tmp1, amt1, p1) => {
                                addConsAlter(rawRc, rcGrp, tmp1, amt1 * p1, false);
                            });
                            biAlterChecked = true;
                        };
                    });

                    // AUX
                    rc.aux.forEachRow(2, (ct, amt) => {
                        if(ct === ct0) amtCi += amt;
                    });

                    // OPT (skipped here)

                    // PAYI
                    rc.payi.forEachRow(2, (nameCt, amt) => {
                        addCons(rawRc, nameCt, amt, false);
                    });

                    // CO
                    rc.co.forEachRow(2, (ct, amt) => {
                        if(ct === ct0) amtCo += amt;
                    });

                    // BO
                    rc.bo.forEachRow(3, (ct, amt, p) => {
                        if(ct === ct0) amtBo += amt * p * (1.0 - rc.failP);
                    });

                    // FO
                    rc.fo.forEachRow(3, (ct, amt, p) => {
                        if(ct === ct0) amtBo += amt * p * rc.failP;
                    });

                    // PAYO
                    rc.payo.forEachRow(2, (nameCt, amt) => {
                        addProd(rawRc, nameCt, amt, false);
                    });

                    if(amtCi > 0.0) addCons(rawRc, ct0, amtCi, true);
                    if(amtBi > 0.0) addCons(rawRc, ct0, amtBi, false);
                    if(amtCo > 0.0) addProd(rawRc, ct0, amtCo, true);
                    if(amtBo > 0.0) addProd(rawRc, ct0, amtBo, false);
                });

                // OPT
                rcGrp = new classes.RecipeItemGroup();
                rc.opt.forEachRow(4, (ct, amt, p, mtp) => {
                    addOpt(rawRc, rcGrp, ct, amt * p, mtp, false, rc.reqOpt);
                });
                if(rc.reqOpt) {
                    addSubInfo(rawRc, MDL_text.getStat(MDL_bundle.getTerm("lovec", "require-optional"), Core.bundle.get("yes")));
                };
                addSubInfo_opt(rawRc, rc.opt);

                // Stat
                if(rc.isGen) {
                    addSubInfo(rawRc, MDL_bundle.getTerm("lovec", "generated-recipe").color(Color.gray));
                };
                if(rc.failP > 0.0) {
                    addSubInfo(rawRc, MDL_text.getStat(MDL_bundle.getTerm("lovec", "chance-to-fail"), rc.failP.perc(1)));
                };

                // For furnaces
                if(blk.self.ex_isSubInsOf("BLK_furnaceRecipeFactory") || blk.self.ex_isSubInsOf("BLK_electricFurnaceRecipeFactory")) {
                    // Specific
                    let fuelArr = Array.air;
                    if(blk.self.ex_isSubInsOf("INTF_BLK_furnaceBlock")) {
                        fuelArr = MDL_fuel.getFuelArr(blk);
                    };

                    // Stat
                    if(rc.tempReq > 0.0) {
                        addSubInfo(rawRc, MDL_text.getStat(fetchStat("lovec", "blk0heat-tempreq").localized(), Strings.fixed(rc.tempReq, 2), fetchStatUnit("lovec", "heatunits").localized()));
                    };
                    if(isFinite(rc.tempAllowed)) {
                        addSubInfo(rawRc, MDL_text.getStat(MDL_bundle.getTerm("lovec", "temperature-allowed"), Strings.fixed(rc.tempAllowed, 2), fetchStatUnit("lovec", "heatunits").localized()));
                    };
                    if(fuelArr.length > 0) {
                        addSubInfo(rawRc, tb => {
                            tb.row();
                            tb.add(MDL_text.getStat(MDL_bundle.getTerm("lovec", "fuel"))).left();
                            tb.row();
                            MDL_table.setCtLi(tb, fuelArr, null, {colAmt: 10});
                        });
                    };
                };

                rawRc.complete();
                regisRc(rawRc);
            }, true);
        });
    }
    .setProp({
        /**
         * @memberof regisRc_recipeFactory
         * @type {Seq<UnlockableContent>}
         */
        tmpSeq: new Seq(),
    });
    exports.regisRc_recipeFactory = regisRc_recipeFactory;
