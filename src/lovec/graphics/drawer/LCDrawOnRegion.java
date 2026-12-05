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
 * Does not support rotation.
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
    protected TextureRegion onReg;
    protected TextureRegion onGlowReg;


    public LCDrawOnRegion() {
        super();

        rotate = false;
    };


    @Override
    public void load(Block blk) {
        offReg = Core.atlas.find(blk.name + offSuffix);
        onReg = Core.atlas.find(blk.name + onSuffix);
        onGlowReg = Core.atlas.find(blk.name + onGlowSuffix);
    };


    @Override
    public void drawPlan(Block blk, BuildPlan bPlan, Eachable<BuildPlan> bPlans) {
        calcRotatedOff(Tmp.v1, bPlan.rotation).add(bPlan.drawx(), bPlan.drawy());
        Draw.rect(offReg, Tmp.v1.x, Tmp.v1.y);
    };


    @Override
    public void draw(Building b) {
        calcRotatedOff(Tmp.v1, b.rotation).add(b);
        Draw.rect(offReg, Tmp.v1.x, Tmp.v1.y);
        Draw.alpha(b.warmup());
        Draw.rect(onReg, Tmp.v1.x, Tmp.v1.y);
        SLCDraw.processZ(Layer.blockAdditive, SLCDraw.GLOW_REGION_Z_IND);
        if(onGlowReg.found()) {
            Draw.color(glowColor, glowAlpha * b.warmup() * (1f - pulse + Mathf.absin(SLCVersionResolver.time, pulseScl, pulse)));
            Draw.blend(Blending.additive);
            Draw.rect(onGlowReg, Tmp.v1.x, Tmp.v1.y);
            Draw.blend();
        };
        SLCDraw.processZ(-1f, SLCDraw.GLOW_REGION_Z_IND);
        Draw.color();
    };


};
