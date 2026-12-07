/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Registers new fields in {@link UTIL_templatePatch}.
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ auxiliary ------------------------------> */


    function handleRecipeGroup(obj, jval) {
        if(jval.isObject()) {
            DB_recipe.db["gen"]["group"].push(
                jval.getString("name", "!UNDEF"),
                [
                    obj.name,
                    {
                        amtScl: jval.getFloat("amtScl", 1.0),
                        pScl: jval.getFloat("pScl", 1.0),
                    },
                ],
            );
        } else {
            DB_recipe.db["gen"]["group"].push(
                jval.asString(),
                [obj.name, {}],
            );
        };
    };


    /* <------------------------------ version ------------------------------> */


    UTIL_templatePatch
    .addCallback(
        "envDisabled",
        (obj, jval) => obj.envDisabled = UTIL_templatePatch.readEnv(jval),
    )
    .addCallback(
        "envEnabled",
        (obj, jval) => obj.envEnabled = UTIL_templatePatch.readEnv(jval),
    )
    .addCallback(
        "envRequired",
        (obj, jval) => obj.envRequired = UTIL_templatePatch.readEnv(jval),
    )
    .addCallback(
        "defaultEnv",
        (obj, jval) => obj.defaultEnv = UTIL_templatePatch.readEnv(jval),
    )
    .addCallback(
        "armored",
        (obj, jval) => {obj.noSideBlend = UTIL_templatePatch.getBool(jval, "armored", false); jval.remove("armored")},
        (obj, jval) => SLCVersionResolver.mainVer >= 8 && obj instanceof Duct,
    )
    .addCallback(
        "parent",
        (obj, jval) => obj.parent = UTIL_templatePatch.locate(ContentType.planet, jval.asString()),
        (obj, jval) => obj instanceof Planet,
    );


    /* <------------------------------ flow ------------------------------> */


    UTIL_templatePatch
    .addCallback(
        "fluidGroup",
        (obj, jval) => DB_fluid.db["group"]["elementary"][jval.asString()].push(obj.name),
        (obj, jval) => obj instanceof Liquid,
    )
    .addCallback(
        "fluidTags",
        (obj, jval) => {
            if(!jval.isArray()) {
                DB_fluid.db["group"]["fTag"][jval.asString()].push(obj.name);
            } else {
                SLCVersionResolver.mainVer <= 8 ?
                    jval.asStringArray().forEach(str => DB_fluid.db["group"]["fTag"][str].push(obj.name)) :
                    jval.asArray().each(ojval => DB_fluid.db["group"]["fTag"][ojval.asString()].push(obj.name));
            };
        },
        (obj, jval) => obj instanceof Liquid,
    );


    /* <------------------------------ recipe ------------------------------> */


    UTIL_templatePatch
    .addCallback(
        "recipeGroup",
        (obj, jval) => {
            if(jval.isArray()) {
                if(SLCVersionResolver.mainVer <= 8) {
                    let
                        i = 0,
                        iCap = jval.size;
                    while(i < iCap) {
                        handleRecipeGroup(obj, jval.get(i));
                        i++;
                    };
                } else {
                    jval.asArray().each(ojval => handleRecipeGroup(obj, ojval));
                };
            } else {
                handleRecipeGroup(obj, jval);
            };
        },
        (obj, jval) => obj instanceof Item || obj instanceof Liquid,
    );
