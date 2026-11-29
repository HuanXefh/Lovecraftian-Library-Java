/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_heatBlock>} INTFBLKHeatBlock
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_heatBlock>} INTFBHeatBlock
     * @prop {INTFBLKHeatBlock} block
     */


    /* <------------------------------ auxiliary ------------------------------> */


    /**
     * @private
     * @type {number}
     */
    const HEAT_MERGE_FRAC_BI = 0.85;
    /**
     * @private
     * @type {number}
     */
    const HEAT_MERGE_FRAC_TRI = HEAT_MERGE_FRAC_BI * 0.66666667;


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBLKHeatBlock} blk
     * @return {void}
     */
    function comp_init(blk) {
        blk.clipSize += 140.0;
        if(blk.delegee.heatCooldownRate < 0.0) {
            blk.delegee.heatCooldownRate = blk.delegee.heatWarmupRate;
        };
        blk.delegee.heatBlkMeltTemp = MDL_flow.getHeatRes(blk);
        blk.delegee.heatLightTempReq = Math.max(blk.delegee.heatLightTempReq, 60.01);
        if(blk.delegee.heatLightRad < 0.0) {
            blk.delegee.heatLightRad = blk.size * Vars.tilesize * 0.7;
        };

        blk.self.ex_addLogicF(LogicProp.heat, b => b.delegee.tempCur / 100.0);
    };


    /**
     * @private
     * @param {INTFBLKHeatBlock} blk
     * @return {void}
     */
    function comp_load(blk) {
        blk.delegee.heatReg = fetchRegionOrNull(blk, "-heat");
    };


    /**
     * @private
     * @param {INTFBLKHeatBlock} blk
     * @param {Stats} stats
     * @return {void}
     */
    function comp_setStats(blk, stats) {
        if(isFinite(blk.delegee.heatBlkMeltTemp)) {
            stats.add(fetchStat("lovec", "blk0heat-heatres"), blk.delegee.heatBlkMeltTemp, fetchStatUnit("lovec", "heatunits"));
        };
        if(!blk.delegee.tempExtMtp.fEqual(1.0)) {
            stats.add(fetchStat("lovec", "blk0fac-extheatmtp"), blk.delegee.tempExtMtp.perc());
        };
    };


    /**
     * @private
     * @param {INTFBLKHeatBlock} blk
     * @return {void}
     */
    function comp_setBars(blk) {
        if(!blk.delegee.skipHeatSupply) {
            blk.addBar("lovec-heat-supplied", b => new Bar(
                prov(() => Core.bundle.format("bar.lovec-bar-heat-supplied-amt", Strings.fixed(b.delegee.heatSupplied, 2) + " " + fetchStatUnit("lovec", "heatunits").localized())),
                prov(() => GLB_color.lightOrange),
                () => Mathf.clamp(b.delegee.heatSupplied / Math.max(b.delegee.tempCur, 0.01)),
            ));
        };
        blk.addBar("lovec-temp", b => new Bar(
            prov(() => Core.bundle.format("bar.heatpercent", Strings.fixed(b.delegee.tempCur, 2) + " " + fetchStatUnit("lovec", "heatunits").localized(), b.self.ex_getHeatFrac().roundFixed(2) * 100.0)),
            prov(() => GLB_color.lightOrange),
            () => b.self.ex_getHeatFrac(),
        ));
    };


    /**
     * @private
     * @param {INTFBLKHeatBlock} blk
     * @param {Building} b
     * @param {number} a
     * @return {void}
     */
    function comp_ex_drawHeat(blk, b, a) {
        if(!blk.delegee.shouldDrawDoubleHeat) {
            SLCDrawf.heat(b.x, b.y, blk.delegee.heatReg, a, b.block.size, b.drawrot());
        } else {
            SLCDrawf.heat(b.x, b.y, blk.delegee.heatReg, a / 1.4, b.block.size, b.drawrot());
            SLCDrawf.heat(b.x, b.y, SLCDrawf.heatRegs[b.block.size + 2], a / 2.0, b.block.size, b.drawrot());
        };
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_created(b) {
        b.delegee.tempCur = GLB_param.GLOBAL_HEAT;
        MDL_event.onDelayRun(0.0, () => {
            if(isNaN(b.delegee.tempCur)) {
                b.delegee.tempCur = GLB_param.GLOBAL_HEAT;
            };
        });
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_onProximityUpdate(b) {
        MDL_event.onDelayRun(60.0, () => {
            b.self.ex_updateHeatFetchTargets();
            b.self.ex_updateHeatTransTargets();
            b.self.ex_updateHeatSupplyTargets();
        });
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_pickedUp(b) {
        b.delegee.heatFetchTargets.clear();
        b.delegee.heatTransTargets.clear();
        b.delegee.heatSupplyTargets.clear();
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_updateTile(b) {
        if(DEBUG.skipHeatUpdate) return;

        // Update temperature and apply damage if overheated
        if(!GLB_param.UPDATE_SUPPRESSED && GLB_timer.secHalf) {
            b.delegee.tempRiseTarget = b.self.ex_calcTempTarget();
            b.delegee.tempCur = Math.max(Mathf.lerp(b.delegee.tempCur, Mathf.lerp(GLB_param.GLOBAL_HEAT, b.delegee.tempRiseTarget, !b.self.ex_checkHeatingValid() ? 0.0 : b.self.ex_calcTempTargetFrac()), (b.delegee.tempCur <= b.delegee.tempRiseTarget ? b.block.delegee.heatWarmupRate : b.block.delegee.heatCooldownRate) * 30.0), GLB_param.GLOBAL_HEAT);
            if(b.delegee.tempCur > b.block.delegee.heatBlkMeltTemp) {
                FRAG_attack.damage(b, (GLB_var.param.corDmgMin + GLB_var.param.corDmgFrac * b.maxHealth) * (b.delegee.tempCur - b.block.delegee.heatBlkMeltTemp) / 50.0, 0.0, "heat");
            };
        };

        // External heat control
        if(b.block.delegee.tempExtMtp > 0.0) {
            if(b.delegee.extHeatCd > 0.0) {
                b.delegee.extHeatCd -= Time.delta;
            } else {
                b.delegee.tempExt = Mathf.lerpDelta(b.delegee.tempExt, 0.0, 0.02);
            };
        };

        // Update heat state
        if(GLB_timer.secQuarter) {
            b.delegee.heatBlkHeatFrac = b.self.ex_getHeatTarget() < 0.0001 ?
                1.0 :
                Mathf.clamp(b.delegee.tempCur / Math.max(b.self.ex_getHeatTarget(), 100.0));
            b.delegee.heatSupplied = b.self.ex_calcHeatSupplied();
        };

        // Occasionally supply abstract fluid, or output external heat
        if(!b.block.delegee.skipHeatSupply && b.delegee.heatSupplyTargets.length > 0) {
            b.delegee.heatSupplyIncre++;
            let b_t = b.delegee.heatSupplyTargets[b.delegee.heatSupplyIncre % b.delegee.heatSupplyTargets.length];
            if(b_t.isAdded() && b_t.enabled && !b_t.isPayload()) {
                let heatAmt = !b.block.delegee.isHeatRouter ?
                    b.delegee.heatSupplied :
                    (b.delegee.heatSupplied / 3.0);
                b_t.ex_handleExtHeat != null ?
                    b_t.ex_handleExtHeat(b, heatAmt) :
                    SLCCraftingHandler.addLiquid(b_t, null, GLB_varGen.auxHeat, heatAmt / 6000.0 * b_t.timeScale, false, false, true);
            };
        };
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_draw(b) {
        if(b.isPayload()) return;

        if(GLB_param.SHOULD_DRAW_FURNACE_HEAT && b.block.delegee.heatA > 0.0) {
            let a = Math.pow(b.self.ex_getHeatFrac(), 3) * 0.7 * b.block.delegee.heatA;
            b.block.self.ex_drawHeat(b, a);
            if(b.linkedBuilds != null) {
                b.linkedBuilds.each(ob => b.block.self.ex_drawHeat(ob, a));
            };
        };

        if(b.block.delegee.shouldDrawHeatLight) {
            SLCDrawf.light(b.x, b.y, Mathf.clamp((b.delegee.tempCur - 60.0) / (b.block.delegee.heatLightTempReq - 60.0)), b.block.delegee.heatLightRad, b.block.size);
        };
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_ex_updateHeatFetchTargets(b) {
        if(b.block.delegee.skipHeatFetch) return;

        b.delegee.heatFetchTargets.clear();
        b.proximity.each(ob => {
            if(ob.block instanceof MultiBlockLinkBlock) {
                ob = ob.linkedBuild;
            };
            if(ob != null && (ob.ex_getHeatProd != null || MDL_recipeDict.getProdAmt(GLB_varGen.auxHeat, ob.block) > 0.0)) {
                b.delegee.heatFetchTargets.push(ob, MDL_pos.calcSideFrac(ob, b));
            };
        });
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_ex_updateHeatTransTargets(b) {
        if(b.block.delegee.skipHeatTrans) return;
        b.delegee.heatTransTargets.clear();
        b.proximity.each(ob => {
            if(ob.block instanceof MultiBlockLinkBlock) {
                ob = ob.linkedBuild;
            };
            if(ob != null && ob.ex_getHeatTransferred != null && !ob.block.delegee.skipHeatTrans && SLCGeometry.accept(ob, b, ob.block.delegee.isHeatRouter, !b.block.delegee.isHeatRouter)) {
                b.delegee.heatTransTargets.push(ob);
            };
        });
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {void}
     */
    function comp_ex_updateHeatSupplyTargets(b) {
        if(b.block.delegee.skipHeatSupply) return;
        b.delegee.heatSupplyTargets.clear();
        b.proximity.each(ob => {
            if(ob.block instanceof MultiBlockLinkBlock) {
                ob = ob.linkedBuild;
            };
            if(
                ob != null
                    && (!b.block.rotate || b.relativeTo(ob) === b.rotation)
                    && !tryJsProp(ob.block, "skipHeatFetch", true)
                    && (ob.ex_handleExtHeat != null || ob.block.consumesLiquid(GLB_varGen.auxHeat))
            ) {
                b.delegee.heatSupplyTargets.push(ob);
            };
        });
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @param {Building} b_f
     * @param {number} amt
     * @return {void}
     */
    function comp_ex_handleExtHeat(b, b_f, amt) {
        if(b.block.delegee.tempExtMtp.fEqual(0.0) || (!b.block.delegee.skipHeatFetch && b.delegee.heatFetchTargets.includes(b_f))) return;
        b.delegee.tempExt = (b.delegee.tempExt + amt * b.block.delegee.tempExtMtp) * 0.5;
        b.delegee.extHeatCd = 60.0;
    };


    /**
     * @private
     * @param {INTFBHeatBlock} b
     * @return {number}
     */
    function comp_ex_calcTempTarget(b) {
        let heat, heatTarget = 0.0;
        b.delegee.maxHeaterProd = 0.0;

        if(!b.block.delegee.skipHeatFetch) {
            b.delegee.heatFetchTargets.forEachRow(2, (ob, sideFrac) => {
                if(!ob.isAdded() || !ob.enabled || ob.isPayload()) return;
                heat = ob.ex_getHeatProd != null ?
                    (ob.self.ex_getHeatProd() * sideFrac) :
                    (SLCCraftingHandler.addLiquid(ob, ob, GLB_varGen.auxHeat, -MDL_recipeDict.getProdAmtByBuild(GLB_varGen.auxHeat, ob) * 30.0 * sideFrac, true, true) * MDL_recipeDict.getProdAmtByBuild(GLB_varGen.auxHeat, ob) * sideFrac * 6000.0 / Time.delta);
                b.delegee.maxHeaterProd = Math.max(heat, b.delegee.maxHeaterProd);
                heatTarget += heat * b.block.delegee.tempExtMtp;
            }, true);
        };

        if(!b.block.delegee.skipHeatTrans) {
            heat = 0.0;
            b.delegee.heatTransCount = 0;
            b.delegee.heatTransTargets.forEachFast(ob => {
                if(!ob.isAdded() || !ob.enabled || ob.isPayload()) return;
                heat += !ob.block.delegee.isHeatRouter ?
                    ob.self.ex_getHeatTransferred() :
                    (ob.self.ex_getHeatTransferred() / 3.0);
                b.delegee.maxHeaterProd = Math.max(tryFun(ob.ex_getMaxHeaterProd, ob, 0.0), b.delegee.maxHeaterProd);
                b.delegee.heatTransCount++;
            }, true);
            heatTarget += b.delegee.heatTransCount < 2 ?
                heat :
                b.delegee.heatTransCount === 2 ?
                    (heat * HEAT_MERGE_FRAC_BI) :
                    (heat * HEAT_MERGE_FRAC_TRI);
        };

        if(b.ex_getHeatProd != null) {
            b.delegee.maxHeaterProd = Math.max(b.self.ex_getHeatProd(), b.delegee.maxHeaterProd);
        };
        if(b.delegee.tempExt > heatTarget) {
            heatTarget = b.delegee.tempExt;
        };

        return Math.max(heatTarget, GLB_param.GLOBAL_HEAT);
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Blocks that handle Lovec heat, not Erekir one.
         * @class INTF_BLK_heatBlock
         */
        new CLS_interface("INTF_BLK_heatBlock", {


            __paramObjM__: function() {
                return {


                    /**
                     * `PARAM`: How fast this heat block warms up by heat transfer.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     * @default 0.0008
                     */
                    heatWarmupRate: 0.0008,
                    /**
                     * `PARAM`: How fast this heat block cools down when not heated, same as warmup rate by default.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     * @default -1.0
                     */
                    heatCooldownRate: -1.0,
                    /**
                     * `PARAM`: Multiplier on external heat accepted.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     * @default 1.0
                     */
                    tempExtMtp: 1.0,
                    /**
                     * `PARAM`: If true, this block cannot gain heat from producers.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    skipHeatFetch: false,
                    /**
                     * `PARAM`: If true, this block cannot gain heat from other heat blocks.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    skipHeatTrans: false,
                    /**
                     * `PARAM`: If true, this block cannot supply heat for consumers.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    skipHeatSupply: false,
                    /**
                     * `PARAM`: If true, heat will be transferred in three directions. Used only for heaters and transfer blocks.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    isHeatRouter: false,
                    /**
                     * `PARAM`: Heat region alpha.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     * @default 1.0
                     */
                    heatA: 1.0,
                    /**
                     * `PARAM`: If true, two heat regions are drawn to emphasize high temperature.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {boolean}
                     * @default true
                     */
                    shouldDrawDoubleHeat: true,
                    /**
                    * `PARAM`: Whether this heat block emits light.
                    * @memberof INTF_BLK_heatBlock
                    * @instance
                    * @type {boolean}
                    * @default true
                    */
                    shouldDrawHeatLight: true,
                    /**
                     * `PARAM`: Temperature required to emit heat light.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     * @default 1000.0
                     */
                    heatLightTempReq: 1000.0,
                    /**
                     * `PARAM`: Maximum heat light radius.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     * @default -1.0
                     */
                    heatLightRad: -1.0,


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Temperature above which this block gains damage.
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {number}
                     */
                    heatBlkMeltTemp: 0.0,
                    /**
                     * `INTERNAL`
                     * @memberof INTF_BLK_heatBlock
                     * @instance
                     * @type {TextureRegion|null}
                     */
                    heatReg: null,


                };
            },


            init: function() {
                comp_init(this);
            },


            load: function() {
                comp_load(this);
            },


            setStats: function(stats) {
                comp_setStats(this, getCtStats(this, stats));
            },


            setBars: function() {
                comp_setBars(this);
            },


            /**
             * @memberof INTF_BLK_heatBlock
             * @instance
             * @func
             * @param {Building} b
             * @param {number} a
             * @return {void}
             */
            ex_drawHeat: function(b, a) {
                comp_ex_drawHeat(this, b, a);
            }
            .setProp({
                noSuper: true,
                argLen: 2,
            }),


        }),


        /**
         * @class INTF_B_heatBlock
         */
        new CLS_interface("INTF_B_heatBlock", {


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Current temperature.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    tempCur: 0.0,
                    /**
                     * `INTERNAL`: Current target temperature.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    tempRiseTarget: 0.0,
                    /**
                     * `INTERNAL`: Temperature from external heating.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    tempExt: 0.0,
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    extHeatCd: 0.0,
                    /**
                     * `INTERNAL`: Max heat production detected in a single heater. Used for heat transfer.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    maxHeaterProd: 0.0,
                    /**
                     * `INTERNAL`: Amount of heat supplied to consumers.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    heatSupplied: 0.0,
                    /**
                     * `INTERNAL`: Simply heat fraction. <br> I have to name this more complex because `heatFrac` has been taken by vanilla Mindustry.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    heatBlkHeatFrac: 0.0,
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {TDynamic<Array<Building>>}
                     */
                    heatFetchTargets: tprov(() => []),
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {TDynamic<Array<Building>>}
                     */
                    heatTransTargets: tprov(() => []),
                    /**
                     * `INTERNAL`: How many heat sources there are. Used for heat transfer.
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    heatTransCount: 0,
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {TDynamic<Array<Building>>}
                     */
                    heatSupplyTargets: tprov(() => []),
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_heatBlock
                     * @instance
                     * @type {number}
                     */
                    heatSupplyIncre: 0,


                };
            },


            created: function() {
                comp_created(this);
            },


            onProximityUpdate: function() {
                comp_onProximityUpdate(this);
            },


            pickedUp: function() {
                comp_pickedUp(this);
            },


            updateTile: function() {
                comp_updateTile(this);
            },


            draw: function() {
                comp_draw(this);
            },


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateHeatFetchTargets: function() {
                comp_ex_updateHeatFetchTargets(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateHeatTransTargets: function() {
                comp_ex_updateHeatTransTargets(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateHeatSupplyTargets: function() {
                comp_ex_updateHeatSupplyTargets(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Call this method to input external heat.
             * Usually called in `updateTile` of other buildings.
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @param {Building} b_f
             * @param {number} amt
             * @return {void}
             */
            ex_handleExtHeat: function(b_f, amt) {
                comp_ex_handleExtHeat(this, b_f, amt);
            }
            .setProp({
                noSuper: true,
                argLen: 2,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_calcTempTarget: function() {
                return comp_ex_calcTempTarget(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Target temperature will be multiplied with this before use.
             * <br> `LATER`
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_calcTempTargetFrac: function() {
                return 1.0;
            }
            .setProp({
                noSuper: true,
            }),


            /**
            * @memberof INTF_B_heatBlock
            * @instance
            * @func
            * @return {number}
            */
            ex_calcHeatSupplied: function() {
                // Single heater with larger output rate => more efficient heat transfer
                return this.delegee.tempCur <= this.delegee.maxHeaterProd ?
                    this.delegee.tempCur :
                    (Math.sqrt(Math.pow(this.delegee.maxHeaterProd, 2) * 4.0 + this.delegee.tempCur * this.delegee.maxHeaterProd * 4.0) - this.delegee.maxHeaterProd * (Math.sqrt(2) * 2.0 - 1.0));
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * `REALIZED`
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             * @lovecAttached
             */
            ex_getHeat: function() {
                return this.delegee.tempCur;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Expected target heat.
             * <br> `LATER`
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getHeatTarget: function() {
                return this.block.delegee.heatBlkMeltTemp;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getHeatFrac: function() {
                return this.delegee.heatBlkHeatFrac;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getHeatTransferred: function() {
                return this.delegee.tempCur;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getMaxHeaterProd: function() {
                return this.delegee.maxHeaterProd;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Whether temperature should change.
             * <br> `LATER`
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @return {boolean}
             */
            ex_checkHeatingValid: function() {
                return true;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_heatBlock
             * @instance
             * @func
             * @param {Writes|Reads} wr0rd
             * @return {void}
             */
            ex_processData: function(wr0rd) {
                processData(
                    wr0rd,
                    wr => {
                        wr.f(this.delegee.tempCur);
                    },
                    rd => {
                        let temp = rd.f();
                        this.delegee.tempCur = temp;
                        this.delegee.tempRiseTarget = temp;
                    },
                );
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


        }),


    ];
