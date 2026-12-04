/**
 * Database of fluid properties.
 * @module lovec/db/DB_fluid
 */


const db = {


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    group: {


        /**
         * The most basic fluid groups. Fluids in the same groups will share some parameters.
         * @type {Object<string, Array>}
         * @lovecExtensible {@link SLCModDBRegister.eleFldGrp}
         */
        elementary: {


            /** @type {Array<LiquidGn>} */
            brine: [],


            /** @type {Array<LiquidGn>} */
            acidAq: [],


            /** @type {Array<LiquidGn>} */
            baseAq: [],


            /** @type {Array<LiquidGn>} */
            acidGas: [],


            /** @type {Array<LiquidGn>} */
            baseGas: [],


            /** @type {Array<LiquidGn>} */
            acidSub: [],


            /** @type {Array<LiquidGn>} */
            baseSub: [],


            /** @type {Array<LiquidGn>} */
            alc: [],


            /** @type {Array<LiquidGn>} */
            acidAlc: [],


            /** @type {Array<LiquidGn>} */
            baseAlc: [],


            /** @type {Array<LiquidGn>} */
            oil: [],


            /** @type {Array<LiquidGn>} */
            acidOil: [],


            /** @type {Array<LiquidGn>} */
            baseOil: [],


            /** @type {Array<LiquidGn>} */
            slurry: [],


            /** @type {Array<LiquidGn>} */
            acidSlurry: [],


            /** @type {Array<LiquidGn>} */
            baseSlurry: [],


            /** @type {Array<LiquidGn>} */
            melt: [],


            /** @type {Array<LiquidGn>} */
            sMelt: [],


        },


        /**
         * Fluid tag groups, used for corrosion affinities.
         * @type {Object<string, Array>}
         * @lovecExtensible {@link SLCModDBRegister.fTag}
         */
        fTag: {


            /** @type {Array<LiquidGn>} */
            ammoniacal: [],


            /** @type {Array<LiquidGn>} */
            chloric: [],


            /** @type {Array<LiquidGn>} */
            fluoric: [],


            /** @type {Array<LiquidGn>} */
            nitrate: [],


            /** @type {Array<LiquidGn>} */
            mercuric: [],


            /** @type {Array<LiquidGn>} */
            oxidative: [],


            /** @type {Array<LiquidGn>} */
            reductive: [],


            /** @type {Array<LiquidGn>} */
            dehydrative: [],


            /** @type {Array<LiquidGn>} */
            acetylene: [],


        },


        /**
         * These fluids contain water.
         * @type {Array<LiquidGn>}
         * @lovecContentGen
         */
        aqueous: [],


        /**
         * These fluids are acidic.
         * @type {Array<LiquidGn>}
         * @lovecContentGen
         */
        acidic: [],


        /**
         * These fluids are basic.
         * @type {Array<LiquidGn>}
         * @lovecContentGen
         */
        basic: [],


        /**
         * These fluids are conductive, and cause short circuit for some blocks.
         * Automatically merges with "aqueous" group.
         * @type {Array<LiquidGn>}
         * @lovecContentGen
         */
        conductive: [],


        /**
         * These fluids will fume (extra visual effects for the puddle).
         * Don't put gas here.
         * @type {Array<LiquidGn>}
         */
        fuming: [],


        /**
         * Fluids that act like regular air.
         * @type {Array<LiquidGn>}
         */
        air: [],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    grpParam: {


        /**
         * Density for a fluid group.
         * <br> `ROW`: eleGrp, dens.
         * @type {F2Array<string, number>}
         */
        dens: [

            "acidGas", 0.00121,
            "baseGas", 0.00121,
            "acidSub", 1.2,
            "baseSub", 1.2,
            "alc", 0.95,
            "acidAlc", 0.95,
            "baseAlc", 0.95,
            "oil", 0.7,
            "acidOil", 0.7,
            "baseOil", 0.7,
            "melt", 4.0,
            "sMelt", 4.0,
            "slurry", 1.5,
            "acidSlurry", 1.5,
            "baseSlurry", 1.5,

        ],


        /**
         * Wrapped viscosity for a fluid group.
         * <br> `ROW`: eleGrp, viscWrap.
         * @type {F2Array<string, number>}
         */
        viscWrap: [

            "alc", 0.5286,
            "acidAlc", 0.5286,
            "baseAlc", 0.5286,
            "oil", 0.4856,
            "acidOil", 0.4856,
            "baseOil", 0.4856,
            "slurry", 0.7710,
            "acidSlurry", 0.7710,
            "baseSlurry", 0.7710,
            "melt", 0.6421,
            "sMelt", 0.8814,

        ],


        /**
         * Default boiling point for a fluid group.
         * <br> `ROW`: eleGrp, boilPon.
         * @type {F2Array<string, number>}
         */
        boil: [

            "brine", 100.0,
            "acidAq", 100.0,
            "baseAq", 100.0,
            "acidGas", -60.0,
            "baseGas", -60.0,
            "acidSub", 300.0,
            "baseSub", 300.0,
            "alc", 70.0,
            "acidAlc", 70.0,
            "baseAlc", 70.0,
            "oil", 200.0,
            "acidOil", 200.0,
            "baseOil", 200.0,
            "melt", 1500.0,
            "sMelt", 1500.0,
            "slurry", 100.0,
            "acidSlurry", 100.0,
            "baseSlurry", 100.0,

        ],


        /**
         * Default boiling point for a solvent.
         * <br> `ROW`: solvent, boilPon.
         * @type {F2Array<string, number>}
         */
        solventBoil: [

            "ethanol", 78.0,
            "water", 100.0,

        ],


        /**
         * Default corrosion power for a fluid group.
         * <br> `ROW`: eleGrp, corPow.
         * @type {F2Array<string, number>}
         */
        corrosion: [

            "brine", 1.0,
            "acidAq", 1.3,
            "baseAq", 1.3,
            "acidGas", 1.6,
            "baseGas", 1.6,
            "acidSub", 1.2,
            "baseSub", 1.2,
            "alc", 0.0,
            "acidAlc", 1.2,
            "baseAlc", 1.2,
            "oil", 0.0,
            "acidOil", 0.6,
            "baseOil", 0.6,
            "melt", 0.0,
            "sMelt", 0.0,
            "slurry", 0.0,
            "acidSlurry", 1.3,
            "baseSlurry", 1.3,

        ],


        /**
         * Corrosion scaling for a pair of block material group and elementary fluid group.
         * @type {Object<string, Array>}
         * @lovecExtensible {@link SLCModDBRegister.matEleCorScl}
         */
        matEleScl: {


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            wood: [

                "acidAq", 5.0,
                "baseAq", 5.0,
                "acidGas", 4.0,
                "baseGas", 4.0,
                "acidSub", 5.0,
                "baseSub", 5.0,
                "acidAlc", 10.0,
                "baseAlc", 10.0,
                "acidOil", 8.0,
                "baseOil", 8.0,
                "acidSlurry", 5.0,
                "baseSlurry", 5.0,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            copper: [],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            lead: [],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            iron: [

                "brine", 7.5,
                "acidAq", 5.0,
                "baseAq", 4.0,
                "acidGas", 5.5,
                "baseGas", 4.0,
                "acidSub", 5.5,
                "baseSub", 4.0,
                "acidSlurry", 5.5,
                "baseSlurry", 4.0,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            steel: [

                "brine", 5.0,
                "acidAq", 2.0,
                "acidGas", 2.5,
                "acidSub", 2.0,
                "acidSlurry", 2.0,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            stainless: [

                "brine", 4.0,
                "acidAq", 2.0,
                "acidGas", 2.5,
                "acidSub", 2.0,
                "acidSlurry", 2.0,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            brineProof: [

                "acidAq", 2.0,
                "acidGas", 2.5,
                "acidSub", 2.0,
                "acidSlurry", 2.0,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            acidProof: [],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            galvanized: [

                "acidAq", 5.0,
                "acidGas", 2.0,
                "acidSub", 1.5,
                "acidSlurry", 1.5,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            glass: [],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            aluminum: [

                "brine", 2.5,
                "basicAq", 5.0,
                "basicGas", 5.0,
                "basicSub", 5.0,
                "basicAlc", 5.0,
                "basicOil", 5.0,
                "basicSlurry", 5.0,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            cement: [

                "brine", 4.0,
                "acidAq", 2.5,
                "acidGas", 3.5,
                "acidSub", 2.5,
                "acidAlc", 3.0,
                "acidOil", 3.0,
                "acidSlurry", 2.5,

            ],


            /**
             * `ROW`: eleGrp, scl.
             * @type {F2Array<string, number>}
             */
            rubber: [

                "acidGas", 2.0,
                "baseGas", 2.0,
                "acidSub", 1.5,
                "baseSub", 1.5,
                "oil", 5.0,
                "acidOil", 7.5,
                "baseOil", 7.5,

            ],


        },


        /**
         * Extra corrosion multiplier for a pair of fluid tag and block material group.
         * @type {Object<string, Array>}
         * @lovecExtensible {@link SLCModDBRegister.matFTagCorScl}
         */
        matFTagScl: {


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            wood: [

                "oxidative", 5.0,
                "reductive", 5.0,
                "dehydrative", 5.0,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            copper: [

                "ammoniacal", 5.0,
                "chloric", 3.0,
                "nitrate", 3.0,
                "mercuric", 2.5,
                "acetylene", 1.0,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            lead: [

                "nitrate", 5.0,
                "mercuric", 2.5,
                "oxidative", 4.0,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            iron: [

                "nitrate", 4.0,
                "oxidative", 0.7,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            steel: [

                "nitrate", 5.0,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            stainless: [

                "chloric", 2.0,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            brineProof: [],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            acidProof: [],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            galvanized: [],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            glass: [

                "fluoric", 6.5,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            aluminum: [

                "chloric", 3.0,
                "mercuric", 5.5,

            ],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            cement: [],


            /**
             * `ROW`: fTag, scl.
             * @type {F2Array<string, number>}
             */
            rubber: [

                "fluoric", 3.5,
                "nitrate", 4.5,
                "oxidative", 3.5,

            ],


        },


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


};


SLCModDBRegister
.apply("eleFldGrp", db["group"]["elementary"])
.apply("fTag", db["group"]["fTag"])
.apply("matEleCorScl", db["grpParam"]["matEleScl"])
.apply("matFTagCorScl", db["grpParam"]["matFTagScl"]);


mergeDB(db, "DB_fluid");


db["group"]["aqueous"]
.pushAll(db["group"]["elementary"]["brine"])
.pushAll(db["group"]["elementary"]["acidAq"])
.pushAll(db["group"]["elementary"]["baseAq"])
.pushAll(db["group"]["elementary"]["slurry"])
.pushAll(db["group"]["elementary"]["acidSlurry"])
.pushAll(db["group"]["elementary"]["baseSlurry"]);


db["group"]["acidic"]
.pushAll(db["group"]["elementary"]["acidAq"])
.pushAll(db["group"]["elementary"]["acidGas"])
.pushAll(db["group"]["elementary"]["acidSub"])
.pushAll(db["group"]["elementary"]["acidAlc"])
.pushAll(db["group"]["elementary"]["acidOil"])
.pushAll(db["group"]["elementary"]["acidSlurry"]);


db["group"]["basic"]
.pushAll(db["group"]["elementary"]["baseAq"])
.pushAll(db["group"]["elementary"]["baseGas"])
.pushAll(db["group"]["elementary"]["baseSub"])
.pushAll(db["group"]["elementary"]["baseAlc"])
.pushAll(db["group"]["elementary"]["baseOil"])
.pushAll(db["group"]["elementary"]["baseSlurry"]);


db["group"]["conductive"]
.pushAll(db["group"]["aqueous"])
.pushAll(db["group"]["elementary"]["melt"])
.pushAll(db["group"]["elementary"]["sMelt"]);


exports.db = db;
