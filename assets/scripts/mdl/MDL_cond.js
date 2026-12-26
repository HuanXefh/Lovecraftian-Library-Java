/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Methods to check conditions.
     * @module lovec/mdl/MDL_cond
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ auxiliary ------------------------------> */


    function matchTag(ct_gn, tag, mode, suppressWarning) {
        return checkTempTag(MDL_content.getCt(ct_gn, mode, suppressWarning), tag);
    };


    function matchCond(ct_gn, key, mode, suppressWarning) {
        let ct = MDL_content.getCt(ct_gn, mode, suppressWarning);
        return ct == null ? false : DB_block.db["class"]["group"]["condition"][key].hasIns(ct);
    };


    /* <------------------------------ content ------------------------------> */


    /**
     * Whether this content is from vanilla game.
     * @param {ContentGn} ct_gn
     * @return {boolean}
     */
    const isVanilla = function(ct_gn) {
        let ct = MDL_content.getCt(ct_gn, null, true);
        return ct != null && ct.minfo.mod == null;
    }
    .setCache();
    exports.isVanilla = isVanilla;


    /**
     * Whether two contents are from the same mod family.
     * @param {ContentGn} ct1_gn
     * @param {ContentGn} ct2_gn
     * @return {boolean}
     */
    const fromDiffModFamis = function(ct1_gn, ct2_gn) {
        let ct1 = MDL_content.getCt(ct1_gn, null, true);
        let ct2 = MDL_content.getCt(ct2_gn, null, true);
        if(ct1 == null || ct2 == null) return true;
        if(ct1.minfo.mod == null && ct2.minfo.mod == null) return false;
        if(ct1.minfo.mod == null || ct2.minfo.mod == null) return true;
        return ct1.minfo.mod !== ct2.minfo.mod
            && DB_misc.db["mod"]["modFami"].read(ct1.minfo.mod.name, "!UNDEF") !== DB_misc.db["mod"]["modFami"].read(ct2.minfo.mod.name, undefined);
    }
    .setCache();
    exports.fromDiffModFamis = fromDiffModFamis;


  /* <------------------------------ resource ------------------------------> */


    /**
     * Whether this resource is available now (unlocked and not hidden).
     * @param {ResourceGn} rs_gn
     * @return {boolean}
     */
    const isRsAvailable = function(rs_gn) {
        let rs = MDL_content.getCt(rs_gn, ContentGetModes.RS);
        return rs != null && rs.unlockedNow() && rs.isOnPlanet(Vars.state.getPlanet()) && !rs.isHidden();
    };
    exports.isRsAvailable = isRsAvailable;


    /**
     * Whether this content appears in any valid recipe.
     * @param {ContentGn} ct_gn
     * @return {boolean}
     */
    const hasAnyRecipe = function(ct_gn) {
        let cond = false;
        MDL_recipeDict.getConsumers(ct_gn, true).forEachRow(3, (blk, amt, data) => {
            if(cond) return;
            cond = amt > 0.0 && !data.hidden;
        });
        if(cond) return true;
        MDL_recipeDict.getProducers(ct_gn, true).forEachRow(3, (blk, amt, data) => {
            if(cond) return;
            cond = amt > 0.0 && !data.hidden;
        });
        return cond;
    }
    .setCache();
    exports.hasAnyRecipe = hasAnyRecipe;


    /**
     * Whether this content is an intermediate.
     * @param {ContentGn} ct_gn
     * @return {boolean}
     */
    const isIntermediate = function(ct_gn) {
        return matchTag(ct_gn, "ct-intmd", null, true);
    }
    .setCache();
    exports.isIntermediate = isIntermediate;


    /**
     * Whether this content is a waste.
     * @param {ContentGn} ct_gn
     * @return {boolean}
     */
    const isWaste = function(ct_gn) {
        return matchTag(ct_gn, "ct-was", null, true);
    }
    .setCache();
    exports.isWaste = isWaste;


    /**
     * Whether this resource is an abstract fluid.
     * @param {LiquidGn} liq_gn
     * @return {boolean}
     */
    const isAuxiliaryFluid = function(liq_gn) {
        return matchTag(liq_gn, "rs-aux", ContentGetModes.RS);
    }
    .setCache();
    exports.isAuxiliaryFluid = isAuxiliaryFluid;


    /**
     * Whether this resource is an abstract fluid that is not capped in buildings.
     * @param {LiquidGn} liq_gn
     * @return {boolean}
     */
    const isNoCapAuxiliaryFluid = function(liq_gn) {
        return matchTag(liq_gn, "rs-aux-nocap", ContentGetModes.RS);
    }
    .setCache();
    exports.isNoCapAuxiliaryFluid = isNoCapAuxiliaryFluid;


    /**
     * Whether this resource contains water.
     * @param {LiquidGn} liq_gn
     * @return {boolean}
     */
    const isAqueousLiquid = function(liq_gn) {
        let liq = MDL_content.getCt(liq_gn, ContentGetModes.RS);
        return liq != null && DB_fluid.db["group"]["aqueous"].includes(liq.name);
    }
    .setCache();
    exports.isAqueousLiquid = isAqueousLiquid;


    /**
     * Whether this resource is a conductive liquid (can cause short circuit).
     * @param {LiquidGn} liq_gn
     * @return {boolean}
     */
    const isConductiveLiquid = function(liq_gn) {
        let liq = MDL_content.getCt(liq_gn, ContentGetModes.RS);
        return liq != null && DB_fluid.db["group"]["conductive"].includes(liq.name);
    }
    .setCache();
    exports.isConductiveLiquid = isConductiveLiquid;


    /* <------------------------------ block ------------------------------> */


    /**
     * Whether this block is a generic miner.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isMinerBlock = function(blk_gn) {
        return isDrill(blk_gn) || isHarvester(blk_gn);
    }
    .setCache();
    exports.isMinerBlock = isMinerBlock;


    /**
     * Whether this block is a drill.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isDrill = function(blk_gn) {
        return matchCond(blk_gn, "drill", ContentGetModes.BLK);
    }
    .setCache();
    exports.isDrill = isDrill;


    /**
     * Whether this block is an attribute miner.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isHarvester = function(blk_gn) {
        return matchCond(blk_gn, "harvester", ContentGetModes.BLK);
    }
    .setCache();
    exports.isHarvester = isHarvester;


    /**
     * Whether this block is an ore scanner.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isOreScanner = function(blk_gn) {
        return matchTag(blk_gn, "blk-scan", ContentGetModes.BLK);
    }
    .setCache();
    exports.isOreScanner = isOreScanner;


    /**
     * Whether this block is a crop.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isCrop = function(blk_gn) {
        return matchTag(blk_gn, "blk-crop", ContentGetModes.BLK);
    }
    .setCache();
    exports.isCrop = isCrop;


    /**
     * Whether this block does not accept side inputs.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isNoSideBlock = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && DB_block.db["class"]["group"]["condition"]["noSide"].some(tup => checkInstance(blk, tup[0]) && tup[1](blk));
    }
    .setCache();
    exports.isNoSideBlock = isNoSideBlock;


    /**
     * Whether two blocks belong to the same type of no-side block.
     * @param {BlockGn} blk1_gn
     * @param {BlockGn} blk2_gn
     * @return {boolean}
     */
    const isSamePairNoSideBlock = function(blk1_gn, blk2_gn) {
        let blk1 = MDL_content.getCt(blk1_gn, ContentGetModes.BLK);
        let blk2 = MDL_content.getCt(blk2_gn, ContentGetModes.BLK);
        return blk1 != null && blk2 != null && DB_block.db["class"]["group"]["condition"]["noSide"].some(tup => checkInstance(blk1, tup[0]) && checkInstance(blk2, tup[0]) && tup[1](blk1) && tup[1](blk2));
    }
    .setCache();
    exports.isSamePairNoSideBlock = isSamePairNoSideBlock;


    /**
     * Whether this block is a conveyor.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isConveyor = function(blk_gn) {
        return (matchCond(blk_gn, "conveyor", ContentGetModes.BLK) && !isCable(blk_gn)) || isStackConveyor(blk_gn);
    }
    .setCache();
    exports.isConveyor = isConveyor;


    /**
     * Whether this block is a regular conveyor.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isNonStackConveyor = function(blk_gn) {
        return isConveyor(blk_gn) && !isStackConveyor(blk_gn);
    }
    .setCache();
    exports.isNonStackConveyor = isNonStackConveyor;


    /**
     * Whether this block is a stack conveyor.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isStackConveyor = function(blk_gn) {
        return matchCond(blk_gn, "stackConveyor", ContentGetModes.BLK);
    }
    .setCache();
    exports.isStackConveyor = isStackConveyor;


    /**
     * Whether this block is an item duct.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isDuct = function(blk_gn) {
        return matchCond(blk_gn, "duct", ContentGetModes.BLK);
    }
    .setCache();
    exports.isDuct = isDuct;


    /**
     * Whether this block is an item or fluid bridge.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isBridge = function(blk_gn) {
        return matchCond(blk_gn, "bridge", ContentGetModes.BLK);
    }
    .setCache();
    exports.isBridge = isBridge;


    /**
     * Whether this block is an item or fluid gate.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isGate = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && (matchCond(blk_gn, "gate", ContentGetModes.BLK) && tryFun(blk.ex_isGateBlk, blk, false));
    }
    .setCache();
    exports.isGate = isGate;


    /**
     * Whether this block is a classic item router.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isClassicRouter = function(blk_gn) {
        return matchCond(blk_gn, "router", ContentGetModes.BLK);
    }
    .setCache();
    exports.isClassicRouter = isClassicRouter;


    /**
     * Whether this block is a rotatable router.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isGenericRouter = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && (blk.rotate && isGate(blk_gn) && !tryFun(blk.ex_noSideOutput, blk, false)) || isFluidRouter(blk_gn);
    }
    .setCache();
    exports.isGenericRouter = isGenericRouter;


    /**
     * Whether this block is a rotatable router that outputs in 4 directions.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isFullRouter = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && blk.rotate && (
            isDrill(blk)
                || isPowerGenerator(blk)
                || isFactory(blk)
                || blk instanceof MultiBlockLiquidRouter
        ) && !tryFun(blk.ex_noAllSideOutput, blk, false);
    }
    .setCache();
    exports.isFullRouter = isFullRouter;


    /**
     * Whether this block is a mass driver.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isMassDriver = function(blk_gn) {
        return matchCond(blk_gn, "massDriver", ContentGetModes.BLK);
    }
    .setCache();
    exports.isMassDriver = isMassDriver;


    /**
     * Whether this block is exposed to air (can trigger some reactions).
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isExposedBlock = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && DB_block.db["group"]["exposed"].includes(blk.name);
    }
    .setCache();
    exports.isExposedBlock = isExposedBlock;


    /**
     * Whether this block is an item container.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isContainer = function(blk_gn) {
        return matchCond(blk_gn, "container", ContentGetModes.BLK) && !isCoreBlock(blk_gn) && !matchTag(blk_gn, "blk-non-cont", ContentGetModes.BLK);
    }
    .setCache();
    exports.isContainer = isContainer;


    /**
     * Whether this block is a core.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isCoreBlock = function(blk_gn) {
        return matchCond(blk_gn, "core", ContentGetModes.BLK);
    }
    .setCache();
    exports.isCoreBlock = isCoreBlock;


    /**
     * Whether this block is a pump that outputs liquid.
     * Not pressure pump!
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPump = function(blk_gn) {
        return matchCond(blk_gn, "pump", ContentGetModes.BLK);
    }
    .setCache();
    exports.isPump = isPump;


    /**
     * Whether this block is a pressure pump.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPressurePump = function(blk_gn) {
        return matchCond(blk_gn, "pressurePump", ContentGetModes.BLK);
    }
    .setCache();
    exports.isPressurePump = isPressurePump;


    /**
     * Whether this block is a fluid conduit.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isFluidConduit = function(blk_gn) {
        return matchCond(blk_gn, "conduit", ContentGetModes.BLK);
    }
    .setCache();
    exports.isFluidConduit = isFluidConduit;


     /**
      * Whether this block is a fluid container.
      * @param {BlockGn} blk_gn
      * @return {boolean}
      */
    const isFluidContainer = function(blk_gn) {
        return matchCond(blk_gn, "fluidContainer", ContentGetModes.BLK) && !isFluidRouter(blk_gn);
    }
    .setCache();
    exports.isFluidContainer = isFluidContainer;


     /**
      * Whether this block is a fluid router (directional container).
      * I know the name is a bit puzzling.
      * @param {BlockGn} blk_gn
      * @return {boolean}
      */
    const isFluidRouter = function(blk_gn) {
        return matchCond(blk_gn, "fluidRouter", ContentGetModes.BLK);
    }
    .setCache();
    exports.isFluidRouter = isFluidRouter;


    /**
     * Whether this block is a cloggable fluid block.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isCloggableBlock = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && DB_block.db["group"]["cloggable"].includes(blk.name);
    }
    .setCache();
    exports.isCloggableBlock = isCloggableBlock;


    /**
     * Whether this block is a cogwheel.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isCogwheel = function(blk_gn) {
        return matchTag(blk_gn, "blk-cog", ContentGetModes.BLK);
    }
    .setCache();
    exports.isCogwheel = isCogwheel;


    /**
     * Whether this block is a gear box.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isGearBox = function(blk_gn) {
        return matchTag(blk_gn, "blk-cog-box", ContentGetModes.BLK);
    }
    .setCache();
    exports.isGearBox = isGearBox;


    /**
     * Whether this block is a transmission rod.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isTransmissionRod = function(blk_gn) {
        return matchTag(blk_gn, "blk-tor-rod", ContentGetModes.BLK);
    }
    .setCache();
    exports.isTransmissionRod = isTransmissionRod;


    /**
     * Whether this block is a transmission rod junction.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isTransmissionRodJunction = function(blk_gn) {
        return matchTag(blk_gn, "blk-tor-rod-junc", ContentGetModes.BLK);
    }
    .setCache();
    exports.isTransmissionRodJunction = isTransmissionRodJunction;


    /**
     * Whether this block is related to power generation or transmission.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPowerBlock = function(blk_gn) {
        return isPowerGenerator(blk_gn) || isPowerTransmitter(blk_gn);
    }
    .setCache();
    exports.isPowerBlock = isPowerBlock;


    /**
     * Whether this block is a generator.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPowerGenerator = function(blk_gn) {
        return matchCond(blk_gn, "generator", ContentGetModes.BLK);
    }
    .setCache();
    exports.isPowerGenerator = isPowerGenerator;


    /**
     * Whether this block is not a reactor-type generator.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isNonReactorPowerGenerator = function(blk_gn) {
        return isPowerGenerator(blk_gn) && !isReactorPowerGenerator(blk_gn);
    }
    .setCache();
    exports.isNonReactorPowerGenerator = isNonReactorPowerGenerator;


    /**
     * Whether this block is a reactor-type generator.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isReactorPowerGenerator = function(blk_gn) {
        let blk = MDL_content.getCt(blk_gn, ContentGetModes.BLK);
        return blk != null && DB_block.db["class"]["group"]["condition"]["powerReactor"].some(tup => checkInstance(blk, tup[0]) && tup[1](blk));
    }
    .setCache();
    exports.isReactorPowerGenerator = isReactorPowerGenerator;


    /**
     * Whether this block is a power transmitter.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPowerTransmitter = function(blk_gn) {
        return matchCond(blk_gn, "transmitter", ContentGetModes.BLK) || isCable(blk_gn);
    }
    .setCache();
    exports.isPowerTransmitter = isPowerTransmitter;


    /**
     * Whether this block is a cable.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isCable = function(blk_gn) {
        return matchCond(blk_gn, "cable", ContentGetModes.BLK);
    }
    .setCache();
    exports.isCable = isCable;


    /**
     * Whether this block is an armored cable.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isArmoredCable = function(blk_gn) {
        return matchCond(blk_gn, "armoredCable", ContentGetModes.BLK);
    }
    .setCache();
    exports.isArmoredCable = isArmoredCable;


    /**
     * Whether this block is a power relay.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPowerRelay = function(blk_gn) {
        return matchTag(blk_gn, "blk-pow-relay", ContentGetModes.BLK);
    }
    .setCache();
    exports.isPowerRelay = isPowerRelay;


    /**
     * Whether this block is a power node.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isPowerNode = function(blk_gn) {
        return matchCond(blk_gn, "transmitter", ContentGetModes.BLK) && !isPowerRelay(blk_gn) && !isCable(blk_gn);
    }
    .setCache();
    exports.isPowerNode = isPowerNode;


    /**
     * Whether this block is a factory.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isFactory = function(blk_gn) {
        return (matchCond(blk_gn, "factory", ContentGetModes.BLK) || isMultiCrafter(blk_gn)) && !matchTag(blk_gn, "blk-non-fac", ContentGetModes.BLK);
    }
    .setCache();
    exports.isFactory = isFactory;


    /**
     * Whether this block is a multi-crafter.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isMultiCrafter = function(blk_gn) {
        return matchCond(blk_gn, "multiCrafter", ContentGetModes.BLK);
    }
    .setCache();
    exports.isMultiCrafter = isMultiCrafter;


    /**
     * Whether this block is a light.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isLightBlock = function(blk_gn) {
        return matchCond(blk_gn, "light", ContentGetModes.BLK);
    }
    .setCache();
    exports.isLightBlock = isLightBlock;


    /**
     * Whether this block is an assistance block.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isAssistanceBlock = function(blk_gn) {
        return isProjector(blk_gn) || isRepairer(blk_gn) || isShield(blk_gn);
    }
    .setCache();
    exports.isAssistanceBlock = isAssistanceBlock;


    /**
     * Whether is block is a projector (not mender).
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isProjector = function(blk_gn) {
        return matchCond(blk_gn, "projector", ContentGetModes.BLK);
    }
    .setCache();
    exports.isProjector = isProjector;


    /**
     * Whether this block is a repairer.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isRepairer = function(blk_gn) {
        return matchCond(blk_gn, "repairer", ContentGetModes.BLK) && !matchTag(blk_gn, "blk-non-mend", ContentGetModes.BLK);
    }
    .setCache();
    exports.isRepairer = isRepairer;


    /**
     * Whether this block is a shield block.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isShield = function(blk_gn) {
        return matchCond(blk_gn, "shield", ContentGetModes.BLK);
    }
    .setCache();
    exports.isShield = isShield;


    /**
     * Whether this block is a defense wall.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isDefenseWall = function(blk_gn) {
        return matchCond(blk_gn, "wall", ContentGetModes.BLK) && !matchTag(blk_gn, "blk-non-wall", ContentGetModes.BLK);
    }
    .setCache();
    exports.isDefenseWall = isDefenseWall;


    /**
     * Whether this block is a turret.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isTurret = function(blk_gn) {
        return matchCond(blk_gn, "turret", ContentGetModes.BLK);
    }
    .setCache();
    exports.isTurret = isTurret;


    /* <------------------------------ env ------------------------------> */


    /**
     * Whether this block is a large tree (or mushroom).
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isTreeBlock = function(blk_gn) {
        return matchTag(blk_gn, "env-tree", ContentGetModes.BLK);
    }
    .setCache();
    exports.isTreeBlock = isTreeBlock;


    /**
     * Whether this block is a tall grass.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isTallGrassBlock = function(blk_gn) {
        return matchTag(blk_gn, "env-grass-tall", ContentGetModes.BLK);
    }
    .setCache();
    exports.isTallGrassBlock = isTallGrassBlock;


    /**
     * Whether this block is an underground ore.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isDepthOre = function(blk_gn) {
        return matchTag(blk_gn, "env-dpore", ContentGetModes.BLK);
    }
    .setCache();
    exports.isDepthOre = isDepthOre;


    /**
     * Whether this block is an underground fluid deposit.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isDepthLiquid = function(blk_gn) {
        return matchTag(blk_gn, "env-dpliq", ContentGetModes.BLK);
    }
    .setCache();
    exports.isDepthLiquid = isDepthLiquid;


    /**
     * Whether this block can be revealed by ore scanners.
     * @param {BlockGn} blk_gn
     * @return {boolean}
     */
    const isScannerTarget = function(blk_gn) {
        return isDepthOre(blk_gn) || isDepthLiquid(blk_gn)
    }
    .setCache();
    exports.isScannerTarget = isScannerTarget;


    /* <------------------------------ unit type ------------------------------> */


    /**
     * Whether this unit type is not a robot.
     * @param {UnitTypeGn} utp_gn
     * @return {boolean}
     */
    const isNonRobot = function(utp_gn) {
        let utp = MDL_content.getCt(utp_gn, ContentGetModes.UTP);
        return utp != null && DB_unit.db["group"]["nonRobot"].includes(utp.name);
    }
    .setCache();
    exports.isNonRobot = isNonRobot;


    /**
     * Whether this unit type or block doesn't create remains upon death.
     * @param {string|Block|UnitType|null} etp_gn
     * @return {boolean}
     */
    const hasNoRemains = function(etp_gn) {
        let etp = MDL_content.getCt(etp_gn, null, true);
        if(etp == null) return false;

        if(etp instanceof Block) {
            return !etp.createRubble
                || etp.instantDeconstruct
                || isCoreBlock(etp)
                || DB_block.db["group"]["noRemainsMod"].includes(MDL_content.getMod(etp))
                || DB_block.db["group"]["noRemains"].includes(etp.name);
        };
        return !etp.createScorch
            || etp instanceof MissileUnitType
            || DB_unit.db["group"]["noRemainsMod"].includes(MDL_content.getMod(etp))
            || DB_unit.db["group"]["noRemains"].includes(etp.name);
    }
    .setCache();
    exports.hasNoRemains = hasNoRemains;


    /* <------------------------------ entity ------------------------------> */


    /**
     * Whether this entity is seen as enemy to given team.
     * @param {Teamc} e
     * @param {Team|unset} [team]
     * @return {boolean}
     */
    const isEnemy = function(e, team) {
        return SLCCheck.checkHostile(e, tryVal(team, null));
    };
    exports.isEnemy = isEnemy;


    /**
     * Whether this entity can be healed.
     * @param {Healthc} e
     * @param {Team|unset} [team]
     * @return {boolean}
     */
    const canHeal = function(e, team) {
        return SLCCheck.checkHealable(e, tryVal(team, null));
    };
    exports.canHeal = canHeal;


    /**
     * Whether this building is running.
     * @param {Building} b
     * @return {boolean}
     */
    const isBuildingActive = function(b) {
        return b.team !== Team.derelict && b.efficiency > 0.0;
    };
    exports.isBuildingActive = isBuildingActive;


    /**
     * Whether this unit is a loot unit.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isLoot = function(unit) {
        return checkSubInsOfTemp(unit.type, "UNIT_lootUnit");
    };
    exports.isLoot = isLoot;


    /**
     * Whether this loot cannot be taken up now.
     * @param {Unit} loot
     * @return {boolean}
     */
    const isLootProtected = function(loot) {
        return loot.fin() * 2.0 < GLB_var.timeParam.lootProtection / loot.type.lifetime;
    };
    exports.isLootProtected = isLootProtected;


    /**
     * Whether this unit won't be used in regular iteration.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isIrregularUnit = function(unit) {
        return unit.type.internal || checkSubInsOfTemp(unit.type, "UNIT_technicalUnit");
    };
    exports.isIrregularUnit = isIrregularUnit;


    /**
     * Whether this unit can be covered by trees.
     * @param {Unit} unit
     * @param {boolean|unset} [includeSize]
     * @return {boolean}
     */
    const isUnitCoverable = function(unit, includeSize) {
        return !unit.flying && unit.type.groundLayer < 76.0 && (!includeSize ? true : unit.hitSize <= GLB_var.range.treeHideMaxRad);
    };
    exports.isUnitCoverable = isUnitCoverable;


    /**
     * Whether this unit is covered by trees.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitCovered = function(unit) {
        return GLB_varGen.staHiddenWell != null && unit.hasEffect(GLB_varGen.staHiddenWell);
    };
    exports.isUnitCovered = isUnitCovered;


    /**
     * Whether this unit can be damaged by heat.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isHeatDamageable = function(unit) {
        return !unit.type.naval && isUnitOnFloor(unit)
    };
    exports.isHeatDamageable = isHeatDamageable;


    /**
     * Whether this unit can be affected by liquid floor.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitOnFloor = function(unit) {
        return !unit.flying && (!unit.hovering ? true : !(unit instanceof Legsc));
    };
    exports.isUnitOnFloor = isUnitOnFloor;


    /**
     * Still affected by explosion knockback.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitInLowAir = function(unit) {
        return unit.flying && unit.type.lowAltitude;
    };
    exports.isUnitInLowAir = isUnitInLowAir;


    /**
     * It flies high enough.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitInHighAir = function(unit) {
        return unit.flying && unit.elevation >= GLB_var.param.highAirElev;
    };
    exports.isUnitInHighAir = isUnitInHighAir;


    /**
     * Whether this unit is moving (not through collision).
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitMoving = function(unit) {
        return unit.vel.len() > (unit.flying ? 0.1 : 0.01);
    };
    exports.isUnitMoving = isUnitMoving;


    /**
     * Whether this unit is boosting up/down.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitBoosting = function(unit) {
        return unit.type.canBoost && unit.elevation > 0.73 && unit.elevation < 1.0;
    };
    exports.isUnitBoosting = isUnitBoosting;


    /**
     * Whether this unit has injured status.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitInjured = function thisFun(unit) {
        return hasAnyEffect(unit, thisFun.injuredStas);
    }
    .setProp({
        /**
         * @memberof isUnitInjured
         * @type {Array<StatusGn>}
         */
        injuredStas: [
            "loveclab-sta-slightly-injured",
            "loveclab-sta-injured",
            "loveclab-sta-heavily-injured",
        ],
    })
    .setAnno("init", function() {
        MDL_event.onLoad(() => {
            this.injuredStas.inSituMap(nameSta => MDL_content.getCt(nameSta, ContentGetModes.STA, true)).compact();
        });
    });
    exports.isUnitInjured = isUnitInjured;


    /**
     * Whether this unit has damaged status.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitDamaged = function thisFun(unit) {
        return hasAnyEffect(unit, thisFun.damagedStas);
    }
    .setProp({
        /**
         * @memberof isUnitDamaged
         * @type {Array<StatusGn>}
         */
        damagedStas: [
            "loveclab-sta-damaged",
            "loveclab-sta-severely-damaged",
        ],
    })
    .setAnno("init", function() {
        MDL_event.onLoad(() => {
            this.damagedStas.inSituMap(nameSta => MDL_content.getCt(nameSta, ContentGetModes.STA, true)).compact();
        });
    });
    exports.isUnitDamaged = isUnitDamaged;


    /**
     * Whether this unit has any of given status effects.
     * @param {Unit} unit
     * @param {Array<StatusGn>} stas_gn
     * @return {boolean}
     */
    const hasAnyEffect = function(unit, stas_gn) {
        let sta;
        return stas_gn.some(sta_gn => {
            sta = MDL_content.getCt(sta_gn, ContentGetModes.STA, true);
            return sta != null && unit.hasEffect(sta);
        });
    };
    exports.hasAnyEffect = hasAnyEffect;


    /**
     * Whether this unit or tile on is hot, false for buildings.
     * Used for remains.
     * @param {Building|Unit} e
     * @param {Tile|unset} [t]
     * @return {boolean}
     */
    const isHot = function(e, t) {
        return e == null ?
            t != null && isHotStatus(t.floor().status) :
            !(e instanceof Building) && (hasAnyEffect(e, DB_status.db["group"]["hot"]) || isHot(null, e.tileOn()));
    };
    exports.isHot = isHot;


    /**
     * Whether this unit has been soaked in aqueous liquids recently.
     * This may influence something like short circuit.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitWet = function(unit) {
        return hasAnyEffect(unit, DB_status.db["group"]["wet"]);
    };
    exports.isUnitWet = isUnitWet;


    /**
     * Whether this unit has at least one weapon active.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitAttacking = function(unit) {
        return unit.mounts.some(mt => mt.reload > 0.0);
    };
    exports.isUnitAttacking = isUnitAttacking;


    /**
     * Whether this unit is performing any actions.
     * @param {Unit} unit
     * @return {boolean}
     */
    const isUnitActing = function(unit) {
        return isUnitMoving(unit) || isUnitAttacking(unit) || unit.mining() || unit.isBuilding();
    };
    exports.isUnitActing = isUnitActing;


    /* <------------------------------ status effect ------------------------------> */


    /**
     * Whether this status is not a regular status effect.
     * @param {StatusGn} sta_gn
     * @return {boolean}
     */
    const isNonStatus = function(sta_gn) {
        let sta = MDL_content.getCt(sta_gn, ContentGetModes.STA);
        return sta != null && (
            (checkSubInsOfTemp(sta, "DBCT_databaseContent"))
                || DB_status.db["group"]["nonStatus"].includes(sta.name)
        );
    }
    .setCache();
    exports.isNonStatus = isNonStatus;


    /**
     * Whether this status is related to high temperature.
     * @param {StatusGn} sta_gn
     * @return {boolean}
     */
    const isHotStatus = function(sta_gn) {
        let sta = MDL_content.getCt(sta_gn, ContentGetModes.STA);
        return sta != null && DB_status.db["group"]["hot"].includes(sta.name);
    }
    .setCache();
    exports.isHotStatus = isHotStatus;


    /**
     * Whether this status is related to water.
     * @param {StatusGn} sta_gn
     * @return {boolean}
     */
    const isWetStatus = function(sta_gn) {
        let sta = MDL_content.getCt(sta_gn, ContentGetModes.STA);
        return sta != null && DB_status.db["group"]["wet"].includes(sta.name);
    }
    .setCache();
    exports.isWetStatus = isWetStatus;


    /**
     * Whether this status is a fading (or flickering) status.
     * @param {StatusGn} sta_gn
     * @return {boolean}
     */
    const isFadeStatus = function(sta_gn) {
        return matchTag(sta_gn, "sta-fade", ContentGetModes.STA);
    }
    .setCache();
    exports.isFadeStatus = isFadeStatus;


    /**
     * Whether this status is triggered upon unit death.
     * @param {StatusGn} sta_gn
     * @return {boolean}
     */
    const isDeathStatus = function(sta_gn) {
        return matchTag(sta_gn, "sta-death", ContentGetModes.STA);
    }
    .setCache();
    exports.isDeathStatus = isDeathStatus;


    /**
     * Whether this status is a stackable status.
     * @param {StatusGn} sta_gn
     * @return {boolean}
     */
    const isStackStatus = function(sta_gn) {
        let sta = MDL_content.getCt(sta_gn, ContentGetModes.STA);
        return sta != null && tryFun(sta.ex_isStackSta, sta, false);
    }
    .setCache();
    exports.isStackStatus = isStackStatus;
