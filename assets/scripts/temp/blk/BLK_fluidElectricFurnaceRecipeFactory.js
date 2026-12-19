/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<GenericCrafter, BLK_fluidElectricFurnaceRecipeFactory>} BLKFluidElectricFurnaceRecipeFactory
     */


    /**
     * @typedef {TemplateInstance<GenericCrafter.GenericCrafterBuild, B_fluidElectricFurnaceRecipeFactory>} BFluidElectricFurnaceRecipeFactory
     * @prop {BLKFluidElectricFurnaceRecipeFactory} block
     */


    const PARENT = require("lovec/temp/blk/BLK_electricFurnaceRecipeFactory");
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
         * {@link BLK_electricFurnaceRecipeFactory} with fluid block mechanics.
         * @class BLK_fluidElectricFurnaceRecipeFactory
         * @extends BLK_electricFurnaceRecipeFactory
         * @extends INTF_BLK_corrosionAcceptor
         * @extends INTF_BLK_fluidHeatAcceptor
         */
        newClass()
        .extendClass(PARENT[0], "BLK_fluidElectricFurnaceRecipeFactory")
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
             * @memberof BLK_fluidElectricFurnaceRecipeFactory
             * @instance
             * @type {boolean}
             */
            corForAllLiqs: true,


        })
        .setMethod({}),


        /**
         * @class B_fluidElectricFurnaceRecipeFactory
         * @extends B_electricFurnaceRecipeFactory
         * @extends INTF_B_corrosionAcceptor
         * @extends INTF_B_fluidHeatAcceptor
         */
        newClass()
        .extendClass(PARENT[1], "B_fluidElectricFurnaceRecipeFactory")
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
