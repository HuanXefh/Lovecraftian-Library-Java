/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<GenericCrafter, BLK_materialHoist>} BLKMaterialHoist
     */


    /**
     * @typedef {TemplateInstance<GenericCrafter.GenericCrafterBuild, B_materialHoist>} BMaterialHoist
     * @prop {BLKMaterialHoist} block
     */


    const PARENT = require("lovec/temp/blk/BLK_baseFactory");


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {BLKMaterialHoist} blk
     * @return {void}
     */
    function comp_init(blk) {
        if(blk.delegee.isLiqHoist) {
            blk.delegee.isLiqLifter = true;
        } else {
            blk.delegee.isItemLifter = true;
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Input site for tall buildings. See {@link INTF_BLK_tallBuildingHandler}.
         * @class BLK_materialHoist
         * @extends BLK_baseFactory
         */
        newClass()
        .extendClass(PARENT[0], "BLK_materialHoist")
        .initTemplate()
        .setParent("GenericCrafter")
        .setTags()
        .setParam({


            /**
             * `PARAM`: Whether this block transports liquid instead of item.
             * @memberof BLK_materialHoist
             * @instance
             * @type {boolean}
             * @default false
             */
            isLiqHoist: false,


        })
        .setMethod({


            init: function() {
                comp_init(this);
            },


        }),


        /**
         * @class B_materialHoist
         * @extends B_baseFactory
         */
        newClass()
        .extendClass(PARENT[1], "B_materialHoist")
        .initTemplate()
        .setParent("GenericCrafter.GenericCrafterBuild")
        .setParam({})
        .setMethod({


            acceptItem: function(b_f, item) {
                return true;
            }
            .setProp({
                noSuper: true,
                boolMode: "and",
            }),


            acceptLiquid: function(b_f, liq, amt) {
                return true;
            }
            .setProp({
                noSuper: true,
                boolMode: "and",
            }),


        }),


    ];
