/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Handles various events globally.
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ base ------------------------------> */


    /**
     * @return {void}
     */
    function updateTitle() {
        try {
            Core.app.post(() => {
                let nameMap = global.lovecUtil.fun.getMapCur();
                Core.graphics.setTitle(
                    "${1}${2}".format(
                        fetchSetting("misc-title-name"),
                        !fetchSetting("misc-title-map") ? "" : ": ${1}".format(String.isEmpty(nameMap) ? "menu" : nameMap),
                    ),
                );
            });
        } catch(err) {
            // Do nothing
        };
    };


    /**
     * @return {void}
     */
    function updateUnit() {
        if(!GLB_param.MODDED) return;

        GLB_var.entities.unit.each(unit => {
            if(MDL_cond.isIrregularUnit(unit)) return;
            if(GLB_param.IS_NO_BUILD_MAP && GLB_varGen.staNoConstruction != null) {
                unit.apply(GLB_varGen.staNoConstruction, 60.0);
            };
            FRAG_unit.updateSurrounding(unit.type, unit);
            FRAG_unit.updateHeat(unit.type, unit);
        });
    };


    /**
     * @return {void}
     */
    function updateDebug() {

    };


    /**
     * @return {void}
     */
    function triggerMajorIter() {
        BOX_trigger.majorIter.start.fire();
        GLB_varGen.mainTeams.forEachFast(team => {
            team.data().buildings.each(b => {
                BOX_trigger.majorIter.building.fire(b, MDL_cond.isBuildingActive(b));
            });
            team.data().units.each(unit => {
                BOX_trigger.majorIter.unit.fire(unit);
            });
        }, true);
        BOX_trigger.majorIter.end.fire();
    };


    /* <------------------------------ rules ------------------------------> */


    /** @type {boolean} */
    let shouldInitRules = true;
    /** @type {boolean} */
    let shouldInitWea = true;


    /**
     * @return {void}
     */
    function updateRules() {
        if(!shouldInitRules) return;
        shouldInitRules = false;
        shouldInitWea = true;
    };


    /**
     * @return {void}
     */
    function updateWeather() {
        if(!shouldInitWea || !Vars.state.isGame() || Vars.state.isEditor()) return;

        shouldInitWea = false;
        MDL_event.onDelayRun(GLB_var.delay.mapChange.setWeather, () => {
            let nameWeas = DB_env.db["param"]["map"]["weaEn"].read(GLB_param.MAP_CURRENT, Array.air);
            if(nameWeas.length === 0) return;

            GLB_var.entities.weather.clear();
            let seq = new Seq(), weaEn;
            nameWeas.forEachFast(nameWea => {
                weaEn = GLB_varGen.nameWeaEnsMap.get(nameWea);
                weaEn == null ?
                    console.warn("[LOVEC] Invalid weather name: " + nameWea.color(GLB_color.accent)) :
                    seq.add(weaEn);
            }, true);
            Vars.state.rules.weather = seq;
        });
    };


    /* <------------------------------ attribute ------------------------------> */


    /**
     * @return {void}
     */
    function updateAttr() {
        if(!Vars.state.isGame()) return;
        updateLightAttr();
    };


    /**
     * @return {void}
     */
    function updateLightAttr() {
        Vars.state.rules.attributes.set(
            TP_attr.attr0env_light,
            !Vars.state.isGame() ?
                1.0 :
                (
                    Attribute.light.env() + (
                        !Vars.state.rules.lighting ?
                            1.0 :
                            (1.0 - Vars.state.rules.ambientLight.a)
                    )
                ),
        );
    };


    /* <------------------------------ damage display ------------------------------> */


    /**
     * @param {Building|Unit|null} e
     * @param {Bullet|null} bul
     * @return {void}
     * @lovecTypeSensitive
     */
    function createDamageDisplay(e, bul) {
        if(!GLB_param.ENABLE_DAMAGE_DISPLAY || e == null || bul == null) return;
        if(e instanceof Unit && (
            e.isMissile() && !GLB_param.SHOULD_DRAW_MISSILE_STAT
        )) return;
        let dmg = MDL_prop.calcBulDmg(bul, e);
        if(dmg < GLB_param.DAMAGE_DISPLAY_THRESHOLD) return;

        MDL_effect.damage(
            e.x, e.y, dmg, bul.team,
            (e instanceof Building ? MDL_prop.getBuildShield(e, true) : e.shield) > dmg ? "shield" : "health",
        );
    };


    /* <------------------------------ remains ------------------------------> */


    /**
     * @param {Building|Unit|null} e
     * @return {void}
     */
    function createRemains(e) {
        if(e == null || !UTIL_remains.checkRemainsValid(e)) return;
        UTIL_remains.create(e.x, e.y, e, e.team, false, false);
    };


    /* <------------------------------ status effect ------------------------------> */


    /**
     * @param {Unit} unit
     * @return {void}
     */
    function triggerDeathStatus(unit) {
        let scr;
        GLB_varGen.deathStas.forEachFast(sta => {
            if(!unit.hasEffect(sta)) return;
            scr = sta.delegee.killedScr;
            if(scr == null) return;
            scr.get(unit);
        }, true);
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    MDL_event.onLoad(() => {

        updateTitle();

    });


    BOX_trigger.mapChange.addGlobalListener(nameMap => {

        GLB_param.forceLoadParam();
        shouldInitRules = true;

        updateTitle();

    });


    MDL_event.onUpdate(() => {

        GLB_var.time = global.lovecUtil.fun.getTime();
        if(Vars.state.isPaused()) return;

        if(GLB_timer.secQuarter && DEBUG.shouldLogDelta) {
            console.log("[LOVEC] Current delta: " + Time.delta);
        };

        updateRules();
        updateWeather();
        updateAttr();

        updateDebug();
        updateUnit();

        if(Vars.state.isGame() && GLB_timer.paramLarge) {
            triggerMajorIter();
        };

    });




    MDL_event.onBuildDamage((b, bul) => {

        createDamageDisplay(b, bul);

    });




    MDL_event.onBuildDestroy(t => {

        createRemains(t.build);

    });




    MDL_event.onUnitDamage((unit, bul) => {

        createDamageDisplay(unit, bul);

    });




    MDL_event.onUnitDestroy(unit => {

        createRemains(unit);
        triggerDeathStatus(unit);

    });
