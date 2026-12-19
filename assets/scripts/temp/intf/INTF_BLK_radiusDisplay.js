/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_radiusDisplay>} INTFBLKRadiusDisplay
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_radiusDisplay>} INTFBRadiusDisplay
     * @prop {INTFBLKRadiusDisplay} block
     */


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBLKRadiusDisplay} blk
     * @param {number} tx
     * @param {number} ty
     * @param {number} rot
     * @param {boolean} valid
     * @return {void}
     */
    function comp_drawPlace(blk, tx, ty, rot, valid) {
        blk.delegee.useP3dRange ?
            SLCDrawP3d.cylinderFade(tx.toFCoord(blk.size), ty.toFCoord(blk.size), 1.0, blk.delegee.blkRad, blk.self.ex_getBlkRadColor(valid)) :
            SLCDrawf.circlePlace(blk, tx, ty, blk.delegee.blkRad, true, blk.self.ex_getBlkRadColor(valid));
    };


    /**
     * @private
     * @param {INTFBRadiusDisplay} b
     * @return {void}
     */
    function comp_draw(b) {
        if(!b.isPayload() && SLCCheck.checkPosHoveredRect(b.x, b.y, 0, b.block.size)) {
            processZ(GLB_var.layer.p3dRange);
            SLCDrawP3d.cylinderFade(b.x, b.y, 1.0, b.block.delegee.blkRad, b.block.self.ex_getBlkRadColor(true));
            processZ();
        };
    };


    /**
     * @private
     * @param {INTFBRadiusDisplay} b
     * @return {void}
     */
    function comp_drawSelect(b) {
        SLCDrawf.circleSelect(b, b.block.delegee.blkRad, true, b.block.self.ex_getBlkRadColor(true));
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Handles circular range display.
         * No stat is added.
         * @class INTF_BLK_radiusDisplay
         */
        new CLS_interface("INTF_BLK_radiusDisplay", {


            __paramObjM__: function() {
                return {


                    /**
                     * `PARAM`: Range (in world units) to show.
                     * @memberof INTF_BLK_radiusDisplay
                     * @instance
                     * @type {number}
                     * @default 40.0
                     */
                    blkRad: 40.0,
                    /**
                     * `PARAM`: Whether to draw pseudo-3D range instead of vanilla dashed circle.
                     * @memberof INTF_BLK_radiusDisplay
                     * @instance
                     * @param {boolean}
                     * @default true
                     */
                    useP3dRange: true,


                };
            },


            drawPlace: function(tx, ty, rot, valid) {
                comp_drawPlace(this, tx, ty, rot, valid);
            },


            /**
             * `LATER`
             * @memberof INTF_BLK_radiusDisplay
             * @instance
             * @func
             * @param {boolean} valid
             * @return {Color}
             */
            ex_getBlkRadColor: function(valid) {
                return valid ? GLB_color.accent : GLB_color.remove;
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


        }),


        /**
         * @class INTF_B_radiusDisplay
         */
        new CLS_interface("INTF_B_radiusDisplay", {


            draw: function() {
                comp_draw(this);
            }
            .setProp({
                skipCondition: function(obj) {
                    return obj.typeData != null && !obj.typeData.delegee.useP3dRange;
                },
            }),


            drawSelect: function() {
                comp_drawSelect(this);
            }
            .setProp({
                skipCondition: function(obj) {
                    return obj.typeData != null && obj.typeData.delegee.useP3dRange;
                },
            }),


        }),


    ];
