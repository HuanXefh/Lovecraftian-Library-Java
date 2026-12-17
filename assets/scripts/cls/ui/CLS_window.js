/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /**
     * Container of a special table that can be dragged.
     * @class
     * @param {string} title
     * @param {CFunction<Table>} tableM
     */
    const CLS_window = newClass().initClass();


    /** @private */
    CLS_window.prototype.init = function(title, tableM) {


        /** @type {string} */
        this.title = title.plain();
        /** @type {CFunction<Table>} */
        this.tableM = tableM;


        this.initParam();


        /** @type {Table} */
        this.root = CLS_window.getRootTable(this);
        /** @type {Table|null} */
        this.base = null;
        /** @type {Array<Action>|null} */
        this.acts = [Actions.translateBy(0.0, -50.0, 0.0), Actions.parallel(Actions.fadeIn(0.15), Actions.translateBy(0.0, 50.0, 0.15))];


    };


    /** @type {Array<CLS_window>} */
    const allWins = [];
    /** @type {Array<CLS_window>} */
    const selectedWins = [];
    /** @type {Object<string, Button.ButtonStyle>} */
    const btnStyles = {};


    MDL_event.onLoad(() => {
        btnStyles.setProp({
            /**
             * @type {Button.ButtonStyle}
             * @memberOf btnStyles
             */
            close: extend(TextButton.TextButtonStyle, {
                font: Fonts.outline,
                fontColor: GLB_color.remove,
                downFontColor: GLB_color.remove,
                overFontColor: Color.white,
            }),
            /**
             * @type {Button.ButtonStyle}
             * @memberOf btnStyles
             */
            minimize: extend(TextButton.TextButtonStyle, {
                font: Fonts.outline,
                fontColor: GLB_color.heal,
                downFontColor: GLB_color.heal,
                overFontColor: Color.white,
            }),
            /**
             * @type {Button.ButtonStyle}
             * @memberOf btnStyles
             */
            restore: extend(TextButton.TextButtonStyle, {
                font: Fonts.outline,
                fontColor: GLB_color.accent,
                downFontColor: GLB_color.accent,
                overFontColor: Color.white,
            }),
            /**
             * @type {Button.ButtonStyle}
             * @memberOf btnStyles
             */
            help: extend(TextButton.TextButtonStyle, {
                font: Fonts.outline,
                fontColor: GLB_color.techBlue,
                downFontColor: GLB_color.techBlue,
                overFontColor: Color.white,
            }),
        });
    });


    let mouseMoveX = 0.0, mouseMoveY = 0.0, mouseMoveStartX = 0.0, mouseMoveStartY = 0.0;
    MDL_event.onDrag((dx, dy, x_f, y_f) => {
        mouseMoveX = dx;
        mouseMoveY = dy;
        mouseMoveStartX = x_f;
        mouseMoveStartY = y_f;
    });


    /**
     * Marks a window as selected.
     * @param {CLS_window} win
     * @return {void}
     */
    function selectWin(win) {
        if(!Core.input.keyDown(KeyCode.controlLeft) && !Core.input.keyDown(KeyCode.controlRight)) {
            selectedWins.clear();
        };

        selectedWins.pushUnique(win);
        Core.scene.root.getChildren().remove(win.root);
        Core.scene.root.getChildren().add(win.root);
    };


/*
  ================================================================================
  Section: Definition (Static)
  ================================================================================
*/


    /* <------------------------------ util ------------------------------> */


    /**
     * Gets all shown windows.
     * @return {Array<CLS_window>}
     */
    CLS_window.getAllWins = function() {
        return allWins;
    };


    /**
     * Gets a new root table for some window.
     * @param {CLS_window} win
     * @return {Table}
     */
    CLS_window.getRootTable = function(win) {
        let tb = new Table().top();
        tb.update(() => {
            if(Core.input.shift()) {
                if(Core.input.keyDown(KeyCode.x)) selectedWins.forEachFast(win => win.close(), true);
                if(Core.input.keyDown(KeyCode.s)) selectedWins.forEachCond(win => !win.isHidden, win => win.minimize(), true);
                if(Core.input.keyDown(KeyCode.a)) selectedWins.forEachCond(win => win.isHidden, win => win.minimize(), true);
            };
            if(win.isDragged) {
                selectedWins.forEachFast(win => {
                    win.root.translation.x += mouseMoveX;
                    win.root.translation.y += mouseMoveY;
                }, true);
            };
        });
        tb.tapped(() => {
            selectWin(win);
            if(Core.app.isMobile() || Core.input.keyDown(KeyCode.shiftLeft) || Core.input.keyDown(KeyCode.shiftRight)) {
                win.isDragged = true;
            };
        });
        tb.released(() => win.isDragged = false);
        tb.addCaptureListener(extend(InputListener, {
            touchDown(inputEv, x, y, pointer, key) {
                if(key !== KeyCode.mouseLeft || (!Core.input.keyDown(KeyCode.shiftLeft) && !Core.input.keyDown(KeyCode.shiftRight))) return false;
                selectWin(win);
                win.isDragged = true;
                inputEv.stop();
                return true;
            },
            touchUp(inputEv, x, y, pointer, key) {
                win.isDragged = false;
            },
        }));
        tb.visibility = () => Vars.ui.hudfrag.shown && GLB_param.SHOULD_SHOW_WINDOW;
        return tb;
    };


    /**
     * Gets a new base table for some window.
     * @param {CLS_window} win
     * @return {Table}
     */
    CLS_window.getBaseTable = function(win) {
        return new Table(Tex.whiteui);
    };


/*
  ================================================================================
  Section: Definition (Instance)
  ================================================================================
*/


    /* <------------------------------ property ------------------------------> */


    /**
     * Sets colors used for this window.
     * @param {Color|unset} [titleColor]
     * @param {Color|unset} [contColor]
     * @return {this}
     */
    CLS_window.prototype.setColor = function(titleColor, contColor) {
        if(titleColor != null) this.titleColor = titleColor;
        if(contColor != null) this.contColor = contColor;
        return this;
    };


    /**
     * Sets range for window width and height.
     * @param {number|unset} [minW]
     * @param {number|unset} [maxW]
     * @param {number|unset} [minH]
     * @param {number|unset} [maxH]
     * @return {this}
     */
    CLS_window.prototype.setSizeRange = function(minW, maxW, minH, maxH) {
        if(minW != null) this.minW = minW;
        if(maxW != null) this.maxW = maxW;
        if(minH != null) this.minH = minH;
        if(maxH != null) this.maxH = maxH;
        return this;
    };


    /**
     * Sets actions for this window when added to scene.
     * @param {Array<Action>|unset} [acts]
     * @return {this}
     */
    CLS_window.prototype.setAction = function(acts) {
        if(acts != null) this.acts = acts;
        return this;
    };


    /* <------------------------------ util ------------------------------> */


    /**
     * Initializes some parameters of this window.
     * @return {this}
     * @lovecPropGen
     */
    CLS_window.prototype.initParam = function() {
        /** @type {boolean} */
        this.added = false;
        /** @type {boolean} */
        this.isHidden = false;
        /** @type {boolean} */
        this.isDragged = false;
        /** @type {number} */
        this.prefW = 0.0;
        /** @type {number} */
        this.prefH = 0.0;
        /** @type {number} */
        this.prefWCont = 0.0;
        /** @type {number} */
        this.prefHCont = 0.0;

        /** @type {number} */
        this.minW = 320.0;
        /** @type {number} */
        this.maxW = 840.0;
        /** @type {number} */
        this.minH = 40.0;
        /** @type {number} */
        this.maxH = 420.0;
        /** @type {Color} */
        this.titleColor = Color.darkGray;
        /** @type {Color} */
        this.contColor = GLB_color.darkestGray;

        return this;
    };


    /**
     * Rebuilds the entire window.
     * @return {void}
     */
    CLS_window.prototype.rebuild = function thisFun() {
        let root = this.root;
        root.clearChildren();
        let base = CLS_window.getBaseTable(this);
        this.base = base;
        root.add(base).top().growX();

        base.update(() => {
            base.setColor(selectedWins.includes(this) ? GLB_color.accent : Color.white);
        });
        base.top();

        // Row 1
        (3).each(() => thisFun.addPlaceholder(base));
        base.row();
        // Row 2 (contents)
        thisFun.addPlaceholder(base);
        base.table(Styles.none, tb => {
            // `TABLE`: title
            let titleCell = tb.table(Tex.whiteui, tb1 => {
                tb1.left().setColor(this.titleColor);
                tb1.tapped(() => {
                    selectWin(this);
                    this.isDragged = true;
                });
                tb1.released(() => this.isDragged = false);
                // `TABLE`: title base
                tb1.table(Styles.none, tb2 => {
                    tb2.left();
                    MDL_table.margin(tb2, 0.25);
                    let funBtnSize = 8.0;
                    // Close
                    tb2.table(Styles.none, tb3 => {}).width(funBtnSize);
                    tb2.button("X", btnStyles.close, () => selectedWins.forEachFast(win => win.close(), true)).size(funBtnSize).padRight(4.0).tooltip(MDL_bundle.getTerm("lovec", "win-close"), true);
                    // Minimize & restore
                    tb2.table(Styles.none, tb3 => {}).width(funBtnSize);
                    tb2.button(this.isHidden ? "L" : "S", btnStyles[this.isHidden ? "restore" : "minimize"], () => selectedWins.forEachFast(win => win.minimize(), true)).size(funBtnSize).padRight(4.0).tooltip(MDL_bundle.getTerm("lovec", this.isHidden ? "win-restore" : "win-minimize"), true);
                    // Help
                    tb2.table(Styles.none, tb3 => {}).width(funBtnSize);
                    tb2.button("?", btnStyles.help, () => {}).size(funBtnSize).padRight(4.0).tooltip(MDL_bundle.getInfo("lovec", "tt-win-help"), true);
                    // Text
                    tb2.table(Styles.none, tb3 => {}).width(16.0);
                    tb2.table(Styles.none, tb3 => tb3.add(this.title));
                    tb2.table(Styles.none, tb3 => {}).width(16.0);
                });
            }).growX();
            tb.row();
            // `TABLE`: contents
            if(!this.isHidden) {
                tb.table(Tex.whiteui, tb1 => {
                    tb1.left().setColor(this.contColor);
                    MDL_table.margin(tb1);
                    let pnTb = new Table();
                    this.tableM(pnTb);
                    this.prefW = Mathf.clamp(pnTb.prefWidth, this.minW, this.maxW) / global.lovecUtil.prop.uiScale;
                    this.prefH = Mathf.clamp(pnTb.prefHeight, this.minH, this.maxH) / global.lovecUtil.prop.uiScale;
                    let pn = new ScrollPane(pnTb);
                    tb1.add(pn).width(this.prefW).height(this.prefH);
                    this.prefWCont = tb1.prefWidth / global.lovecUtil.prop.uiScale;
                    this.prefHCont = tb1.prefHeight / global.lovecUtil.prop.uiScale;
                }).grow().row();
            };
            titleCell.width(this.prefWCont);
        });
        thisFun.addPlaceholder(base);
        base.row();
        // Row 3
        (3).each(() => thisFun.addPlaceholder(base));

        if(this.isHidden) {
            root.table(Styles.none, tb1 => {}).height(this.prefHCont);
        };

        // Move the window table to center position
        root.setPosition(MDL_ui.getCenterX(), MDL_ui.getCenterY(), Align.center);
    }
    .setProp({
        /**
         * @memberof CLS_window#rebuild
         * @param {Table} tb
         * @return {void}
         */
        addPlaceholder: function(tb) {
            tb.table(Styles.none, tb1 => {}).width(2.0).height(2.0);
        },
    });


    /**
     * Adds the window to scene.
     * @param {number|unset} [x]
     * @param {number|unset} [y]
     * @return {void}
     */
    CLS_window.prototype.add = function(x, y) {
        if(Core.scene == null || this.added) return;
        if(!fetchSetting("misc-enable-window")) {
            MDL_ui.showFadeInfo("lovec", "window-disabled");
            return;
        };

        this.rebuild();
        this.root.setPosition(tryVal(x, MDL_ui.getCenterX()) - this.prefW * 0.5, tryVal(y, MDL_ui.getCenterY()) - this.prefH * 0.5, Align.center);
        this.root.toFront();
        Core.scene.add(this.root);
        this.added = true;
        if(this.acts != null) {
            MDL_ui.setActorAction(this.root, 0.0, this.acts, true);
        };
        allWins.pushUnique(this);
    };


    /**
     * Removes the window from scene.
     * @return {void}
     */
    CLS_window.prototype.close = function() {
        if(!this.added) return;

        this.root.actions(Actions.remove());
        this.added = false;
        Core.app.post(() => {
            selectedWins.remove(this);
        });
        allWins.remove(this);
    };


    /**
     * Minimizes the window, or restores it if already hidden.
     * @return {void}
     */
    CLS_window.prototype.minimize = function() {
        if(!this.added) return;

        this.isHidden = !this.isHidden;
        this.rebuild();
    };




module.exports = CLS_window;
