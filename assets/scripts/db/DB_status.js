/**
 * Database of status effect properties.
 * @module lovec/db/DB_status
 */


const db = {


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    map: {


        /**
         * Used to set up status affinities.
         * <br> `ROW`: sta, staReacArr.
         * @type {F2Array<StatusGn, StatusReactionArray>}
         * @lovecContentGen
         */
        affinity: [],


        /**
         * Used to set up status opposites.
         * Acidic and basic status effects are by default opposite to each other.
         * <br> `ROW`: sta, ostas_fn.
         * @type {F2Array<StatusGn, Dynamic<Array<StatusGn>>>}
         * @lovecContentGen
         */
        opposite: [

            "loveclab-sta0bur-overheated", () => db["group"]["wet"],

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    group: {


        /**
         * These status effects are not regular status effects.
         * For example, fake contents like info panel.
         * @type {Array<StatusGn>}
         */
        nonStatus: [],


        /**
         * These status effects will react with (opposite to) basic status effects.
         * @type {Array<StatusGn>}
         */
        acidic: [

            "loveclab-sta0liq-acidic-i",
            "loveclab-sta0liq-acidic-ii",
            "loveclab-sta0liq-acidic-iii",
            "loveclab-sta0liq-acidic-iv",

        ],


        /**
         * These status effects will react with (opposite to) acidic status effects.
         * @type {Array<StatusGn>}
         */
        basic: [

            "loveclab-sta0liq-basic-i",
            "loveclab-sta0liq-basic-ii",
            "loveclab-sta0liq-basic-iii",
            "loveclab-sta0liq-basic-iv",

        ],


        /**
         * These status effects can't be applied on biotic units.
         * @type {Array<StatusGn>}
         */
        robotOnly: [

            "loveclab-sta-embrittled",
            "loveclab-sta-haste",

            "loveclab-sta0liq-sea-water-corrosion",
            "loveclab-sta0liq-brine-corrosion",
            "loveclab-sta0liq-waste-corrosion",
            "loveclab-sta0liq-mercury-corrosion",

            "loveclab-sta0death-explosion-mark",

        ],


        /**
         * These status effects are related to sea, naval units will gain immunity to these.
         * @type {Array<StatusGn>}
         */
        oceanic: [

            "wet",

            "loveclab-sta0liq-sea-water-corrosion",
            "loveclab-sta0liq-waste-corrosion",

        ],


        /**
         * Missile units will be immune to these.
         * By default, missiles are always immune to death status effects.
         * @type {Array<StatusGn>}
         */
        missileImmune: [

            "loveclab-sta-haste",

        ],


        /**
         * Loot unit should be immune to these status effects.
         * By default, loot units are always immune to robot-only and death status effects.
         * @type {Array<StatusGn>}
         * @lovecContentGen
         */
        lootImmune: [

            "loveclab-sta-hidden-well",
            "loveclab-sta0liq-acidic-i",
            "loveclab-sta0liq-acidic-ii",
            "loveclab-sta0liq-acidic-iii",
            "loveclab-sta0liq-acidic-iv",
            "loveclab-sta0liq-basic-i",
            "loveclab-sta0liq-basic-ii",
            "loveclab-sta0liq-basic-iii",
            "loveclab-sta0liq-basic-iv",

        ],


        /**
         * These status effects are related to high temperature.
         * @type {Array<StatusGn>}
         */
        hot: [

            "burning",
            "melting",

            "loveclab-sta0bur-overheated",

        ],


        /**
         * These status effects are related to being soaked in aqueous liquids.
         * @type {Array<StatusGn>}
         */
        wet: [

            "wet",

            "loveclab-sta0liq-sea-water-corrosion",
            "loveclab-sta0liq-brine-corrosion",
            "loveclab-sta0liq-waste-corrosion",
            "loveclab-sta0liq-slurry-slowed",
            "loveclab-sta0liq-acidic-i",
            "loveclab-sta0liq-acidic-ii",
            "loveclab-sta0liq-acidic-iii",
            "loveclab-sta0liq-acidic-iv",
            "loveclab-sta0liq-basic-i",
            "loveclab-sta0liq-basic-ii",
            "loveclab-sta0liq-basic-iii",
            "loveclab-sta0liq-basic-iv",

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


};


mergeDB(db, "DB_status");


db["map"]["affinity"].pushAll((function() {
    let arr = [];
    db["group"]["acidic"].forEachFast(nameSta => {
        arr.push(nameSta, ["melting", function(unit, staEn, time) {staEn.set(this, time + 240.0)}]);
    }, true);
    db["group"]["basic"].forEachFast(nameSta => {
        arr.push(nameSta, ["melting", function(unit, staEn, time) {staEn.set(this, time + 240.0)}]);
    }, true);
    return arr;
})());
db["map"]["opposite"].pushAll((function() {
    let arr = [];
    db["group"]["acidic"].forEachFast(nameSta => {
        arr.push(nameSta, () => db["group"]["basic"]);
    }, true);
    db["group"]["basic"].forEachFast(nameSta => {
        arr.push(nameSta, () => db["group"]["acidic"]);
    }, true);
    return arr;
})());
db["group"]["lootImmune"].pushAll(db["group"]["robotOnly"]);


exports.db = db;
