/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<GenericCrafter, BLK_fluidFurnaceRecipeFactory>} BLKFluidFurnaceRecipeFactory
     */


    /**
     * @typedef {TemplateInstance<GenericCrafter.GenericCrafterBuild, B_fluidFurnaceRecipeFactory>} BFluidFurnaceRecipeFactory
     * @prop {BLKFluidFurnaceRecipeFactory} block
     */


    const PARENT = require("lovec/temp/blk/BLK_furnaceRecipeFactory");
    const INTF_BLK_corrosionAcceptor = require("lovec/temp/intf/INTF_BLK_corrosionAcceptor");
    const INTF_BLK_fluidHeatAcceptor = require("lovec/temp/intf/INTF_BLK_fluidHeatAcceptor");


    /* <------------------------------ component ------------------------------> */


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * {@link BLK_furnaceRecipeFactory} with fluid block mechanics.
         * @class BLK_fluidFurnaceRecipeFactory
         * @extends BLK_furnaceRecipeFactory
         * @extends INTF_BLK_corrosionAcceptor
         * @extends INTF_BLK_fluidHeatAcceptor
         */
        newClass()
        .extendClass(PARENT[0], "BLK_fluidFurnaceRecipeFactory")
        .implement(INTF_BLK_corrosionAcceptor[0])
        .implement(INTF_BLK_fluidHeatAcceptor[0])
        .initTemplate()
        .setParent("GenericCrafter")
        .setTags()
        .setParam({


            /* <------------------------------ internal ------------------------------> */


            /**
             * `INTERNAL`
             * <br> `REALIZED`
             * @memberof BLK_fluidFurnaceRecipeFactory
             * @instance
             * @type {boolean}
             */
            corForAllLiqs: true,


        })
        .setMethod({}),


        /**
         * @class B_fluidFurnaceRecipeFactory
         * @extends B_furnaceRecipeFactory
         * @extends INTF_B_corrosionAcceptor
         * @extends INTF_B_fluidHeatAcceptor
         */
        newClass()
        .extendClass(PARENT[1], "B_fluidFurnaceRecipeFactory")
        .implement(INTF_BLK_corrosionAcceptor[1])
        .implement(INTF_BLK_fluidHeatAcceptor[1])
        .initTemplate()
        .setParent("GenericCrafter.GenericCrafterBuild")
        .setParam({})
        .setMethod({


            updateTile: function() {

            }
            .setProp({
                noSuper: true,
            }),


        }),


    ];
