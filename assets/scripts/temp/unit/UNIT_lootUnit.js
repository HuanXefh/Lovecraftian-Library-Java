/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<UnitType, UNIT_lootUnit>} UNITLootUnit
     */


    const PARENT = require("lovec/temp/unit/UNIT_technicalUnit");


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {UNITLootUnit} utp
     * @return {void}
     */
    function comp_init(utp) {
        DB_status.db["group"]["lootImmune"].forEachFast(sta_gn => {
            let sta = MDL_content.getCt(sta_gn, ContentGetModes.STA, true);
            if(sta == null) return;
            utp.immunities.add(sta);
        }, true);
        MDL_event.onLoadPost(() => {
            GLB_varGen.deathStas.forEachFast(sta => utp.immunities.add(sta), true);
        });
    };


    /**
     * @private
     * @param {UNITLootUnit} utp
     * @return {void}
     */
    function comp_load(utp) {
        MDL_event.onLoad(() => {
            utp.fullIcon = utp.uiIcon = Core.atlas.find("lovec-icon-drop-loot");
        });
    };


    /**
     * @private
     * @param {UNITLootUnit} utp
     * @param {Unit} unit
     * @return {void}
     */
    function comp_update(utp, unit) {
        if(!Vars.net.client() && unit.fin() > 0.5 || unit.stack.amount < 1) {
            FRAG_item.removeLoot_global(unit);
        };
        if(MDL_cond.isLootProtected(unit)) return;

        // If damaged somehow, create explosion
        if(unit.health < 10.0 && unit.stack.amount > 0) {
            Damage.dynamicExplosion(
                unit.x, unit.y,
                unit.item().flammability * unit.stack.amount / 1.9,
                unit.item().explosiveness * unit.stack.amount * 1.53,
                unit.item().charge * Mathf.pow(unit.stack.amount, 1.11) * 160.0,
                28.0,
                Vars.state.rules.damageExplosions,
                unit.item().flammability > 0.9,
                null, Fx.none, 0.0,
            );
            unit.remove();
        };

        // Don't drown this to death
        if(unit.drownTime > 0.98) {
            BOX_trigger.lootDrown.fire(unit);
            unit.remove();
        };

        // Merge loot units randomly
        if(!Vars.net.client() && Mathf.chanceDelta(0.005)) {
            let ounit = SLCEntity.getOtherLoot(unit.x, unit.y, GLB_var.range.lootMergeRad, unit);
            if(ounit != null && ounit.item() === unit.item() && ounit.stack.amount + unit.stack.amount <= utp.itemCapacity) {
                MDL_call.spawnLoot_server(unit.x, unit.y, unit.item(), unit.stack.amount + ounit.stack.amount);
                FRAG_item.removeLoot_global(unit);
                FRAG_item.removeLoot_global(ounit);
            };
        };

        // Apply reaction if possible
        if(!Vars.net.client() && Mathf.chanceDelta(0.05)) {
            let t = unit.tileOn();
            let puddle = t == null ? null : Puddles.get(unit.tileOn());
            if(puddle != null) {
                MDL_reaction.handleReaction(unit.item(), puddle.liquid, 20.0, unit);
            };
        };
    };


    /**
     * @private
     * @param {UNITLootUnit} utp
     * @param {Unit} unit
     * @return {void}
     */
    function comp_draw(utp, unit) {
        if(unit.stack.amount === 0) return;

        let
            regScl = GLB_param.SHOULD_DRAW_STATIC_LOOT ? 1.0 : (1.0 + Math.sin(Time.globalTime * 0.065) * 0.15),
            sizeScl = Math.log(unit.stack.amount + 1.0) * 0.4,
            shaW = regScl * sizeScl * 10.0,
            regW = shaW * 0.5,
            z = GLB_var.layer.unitRemains + 0.2 + sizeScl / 100.0;

        processZ(z);
        // Soft shadow
        Draw.color(
            Color.black,
            0.4 * (1.0 - Interp.pow10In.apply(unit.fin() * 2.0) - (
                unit.lastDrownFloor == null ?
                    0.0 :
                    Interp.pow3In.apply(unit.drownTime)
            )),
        );
        Draw.rect(utp.softShadowRegion, unit.x, unit.y, shaW, shaW, 0.0);
        // Circle, if used
        if(!GLB_param.SHOULD_DRAW_STATIC_LOOT) {
            unit.lastDrownFloor == null ?
                Draw.color(GLB_color.accent) :
                Draw.color(GLB_color.accent, Tmp.c2.set(unit.lastDrownFloor.mapColor).mul(0.83), unit.drownTime * 0.9);
            Draw.alpha(1.0 - Interp.pow10In.apply(unit.fin() * 2.0) - (unit.lastDrownFloor == null ? 0.0 : Interp.pow2In.apply(unit.drownTime)));
            Lines.stroke(1.0);
            Lines.circle(unit.x, unit.y, regScl * sizeScl * 4.5);
        };
        // Item icon
        unit.lastDrownFloor == null ?
            Draw.color(Color.white) :
            Draw.color(Color.white, Tmp.c3.set(unit.lastDrownFloor.mapColor).mul(0.83), unit.drownTime * 0.9);
        Draw.alpha(1.0 - Interp.pow10In.apply(unit.fin() * 2.0) - (unit.lastDrownFloor == null ? 0.0 : Interp.pow2In.apply(unit.drownTime)));
        Draw.rect(unit.item().fullIcon, unit.x, unit.y, regW, regW, unit.rotation);
        // Heat
        if(MDL_cond.isHot(unit)) {
            Draw.blend(Blending.additive);
            Draw.mixcol(GLB_color.heatMix, 1.0);
            Draw.alpha((0.5 + Mathf.absin(GLB_var.time, 10.0, 0.5)) * 0.75);
            Draw.rect(unit.item().fullIcon, unit.x, unit.y, regW, regW, unit.rotation);
            Draw.blend();
        };
        Draw.reset();
        processZ();

        // Amount text
        if(GLB_param.SHOULD_DRAW_LOOT_AMOUNT && SLCCheck.checkPosHovered(unit.x, unit.y, Math.max(sizeScl * 8.0, 6.0))) {
            MDL_draw.text(unit.x, unit.y - 4.0, String(unit.stack.amount), Fonts.outline, 0.85, unit.team.color);
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    /**
     * Dropped item as a special unit.
     * @class UNIT_lootUnit
     * @extends UNIT_technicalUnit
     */
    module.exports = newClass()
    .extendClass(PARENT, "UNIT_lootUnit")
    .initTemplate()
    .setParent("UnitType")
    .setTags()
    .setParam({


        /* <------------------------------ internal ------------------------------> */


        /**
         * `INTERNAL`
         * <br> `REALIZED`
         * @override
         * @memberof UNIT_lootUnit
         * @instance
         * @type {string}
         */
        entityName: "missile",


        /* <------------------------------ vanilla ------------------------------> */


        drag: 8.0,
        itemCapacity: 2000,
        // Doubled to avoid killing the unit somehow
        lifetime: GLB_var.timeParam.lootLifetime * 2.0,


    })
    .setMethod({


        init: function() {
            comp_init(this);
        },


        load: function() {
            comp_load(this);
        },


        update: function(unit) {
            comp_update(this, unit);
        }
        .setProp({
            noSuper: true,
        }),


        draw: function(unit) {
            comp_draw(this, unit);
        }
        .setProp({
            noSuper: true,
        }),


    });
