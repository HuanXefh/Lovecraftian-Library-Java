/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<Wall, BLK_transmissionRodJunction>} BLKTransmissionRodJunction
     */


    /**
     * @typedef {TemplateInstance<Wall.WallBuild, B_transmissionRodJunction>} BTransmissionRodJunction
     * @prop {BLKTransmissionRodJunction} block
     */


    const PARENT = require("lovec/temp/blk/BLK_baseTorqueBlock");


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {BLKTransmissionRodJunction} blk
     * @return {void}
     */
    function comp_init(blk) {
        blk.group = BlockGroup.none;
        blk.priority = TargetPriority.transport;

        if(blk.delegee.rodTarget != null) {
            // noinspection JSValidateTypes
            blk.delegee.rodTarget = MDL_content.getCt(blk.delegee.rodTarget, ContentGetModes.BLK);
            if(!MDL_cond.isTransmissionRod(blk.delegee.rodTarget)) throw new Error("Target is not a rod: " + blk.delegee.rodTarget);
        };
    };


    /**
     * @private
     * @param {BLKTransmissionRodJunction} blk
     * @return {void}
     */
    function comp_setBars(blk) {
        blk.removeBar("lovec-rpm");
        blk.removeBar("lovec-tor");
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Junction for {@link BLK_transmissionRod}.
         * <br> `SINGLESIZE`
         * @class BLK_transmissionRodJunction
         * @extends BLK_baseTorqueBlock
         */
        newClass()
        .extendClass(PARENT[0], "BLK_transmissionRodJunction")
        .initTemplate()
        .setParent("Wall")
        .setTags("blk-non-wall", "blk-tor-rod-junc")
        .setParam({


            /**
             * `PARAM`: Rod that this junction can connect with. Null for any rod.
             * @memberof BLK_transmissionRodJunction
             * @instance
             * @type {string|BLKTransmissionRod|null}
             * @default null
             */
            rodTarget: null,


            /* <------------------------------ internal ------------------------------> */


            /**
             * `INTERNAL`
             * <br> `REALIZED`
             * @override
             * @memberof BLK_transmissionRodJunction
             * @instance
             * @type {boolean}
             */
            skipTorFetch: true,
            /**
             * `INTERNAL`
             * <br> `REALIZED`
             * @override
             * @memberof BLK_transmissionRodJunction
             * @instance
             * @type {boolean}
             */
            skipTorSupply: true,


        })
        .setMethod({


            init: function() {
                comp_init(this);
            },


            setBars: function() {
                comp_setBars(this);
            },


            /**
             * `REALIZED`
             * @override
             * @memberof BLK_transmissionRodJunction
             * @instance
             * @func
             * @return {boolean}
             */
            ex_isSingleSized: function() {
                return true;
            }
            .setProp({
                noSuper: true,
                override: true,
            }),


        }),


        /**
         * @class B_transmissionRodJunction
         * @extends B_baseTorqueBlock
         */
        newClass()
        .extendClass(PARENT[1], "B_transmissionRodJunction")
        .initTemplate()
        .setParent("Wall.WallBuild")
        .setParam({})
        .setMethod({


            /**
             * Gets target rod building to transfer torque to.
             * @memberof B_transmissionRodJunction
             * @instance
             * @func
             * @param {Building} b_f
             * @return {BTransmissionRod|null}
             */
            ex_getTargetRod: function(b_f) {
                if(b_f == null || (this.block.delegee.rodTarget != null && b_f.block !== this.block.delegee.rodTarget)) return null;
                let b_t = this.nearby(b_f.relativeTo(this));
                return b_t == null || b_t.team !== this.team ?
                    null :
                    b_t;
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


        }),


    ];
