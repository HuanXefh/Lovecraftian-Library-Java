package lovec.content.updater;

import arc.math.Mathf;
import arc.struct.ObjectMap;
import arc.struct.Seq;
import arc.util.Nullable;
import arc.util.Time;
import lovec.content.LCBuildUpdater;
import lovec.content.LCContentUpdater;
import lovec.content.LCRecipeUpdater;
import lovec.math.struct.LCMeanArray;
import lovec.utils.SLCScript;
import lovec.utils.SLCScriptUtil;
import mindustry.Vars;
import mindustry.gen.Building;
import mindustry.type.Item;
import mindustry.type.Liquid;
import mindustry.world.blocks.distribution.DirectionalUnloader;
import mindustry.world.blocks.production.GenericCrafter;
import mindustry.world.blocks.storage.Unloader;
import rhino.NativeObject;

import java.lang.reflect.InvocationTargetException;
import java.util.Objects;

public class INTFBLKRecipeHandlerUpdater extends LCContentUpdater<GenericCrafter> {


    protected NativeObject rcMdl;
    protected boolean disableDump;
    protected boolean involvedInErekirHeat;


    public INTFBLKRecipeHandlerUpdater(GenericCrafter blk) throws NoSuchFieldException, IllegalAccessException {
        super(blk);
    };


    @Override
    protected void targetSetInit() throws NoSuchFieldException, IllegalAccessException {
        rcMdl = SLCScript.toObject(get("rcMdl"));
        disableDump = SLCScript.toBoolean(get("disableDump"));
    };


    @Override
    protected void clientLoadInit() throws NoSuchFieldException, IllegalAccessException {
        involvedInErekirHeat = SLCScript.toBoolean(get("isErekirHeatConsumer")) || SLCScript.toBoolean(get("isErekirHeatConsumer"));
    };


    public class INTFBRecipeHandlerUpdater extends LCBuildUpdater<GenericCrafter.GenericCrafterBuild, GenericCrafter> {


        protected Object keyCt;
        protected boolean blk$useAutoSelection;

        protected boolean hasRun;
        protected boolean hasStopped;
        protected static float stopTimeThr = 300f;
        protected float stopTimeCur;

        protected float lastProgInc;
        protected float lastLiqProgInc;

        protected int lastItemAmt = -1;
        protected int[] itemAcceptArr;
        protected int lastLiqAmt = -1;
        protected int[] liqAcceptArr;

        protected String rcHeader;
        protected NativeObject rc;
        protected NativeObject lastRc;
        protected LCRecipeUpdater rcUpdater;
        protected @Nullable ObjectMap<Item, String> keyItemHeaderMap;
        protected @Nullable ObjectMap<Liquid, String> keyFldHeaderMap;


        public INTFBRecipeHandlerUpdater(GenericCrafter.GenericCrafterBuild b) throws NoSuchFieldException, IllegalAccessException {
            super(b);
        };


        protected void resolveAcceptArr(boolean forceRecache) {
            Seq<Item> itemSeq = Vars.content.items();
            Seq<Liquid> liqSeq = Vars.content.liquids();
            if(lastItemAmt != itemSeq.size || forceRecache) {
                lastItemAmt = itemSeq.size;
                itemAcceptArr = new int[lastItemAmt];
            };
            if(lastLiqAmt != liqSeq.size || forceRecache) {
                lastLiqAmt = liqSeq.size;
                liqAcceptArr = new int[lastLiqAmt];
            };
        };
        // Overload
        protected void resolveAcceptArr() {
            resolveAcceptArr(false);
        };


        protected void resolveRecipe() throws NoSuchFieldException, IllegalAccessException {
            rc = SLCScript.toObject(get("rc"));
            if(rc != lastRc) {
                rcHeader = SLCScript.toString(get("rcHeader"));
                lastRc = rc;
                rcUpdater = (LCRecipeUpdater) rc.get("updater");
                keyItemHeaderMap = (ObjectMap<Item, String>) rc.get("keyItemHeaderMap");
                keyFldHeaderMap = (ObjectMap<Liquid, String>) rc.get("keyFldHeaderMap");
            };
        };


        @Override
        public void resolve() throws NoSuchFieldException, IllegalAccessException {
            keyCt = get("keyCt");
            blk$useAutoSelection = SLCScript.toBoolean(get("blk$useAutoSelection"));

            hasRun = SLCScript.toBoolean(get("hasRun"));
            resolveAcceptArr();

            if(b.efficiency >= 0.0001f && b.shouldConsume()) {
                lastProgInc = SLCScript.toFloat(get("lastProgInc"));
                lastLiqProgInc = SLCScript.toFloat(get("lastLiqProgInc"));
            };

            resolveRecipe();
        };


        @FragMethod
        public void updateTile() throws NoSuchFieldException, IllegalAccessException, InvocationTargetException, NoSuchMethodException {
            resolveOnce();

            if(blk$useAutoSelection) {
                SLCScript.protoInvoke("updateAutoSelection", rc, b);
                // Update recipe in case that recipe has been changed in auto-selection
                resolveRecipe();
            };
            invoke("ex_updateRcParam", rcMdl, rcHeader, false);
            invoke("ex_onRcUpdate");
            set("hasStopped", hasStopped = stopTimeCur > stopTimeThr);

            if(involvedInErekirHeat) {
                SLCScript.protoInvoke("updateErekirHeat", rc, b);
            };

            if(b.efficiency < 0.0001f || !b.shouldConsume()) {
                b.warmup = Mathf.approachDelta(b.warmup, 0f, blk.warmupSpeed);
                if(hasRun) {
                    stopTimeCur = b.warmup >= 0.1f ? 0f : (stopTimeCur + Time.delta);
                };
            } else {
                b.warmup = Mathf.approachDelta(b.warmup, b.warmupTarget(), blk.warmupSpeed);
                b.progress += lastProgInc * b.warmup;
                if(b.warmup > 0.9f) {
                    set("hasRun", hasRun = true);
                    stopTimeCur = b.efficiency >= 0.3f ? 0f : (stopTimeCur + Time.delta);
                };
                if(b.progress >= 1f) {
                    b.progress %= 1f;
                    b.craft();
                };

                rcUpdater.craftContinuous(b, lastLiqProgInc);
                rcUpdater.consumeContinuous(b, lastLiqProgInc);
                if(Mathf.chanceDelta(blk.updateEffectChance * b.warmup)) {
                    float spread = blk.size / 2f * Vars.tilesize;
                    blk.updateEffect.at(b.x + Mathf.range(spread), b.y + Mathf.range(spread));
                };
                invoke("ex_onRcRun");
                if(hasStopped) {
                    invoke("ex_onRcStoppedRun");
                };
            };

            b.totalProgress += b.warmup * b.edelta();
            if(!disableDump) {
                rcUpdater.dump(b);
            };
        };


        protected boolean ensureSelectedUnloader(Building ob) {
            // Unloaders must be configured, otherwise auto-selection will boom
            return ob instanceof Unloader.UnloaderBuild ub ?
                ub.sortItem != null :
                ob instanceof DirectionalUnloader.DirectionalUnloaderBuild dub ?
                    dub.unloadItem != null :
                    true;
        };


        @FragMethod(boolMode = "and")
        public boolean acceptItem(Building b_f, Item item) throws NoSuchFieldException, IllegalAccessException {
            if(b.items == null || b.items.get(item) >= b.getMaximumAccepted(item)) return false;
            resolveOnce();
            if(
                blk$useAutoSelection && keyItemHeaderMap != null && SLCScriptUtil.checkTimer("secTwo")
                    && !Objects.equals(item, keyCt) && b_f != b && ensureSelectedUnloader(b_f)
                    && keyItemHeaderMap.containsKey(item) && !((boolean) SLCScript.protoInvoke("checkOutput", rc, item))
            ) {
                set("keyCt", SLCScript.wrap(keyCt = item));
            };
            if(itemAcceptArr[item.id] == 0) {
                itemAcceptArr[item.id] = (boolean) SLCScript.protoInvoke("checkInput", rc, item) ? 2 : 1;
            };
            return itemAcceptArr[item.id] == 2;
        };


        @FragMethod(boolMode = "and")
        public boolean acceptLiquid(Building b_f, Liquid liq) throws NoSuchFieldException, IllegalAccessException {
            if(b.liquids == null || b.liquids.get(liq) >= blk.liquidCapacity) return false;
            resolveOnce();
            if(
                blk$useAutoSelection && keyFldHeaderMap != null && SLCScriptUtil.checkTimer("secTwo")
                    && !Objects.equals(liq, keyCt) && b_f != b
                    && keyFldHeaderMap.containsKey(liq) && !((boolean) SLCScript.protoInvoke("checkOutput", rc, liq))
            ) {
                set("keyCt", SLCScript.wrap(keyCt = liq));
            };
            if(liqAcceptArr[liq.id] == 0) {
                liqAcceptArr[liq.id] = (boolean) SLCScript.protoInvoke("checkInput", rc, liq) ? 2 : 1;
            };
            return liqAcceptArr[liq.id] == 2;
        };


        protected float calcProgInc(float time) {
            float inc;
            if(blk.ignoreLiquidFullness) {
                inc = b.edelta() / time / rcUpdater.rcTimeScl;
            } else {
                float val = 1f;
                float scl = 1f;
                boolean cond = false;

                int iCap = rcUpdater.coArr.length;
                if(b.liquids != null && iCap > 0) {
                    val = 0f;
                    float tmpVal;
                    int i = 0;
                    Liquid liq;
                    float amt;
                    while(i < iCap) {
                        liq = (Liquid) rcUpdater.coArr[i];
                        amt = SLCScript.toFloat(rcUpdater.coArr[i + 1]);
                        tmpVal = amt < 0.0001f ? 1f : (blk.liquidCapacity - b.liquids.get(liq)) / (amt * b.edelta());
                        val = Math.max(val, tmpVal);
                        if(!SLCScriptUtil.checkAux(liq)) {
                            scl = Math.min(scl, tmpVal);
                        };
                        cond = true;
                        i += 2;
                    };
                };
                if(!cond) {
                    val = 1f;
                };
                inc = b.edelta() / time * (blk.dumpExtraLiquid ? Math.min(val, 1f) : scl) / rcUpdater.rcTimeScl;
            };
            return Float.isNaN(inc) ? 0f : inc;
        };


        @FragMethod
        public void ex_onRcParamUpdate() throws NoSuchFieldException, IllegalAccessException, InvocationTargetException, NoSuchMethodException {
            resolveOnce();

            set("rcEffc", invoke("ex_calcRcEffcTarget"));
            set("lastProgInc", calcProgInc(blk.craftTime));
            set("lastLiqProgInc", calcProgInc(1f));
            set("lastCanAdd", rcUpdater.checkCanAdd(b));

            invoke("ex_updateAttrEffc");
        };


        @FragMethod
        public void ex_resetRcParam() throws NoSuchFieldException, IllegalAccessException {
            resolveAcceptArr(true);
            SLCScript.globalInvoke("forceUpdateBlockFrag");

            if(!SLCScriptUtil.getParamCond("UPDATE_SUPPRESSED")) {
                b.progress = 0f;
                if(b.liquids != null) {
                    b.liquids.clear();
                };
            };
            b.efficiency = 0f;
            set("lastOptEffc", 1f);
            set("rcEffc", 0f);
            ((LCMeanArray) get("rcEffcMeanArr")).clear();

            b.proximity.each(Building::onProximityUpdate);
        };


    };


};
