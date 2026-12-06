package lovec.utils;

import arc.struct.ObjectSet;
import lovec.annotation.LCFromScript;
import lovec.utils.extend.SLCNativeArray;
import mindustry.Vars;
import mindustry.gen.Building;
import mindustry.gen.Bullet;
import mindustry.type.Liquid;
import rhino.*;

import static lovec.utils.SLCScript.*;

/**
 * Utility methods directly related to Lovec modules.
 */
public class SLCScriptUtil {


    private static final StringBuilder splitterPayloadStrBuilder = new StringBuilder();
    private static final char splitterChar = ';';
    private static final String splitter = ";;";
    private static final String splitterNumberTag = "D@";
    private static final String splitterBooleanTag = "B@";
    private static final String splitterStringTag = "S@";
    private static final String splitterNullTag = "N@";

    public static ObjectSet<Liquid> auxSet = new ObjectSet<>();

    @LCFromScript(source = "GLB_varGen")
    public static Liquid auxPres;
    @LCFromScript(source = "GLB_varGen")
    public static Liquid auxVac;
    @LCFromScript(source = "GLB_varGen")
    public static Liquid auxTor;
    @LCFromScript(source = "GLB_varGen")
    public static Liquid auxRpm;


    /* <------------------------------ util ------------------------------> */


    /**
     * Converts arguments into splitter payload string for packets.
     * Should only be used for primitive values. Does not support array and JSON object.
     */
    public static String packSplitterPayload(Scriptable arguments) {
        int i = 0;
        int iCap = SLCScript.toInt(ScriptableObject.getProperty(arguments, "length"));
        Object val;
        splitterPayloadStrBuilder.setLength(0);
        while(i < iCap) {
            val = ScriptableObject.getProperty(arguments, i);
            if(SLCScript.isNull(val)) {
                splitterPayloadStrBuilder.append(splitterNullTag);
            } else if(val instanceof Number) {
                splitterPayloadStrBuilder.append(splitterNumberTag);
                splitterPayloadStrBuilder.append(val);
            } else if(val instanceof Boolean) {
                splitterPayloadStrBuilder.append(splitterBooleanTag);
                splitterPayloadStrBuilder.append(val);
            } else {
                splitterPayloadStrBuilder.append(splitterStringTag);
                splitterPayloadStrBuilder.append(val);
            };
            splitterPayloadStrBuilder.append(splitter);
            i++;
        };
        return splitterPayloadStrBuilder.toString();
    };


    private static Object processSplitterPayloadVal(String val) {
        if(val.equals(splitterNullTag)) return null;
        String tag = val.substring(0, 2);
        return switch (tag) {
            case splitterNumberTag -> Float.parseFloat(val.substring(2));
            case splitterBooleanTag -> Boolean.parseBoolean(val.substring(2));
            case splitterStringTag -> val.substring(2);
            default -> throw new IllegalArgumentException("Invalid splitter payload tag: " + tag);
        };
    };


    /**
     * Converts a splitter payload string back into an array of strings.
     * Result array is reused!
     */
    public static NativeArray unpackSplitterPayload(String payload, int ind) {
        NativeArray arr = SLCScript.ensureArray("SLCScriptUtil.unpackSplitterPayload.tmpArr" + ind);
        SLCNativeArray.clear(arr);
        int i = 0;
        int iCap = payload.length() - 1;
        char l1, l2;
        splitterPayloadStrBuilder.setLength(0);
        while(i < iCap) {
            l1 = payload.charAt(i);
            if(l1 == splitterChar) {
                l2 = payload.charAt(i + 1);
                if(l2 == splitterChar) {
                    i++;
                    SLCNativeArray.push(arr, processSplitterPayloadVal(splitterPayloadStrBuilder.toString()));
                    splitterPayloadStrBuilder.setLength(0);
                };
            } else {
                splitterPayloadStrBuilder.append(l1);
            };
            i++;
        };
        return arr;
    };
    // Overload
    public static NativeArray unpackSplitterPayload(String payload) {
        return unpackSplitterPayload(payload, 0);
    };


    /**
     * {@code checkSubInsOfTemp(ct, tempName)}.
     */
    public static boolean checkTemplate(Object ct, String tempName) {
        NativeObject scope = SLCScript.toObject(SLCScript.get("__javaInternal__"));
        scope.put("SLCScriptUtil.checkTemplate.ct", scope, ct);
        scope.put("SLCScriptUtil.checkTemplate.tempName", scope, tempName);

        return (boolean) Context.getContext().evaluateString(
            Vars.mods.getScripts().scope,
            "checkSubInsOfTemp(__javaInternal__['SLCScriptUtil.checkTemplate.ct'], __javaInternal__['SLCScriptUtil.checkTemplate.tempName'])",
            "LCScriptUtil_checkTemplate.js",
            0
        );
    };


    /**
     * {@code syncChance(name, trueChance)}.
     */
    public static boolean syncChance(String name, float trueChance) {
        NativeObject scope = SLCScript.toObject(SLCScript.get("__javaInternal__"));
        scope.put("SLCScriptUtil.syncChance.name", scope, name);
        scope.put("SLCScriptUtil.syncChance.trueChance", scope, trueChance);

        return (boolean) Context.getContext().evaluateString(
            Vars.mods.getScripts().scope,
            "syncChance(__javaInternal__['SLCScriptUtil.syncChance.name'], __javaInternal__['SLCScriptUtil.syncChance.trueChance'])",
            "LCScriptUtil_syncChance.js",
            0
        );
    };


    /**
     * {@code syncChanceDelta(name, trueChance)}.
     */
    public static boolean syncChanceDelta(String name, float trueChance) {
        NativeObject scope = SLCScript.toObject(SLCScript.get("__javaInternal__"));
        scope.put("SLCScriptUtil.syncChanceDelta.name", scope, name);
        scope.put("SLCScriptUtil.syncChanceDelta.trueChance", scope, trueChance);

        return (boolean) Context.getContext().evaluateString(
                Vars.mods.getScripts().scope,
                "syncChanceDelta(__javaInternal__['SLCScriptUtil.syncChanceDelta.name'], __javaInternal__['SLCScriptUtil.syncChanceDelta.trueChance'])",
                "LCScriptUtil_syncChanceDelta.js",
                0
        );
    };


    /* <------------------------------ GLB_param ------------------------------> */


    /**
     * Gets a condition in {@code GLB_param}.
     */
    @SuppressWarnings("ConstantConditions")
    public static boolean getParamCond(String name) {
        return (boolean) SLCScript.get(name, GLB_param);
    };


    /**
     * Gets a number in {@code GLB_param}.
     */
    public static float getParamNum(String name) {
        return SLCScript.toFloat(SLCScript.get(name, GLB_param));
    };


    /**
     * Gets a string in {@code GLB_param}.
     */
    public static String getParamStr(String name) {
        return SLCScript.toString(SLCScript.get(name, GLB_param));
    };


    /* <------------------------------ GLB_timer ------------------------------> */


    /**
     * Gets timer state in {@code GLB_timer}.
     */
    @SuppressWarnings("ConstantConditions")
    public static boolean checkTimer(String name) {
        return (boolean) SLCScript.get(name, GLB_timer);
    };


    /* <------------------------------ BOX_trigger ------------------------------> */


    /**
     * Fires a trigger defined in {@code BOX_trigger}.
     * The first argument should be trigger name.
     */
    public static void fireTrigger(Object... args) {
        SLCScript.invoke("fire", BOX_trigger, args);
    };


    /* <------------------------------ MDL_cond ------------------------------> */


    /**
     * Applies condition check base off {@code MDL_cond}.
     */
    public static boolean checkCond(String nameFun, Object... args) {
        return (boolean) SLCScript.invoke(nameFun, MDL_cond, args);
    };


    /**
     * Whether given liquid is an auxiliary fluid.
     */
    public static boolean checkAux(Liquid liq) {
        return auxSet.contains(liq);
    };


    /* <------------------------------ MDL_prop ------------------------------> */


    /**
     * {@code MDL_prop.getBulX(bul)}.
     */
    public static float getBulX(Bullet bul) {
        return SLCScript.toFloat(SLCScript.invoke("getBulX", MDL_prop, bul));
    };


    /**
     * {@code MDL_prop.getBulY(bul)}.
     */
    public static float getBulY(Bullet bul) {
        return SLCScript.toFloat(SLCScript.invoke("getBulY", MDL_prop, bul));
    };


    /* <------------------------------ MDL_reaction ------------------------------> */


    /**
     * Simply calls {@code MDL_reaction.handleReaction}.
     */
    public static void handleReaction(Object reac1, Object reac2, float pMtp, Object t0e) {
        SLCScript.invoke("handleReaction", MDL_reaction, SLCScript.wrap(reac1), SLCScript.wrap(reac2), pMtp, SLCScript.wrap(t0e));
    };
    // Overload
    public static void handleReaction(Object reac1, Object reac2, float pMtp) {
        handleReaction(reac1, reac2, pMtp, null);
    };


    /* <------------------------------ MDL_recipeDict ------------------------------> */


    /**
     * Gets consumption amount from recipe dictionary.
     */
    public static float getConsAmt(String ctName, String blkName) {
        return SLCScript.toFloat(SLCScript.invoke("getConsAmt", MDL_recipeDict, ctName, blkName));
    };
    // Overload
    public static float getConsAmt(String ctName, Building b) {
        return SLCScript.toFloat(SLCScript.invoke("getConsAmtByBuild", MDL_recipeDict, ctName, b));
    };


    /**
     * Gets production amount from recipe dictionary.
     */
    public static float getProdAmt(String ctName, String blkName) {
        return SLCScript.toFloat(SLCScript.invoke("getProdAmt", MDL_recipeDict, ctName, blkName));
    };
    // Overload
    public static float getProdAmt(String ctName, Building b) {
        return SLCScript.toFloat(SLCScript.invoke("getProdAmtByBuild", MDL_recipeDict, ctName, b));
    };


};
