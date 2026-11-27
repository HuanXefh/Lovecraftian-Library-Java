/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_electricFurnaceBlock>} INTFBLKElectricFurnaceBlock
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_electricFurnaceBlock>} INTFBElectricFurnaceBlock
     * @prop {INTFBLKElectricFurnaceBlock} block
     */


    const PARENT = require("lovec/temp/intf/INTF_BLK_heatBlock");


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBLKElectricFurnaceBlock} blk
     * @return {void}
     */
    function comp_init(blk) {
        if(!blk.hasPower) throw new SLCError.NoPowerModuleError(blk);

        MDL_event.onLoad(() => {
            let blkCons = new ConsumePowerDynamic(b => b.self.ex_calcFurnPowCons());
            blk.consumers = blk.consumers == null ? [blkCons] : blk.consumers.concat([blkCons]);
            blk.consPower = blkCons;
        });

        blk.configurable = true;

        blk.config(JAVA.float, (b, f) => {
            b.delegee.tempSet = f;
        });
    };


    /**
     * @private
     * @param {INTFBLKElectricFurnaceBlock} blk
     * @param {Stats} stats
     * @return {void}
     */
    function comp_setStats(blk, stats) {
        stats.add(Stat.powerUse, blk.delegee.powConsBase * 60.0, StatUnit.powerSecond);
        stats.add(fetchStat("lovec", "blk0pow-powuseper100hu"), blk.delegee.powConsPerFuelLvl * 60.0, StatUnit.powerSecond);
    };


    /**
     * @private
     * @param {INTFBLKElectricFurnaceBlock} blk
     * @return {void}
     */
    function comp_setBars(blk) {
        blk.removeBar("lovec-temp");
        blk.addBar("lovec-furnace-temp", b => new Bar(
            prov(() => Core.bundle.format("bar.heatpercent", Strings.fixed(b.delegee.tempCur, 2) + " " + fetchStatUnit("lovec", "heatunits").localized(), b.delegee.furnEffc.roundFixed(2) * 100.0)),
            prov(() => Tmp.c2.set(Color.darkGray).lerp(GLB_color.lightOrange, b.self.ex_getHeatFrac())),
            () => b.self.ex_getHeatFrac(),
        ));
    };


    /**
     * @private
     * @param {INTFBElectricFurnaceBlock} b
     * @return {void}
     */
    function comp_updateTile(b) {
        if(DEBUG.skipFurnUpdate) return;

        // Update furnace efficiency
        b.delegee.furnEffc = b.self.ex_getHeatTarget() < 0.0001 ?
            1.0 :
            Mathf.clamp(Math.min(
                Math.pow(b.delegee.tempCur / b.self.ex_getHeatTarget(), 1.5),
                !isFinite(b.self.ex_getHeatAllowed()) ? Infinity : (b.self.ex_getHeatAllowed() - 2.0 * b.delegee.tempCur) / b.self.ex_getHeatAllowed() + 2.0,
            ));
        if(b.delegee.furnEffc < 0.15) {
            b.delegee.furnEffc = 0.0;
        };
    };


    /**
     * @private
     * @param {INTFBElectricFurnaceBlock} b
     * @return {void}
     */
    function comp_updateEfficiencyMultiplier(b) {
        b.efficiency *= b.cheating() ? 1.0 : b.delegee.furnEffc;
    };


    /**
     * @private
     * @param {INTFBElectricFurnaceBlock} b
     * @param {Table} tb
     * @return {void}
     */
    function comp_buildConfiguration(b, tb) {
        tb.row();
        b.self.ex_buildTempSlider(tb);
    };


    /**
     * @private
     * @param {INTFBElectricFurnaceBlock} b
     * @return {void}
     */
    function comp_ex_postUpdateEfficiencyMultiplier(b) {
        comp_updateEfficiencyMultiplier(b);
    };


    /**
     * @private
     * @param {INTFBElectricFurnaceBlock} b
     * @param {Table} tb
     * @return {void}
     */
    function comp_ex_buildTempSlider(b, tb) {
        tb.table(Styles.black3, tb1 => {
            tb1.left();
            MDL_table.margin(tb1);
            MDL_table.sliderCfg(tb1, b, () => "${1}: ${2}".format(MDL_bundle.getTerm("lovec", "temperature"), Strings.fixed(b.delegee.tempSet, 2) + " " + fetchStatUnit("lovec", "heatunits").localized()), 0.0, b.self.ex_getTempSetMax(), 50.0, b.delegee.tempSet);
        })
        .left()
        .growX();
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * {@link INTF_BLK_furnaceBlock} but instead of consuming fuel, this will consume power dynamically.
         * @class INTF_BLK_electricFurnaceBlock
         * @extends INTF_BLK_heatBlock
         */
        new CLS_interface({


            __paramObjM__: function() {
                return {


                    /**
                     * `PARAM`: Base power consumption regardless of temperature.
                     * @memberof INTF_BLK_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     * @default 1.0
                     */
                    powConsBase: 1.0,
                    /**
                     * `PARAM`: Power consumption added for each 100 HU.
                     * @memberof INTF_BLK_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     * @default 1.0
                     */
                    powConsPerFuelLvl: 1.0,
                    /**
                     * `PARAM`: Affects maximum temperature allowed to reach. The furnace will get damaged when overheated.
                     * @memberof INTF_BLK_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     * @default 1.5
                     */
                    maxOverheatScl: 1.5,
                    /**
                     * @override
                     * @memberof INTF_BLK_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     * @default 0.0001
                     */
                    heatWarmupRate: 0.0001,
                    /**
                     * @override
                     * @memberof INTF_BLK_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     * @default 40.0
                     */
                    heatLightRad: 40.0,


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`
                     * <br> `REALIZED`
                     * @override
                     * @memberof INTF_BLK_furnaceBlock
                     * @instance
                     * @type {boolean}
                     */
                    skipHeatTrans: true,
                    /**
                     * `INTERNAL`
                     * <br> `REALIZED`
                     * @override
                     * @memberof INTF_BLK_furnaceBlock
                     * @instance
                     * @type {boolean}
                     */
                    skipHeatSupply: true,


                };
            }
            .setProp({
                mergeMode: "object",
            }),


            init: function() {
                comp_init(this);
            },


            setStats: function(stats) {
                comp_setStats(this, getCtStats(this, stats));
            },


            setBars: function() {
                comp_setBars(this);
            },


        })
        .extendInterface(PARENT[0], "INTF_BLK_electricFurnaceBlock"),


        /**
         * @class INTF_B_electricFurnaceBlock
         * @extends INTF_B_heatBlock
         */
        new CLS_interface({


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Target temperature set with slider.
                     * @memberof INTF_B_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     */
                    tempSet: 0.0,
                    /**
                     * `INTERNAL`: Furnace efficiency.
                     * @memberof INTF_B_electricFurnaceBlock
                     * @instance
                     * @type {number}
                     */
                    furnEffc: 0.0,


                };
            }
            .setProp({
                mergeMode: "object",
            }),


            updateTile: function() {
                comp_updateTile(this);
            },


            updateEfficiencyMultiplier: function() {
                comp_updateEfficiencyMultiplier(this);
            },


            warmupTarget: function() {
                return this.cheating() ? 1.0 : this.self.ex_getHeatFrac();
            }
            .setProp({
                noSuper: true,
            }),


            buildConfiguration: function(tb) {
                comp_buildConfiguration(this, tb);
            },


            /**
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_postUpdateEfficiencyMultiplier: function() {
                comp_ex_postUpdateEfficiencyMultiplier(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Calculated current power usage.
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_calcFurnPowCons: function() {
                return Mathf.maxZero(this.delegee.tempSet - Math.max(this.delegee.tempExt, GLB_param.GLOBAL_HEAT)) / 100.0 * this.block.delegee.powConsPerFuelLvl + this.block.delegee.powConsBase;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * `REALIZED`
             * @override
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_calcTempTarget: function() {
                return this.delegee.tempSet;
            }
            .setProp({
                noSuper: true,
                mergeMode: "max",
            }),


            /**
             * `REALIZED`
             * @override
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_calcTempTargetFrac: function() {
                return this.delegee.tempSet < 0.0001 ?
                    0.0 :
                    Math.max(Mathf.clamp(this.delegee.tempExt / this.delegee.tempSet), this.power.status);
            }
            .setProp({
                noSuper: true,
                override: true,
            }),


            /**
             * @override
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getHeatTarget: function() {
                return GLB_param.GLOBAL_HEAT;
            }
            .setProp({
                noSuper: true,
                override: true,
            }),


            /**
             * See {@link INTF_B_furnaceBlock#ex_getHeatAllowed}.
             * <br> `LATER`
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getHeatAllowed: function() {
                return Infinity;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Maximum target temperature allowed to set.
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @return {number}
             */
            ex_getTempSetMax: function() {
                return this.block.delegee.heatBlkMeltTemp * this.block.delegee.maxOverheatScl;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @param {Table} tb
             * @return {void}
             */
            ex_buildTempSlider: function(tb) {
                comp_ex_buildTempSlider(this, tb);
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


            /**
             * @memberof INTF_B_electricFurnaceBlock
             * @instance
             * @func
             * @param {Writes|Reads} wr0rd
             * @return {void}
             */
            ex_processData: function(wr0rd) {
                processData(
                    wr0rd,
                    wr => {
                        wr.f(this.delegee.tempSet);
                    },
                    rd => {
                        this.delegee.tempSet = rd.f();
                    },
                );
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


        })
        .extendInterface(PARENT[1], "INTF_B_electricFurnaceBlock"),


    ];
