package lovec.content;

import arc.Events;
import lovec.utils.SLCScript;
import mindustry.Vars;
import mindustry.game.EventType;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.InvocationTargetException;

public abstract class LCContentUpdater<T> {


    protected T target;
    protected long lastResolveFrameId = -1;


    public LCContentUpdater(T target, boolean beforeClientLoad) throws NoSuchFieldException, IllegalAccessException {
        this.target = target;
        targetSetInit();
        if(beforeClientLoad) {
            Events.on(EventType.ClientLoadEvent.class, ev -> {
                try {
                    clientLoadInit();
                } catch(Exception err) {
                    throw new RuntimeException(err);
                };
            });
        };
    };
    // Overload
    public LCContentUpdater(T target) throws NoSuchFieldException, IllegalAccessException {
        this(target, true);
    };


    /**
     * Called right after {@code target} is set.
     * <br> {@code LATER}.
     */
    protected void targetSetInit() throws NoSuchFieldException, IllegalAccessException {

    };


    /**
     * Called on client load.
     * <br> {@code LATER}.
     */
    protected void clientLoadInit() throws NoSuchFieldException, IllegalAccessException {

    };


    /**
     * Called to update some parameters.
     * <br> {@code LATER}.
     */
    protected void resolve() throws NoSuchFieldException, IllegalAccessException {

    };


    /**
     * Variant of {@link #resolve} that is called only once each tick.
     */
    protected void resolveOnce() throws NoSuchFieldException, IllegalAccessException {
        if(lastResolveFrameId != Vars.state.updateId) {
            lastResolveFrameId = Vars.state.updateId;
            resolve();
        };
    };


    /**
     * Whether a property exists in the delegee.
     */
    protected boolean has(Object ins, String name) throws NoSuchFieldException, IllegalAccessException {
        return SLCScript.instanceHas(ins, name);
    };
    // Overload
    protected boolean has(String name) throws NoSuchFieldException, IllegalAccessException {
        return has(target, name);
    };


    /**
     * Gets a property in the delegee.
     */
    protected Object get(Object ins, String name) throws NoSuchFieldException, IllegalAccessException {
        return SLCScript.instanceGet(ins, name);
    };
    // Overload
    protected Object get(String name) throws NoSuchFieldException, IllegalAccessException {
        return get(target, name);
    };


    /**
     * Sets a property in the delegee.
     */
    protected void set(Object ins, String name, Object val) throws NoSuchFieldException, IllegalAccessException {
        SLCScript.instanceSet(ins, name, val);
    };
    // Overload
    protected void set(String name, Object val) throws NoSuchFieldException, IllegalAccessException {
        set(target, name, val);
    };


    /**
     * Calls a method.
     */
    protected Object invoke(Object ins, String name, Object... args) throws InvocationTargetException, NoSuchMethodException, IllegalAccessException {
        return SLCScript.instanceInvoke(ins, name, args);
    };
    // Overload
    protected Object invoke(String name, Object... args) throws InvocationTargetException, NoSuchMethodException, IllegalAccessException {
        return invoke(target, name, args);
    };


    /**
     * This method has a content template version.
     */
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface FragMethod {

        String superMode() default "none";
        String boolMode() default "none";

    };


    /**
     * Arguments of this method do not always match those of the original method.
     * <br> For example, {@code setStats()} has been replaced with {@code setStats(Stats stats)} in v9.
     * <br> Mutated methods should be carefully handled in content templates (JavaScript environment) instead, do not call them from Java classes!
     */
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    public @interface MutatedMethod {

    };


};
