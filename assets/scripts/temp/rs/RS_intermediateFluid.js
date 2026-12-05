/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<Liquid, RS_intermediateFluid>} RSIntermediateFluid
     */


    const PARENT = require("lovec/temp/rs/RS_baseFluid");


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {RSIntermediateFluid} liq
     * @return {void}
     */
    function comp_init(liq) {
        // noinspection JSValidateTypes
        liq.delegee.intmdParent = MDL_content.getCt(liq.delegee.intmdParent, ContentGetModes.RS);
        liq.delegee.extraIntmdParents.inSituMap(nameRs => MDL_content.getCt(nameRs, ContentGetModes.RS));

        liq.self.ex_generateIntmdName();

        if(liq.delegee.intmdParent != null) {
            liq.delegee.floatOnWater = liq.delegee.intmdParent.floatOnWater;
        };
    };


    /**
     * @private
     * @param {RSIntermediateFluid} liq
     * @param {Stats} stats
     * @return {void}
     */
    function comp_setStats(liq, stats) {
        stats.add(fetchStat("lovec", "rs-isintermediate"), true);
        if(liq.delegee.intmdParent != null) {
            stats.add(fetchStat("lovec", "rs0int-parent"), newStatValue(tb => {
                tb.row();
                MDL_table.setCtRow(tb, liq.delegee.intmdParent);
            }));
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    /**
     * Fluids as intermediates.
     * @class RS_intermediateFluid
     * @extends RS_baseFluid
     */
    module.exports = newClass()
    .extendClass(PARENT, "RS_intermediateFluid")
    .initTemplate()
    .setParent("Liquid")
    .setTags("ct-intmd")
    .setParam({


        /**
         * `PARAM`: See {@link RS_intermediateItem#intmdParent}.
         * @override
         * @memberof RS_intermediateFluid
         * @instance
         * @type {ResourceGn}
         * @default null
         */
        intmdParent: null,
        /**
         * `PARAM`: See {@link RS_intermediateItem#extraIntmdParents}.
         * @override
         * @memberof RS_intermediateFluid
         * @instance
         * @type {TDynamic<Array<string>>}
         * @default []
         */
        extraIntmdParents: tprov(() => []),
        /**
         * `PARAM`: See {@link RS_intermediateItem#useParentReg}.
         * @override
         * @memberof RS_intermediateFluid
         * @instance
         * @type {boolean}
         * @default true
         */
        useParentReg: true,
        /**
         * `PARAM`: See {@link RS_intermediateItem#recolorRegStr}.
         * @override
         * @memberof RS_intermediateFluid
         * @instance
         * @type {String|null}
         * @default null
         */
        recolorRegStr: null,
        /**
         * `PARAM`: See {@link RS_intermediateItem#skipRecipeAssign}.
         * @memberof RS_intermediateFluid
         * @instance
         * @type {boolean}
         * @default false
         */
        skipRecipeAssign: false,


        /* <------------------------------ internal ------------------------------> */


        /**
         * `INTERNAL`: Follows parent.
         * <br> `REALIZED`
         * @override
         * @memberof RS_intermediateFluid
         * @instance
         * @type {boolean}
         */
        floatOnWater: false,


        /* <------------------------------ vanilla ------------------------------> */


        databaseTag: "lovec-intermediate",


    })
    .setMethod({


        init: function() {
            comp_init(this);
        },


        setStats: function(stats) {
            comp_setStats(this, getCtStats(this, stats));
        },


    });
