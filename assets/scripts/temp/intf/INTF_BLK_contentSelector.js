/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_contentSelector>} INTFBLKContentSelector
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_contentSelector>} INTFBContentSelector
     * @prop {INTFBLKContentSelector} block
     */


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBLKContentSelector} blk
     * @return {void}
     */
    function comp_init(blk) {
        MDL_event.onLoadPost(() => {
            blk.delegee.selectionQueue.pushAll(blk.self.ex_findSelectionTargets());
        });

        blk.configurable = true;
        blk.saveConfig = true;
        blk.clearOnDoubleTap = true;

        blk.config(Item, (b, item) => {
            if(!blk.delegee.selectionQueue.includes(item)) return;
            b.delegee.ctTarget = item;
            b.self.ex_onSelectorUpdate();
        });
        blk.config(Liquid, (b, liq) => {
            if(!blk.delegee.selectionQueue.includes(liq)) return;
            b.delegee.ctTarget = liq;
            b.self.ex_onSelectorUpdate();
        });
        blk.config(Block, (b, oblk) => {
            if(!blk.delegee.selectionQueue.includes(oblk)) return;
            b.delegee.ctTarget = oblk;
            b.self.ex_onSelectorUpdate();
        });
        blk.config(UnitType, (b, utp) => {
            if(!blk.delegee.selectionQueue.includes(utp)) return;
            b.delegee.ctTarget = utp;
            b.self.ex_onSelectorUpdate();
        });
        blk.config(JAVA.string, (b, nameCt) => {
            let ct = MDL_content.getCt(nameCt, null, true);
            if(!blk.delegee.selectionQueue.includes(ct)) return;
            b.delegee.ctTarget = ct;
            b.self.ex_onSelectorUpdate();
        });

        blk.configClear(b => {
            b.delegee.ctTarget = null;
            b.self.ex_onSelectorUpdate();
        });
    };


    /**
     * @private
     * @param {INTFBContentSelector} b
     * @param {Table} tb
     * @return {void}
     */
    function comp_buildConfiguration(b, tb) {
        b.self.ex_buildSelector(tb);
    };


    /**
     * @private
     * @param {INTFBContentSelector} b
     * @param {Table} tb
     * @return {void}
     */
    function comp_ex_buildSelector(b, tb) {
        MDL_table.setCtSelect(
            tb, b.block, b.block.delegee.selectionQueue,
            () => b.delegee.ctTarget, val => b.configure(val == null ? null : val.name),
            null,
            {rowAmt: b.block.selectionRows, colAmt: b.block.selectionColumns, closeSelect: false},
        );
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * Handles content selection.
         * @class INTF_BLK_contentSelector
         */
        new CLS_interface("INTF_BLK_contentSelector", {


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Cached content selection targets.
                     * @memberof INTF_BLK_contentSelector
                     * @instance
                     * @type {TDynamic<Array<UnlockableContent>>}
                     */
                    selectionQueue: tprov(() => []),


                };
            },


            init: function() {
                comp_init(this);
            },


            /**
             * Finds contents that can be selected for this block.
             * @memberof INTF_BLK_contentSelector
             * @instance
             * @func
             * @return {Array<UnlockableContent>}
             */
            ex_findSelectionTargets: function() {
                return GLB_varGen.allItems;
            }
            .setProp({
                noSuper: true,
            }),


        }),


        /**
         * @class INTF_B_contentSelector
         */
        new CLS_interface("INTF_B_contentSelector", {


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Selected content.
                     * @memberof INTF_B_contentSelector
                     * @instance
                     * @type {UnlockableContent|null}
                     */
                    ctTarget: null,


                };
            },


            buildConfiguration: function(tb) {
                comp_buildConfiguration(this, tb);
            }
            .setProp({
                noSuper: true,
            }),


            config: function() {
                return this.delegee.ctTarget == null ? "null" : this.delegee.ctTarget.name;
            }
            .setProp({
                noSuper: true,
                override: true,
            }),


            /**
             * @memberof INTF_B_contentSelector
             * @instance
             * @func
             * @param {Table} tb
             * @return {void}
             */
            ex_buildSelector: function(tb) {
                comp_ex_buildSelector(this, tb);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Called when something is selected.
             * @memberof INTF_B_contentSelector
             * @instance
             * @func
             * @return {void}
             */
            ex_onSelectorUpdate: function() {
                if(!Vars.headless && this.block.drawCached) this.recache();
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Call this method to draw icon of selected content.
             * @memberof INTF_B_contentSelector
             * @instance
             * @func
             * @return {void}
             */
            ex_drawSelected: function() {
                SLCDraw.contentIcon(this.x, this.y, this.delegee.ctTarget, this.block.size, 0.75);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * `REALIZED`
             * @override
             * @memberof INTF_B_contentSelector
             * @instance
             * @func
             * @return {TextureRegion|null}
             */
            ex_getRcIcon: function() {
                return this.delegee.ctTarget == null ?
                    null :
                    this.delegee.ctTarget.uiIcon;
            }
            .setProp({
                noSuper: true,
                override: true,
            }),


            /**
             * @memberof INTF_B_contentSelector
             * @instance
             * @param {Writes|Reads} wr0rd
             * @return {void}
             */
            ex_processData: function(wr0rd) {
                processData(
                    wr0rd,
                    wr => {
                        MDL_io.ct(wr, this.delegee.ctTarget);
                    },
                    rd => {
                        this.delegee.ctTarget = MDL_io.ct(rd);
                    },
                );
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


        }),


    ];
