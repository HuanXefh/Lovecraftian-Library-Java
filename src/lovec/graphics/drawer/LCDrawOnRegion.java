package lovec.graphics.drawer;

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
import lovec.utils.SLCVersionResolver;
import mindustry.entities.units.BuildPlan;
import mindustry.gen.Building;
import mindustry.graphics.Layer;
import mindustry.world.Block;

/**
 * Draws region that is switched when building is active.
 */
@LCJSONTypeClass
public class LCDrawOnRegion extends LCDrawer{


    public String offSuffix = "-off";
    public String onSuffix = "-on";
    public String onGlowSuffix = "-on-glow";
    public Color glowColor = Color.valueOf("84f491");
    public float glowAlpha = 0.5f;
    public float pulse = 0.3f;
    public float pulseScl = 10f;

    protected TextureRegion offReg;
    protected TextureRegion[] offRegs;
    protected TextureRegion onReg;
    protected TextureRegion[] onRegs;
    protected TextureRegion onGlowReg;
    protected TextureRegion[] onGlowRegs;


    @Override
    public void load(Block blk) {
        if(!blk.rotate) {
            offReg = Core.atlas.find(blk.name + offSuffix);
            onReg = Core.atlas.find(blk.name + onSuffix);
            onGlowReg = Core.atlas.find(blk.name + onGlowSuffix);
        } else {
            offRegs = new TextureRegion[4];
            onRegs = new TextureRegion[4];
            onGlowRegs = new TextureRegion[4];
            for(int i = 0; i < 4; i++) {
                offRegs[i] = Core.atlas.find(blk.name + offSuffix + "-" + i);
                onRegs[i] = Core.atlas.find(blk.name + onSuffix + "-" + i);
                onGlowRegs[i] = Core.atlas.find(blk.name + onGlowSuffix + "-" + i);
            };
        };
    };


    @Override
    public void drawPlan(Block blk, BuildPlan bPlan, Eachable<BuildPlan> bPlans) {
        calcRotatedOff(Tmp.v1, bPlan.rotation).add(bPlan.drawx(), bPlan.drawy());
        if(!blk.rotate) {
            Draw.rect(offReg, Tmp.v1.x, Tmp.v1.y);
        } else {
            Draw.rect(offRegs[bPlan.rotation], Tmp.v1.x, Tmp.v1.y);
        };
    };


    @Override
    public void draw(Building b) {
        calcRotatedOff(Tmp.v1, b.rotation).add(b);
        if(!b.block.rotate) {
            Draw.rect(offReg, Tmp.v1.x, Tmp.v1.y);
            Draw.alpha(b.warmup());
            Draw.rect(onReg, Tmp.v1.x, Tmp.v1.y);
            if(onGlowReg.found()) {
                SLCDraw.processZ(Layer.blockAdditive, SLCDraw.GLOW_REGION_Z_IND);
                Draw.color(glowColor, glowAlpha * b.warmup() * (1f - pulse + Mathf.absin(SLCVersionResolver.time, pulseScl, pulse)));
                Draw.blend(Blending.additive);
                Draw.rect(onGlowReg, Tmp.v1.x, Tmp.v1.y);
                Draw.blend();
                SLCDraw.processZ(-1f, SLCDraw.GLOW_REGION_Z_IND);
            };
            Draw.color();
        } else {
            Draw.rect(offRegs[b.rotation], Tmp.v1.x, Tmp.v1.y);
            Draw.alpha(b.warmup());
            Draw.rect(onRegs[b.rotation], Tmp.v1.x, Tmp.v1.y);
            TextureRegion glowReg = onGlowRegs[b.rotation];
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


};
