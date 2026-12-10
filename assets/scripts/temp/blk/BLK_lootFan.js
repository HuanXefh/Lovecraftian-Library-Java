/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<GenericCrafter, BLK_lootFan>} BLKLootFan
     */


    /**
     * @typedef {TemplateInstance<GenericCrafter.GenericCrafterBuild, B_lootFan>} BLootFan
     * @prop {BLKLootFan} block
     */


    const PARENT = require("lovec/temp/blk/BLK_baseLootBlock");


    /* <------------------------------ auxiliary ------------------------------> */


    /**
     * @private
     * @type {number}
     */
    let tmpBlowPow = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpOffX = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpOffY = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpTargetX = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpTargetY = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpDst = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpSpread = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpW = 0.0;
    /**
     * @private
     * @type {number}
     */
    let tmpH = 0.0;


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {BLKLootHopper} blk
     * @return {void}
     */
    function comp_init(blk) {
        blk.rotate = true;
        blk.canOverdrive = false;
    };


    /**
     * @private
     * @param {BLKLootFan} blk
     * @param {Stats} stats
     * @return {void}
     */
    function comp_setStats(blk, stats) {
        stats.add(Stat.range, blk.delegee.blowR, StatUnit.blocks);
    };


    /**
     * @private
     * @param {BLKLootFan} blk
     * @param {number} tx
     * @param {number} ty
     * @param {number} rot
     * @param {boolean} valid
     * @return {void}
     */
    function comp_drawPlace(blk, tx, ty, rot, valid) {
        SLCDrawf.rangeLines(tx.toFCoord(blk.size), ty.toFCoord(blk.size), blk.size, blk.delegee.blowR, rot, valid ? GLB_color.accent : GLB_color.remove);
    };


    /**
     * @private
     * @param {BLootFan} b
     * @return {void}
     */
    function comp_updateTile(b) {
        if(GLB_timer.secQuarter) {
            b.self.ex_updateLootQueue();
        };
        if(b.delegee.lootQueue.length > 0) {
            tmpBlowPow = b.block.delegee.blowPow * b.edelta() / 60.0;
            tmpOffX = Geometry.d4x[b.rotation] * tmpBlowPow;
            tmpOffY = Geometry.d4y[b.rotation] * tmpBlowPow;
            b.delegee.lootQueue.forEachFast(loot => {
                if(!loot.isAdded()) return;
                tmpTargetX = loot.x + tmpOffX;
                tmpTargetY = loot.y + tmpOffY;
                if(!EntityCollisions.legsSolid(tmpTargetX.toIntCoord(), tmpTargetY.toIntCoord())) {
                    loot.x = tmpTargetX;
                    loot.y = tmpTargetY;
                };
            }, true);
        };
        if(GLB_timer.windLine && b.efficiency > 0.0 && b.warmup > 0.0) {
            tmpDst = b.block.size * 0.5 * Vars.tilesize;
            tmpSpread = tmpDst * 0.8;
            switch(b.rotation) {
                case 0 :
                    tmpOffX = tmpDst;
                    tmpOffY = Mathf.range(tmpSpread);
                    break;
                case 1 :
                    tmpOffX = Mathf.range(tmpSpread);
                    tmpOffY = tmpDst;
                    break;
                case 2 :
                    tmpOffX = -tmpDst;
                    tmpOffY = Mathf.range(tmpSpread);
                    break;
                case 3 :
                    tmpOffX = Mathf.range(tmpSpread);
                    tmpOffY = -tmpDst;
                    break;
            };
            MDL_effect.showAt(b.x + tmpOffX, b.y + tmpOffY, SLCFx.windLine, b.rotation * 90.0, null, [b.block.delegee.blowR * Vars.tilesize, b.block.delegee.windLen, 40.0 / b.block.delegee.windScl / b.efficiency]);
        };
    };


    /**
     * @private
     * @param {BLootFan} b
     * @return {void}
     */
    function comp_ex_updateLootQueue(b) {
        b.delegee.lootQueue.clear();
        tmpDst = (b.block.delegee.blowR + b.block.size) / 2.0 * Vars.tilesize;
        tmpOffX = Geometry.d4x[b.rotation] * tmpDst;
        tmpOffY = Geometry.d4y[b.rotation] * tmpDst;
        tmpW = (b.rotation % 2 !== 0 ? b.block.size : b.block.delegee.blowR) * Vars.tilesize;
        tmpH = (b.rotation % 2 === 0 ? b.block.size : b.block.delegee.blowR) * Vars.tilesize;
        GLB_var.unitEntities.intersect(
            b.x + tmpOffX - tmpW * 0.5,
            b.y + tmpOffY - tmpH * 0.5,
            tmpW,
            tmpH,
            cons(loot => {
                if(!MDL_cond.isLoot(loot)) return;
                b.delegee.lootQueue.push(loot);
            }),
        );
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Blows away loot units on the facing side.
         * @todo Unfinished: range indicator.
         * @class BLK_lootFan
         * @extends BLK_baseLootBlock
         */
        newClass()
        .extendClass(PARENT[0], "BLK_lootFan")
        .initTemplate()
        .setParent("GenericCrafter")
        .setTags("blk-non-fac")
        .setParam({


            /**
             * `PARAM`: Maximum range of this fan.
             * @memberof BLK_lootFan
             * @instance
             * @type {number}
             * @default 5
             */
            blowR: 5,
            /**
             * `PARAM`: Blow power of this fan.
             * @memberof BLK_lootFan
             * @instance
             * @type {number}
             * @default 4.0
             */
            blowPow: 8.0,
            /**
             * `PARAM`: Length of wind effect lines.
             * @memberof BLK_lootFan
             * @instance
             * @type {number}
             * @default 6.0
             */
            windLen: 6.0,
            /**
             * `PARAM`: Scaling of wind effect speed.
             * @memberof BLK_lootFan
             * @instance
             * @type {number}
             * @default 1.0
             */
            windScl: 1.0,


            /* <------------------------------ vanilla ------------------------------> */


            ignoreLineRotation: true,


        })
        .setMethod({


            init: function() {
                comp_init(this);
            },


            setStats: function(stats) {
                comp_setStats(this, getCtStats(this, stats));
            },


            drawPlace: function(tx, ty, rot, valid) {
                comp_drawPlace(this, tx, ty, rot, valid);
            },


        }),


        /**
         * @class B_lootFan
         * @extends B_baseLootBlock
         */
        newClass()
        .extendClass(PARENT[1], "B_lootFan")
        .initTemplate()
        .setParent("GenericCrafter.GenericCrafterBuild")
        .setParam({})
        .setMethod({


            updateTile: function() {
                comp_updateTile(this);
            },


            /**
             * `REALIZED`
             * @override
             * @memberof B_lootFan
             * @instance
             * @func
             * @return {void}
             */
            ex_updateLootQueue: function() {
                comp_ex_updateLootQueue(this);
            }
            .setProp({
                noSuper: true,
                override: true,
            }),


        }),


    ];
