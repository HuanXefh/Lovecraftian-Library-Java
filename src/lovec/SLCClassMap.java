package lovec;

import arc.util.Log;
import mindustry.mod.ClassMap;

/**
 * Handles class registration in {@code ClassMap}.
 * <br> {@code AI}
 */
public class SLCClassMap {


    private static int loadGenerated(ClassLoader clsLoader) {
        try {
            Class<?> generated = Class.forName("lovec.gen.SLCGeneratedClassMap", true, clsLoader);
            return generated.getMethod("registerAll").invoke(null) instanceof Integer num ? num : 0;
        } catch(ClassNotFoundException err) {
            return -1;
        } catch(ReflectiveOperationException | LinkageError | RuntimeException err) {
            Log.warn("[LOVEC] Failed to register class map: " + err);
            return -1;
        }
    };


    public static void load() {
        ClassLoader clsLoader = SLCClassMap.class.getClassLoader();
        if(clsLoader == null) clsLoader = ClassLoader.getSystemClassLoader();
        int registered = loadGenerated(clsLoader);
        Log.info("[LOVEC] Automatically registered " + registered + " class(es) to class map.");
    };


    public static int add(String key, String clsName) {
        ClassLoader clsLoader = SLCClassMap.class.getClassLoader();
        if(clsLoader == null) clsLoader = ClassLoader.getSystemClassLoader();
        try {
            Class<?> cls = Class.forName(clsName, false, clsLoader);
            add(key, cls);
            return 1;
        } catch(ClassNotFoundException | LinkageError | SecurityException err) {
            Log.warn("[LOVEC] Cannot register class " + clsName + ": " + err);
            return 0;
        }
    };
    // Overload
    public static void add(String key, Class<?> cls) {
        ClassMap.classes.put(key, cls);
    };


};
