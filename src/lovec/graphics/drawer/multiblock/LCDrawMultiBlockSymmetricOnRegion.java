package lovec.graphics.drawer.multiblock;

import arc.Core;
import arc.graphics.Blending;
import arc.graphics.Color;
import arc.graphics.g2d.Draw;
import arc.graphics.g2d.TextureRegion;
import arc.math.Mathf;
import arc.util.Eachable;
import arc.util.Tmp;
import lovec.annotation.LCJSONTypeClass;
import lovec.graphics.SLCDraw;
import lovec.graphics.drawer.LCDrawOnRegion;
import lovec.utils.SLCVersionResolver;
import mindustry.entities.units.BuildPlan;
import mindustry.gen.Building;
import mindustry.graphics.Layer;
import mindustry.world.Block;

/**
 * Variant of {@link LCDrawOnRegion} used for symmetric non-square  structure.
 */
@LCJSONTypeClass
public class LCDrawMultiBlockSymmetricOnRegion extends LCDrawMultiBlock {


    public String offSuffix = "-off";
    public String onSuffix = "-on";
    public String onGlowSuffix = "-on-glow";
    public Color glowColor = Color.valueOf("84f491");
    public float glowAlpha = 0.5f;
    public float pulse = 0.3f;
    public float pulseScl = 10f;

    protected TextureRegion[] offRegs;
    protected TextureRegion[] onRegs;
    protected TextureRegion[] onGlowRegs;


    public LCDrawMultiBlockSymmetricOnRegion() {
        super();

        rotate = true;
        isSymmetric = true;
    };


    @Override
    public void load(Block blk) {
        super.load(blk);

        offRegs = new TextureRegion[2];
        onRegs = new TextureRegion[2];
        onGlowRegs = new TextureRegion[2];
        for(int i = 0; i < 2; i++) {
            offRegs[i] = Core.atlas.find(blk.name + offSuffix + "-" + i);
            onRegs[i] = Core.atlas.find(blk.name + onSuffix + "-" + i);
            onGlowRegs[i] = Core.atlas.find(blk.name + onGlowSuffix + "-" + i);
        };
    };


    @Override
    public void drawPlan(Block blk, BuildPlan bPlan, Eachable<BuildPlan> bPlans) {
        calcMultiBlockOff(Tmp.v1, bPlan.rotation).add(bPlan.drawx(), bPlan.drawy());
        Draw.rect(offRegs[bPlan.rotation % 2], Tmp.v1.x, Tmp.v1.y);
    };


    @Override
    public void draw(Building b) {
        calcMultiBlockOff(Tmp.v1, b.rotation).add(b);
        Draw.rect(offRegs[b.rotation % 2], Tmp.v1.x, Tmp.v1.y);
        Draw.alpha(b.warmup());
        Draw.rect(onRegs[b.rotation % 2], Tmp.v1.x, Tmp.v1.y);
        TextureRegion glowReg = onGlowRegs[b.rotation % 2];
        if(glowReg.found()) {
            SLCDraw.processZ(Layer.blockAdditive, SLCDraw.GLOW_REGION_Z_IND);
            Draw.color(glowColor, glowAlpha * b.warmup() * (1f - pulse + Mathf.absin(SLCVersionResolver.time, pulseScl, pulse)));
            Draw.blend(Blending.additive);
            Draw.rect(glowReg, Tmp.v1.x, Tmp.v1.y);
            Draw.blend();
            SLCDraw.processZ(-1f, SLCDraw.GLOW_REGION_Z_IND);
        };
        Draw.color();
    };


};
