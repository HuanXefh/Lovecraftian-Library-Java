/*
  ========================================
  Section: Definition
  ========================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_tallBuildingHandler>} INTFBLKTallBuildingHandler
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_tallBuildingHandler>} INTFBTallBuildingHandler
     * @prop {INTFBLKTallBuildingHandler} block
     */


    /* <------------------------------ auxiliary ------------------------------> */


    /**
     * @private
     * @param {ExtendObject} obj
     * @return {boolean}
     */
    function skipConditionItem(obj) {
        return obj.typeData != null && !(obj.typeData.delegee.isTallItemBuilding || obj.typeData.delegee.isItemLifter || obj.typeData.delegee.isLiqLifter);
    };


    /**
     * @private
     * @param {ExtendObject} obj
     * @return {boolean}
     */
    function skipConditionItemLifter(obj) {
        return obj.typeData != null && !obj.typeData.delegee.isItemLifter;
    };


    /**
     * @private
     * @param {ExtendObject} obj
     * @return {boolean}
     */
    function skipConditionLiq(obj) {
        return obj.typeData != null && !(obj.typeData.delegee.isTallLiqBuilding || obj.typeData.delegee.isItemLifter || obj.typeData.delegee.isLiqLifter);
    };


    /**
     * @private
     * @param {ExtendObject} obj
     * @return {boolean}
     */
    function skipConditionLiqLifter(obj) {
        return obj.typeData != null && !obj.typeData.delegee.isLiqLifter;
    };


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBLKTallBuildingHandler} blk
     * @return {void}
     */
    function comp_init(blk) {
        Core.app.post(() => {
            if(blk.delegee.isItemLifter || blk.delegee.isLiqLifter) {
                blk.rotate = true;
            };
        });

        if(blk.delegee.isTallItemBuilding || blk.delegee.isTallLiqBuilding) {
            blk.self.ex_addDisplayNameAppender(b => "[pink]<" + MDL_bundle.getTerm("lovec", "tall-building") + ">[]");
        };
    };


    /**
     * @private
     * @param {INTFBLKTallBuildingHandler} blk
     * @param {Stats} stats
     * @return {void}
     */
    function comp_setStats(blk, stats) {
        if(blk.delegee.isItemLifter) {
            stats.add(Stat.itemsMoved, 60.0 / blk.delegee.itemLifterTime, StatUnit.itemsSecond);
        };
        if(blk.delegee.isTallItemBuilding || blk.delegee.isTallLiqBuilding || blk.delegee.isItemLifter || blk.delegee.isLiqLifter) {
            stats.add(fetchStat("lovec", "blk-heighttier"), blk.delegee.heightTier);
        };
    };


/*
  ========================================
  Section: Application
  ========================================
*/


    module.exports = [


        /**
         * Handles methods related to tall buildings and lifters.
         * Also see {@link BLK_materialHoist}.
         * @class INTF_BLK_tallBuildingHandler
         */
        new CLS_interface("INTF_BLK_tallBuildingHandler", {


            __paramObjM__: function() {
                return {


                    /**
                     * `PARAM`: Whether this block requires lifter for item input.
                     * @memberof INTF_BLK_tallBuildingHandler
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    isTallItemBuilding: false,
                    /**
                     * `PARAM`: Whether this block requires lifter for liquid input.
                     * @memberof INTF_BLK_tallBuildingHandler
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    isTallLiqBuilding: false,
                    /**
                     * `PARAM`: Height of this block.
                     * @memberof INTF_BLK_tallBuildingHandler
                     * @instance
                     * @type {number}
                     * @default 0
                     */
                    heightTier: 0,
                    /**
                     * `PARAM`: Cooldown between each item transported.
                     * @memberof INTF_BLK_tallBuildingHandler
                     * @instance
                     * @type {number}
                     * @default 15.0
                     */
                    itemLifterTime: 15.0,


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Whether this block is an item lifter.
                     * @memberof INTF_BLK_tallBuildingHandler
                     * @instance
                     * @type {boolean}
                     */
                    isItemLifter: false,
                    /**
                     * `INTERNAL`: Whether this block is a liquid lifter.
                     * @memberof INTF_BLK_tallBuildingHandler
                     * @instance
                     * @type {boolean}
                     */
                    isLiqLifter: false,


                };
            },


            init: function() {
                comp_init(this);
            },


            setStats: function(stats) {
                comp_setStats(this, getCtStats(this, stats));
            },


        }),


        /**
         * @class INTF_B_tallBuildingHandler
         */
        new CLS_interface("INTF_B_tallBuildingHandler", {


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_tallBuildingHandler
                     * @instance
                     * @type {number}
                     */
                    itemLifterTimeCur: 0.0,


                };
            },


            updateTile: function() {
                this.delegee.itemLifterTimeCur += this.edelta();
            }
            .setProp({
                skipCondition: skipConditionItemLifter,
            }),


            acceptItem: function(b_f, item) {
                return !this.block.delegee.isItemLifter ?
                    b_f === this || (tryJsProp(b_f.block, "isItemLifter", false) && b_f.block.delegee.heightTier >= this.block.delegee.heightTier) :
                    this.block.consumesItem(item) ?
                        this.super$acceptItem(b_f, item) :
                        this.delegee.itemLifterTimeCur >= this.block.delegee.itemLifterTime && this.front() != null && tryJsProp(this.front().block, "isTallItemBuilding", false) && this.front().acceptItem(this, item);
            }
            .setProp({
                boolMode: "and",
                skipCondition: skipConditionItem,
            }),


            acceptStack: function(item, amt, e_f) {
                return this.block.consumesItem(item) ?
                    this.super$acceptStack(item, amt, e_f) :
                    this.front() != null ?
                        this.front().acceptStack(item, amt, e_f) :
                        0;
            }
            .setProp({
                noSuper: true,
                skipCondition: skipConditionItemLifter,
            }),


            getMaximumAccepted: function(item) {
                return this.block.consumesItem(item) ?
                    this.super$getMaximumAccepted(item) :
                    this.front() != null ?
                        this.front().getMaximumAccepted(item) :
                        0;
            }
            .setProp({
                noSuper: true,
                skipCondition: skipConditionItemLifter,
            }),


            handleItem: function(b_f, item) {
                this.delegee.itemLifterTimeCur %= this.block.delegee.itemLifterTime;
                if(this.block.consumesItem(item)) {
                    this.super$handleItem(b_f, item);
                } else if(this.front() != null) {
                    this.front().handleItem(b_f, item);
                };
            }
            .setProp({
                noSuper: true,
                skipCondition: skipConditionItemLifter,
            }),


            handleStack: function(item, amt, e_f) {
                this.delegee.itemLifterTimeCur %= this.block.delegee.itemLifterTime;
                if(this.block.consumesItem(item)) {
                    this.super$handleStack(item, amt, e_f);
                } else if(this.front() != null) {
                    this.front().handleStack(item, amt, e_f);
                };
            }
            .setProp({
                noSuper: true,
                skipCondition: skipConditionItemLifter,
            }),


            acceptLiquid: function(b_f, liq) {
                return !this.block.delegee.isLiqLifter ?
                    b_f === this || (tryJsProp(b_f.block, "isLiqLifter", false) && b_f.block.delegee.heightTier >= this.block.delegee.heightTier) :
                    this.block.consumesLiquid(liq) ?
                        this.super$acceptLiquid(b_f, liq) :
                        this.front() != null && tryJsProp(this.front().block, "isTallLiqBuilding", false) && this.front().acceptLiquid(this, item);
            }
            .setProp({
                boolMode: "and",
                skipCondition: skipConditionLiq,
            }),


            handleLiquid: function(b_f, liq, amt) {
                if(this.block.consumesLiquid(liq)) {
                    this.super$handleLiquid(b_f, liq, amt);
                } else if(this.front() != null) {
                    this.front().handleLiquid(b_f, liq, amt);
                };
            }
            .setProp({
                noSuper: true,
                skipCondition: skipConditionLiqLifter,
            }),


        }),


    ];
