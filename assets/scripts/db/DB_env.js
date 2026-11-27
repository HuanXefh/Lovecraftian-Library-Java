/**
 * Database of environmental blocks, planets and maps, basically everything related to a map.
 * @module lovec/db/DB_env
 */


const db = {


    param: {


        pla: {


            /**
             * Wind attribute multiplier for a planet.
             * <br> `ROW`: pla, mtp.
             * @type {F2Array<PlanetGn, number>}
             */
            wind: [],


            /**
             * Global heat for a planet.
             * 1.0 here equals 100.0 HU.
             * <br> `ROW`: pla, heat.
             * @type {F2Array<PlanetGn, number>}
             */
            heat: [],


            /**
             * Base pollution for a planet.
             * <br> `ROW`: pla, pol.
             * @type {F2Array<PlanetGn, number>}
             */
            pol: [],


        },


        map: {


            /**
             * Noise layer drawn for a map.
             * <br> `ROW`: nameMap, noiseLayArgs.
             * @type {F2Array<string, NoiseLayerArguments>}
             */
            noise: [],


            /**
             * Weather entries for a map (always permanent), used for campaign maps but works for any map.
             * No need to set weathers for those maps in editor, it doesn't work in campaign anyway.
             * <br> `ROW`: nameMap, nameWeas.
             * @type {F2Array<string, Array<string>>}
             */
            weaEn: [],


            /**
             * Wind attribute multiplier for a map.
             * <br> `ROW`: nameMap, mtp.
             * @type {F2Array<string, number>}
             */
            wind: [],


            /**
             * Global heat for a map.
             * <br> `ROW`: nameMap, heat.
             * @type {F2Array<string, number>}
             */
            heat: [],


            /**
             * Base pollution for a map.
             * <br> `ROW`: nameMap, pol.
             * @type {F2Array<string, number>}
             */
            pol: [],


        },


    },


    map: {


        rule: {


            /**
             * Default values for campaign rules of some planet.
             * <br> `ROW`: namePla, ruleM.
             * @type {F2Array<string, CFunction<CampaignRules>>}
             */
            campaign: [],


            /**
             * Maps a planet to a rule setter function, that sets planet rules.
             * Fog should be set in campaign rules, you should ask Anuke why.
             * <br> `ROW`: namePla, ruleM.
             * @type {F2Array<string, CFunction<Rules>>}
             */
            planet: [],


        },


        /**
         * Maps a random overlay tag to a region array getter function.
         * <br> `ROW`: tag, regsF.
         * @type {F2Array<string, F0Function<Array<TextureRegion>>>}
         */
        randRegTag: [],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    group: {


        map: {


            /**
             * These maps are considered as cave, where flying units cannot go over walls.
             * @type {Array<string>}
             */
            cave: [],


            /**
             * Impossible to build anything when playing these maps.
             * @type {Array<string>}
             */
            noBuild: [],


        },


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    grpParam: {


        floor: {


            /**
             * Used to set speed multiplier of floor blocks in the same material group.
             * See {@link ENV_materialFloor}.
             * <br> `ROW`: matGrp, spdMtp.
             * @type {F2Array<string, number>}
             */
            speed: [

                "none", 1.0,
                "dirt", 0.9,
                "grass", 0.85,
                "gravel", 0.65,
                "ice", 0.9,
                "rock", 1.0,
                "salt", 0.8,
                "sand", 0.75,
                "snow", 0.8,

            ],


            /**
             * Maps a liquid floor material to some cache layer.
             * <br> `ROW`: matGrp, cacheLay.
             * @type {F2Array<string, CacheLayer>}
             */
            cacheLayer: [

                "none", CacheLayer.water,
                "lava", fetchCacheLayer("lovec-lava"),
                "puddle", fetchCacheLayer("lovec-puddle"),
                "river", fetchCacheLayer("lovec-river"),
                "sea", fetchCacheLayer("lovec-sea"),

            ],


            /**
             * Used to more deeply set properties of some floor material.
             * <br> `ROW`: matGrp, propM.
             * <br> `ARGS`: flr, setupVanillaProp.
             * @type {F2Array<string, C2Function<Floor, boolean>>}
             */
            extraSetter: [

                "ice", (flr, setupVanillaProp) => {
                    if(setupVanillaProp) {
                        flr.dragMultiplier = 0.35;
                        flr.albedo = 0.6;
                    };
                },

                "lava", (flr, setupVanillaProp) => {
                    if(setupVanillaProp) {
                        flr.speedMultiplier = 0.05;
                        flr.albedo = 0.2;
                        flr.emitLight = true;
                        flr.lightRadius = 40.0;
                        if(flr.lightColor.equals(Color.white)) {
                            flr.lightColor = Color.valueOf("faae7560");
                        };
                    };
                },

            ],


            /**
             * These liquid floor materials have default `walkSound` (same as vanilla water).
             * Used when you don't feel like making a sound for the material.
             * @type {Array<string>}
             */
            splashMaterial: [

                "none",
                "lava",
                "puddle",
                "river",

            ],


        },


        /**
         * Tree parameters used for tree types.
         * See {@link ENV_baseTree}.
         * <br> `ROW`: treeGrp, treeData.
         * @type {F2Array<string, TreeData>}
         */
        tree: [

            "tree",
            {
                scl: 1.0,
                mag: 1.0,
                wob: 1.0,
                attrsF: () => [
                    "lovec-attr0blk-tree",
                    "lovec-attr0blk-hard-tree",
                ],
            },

            "bush",
            {
                scl: 0.5,
                mag: 1.5,
                wob: 0.7,
                attrsF: () => DB_item.db["map"]["attr"]["bush"].readCol(2, 0),
            },

            "fungi",
            {
                scl: 3.0,
                mag: 0.4,
                wob: 0.3,
                attrsF: () => [
                    "lovec-attr0blk-fungi",
                    "lovec-attr0blk-hard-fungi",
                ],
            },

        ],


    },


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    /**
     * Maps name of some root node to localized name of some content.
     * <br> `ROW`: nameRoot, ct.
     * @type {F2Array<string, ContentGn>}
     */
    nodeRootNameMap: [],


    /* <------------------------------ CHUNK SPLITTER ------------------------------> */


    /**
     * Extra teams to be added into {@link GLB_varGen.mainTeams}.
     * This affects team-based mechanics like CEP.
     * @type {Array<Team>}
     */
    extraMainTeam: [],


};


mergeDB(db, "DB_env");


exports.db = db;
