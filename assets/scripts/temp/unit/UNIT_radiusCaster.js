/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ meta ------------------------------> */


    /**
     * @typedef {TemplateInstance<UnitType, UNIT_radiusCaster>} UNITRadiusCaster
     */


    const PARENT = require("lovec/temp/unit/UNIT_technicalUnit");


    /* <------------------------------ auxiliary ------------------------------> */


    /**
     * Creates a new status fog from preset.
     * <br> `TEMP`: `UNIT_radiusCaster`.
     * @param {string} name
     * @param {string} nameSta
     * @param {number|unset} [rad]
     * @param {ColorGn|unset} [color_gn]
     * @param {boolean|unset} [isPermanent]
     * @return {UNITRadiusCaster}
     */
    SLCTempMethods.newStatusFog = function(name, nameSta, rad, color_gn, isPermanent) {
        if(rad == null) rad = 50.0;
        if(color_gn == null) color_gn = Color.white;

        return extendUnit(
            module.exports, name,
            module.exports.build({
                lifetime: 600.0,
                isPermanent: Boolean(isPermanent),
                castRad: rad,
                castScr: cons2(function(unit, ounit) {
                    ounit.apply(Vars.content.statusEffect(nameSta), 120.0);
                }),
                updateEff: TP_effect.smogVent({
                    amt: 3,
                    size: rad * 0.3,
                    rad: rad * 1.6,
                    color: color_gn,
                    scl: 0.7,
                }),
                updateEffP: 0.4,
                updateEffSpread: rad,
            }),
        );
    };


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {UNITRadiusCaster} utp
     * @return {void}
     */
    function comp_init(utp) {
        utp.delegee.isPermanent ?
            (utp.delegee.lifetime = Number.n12) :
            (utp.delegee.lifetime *= 2.0);

        MDL_net.addPacketHandler(PacketModes.BOTH, "lovec-both-radius-caster-despawn", payload => {
            let unit = GLB_var.entities.unit.getByID(Number(payload));
            if(unit == null || !checkSubInsOfTemp(unit.type, "UNIT_technicalUnit")) return;

            unit.type.self.ex_onDespawn(unit);
            unit.remove();
        }, true);
    };


    /**
     * @private
     * @param {UNITRadiusCaster} utp
     * @param {Unit} unit
     * @return {void}
     */
    function comp_update(utp, unit) {
        if(utp.delegee.isPermanent) {
            unit.time = 0.0;
        };
        if(!Vars.net.client() && unit.fin() > 0.5) {
            MDL_net.sendPacket(
                PacketModes.BOTH, "lovec-both-radius-caster-despawn",
                String(unit.id),
                true,
            );
            unit.time = 0.0;
        };

        if(Mathf.chanceDelta(utp.delegee.updateEffP)) {
            MDL_effect.showAround(unit.x, unit.y, utp.delegee.updateEff, utp.delegee.updateEffSpread, 0.0);
        };
        if(utp.delegee.castScr != null && utp.delegee.castTimerF.get()) {
            SLCEntity.eachUnit(unit.x, unit.y, null, utp.delegee.castRad, null, ounit => {
                utp.delegee.castScr.get(unit, ounit);
            });
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    /**
     * Triggers something on all units in range.
     * @class UNIT_radiusCaster
     * @extends UNIT_technicalUnit
     */
    module.exports = newClass()
    .extendClass(PARENT, "UNIT_radiusCaster")
    .initTemplate()
    .setParent("UnitType")
    .setTags()
    .setParam({


        /**
         * `PARAM`: Lifetime of this caster.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {number}
         * @default 300.0
         */
        lifetime: 300.0,
        /**
         * `PARAM`: If true, this caster will not despawn on its own.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {boolean}
         * @default false
         */
        isPermanent: false,
        /**
         * `PARAM`: Radius for {@link UNIT_radiusCaster#castScr}.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {number}
         * @default 40.0
         */
        castRad: 40.0,
        /**
         * `PARAM`: Affects frequency.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {Boolp<>}
         * @default () => GLB_timer.secHalf
         */
        castTimerF: boolp(() => GLB_timer.secHalf),
        /**
         * `PARAM`: Called on every regular unit in range.
         * <br> `ARGS`: unit, ounit.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {Cons2<Unit, Unit>|null}
         * @default null
         */
        castScr: null,
        /**
         * `PARAM`: Called when this caster despawns.
         * <br> `ARGS`: unit.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {Cons<Unit>|null}
         * @default
         */
        despawnScr: null,
        /**
         * `PARAM`: Update effect.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {Effect}
         * @default Fx.none
         */
        updateEff: Fx.none,
        /**
         * `PARAM`: Update effect chance.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {number}
         * @default 0.02
         */
        updateEffP: 0.02,
        /**
         * `PARAM`: Spread radius for update effect.
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {number}
         * @default 0.0
         */
        updateEffSpread: 0.0,


        /* <------------------------------ internal ------------------------------> */


        /**
         * `INTERNAL`
         * <br> `REALIZED`
         * @override
         * @memberof UNIT_radiusCaster
         * @instance
         * @type {string}
         */
        entityName: "missile",


        /* <------------------------------ vanilla ------------------------------> */


        drag: 999999.0,
        itemCapacity: 0,
        canDrown: false,
        hovering: true,


    })
    .setMethod({


        init: function() {
            comp_init(this);
        },


        update: function(unit) {
            comp_update(this, unit);
        },


        draw: function(unit) {
            // Caster is invisible
        }
        .setProp({
            noSuper: true,
        }),


        /**
         * @memberof UNIT_radiusCaster
         * @instance
         * @func
         * @param {Unit} unit
         * @return {void}
         */
        ex_onDespawn: function(unit) {
            if(this.delegee.despawnScr != null) {
                this.delegee.despawnScr.get(unit);
            };
        }
        .setProp({
            noSuper: true,
            argLen: 1,
        }),


    });
