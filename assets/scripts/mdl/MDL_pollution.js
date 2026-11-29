/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Methods related to the Lovec pollution mechanics.
     * @module lovec/mdl/MDL_pollution
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    let
        basePol = 0.0,
        mapPol = 0.0,
        dynaPol = 0.0,
        lingerPol = 0.0,
        glbPolMeanArr = new LCMeanArray(8);


    /**
     * Gets pollution produced/reduced by some block.
     * <br> `DB`: `block-pollution`.
     * @param {BlockGn} blk_gn
     * @return {number}
     */
    const getBlkPol = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        if(blk == null) return 0.0;
        return SLCDBFileHandler.read("block-pollution", blk, 0.0);
    }
    .setCache();
    exports.getBlkPol = getBlkPol;


    /**
     * Gets pollution of some resource.
     * <br> `DB`: `resource-pollution`.
     * @param {ResourceGn} rs_gn
     * @return {number}
     */
    const getRsPol = function(rs_gn) {
        let rs = MDL_content.getCt(rs_gn, ContentGetModes.RS);
        if(rs == null) return 0.0;
        return SLCDBFileHandler.read("resource-pollution", rs, (function() {
            let parent = tryJsProp(rs, "intmdParent", null);
            return parent == null ?
                0.0 :
                parent.getContentType() !== rs.getContentType() ?
                    0.0 :
                    getRsPol(parent);
        })());
    }
    .setCache();
    exports.getRsPol = getRsPol;


    /**
     * Gets block pollution of current save.
     * @return {number}
     */
    const getBasePol = function() {
        return basePol;
    };
    exports.getBasePol = getBasePol;


    /**
     * Gets dynamic pollution of current save.
     * @return {number}
     */
    const getDynaPol = function() {
        return dynaPol;
    };
    exports.getDynaPol = getDynaPol;


    /**
     * Gets lingering pollution of current save.
     * @return {number}
     */
    const getLingerPol = function() {
        return lingerPol;
    };
    exports.getLingerPol = getLingerPol;


    /**
     * Gets total pollution of current save.
     * @return {number}
     */
    const getGlbPol = function() {
        return glbPolMeanArr.getMean();
    };
    exports.getGlbPol = getGlbPol;


    /**
     * Gets pollution tolerance of some block or unit type.
     * <br> `DB`: `block-pollution-tolerance`.
     * <br> `DB`: `unit-pollution-tolerance`.
     * @param {string|Block|UnitType|null} ct_gn
     * @return {number}
     */
    const getPolTol = function(ct_gn) {
        let ct = MDL_content.getCt(ct_gn, null, true);
        if(ct == null) return -1.0;
        return SLCDBFileHandler.read(ct instanceof UnitType ? "unit-pollution-tolerance" : "block-pollution-tolerance", ct, -1.0);
    }
    .setCache();
    exports.getPolTol = getPolTol;


    /**
     * Increases dynamic pollution.
     * @param {number} amt
     * @return {number}
     */
    const addDynaPol = function(amt) {
        dynaPol = Mathf.maxZero(dynaPol + amt);
        return dynaPol;
    };
    exports.addDynaPol = addDynaPol;


    /**
     * Variant of {@link addDynaPol} for sync.
     * @param {number} amt
     * @return {void}
     */
    const addDynaPol_global = function(amt) {
        MDL_net.sendPacket(
            PacketModes.BOTH, "lovec-both-pollution-dynamic-add",
            String(amt),
            true,
        );
    }
    .setAnno("init", function() {
        MDL_net.addPacketHandler(PacketModes.BOTH, "lovec-both-pollution-dynamic-add", payload => {
            addDynaPol(Number(payload));
        });
    });
    exports.addDynaPol_global = addDynaPol_global;


    /**
     * Increases lingering pollution.
     * @param {number} amt
     * @return {number}
     */
    const addLingerPol = function(amt) {
        lingerPol = Mathf.maxZero(lingerPol + amt);
        return lingerPol;
    };
    exports.addLingerPol = addLingerPol;


    /**
     * Variant of {@link addLingerPol} for sync.
     * @param {number} amt
     * @return {void}
     */
    const addLingerPol_global = function(amt) {
        MDL_net.sendPacket(
            PacketModes.BOTH, "lovec-both-pollution-lingering-add",
            String(amt),
            true,
        );
    }
    .setAnno("init", function() {
        MDL_net.addPacketHandler(PacketModes.BOTH, "lovec-both-pollution-lingering-add", payload => {
            addLingerPol(Number(payload));
        });
    });
    exports.addLingerPol_global = addLingerPol_global;


    /**
     * Sets pollution related stats.
     * @param {Block} blk
     * @param {Stats} stats
     * @return {void}
     */
    const setPolStats = function(blk, stats) {
        let pol = getBlkPol(blk);
        if(!pol.fEqual(0.0)) {
            stats.add(
                pol > 0.0 ? fetchStat("lovec", "blk-pol") : fetchStat("lovec", "blk-polred"),
                (Math.abs(pol).numToStr(2) + " " + fetchStatUnit("lovec", "polunits").localized()).color(pol > 0.0 ? GLB_color.remove : GLB_color.heal),
            );
        };
    };
    exports.setPolStats = setPolStats;


/*
  ================================================================================
  Section: Application
  ================================================================================
*/




    MDL_event.onLoad(() => {

        BOX_trigger.majorIter.start.addGlobalListener(() => {
            basePol = 0.0;
        });
        BOX_trigger.majorIter.building.addGlobalListener((b, isActive) => {
            if(isActive && syncChance("pollution", GLB_var.chance.polUpdateP)) {
                basePol += b.ex_getBlkPol != null ?
                    b.self.ex_getBlkPol() :
                    getBlkPol(b.block);
            };
        });
        BOX_trigger.majorIter.end.addGlobalListener(() => {
            basePol = Mathf.maxZero(basePol);
            basePol /= GLB_var.chance.polUpdateP;
        });

    });




    MDL_event.onWorldLoad(() => {

        MDL_event.onDelayRun(GLB_var.delay.worldLoad.loadPol, () => {
            mapPol = DB_env.db["param"]["map"]["pol"].read(
                GLB_param.MAP_CURRENT,
                DB_env.db["param"]["pla"]["pol"].read(GLB_param.PLANET_CURRENT, 0.0),
            );
            dynaPol = GLB_save.get("dynamic-pollution");
            lingerPol = GLB_save.get("lingering-pollution");
        });

    });




    MDL_event.onUpdate(() => {

        if(GLB_param.MODDED) {
            if(!Vars.state.isGame()) {
                dynaPol = 0.0;
                glbPolMeanArr.clear();
            } else {
                if(GLB_timer.sec) {
                    dynaPol *= 0.984;
                    lingerPol = Mathf.maxZero(lingerPol - 0.2);
                };
                if(GLB_timer.paramLarge) {
                    GLB_save.set("dynamic-pollution", dynaPol);
                    GLB_save.set("lingering-pollution", lingerPol);
                    glbPolMeanArr.push(basePol + mapPol + dynaPol * 0.25 + lingerPol);
                };
            };
        };

    });
