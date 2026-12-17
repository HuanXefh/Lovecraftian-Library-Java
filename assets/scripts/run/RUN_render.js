/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * For rendering.
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ auxiliary ------------------------------> */


    /** @type {number} */
    let i, iCap;
    /** @type {number} */
    let x, y, z;
    /** @type {Vec2} */
    let vec;
    /** @type {number} */
    let rot;
    /** @type {boolean} */
    let cond;
    /** @type {Tile} */
    let t, ot;
    /** @type {Building} */
    let b, bPlayer;
    /** @type {Unit} */
    let unitPlayer;
    /** @type {Payload} */
    let pay;
    /** @type {Weapon} */
    let weap;
    /** @type {Array<number>} */
    let mtIds;
    /** @type {NoiseLayerArguments} */
    let noiseArgs;
    /** @type {Texture} */
    let tex;
    /** @type {number} */
    let glbPol;
    /** @type {number} */
    const grayStartPol = 1000.0, grayEndPol = 3000.0;
    /** @type {number} */
    let polGrayA;


    /* <------------------------------ base ------------------------------> */


    /**
     * @return {void}
     */
    function showFadeIn() {
        if(Vars.headless) return;
        MDL_ui.createFade(0.0, Color.black, 0.0, 2.0, 0.5);
    };


    /**
     * @return {void}
     */
    const drawDebug = function thisFun() {
        if(!GLB_param.ENABLE_TEST_DRAW) return;

        unitPlayer = Vars.player.unit();
        if(unitPlayer != null) {
            // Draw surrounding range
            SLCPos.getTilesDstManhattan(thisFun.tmpTs, unitPlayer.tileOn(), GLB_var.range.unitSurR).forEachFast(ot => SLCDrawf.areaShrink(ot, 1, GLB_color.accent, 0.5, GLB_var.layer.debugFlr), true);
        };
    }
    .setProp({
        /**
         * @memberof drawDebug
         * @type {Array<Tile>}
         */
        tmpTs: [],
    });


    /* <------------------------------ info ------------------------------> */


    /**
     * @return {void}
     */
    function drawInfo() {
        if(!Vars.ui.hudfrag.shown) return;

        drawUnitStat();
        drawBuildStat();
        drawExtraInfo();
    };


    /**
     * @return {void}
     */
    function drawUnitStat() {
        GLB_var.entities.unit.each(
            unit => !(
                (!SLCCheck.checkEntityVisible(unit) || MDL_cond.isIrregularUnit(unit))
                    || ((!unit.isPlayer() || !GLB_param.SHOULD_DRAW_PLAYER_STAT) && !unit.isMissile() && GLB_param.SHOULD_DRAW_UNIT_STAT_NEAR_MOUSE && Mathf.dst(Core.input.mouseWorldX(), Core.input.mouseWorldY(), unit.x, unit.y) > GLB_var.range.mouseRad + unit.hitSize * 0.5)
                    || (unit.isMissile() && !GLB_param.SHOULD_DRAW_MISSILE_STAT)
                    || (!unit.type.logicControllable && !unit.type.playerControllable && unit.type.hidden && !unit.type.drawCell && !unit.isMissile())
            ),
            unit => {
                // Unit range display
                if(GLB_param.SHOULD_DRAW_UNIT_RANGE && (GLB_varGen.staHiddenWell == null || !unit.hasEffect(GLB_varGen.staHiddenWell))) {
                    z = Draw.z();
                    Draw.z(GLB_var.layer.unitRange);

                    rot = unit.rotation - 90.0;
                    cond = false;
                    unit.mounts.forEachFast(mt => {
                        weap = mt.weapon;
                        // Probably not a weapon
                        if(weap.alwaysShooting) return;
                        if(weap.shootCone > 0.0 && weap.shootCone < 179.99) {
                            // Regular weapon
                            cond = true;
                            x = unit.x + Angles.trnsx(rot, weap.x, weap.y);
                            y = unit.y + Angles.trnsy(rot, weap.x, weap.y);
                            Draw.color(
                                weap instanceof RepairBeamWeapon ?
                                    GLB_color.heal :
                                    weap instanceof PointDefenseWeapon || weap instanceof PointDefenseBulletWeapon ?
                                        GLB_color.techBlue :
                                        weap.noAttack ?
                                            Color.white :
                                            unit.team.color,
                                GLB_param.UNIT_RANGE_ALPHA,
                            );
                            Fill.arc(x, y, weap.range(), weap.shootCone / 180.0, rot + mt.rotation + 90.0 - weap.shootCone);
                        } else if(
                            weap.bullet instanceof BombBulletType
                                || (weap.bullet.speed < 2.0 && !weap.bullet.collides && weap.bullet.splashDamage > 0.0)
                        ) {
                            // Bomb weapon
                            cond = true;
                            Draw.color(unit.team.color, 0.1);
                            Fill.arc(unit.x, unit.y, weap.bullet.splashDamageRadius, 0.25, Time.globalTime * 3.0);
                            Fill.arc(unit.x, unit.y, weap.bullet.splashDamageRadius, 0.25, Time.globalTime * 3.0 + 180.0);
                            Lines.stroke(1.0);
                            Draw.color(GLB_color.accent, GLB_param.UNIT_RANGE_ALPHA);
                            SLCDraw.circle(unit.x, unit.y, weap.bullet.splashDamageRadius, false);
                        };
                    }, true);
                    if(!cond) {
                        Lines.stroke(1.0);
                        Draw.color(GLB_color.accent, GLB_param.UNIT_RANGE_ALPHA);
                        SLCDraw.circle(unit.x, unit.y, unit.range(), false);
                    };
                    Draw.reset();

                    Draw.z(z);
                };

                if(!GLB_param.SHOULD_DRAW_UNIT_STAT) return;

                // Unit stat display
                MDL_draw.unitStat(
                    unit, SLCProp.getHealthFrac(unit), unit.type.hitSize / Vars.tilesize, unit.team.color,
                    1.0, 0.0, 0, 1.0,
                    SLCProp.getArmor(unit), unit.shield, unit.speedMultiplier, unit.damageMultiplier * unit.reloadMultiplier,
                );

                // Unit reload display
                if(GLB_param.SHOULD_DRAW_UNIT_RELOAD) {
                    for(let i = 0; i < 3; i++) {
                        mtIds = SLCDBFileHandler.read("unit-reload-" + i, unit.type.name, null);
                        if(mtIds == null) continue;
                        MDL_draw.unitReload(unit, mtIds, GLB_color.techBlue, 1.0, 0.0, i, null);
                    };
                };

                // Payload placement display
                if(GLB_param.SHOULD_DRAW_UNIT_RANGE && unit.payloads != null) {
                    pay = unit.payloads.size === 0 ? null : unit.payloads.peek();
                    if(pay != null && pay instanceof BuildPayload) {
                        ot = GLB_var.world.tileWorld(unit.x - pay.block().offset, unit.y - pay.block().offset);
                        if(ot != null) {
                            z = Draw.z();
                            Draw.z(GLB_var.layer.effHigh + 1.5);
                            Draw.color(
                                Build.validPlace(pay.block(), unit.team, ot.x, ot.y, pay.build.rotation, false) ?
                                    GLB_color.items :
                                    ot.build != null && ot.build.acceptPayload(ot.build, pay) ?
                                        GLB_color.techBlue :
                                        GLB_color.remove,
                                0.5,
                            );
                            Fill.rect(ot.worldx() + pay.block().offset, ot.worldy() + pay.block().offset, pay.block().size * Vars.tilesize, pay.block().size * Vars.tilesize);
                            Draw.color();
                            Draw.z(z);
                        };
                    };
                };
            },
        );
    };


    /**
     * @return {void}
     */
    const drawBuildStat = function thisFun() {
        t = SLCPos.getTileMouse();
        b = t == null ? null : t.build;
        unitPlayer = Vars.player.unit();
        bPlayer = (unitPlayer == null || !(unitPlayer instanceof BlockUnitc)) ? null : unitPlayer.tile();

        // Draw player building
        if(bPlayer != null && GLB_param.SHOULD_DRAW_PLAYER_STAT) {
            thisFun.drawBaseBuildStats(bPlayer);
        };

        // Draw mouse building if not player
        if(b != null && !b.block.privileged && !(instanceOfAny(b.block, MultiBlockLinkBlock, MultiBlockLinkConstructBlock)) && b.team !== Team.derelict && (!GLB_param.SHOULD_DRAW_PLAYER_STAT || b !== bPlayer)) {
            thisFun.drawBaseBuildStats(b);

            if(b.team !== Vars.player.team()) return;

            z = Draw.z();
            Draw.z(Layer.overlayUI);
            // Draw bridge transportation
            if(b.block instanceof ItemBridge || b.block instanceof DirectionBridge) {
                MDL_draw.bridgeLine(b);
            };
            Draw.z(z);
        };
    }
    .setProp({
        /**
         * @memberof drawBuildStat
         * @param {Building} b
         * @return {void}
         */
        drawBaseBuildStats: function(b) {
            if(GLB_param.SHOULD_DRAW_UNIT_RANGE && b.block instanceof Turret && b.block.shootCone > 0.0 && b.block.shootCone < 179.99) {
                z = Draw.z();
                Draw.z(GLB_var.layer.unitRange);
                Draw.color(b.team.color, GLB_param.UNIT_RANGE_ALPHA);
                Fill.arc(b.x, b.y, b.range() + b.block.shootY, b.block.shootCone / 180.0, b.rotation - b.block.shootCone);
                Draw.reset();
                Draw.z(z);
            };

            if(!GLB_param.SHOULD_DRAW_UNIT_STAT || !GLB_param.SHOULD_DRAW_BUILD_STAT) return;

            MDL_draw.unitStat(
                b, b.health / b.maxHealth, b.block.size, b.team.color,
                1.0, 0.0, -1 + GLB_var.range.offBuildStatR, 1.0, b.block.armor,
                MDL_prop.getBuildShield(b), MDL_prop.getBuildSpd(b), null,
            );
            if(GLB_param.SHOULD_DRAW_UNIT_RELOAD) {
                cond = b.ex_getReloadFrac != null || DB_block.db["class"]["group"]["reload"]["class"].hasIns(b.block) || SLCDBFileHandler.read("block-reload", b.block.name, false);
                if(cond) {
                    MDL_draw.unitReload(b, null, GLB_color.techBlue, 1.0, -16.0, -1.25 + GLB_var.range.offBuildStatR, MDL_prop.getReloadFrac(b));
                };
                MDL_draw.unitReload(b, null, GLB_color.accent, 1.0, -16.0, (cond ? -0.25 : -1.25) + GLB_var.range.offBuildStatR, MDL_prop.getWarmupFrac(b, true));
            };
            processZ(GLB_var.layer.debugTop - 0.02, 2);
            Lines.stroke(1.0);
            Draw.color(GLB_color.accent, 0.3);
            SLCDraw.rect(b.x, b.y, GLB_var.range.offBuildStatR, b.block.size, false);
            Draw.reset();
            processZ(null, 2);
        },
    });


    /**
     * @return {void}
     */
    function drawExtraInfo() {
        if(!GLB_param.SHOULD_SHOW_EXTRA_INFO) return;
        MDL_draw.extraInfo(SLCPos.getTileMouse());
    };


    /**
     * @return {void}
     */
    function drawUi() {
        unitPlayer = Vars.player.unit();
        vec = Core.input.mouseWorld();

        processZ(Layer.max - 0.1, 2);
        if(GLB_param.IS_TELEPORTING && !Core.app.isMobile() && unitPlayer != null) {
            Drawf.target(vec.x, vec.y, 6.0, 1.0, unitPlayer.canPass(vec.x.toIntCoord(), vec.y.toIntCoord()) ? GLB_color.accent : GLB_color.remove);
        };
        processZ(null, 2);
    };


    /* <------------------------------ effect ------------------------------> */


    /**
     * @return {void}
     */
    function updateNoiseArgs() {
        if(Vars.headless) return;
        // noinspection JSValidateTypes
        noiseArgs = DB_env.db["param"]["map"]["noise"].read(GLB_param.MAP_CURRENT, null);
    };


    /**
     * @return {void}
     */
    function drawNoise() {
        if(Vars.state.isMenu() || Vars.state.isEditor() || noiseArgs == null || !Core.settings.getBool("showweather", true)) return;
        tex = GLB_varGen.noiseTexs[noiseArgs[0]];
        if(tex == null) return;

        processZ(Layer.weather - 0.9, 3);
        i = 0;
        iCap = noiseArgs.iCap();
        while(i < iCap) {
            Weather.drawNoise(tex, noiseArgs[i + 1], noiseArgs[i + 2], noiseArgs[i + 3], noiseArgs[i + 4], noiseArgs[i + 5], noiseArgs[i + 6], noiseArgs[i + 7], noiseArgs[i + 8]);
            i += 9;
        };
        Draw.reset();
        processZ(null, 3);
    };


    /**
     * @return {void}
     */
    function drawPollution() {
        glbPol = MDL_pollution.getGlbPol();
        polGrayA = SLCLerp.lerp(0.0, 1.0, glbPol, grayStartPol, grayEndPol);
        if(polGrayA > 0.05) {
            processZ(GLB_var.layer.screen - 0.001);
            MDL_draw.grayscale.run(() => {
                MDL_draw.screenRect();
            }, polGrayA);
            processZ(null);
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/




    BOX_trigger.gameLoad.addGlobalListener(() => {

        showFadeIn();

        MDL_event.onDelayRun(GLB_var.delay.gameLoad.setNoise, () => {
            updateNoiseArgs();
        });

    });




    MDL_event.onDraw(() => {

        drawDebug();
        drawInfo();
        drawNoise();

        if(SLCDrawTest != null && SLCDrawTest.enabled) {
            SLCDrawTest.draw();
        };

        drawPollution();
        drawUi();

    });
