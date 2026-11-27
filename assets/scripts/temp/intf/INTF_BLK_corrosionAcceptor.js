/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_corrosionAcceptor>} INTFBLKCorrosionAcceptor
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_corrosionAcceptor>} INTFBCorrosionAcceptor
     * @prop {INTFBLKCorrosionAcceptor} block
     */


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBLKCorrosionAcceptor} blk
     * @return {void}
     */
    function comp_init(blk) {
        blk.delegee.matGrp = MDL_flow.getMatGrp(blk);
        blk.delegee.corRes = MDL_flow.getCorRes(blk);
        blk.delegee.cloggable = MDL_cond.isCloggableBlock(blk);
    };


    /**
     * @private
     * @param {INTFBLKCorrosionAcceptor} blk
     * @param {Stats} stats
     * @return {void}
     */
    function comp_setStats(blk, stats) {
        let matGrpBundle = MDL_flow.getMatGrpBundle(blk);
        if(matGrpBundle !== TmpStateTag.error) {
            stats.add(fetchStat("lovec", "blk0liq-matgrp"), matGrpBundle);
        };
        if(blk.delegee.cloggable) {
            stats.add(fetchStat("lovec", "blk0liq-cloggable"), true);
        };
    };


    /**
     * @private
     * @param {INTFBCorrosionAcceptor} b
     * @return {void}
     */
    function comp_updateTile(b) {
        if(b.liquids == null || GLB_param.UPDATE_SUPPRESSED || !GLB_timer.secQuarter) return;

        if(!b.block.delegee.corForAllLiqs) {
            let
                liq = b.liquids.current(),
                amt = b.liquids.currentAmount();

            MDL_flow.updateCorrosion(b, liq, amt);
            if(b.block.delegee.cloggable) {
                MDL_flow.updateClogging(b, liq, amt);
            };

            if(
                !Vars.net.client()
                    && b.block.delegee.matGrp != null
                    && Mathf.chanceDelta(0.1)
                    && !b.block.consumesLiquid(liq)
                    && amt > 0.5
            ) {
                MDL_reaction.handleReaction("MATERIAL: " + b.block.delegee.matGrp, liq, 10.0, b);
            };
        } else {
            b.liquids.each((liq, amt) => {
                MDL_flow.updateCorrosion(b, liq, amt);
                if(b.block.delegee.cloggable) {
                    MDL_flow.updateClogging(b, liq, amt);
                };

                if(
                    !Vars.net.client()
                        && b.block.delegee.matGrp != null
                        && Mathf.chanceDelta(0.1)
                        && !b.block.consumesLiquid(liq)
                        && amt > 0.5
                ) {
                    MDL_reaction.handleReaction("MATERIAL: " + b.block.delegee.matGrp, liq, 10.0, b);
                };
            });
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Handles fluid corrosion damage, including clogging damage.
         * @class INTF_BLK_corrosionAcceptor
         */
        new CLS_interface("INTF_BLK_corrosionAcceptor", {


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Material group of this block.
                     * @memberof INTF_BLK_corrosionAcceptor
                     * @instance
                     * @type {String|null}
                     */
                    matGrp: null,
                    /**
                     * `INTERNAL`: Corrosion resistance of this block.
                     * @memberof INTF_BLK_corrosionAcceptor
                     * @instance
                     * @type {number}
                     */
                    corRes: 1.0,
                    /**
                     * `INTERNAL`: Whether this block gains damage from viscous fluids.
                     * @memberof INTF_BLK_corrosionAcceptor
                     * @instance
                     * @type {boolean}
                     */
                    cloggable: false,
                    /**
                     * `INTERNAL`: If true, corrosion is applied with every liquid stored, not only current liquid.
                     * @memberof INTF_BLK_corrosionAcceptor
                     * @instance
                     * @type {boolean}
                     */
                    corForAllLiqs: false,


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
         * @class INTF_B_corrosionAcceptor
         */
        new CLS_interface("INTF_B_corrosionAcceptor", {


            updateTile: function() {
                comp_updateTile(this);
            },


        }),


    ];
