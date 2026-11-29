/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<Floor, ENV_materialFloor>} ENVMaterialFloor
     */


    const PARENT = require("lovec/temp/env/ENV_baseFloor");


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {ENVMaterialFloor} blk
     * @return {void}
     */
    function comp_init(blk) {
        if(blk.delegee.matGrp === "SPEC: use parent") {
            blk.delegee.matGrp = tryJsProp(blk.parent, "matGrp", "none");
        };

        if(blk.delegee.setupVanillaProp) {
            if(!Vars.headless && blk.delegee.matGrp !== "none" && blk.walkSound === Sounds.unset) {
                blk.walkSound = fetchSound("se-step-" + blk.delegee.matGrp);
            };
            blk.walkSoundVolume = blk.delegee.defStepVol;
            blk.walkSoundPitchMin = blk.delegee.defStepPitchMin;
            blk.walkSoundPitchMax = blk.delegee.defStepPitchMax;
            if(blk.status !== StatusEffects.none) {
                blk.statusDuration = blk.delegee.defStaDur;
            };
            if(blk.speedMultiplier.fEqual(1.0)) {
                blk.speedMultiplier = DB_env.db["grpParam"]["floor"]["speed"].read(blk.delegee.matGrp, 1.0);
            };
        };
        // noinspection JSValidateTypes
        DB_env.db["grpParam"]["floor"]["extraSetter"].read(blk.delegee.matGrp, Function.air)(blk, blk.delegee.setupVanillaProp);

        // Get random overlay regions by tags
        let randRegs = [];
        blk.delegee.randRegs.forEachFast(tag => {
            randRegs.pushNonNull((
                Vars.headless ?
                    Function.air :
                    DB_env.db["map"]["randRegTag"].read(tag, Function.air)
            )());
        }, true);
        blk.delegee.randRegs = randRegs;
    };


    /**
     * @private
     * @param {ENVMaterialFloor} blk
     * @param {Floor} t
     * @return {void}
     */
    function comp_drawBase(blk, t) {
        if(t.overlay() !== Blocks.air) return;
        blk.delegee.randOvDrawnMap.clear();
        let
            i = 0,
            iCap = blk.delegee.randRegs.iCap();
        while(i < iCap) {
            if(!blk.delegee.randOvDrawnMap.get(t, false) && SLCDrawf.randomOverlay(t, blk.delegee.randRegs[i], blk.delegee.randRegDenoms[i], blk.delegee.randRegOffs[0], blk.delegee.randRegOffs[1])) {
                blk.delegee.randOvDrawnMap.put(t, true);
            };
            i++;
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    /**
     * Parent of all floors with a specific material.
     * Random overlay is supported.
     * Unlike {@link ENV_liquidMaterialFloor} there's no name generation, it's intended to avoid bugs.
     * @class ENV_materialFloor
     * @extends ENV_baseFloor
     */
    module.exports = newClass()
    .extendClass(PARENT, "ENV_materialFloor")
    .initTemplate()
    .setParent("Floor")
    .setTags("env-mat-flr")
    .setParam({


        /**
         * `PARAM`: Material of the floor. Affects step sound ("se-step-xxx") and terrain type.
         * @memberof ENV_materialFloor
         * @instance
         * @type {string}
         * @default "none"
         */
        matGrp: "none",
        /**
         * `PARAM`: A list of random overlay tags, will be replaced with texture regions on INIT. See {@link DB_env.db.map.randRegTag}.
         * @memberof ENV_materialFloor
         * @instance
         * @type {TDynamic<Array<string>|D2Array<TextureRegion>>}
         * @default []
         */
        randRegs: tprov(() => []),
        /**
         * `PARAM`: Larger value leads to fewer overlays drawn.
         * @memberof ENV_materialFloor
         * @instance
         * @type {TDynamic<Array<number>>}
         * @default [80]
         */
        randRegDenoms: tprov(() => [80]),
        /**
         * `PARAM`: Random overlay offsets as a 2-tuple.
         * @memberof ENV_materialFloor
         * @instance
         * @type {TDynamic<Tup2<number, number>>}
         * @default [0, 0]
         */
        randRegOffs: tprov(() => [0, 0]),


        /* <------------------------------ internal ------------------------------> */


        /**
         * `INTERNAL`: Whether random overlay is already drawn. Used to avoid multiple overlay drawn in one tile.
         * @memberof ENV_materialFloor
         * @instance
         * @type {TDynamic<ObjectMap<Tile, boolean>>}
         */
        randOvDrawnMap: tprov(() => new ObjectMap()),
        /**
         * `INTERNAL`: Default status duration.
         * @memberof ENV_materialFloor
         * @instance
         * @type {number}
         */
        defStaDur: 40.0,
        /**
         * `INTERNAL`: Default walk sound volume.
         * @memberof ENV_materialFloor
         * @instance
         * @type {number}
         */
        defStepVol: 0.25,
        /**
         * `INTERNAL`: Default walk sound min pitch.
         * @memberof ENV_materialFloor
         * @instance
         * @type {number}
         */
        defStepPitchMin: 0.8,
        /**
         * `INTERNAL`: Default walk sound max pitch.
         * @memberof ENV_materialFloor
         * @instance
         * @type {number}
         */
        defStepPitchMax: 1.1,


        /* <------------------------------ vanilla ------------------------------> */


        walkSound: Sounds.unset,


    })
    .setMethod({


        init: function() {
            comp_init(this);
        },


        drawBase: function(t) {
            comp_drawBase(this, t);
        },


    });
