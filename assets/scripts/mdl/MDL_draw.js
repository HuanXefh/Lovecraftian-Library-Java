/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Methods related to draw.
     * Most draw methods are defined in {@link SLCDraw} and {@link SLCDrawf}.
     * This module is reserved for very tricky ones.
     * @module lovec/mdl/MDL_draw
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /**
     * @return {void}
     */
    const init = function() {
        invert.init();
        grayscale.init();
    };
    exports.init = init;


    /* <------------------------------ text ------------------------------> */


    /**
     * Draws test.
     * <br> This method has to be defined in JS due to path change of {@Link Font} in v9.
     * @param {number} x
     * @param {number} y
     * @param {string|unset} [str]
     * @param {Font|unset} [font]
     * @param {number|unset} [sizeScl]
     * @param {Color|unset} [color]
     * @param {number|unset} [align]
     * @param {number|unset} [offX]
     * @param {number|unset} [offY]
     * @param {number|unset} [offZ]
     * @return {void}
     */
    const text = function(
        x, y, str, font,
        sizeScl, color, align, offX, offY, offZ
    ) {
        if(str == null || String.isEmpty(str)) return;
        let zPrev = Draw.z();
        let layout = Pools.obtain(GlyphLayout, () => new GlyphLayout());
        let useInt = font.usesIntegerPositions();
        Draw.z(Layer.playerName + 0.5 + tryVal(offZ, 0.0));
        font.setUseIntegerPositions(false);
        font.getData().setScale(0.25 / Scl.scl(1.0) * tryVal(sizeScl, 1.0));
        layout.setText(tryVal(font, Fonts.def), str);
        font.setColor(tryVal(color, Color.white));
        font.draw(str, x + tryVal(offX, 0.0), y + tryVal(offY, 0.0), 0.0, tryVal(align, Align.center), false);
        Draw.reset();
        Draw.z(zPrev);
        Pools.free(layout);
        font.getData().setScale(1.0);
        font.setColor(Color.white);
        font.setUseIntegerPositions(useInt);
    };
    exports.text = text;


    /* <------------------------------ shader ------------------------------> */


    /**
     * Draws rectangle that covers the entire screen.
     * @return {void}
     */
    const screenRect = function() {
        Tmp.v1.set(MDL_ui.getCenterX(), MDL_ui.getCenterY());
        Core.camera.unproject(Tmp.v1);
        Fill.rect(Tmp.v1.x, Tmp.v1.y, MDL_ui.getScreenW() * 1.2, MDL_ui.getScreenH() * 1.2);
    };
    exports.screenRect = screenRect;


    /**
     * Handles color inversion.
     * <br> AI
     */
    const invert = {


        /** @type {LoadShader} */
        shader: null,
        /** @type {Blending} */
        blend: null,
        /** @type {Blending|null} */
        blendPrev: null,


        /**
         * @return {void}
         */
        init() {
            this.shader = fetchShader("shader0reg-invert");
            this.blend = new Blending(Gl.oneMinusDstColor, Gl.oneMinusSrcColor, Gl.zero, Gl.one);
        },


        /**
         * @param {C0Function} drawF
         * @param {number|unset} strength
         * @return {void}
         */
        run(drawF, strength) {
            if(this.shader == null) return;
            Draw.draw(Draw.z(), () => {
                Draw.flush();
                this.blendPrev = Draw.getBlend();
                Draw.blend(this.blend);
                Draw.shader(this.shader);
                this.shader.bind();
                this.shader.setUniformf("u_strength", tryVal(strength, 1.0));
                drawF();
                Draw.shader();
                Draw.blend(tryVal(this.blendPrev, Blending.normal));
                if(this.blendPrev != null) {
                    this.blendPrev.apply();
                };
                this.blendPrev = null;
                Draw.flush();
            });
        },


    };
    exports.invert = invert;


    /**
     * Handles grayscale.
     * <br> `AI`
     */
    const grayscale = {


        /** @type {LoadShader} */
        shader: null,
        /** @type {Blending|null} */
        blendPrev: null,
        /** @type {Texture} */
        screenTex: null,
        /** @type {number} */
        screenW: -1,
        /** @type {number} */
        screenH: -1,
        /** @type {number} */
        lastScreenW: -1,
        /** @type {number} */
        lastScreenH: -1,


        /**
         * @return {void}
         */
        init() {
            this.shader = fetchShader("shader0reg-grayscale");
        },


        /**
         * @return {void}
         */
        ensureScreen() {
            this.screenW = Core.graphics.getBackBufferWidth();
            this.screenH = Core.graphics.getBackBufferHeight();
            if(this.screenTex == null || this.screenW !== this.lastScreenW || this.screenH !== this.lastScreenH) {
                if(this.screenTex != null) {
                    this.screenTex.dispose();
                };
                this.screenTex = new Texture(this.screenW, this.screenH);
                this.lastScreenW = this.screenW;
                this.lastScreenH = this.screenH;
            };
        },


        /**
         * @return {void}
         */
        captureScreen() {
            this.ensureScreen();
            if(Core.graphics.getBufferFormat().samples > 0) {
                let pix = ScreenUtils.getFrameBufferPixmap(0, 0, this.screenW, this.screenH);
                this.screenTex.bind(0);
                this.screenTex.draw(pix);
                pix.dispose();
                this.screenTex.bind(1);
                this.screenTex.bind(0);
            } else {
                this.screenTex.bind(1);
                Gl.copyTexImage2D(Gl.texture2d, 0, Gl.rgba, 0, 0, this.screenW, this.screenH, 0);
                this.screenTex.bind(0);
            };
        },


        run(drawF, strength) {
            if(this.shader == null) return;
            Draw.draw(Draw.z(), () => {
                Draw.flush();
                this.captureScreen();
                this.blendPrev = Draw.getBlend();
                Draw.blend(Blending.normal);
                Draw.shader(this.shader);
                this.shader.bind();
                this.shader.setUniformi("u_screen", 1);
                this.shader.setUniformf("u_screenSize", this.screenW, this.screenH);
                this.shader.setUniformf("u_strength", tryVal(strength, 1.0));
                drawF();
                Draw.shader();
                Draw.blend(tryVal(this.blendPrev, Blending.normal));
                if(this.blendPrev != null) {
                    this.blendPrev.apply();
                };
                this.blendPrev = null;
                Draw.flush();
            });
        },


    };
    exports.grayscale = grayscale;


    /* <------------------------------ unit ------------------------------> */


    /**
     * Used to draw unit health bar and more.
     * Also used for buildings.
     * @param {Building|Unit} e
     * @param {number} healthFrac
     * @param {number|unset} [size]
     * @param {ColorGn|unset} [color_gn]
     * @param {number|unset} [a]
     * @param {number|unset} [offW]
     * @param {number|unset} [offTy]
     * @param {number|unset} [segScl]
     * @param {number|unset} [armor]
     * @param {number|unset} [shield]
     * @param {number|unset} [speedMtp]
     * @param {number|unset} [dpsMtp]
     * @param {number|unset} [z]
     * @return {void}
     */
    const unitStat = function(
        e, healthFrac,
        size, color_gn, a, offW, offTy, segScl,
        armor, shield, speedMtp, dpsMtp,
        z
    ) {
        if(e.dead || (e instanceof Unit && MDL_cond.isUnitCovered(e))) return;
        if(size == null) size = 1;
        if(a == null) a = 1.0;
        if(a < 0.0001) return;
        if(offW == null) offW = 0.0;
        if(offTy == null) offTy = 0;
        if(segScl == null) segScl = 1.0;
        if(z == null) z = Layer.playerName - 0.44;

        let
            frac = Mathf.clamp(healthFrac),
            color = Tmp.c1.set(MDL_color.getColor(tryVal(color_gn, GLB_color.accent))).lerp(Color.white, Mathf.clamp(e.hitTime)),
            x = e.x,
            y = e.y,
            w = (size + 1) * Vars.tilesize + offW,
            offY = (offTy + size * 0.5 + 1.5) * Vars.tilesize,
            amtSeg = Math.ceil(w / 4.0 / segScl);

        CLS_unitStatDisplayMode.getById(GLB_param.UNIT_STAT_STYLE).draw(
            e, x, y, frac,
            color, a, w, offY, amtSeg,
            armor, shield, speedMtp, dpsMtp,
            z,
        );
    };
    exports.unitStat = unitStat;


    /**
     * Used to draw unit reload bar.
     * @param {Building|Unit} e
     * @param {Array<number>|null} mtIds
     * @param {ColorGn|unset} [color_gn]
     * @param {number|unset} [a]
     * @param {number|unset} [offW]
     * @param {number|unset} [offTy]
     * @param {number|unset} [fracOverwrite]
     * @param {number|unset} [z]
     * @return {void}
     */
    const unitReload = function(
        e, mtIds,
        color_gn, a, offW, offTy,
        fracOverwrite,
        z
    ) {
        if(e.dead || (e instanceof Unit && MDL_cond.isUnitCovered(e))) return;
        if(a == null) a = 1.0;
        if(a < 0.0001) return;
        if(offW == null) offW = 0.0;
        if(offTy == null) offTy = 0.0;
        if(z == null) z = Layer.effect + GLB_var.layer.offDraw + 1.0;

        let frac;
        if(fracOverwrite != null) {
            frac = fracOverwrite;
        } else if(mtIds == null) {
            frac = 0.0;
        } else {
            frac = MDL_prop.getReloadFrac(e, mtIds);
        };
        if(frac > 0.9999 || frac < 0.0001) return;

        let
            x = e.x,
            y = e.y,
            hitSize = SLCProp.getHitSize(e),
            w = Math.max((hitSize + 8.0 + offW) * 1.7, 14.0),
            offY = hitSize * 0.5 + 4.0 + (offTy + 1.25) * Vars.tilesize;

        processZ(z);
        Lines.stroke(5.0, GLB_color.gray);
        Draw.alpha(a * 0.5);
        Lines.line(x - w * 0.5, y - offY, x + w * 0.5, y - offY);
        Lines.stroke(3.0, MDL_color.getColor(tryVal(color_gn, GLB_color.techBlue)));
        Draw.alpha(a * 0.25);
        Lines.line(x - w * 0.5, y - offY, x + w * 0.5, y - offY);
        Draw.alpha(a * 0.5);
        Lines.line(x - w * 0.5, y - offY, Mathf.lerp(x - w * 0.5, x + w * 0.5, frac), y - offY);
        Draw.reset();
        processZ();
    };
    exports.unitReload = unitReload;


    /* <------------------------------ specific ------------------------------> */


    /**
     * Shows extra information for a tile/building, see {@link DB_misc.db.block.extraInfo}.
     * @param {Tile|null} t
     * @return {void}
     */
    const extraInfo = function thisFun(t) {
        if(t == null) return;
        if(t === thisFun.tmpT) {
            thisFun.tmpCd--;
        } else {
            thisFun.tmpT = t;
            thisFun.tmpCd = GLB_var.timeParam.extraInfoCooldown;
            thisFun.tmpStr = null;
        };
        if(thisFun.tmpCd > 0.0) return;

        if(thisFun.tmpStr == null) {
            thisFun.tmpStr = "";
            let str1;
            DB_misc.db["block"]["extraInfo"].forEachFast(strF => {
                str1 = strF(t, t.build);
                if(str1 != null) {
                    thisFun.tmpStr += str1 + "\n";
                };
            }, true);
        };

        text(
            (t.build == null ? t.worldx() : t.build.x) + (!GLB_param.SHOULD_DRAW_UNIT_STAT || !GLB_param.SHOULD_DRAW_BUILD_STAT || t.build == null ? 0.0 : ((GLB_var.range.offBuildStatR + t.build.block.size * 0.5) * Vars.tilesize - 8.0)),
            (t.build == null ? t.worldy() : t.build.y) - (!GLB_param.SHOULD_DRAW_UNIT_STAT || !GLB_param.SHOULD_DRAW_BUILD_STAT || t.build == null ? 10.0 : ((GLB_var.range.offBuildStatR + t.build.block.size * 0.5) * Vars.tilesize + 2.0)),
            thisFun.tmpStr, Fonts.outline,
            0.8, Color.white, Align.left, 0.0, 0.0, 10.0,
        );
    }.setProp({
        /**
         * @memberof extraInfo
         * @type {Tile|null}
         */
        tmpT: null,
        /**
         * @memberof extraInfo
         * @type {number}
         */
        tmpCd: 0.0,
        /**
         * @memberof extraInfo
         * @type {String|null}
         */
        tmpStr: null,
    });
    exports.extraInfo = extraInfo;


    /**
     * Shows how bridges are connected and the transport destination.
     * @param {Building} b
     * @return {void}
     */
    const bridgeLine = function thisFun(b) {
        if(!GLB_param.SHOULD_DRAW_BRIDGE_LINE) return;

        let
            tmpB = b,
            tmpOb,
            isFirst = true;

        if(b.block instanceof DirectionBridge) {
            tmpOb = b.findLink();
            thisFun.tmpBs.with(tmpB);
            while(tmpOb != null) {
                if(!thisFun.tmpBs.includes(tmpOb)) {
                    if(!isFirst) {
                        SLCDrawf.connectorCircleArrow(tmpOb, tmpB, null);
                    };
                    thisFun.tmpBs.push(tmpOb);
                    tmpB = tmpOb;
                    tmpOb = tmpB.findLink();
                    isFirst = false;
                } else break;
            };
        } else if(b.block instanceof ItemBridge) {
            let ot = GLB_var.world.tile(b.link);
            tmpOb = null;
            thisFun.tmpBs.with(tmpB);
            while(ot != null) {
                tmpOb = ot.build;
                if(tmpOb != null && tmpOb.block === b.block && !thisFun.tmpBs.includes(tmpOb)) {
                    if(!isFirst) {
                        SLCDrawf.connectorCircleArrow(tmpOb, tmpB, null);
                    };
                    thisFun.tmpBs.push(tmpOb);
                    tmpB = ot.build;
                    // On rare occasions this throws `NullPointerException`, WTF
                    if(tmpB == null || tmpB.block !== b.block) break;
                    ot = GLB_var.world.tile(tmpB.link);
                    isFirst = false;
                } else break;
            };
        };
    }
    .setProp({
        /**
         * @memberof bridgeLine
         * @type {Array<Building>}
         */
        tmpBs: [],
    });
    exports.bridgeLine = bridgeLine;
