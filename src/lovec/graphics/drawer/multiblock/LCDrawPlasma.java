package lovec.graphics.drawer.multiblock;

import arc.Core;
import arc.graphics.Blending;
import arc.graphics.Color;
import arc.graphics.g2d.Draw;
import arc.graphics.g2d.TextureRegion;
import arc.math.Mathf;
import arc.util.Tmp;
import lovec.annotation.LCJSONTypeClass;
import lovec.graphics.drawer.LCDrawer;
import lovec.utils.SLCVersionResolver;
import mindustry.gen.Building;
import mindustry.graphics.Drawf;
import mindustry.world.Block;

/**
 * Draws plasma. Light is optional.
 */
@LCJSONTypeClass
public class LCDrawPlasma extends LCDrawer {


    public String suffix = "-plasma";
    public int amount = 4;
    public Color color1 = Color.valueOf("ffffff30");
    public Color color2 = Color.valueOf("ffffff15");
    public boolean hasLight = false;

    protected TextureRegion[] plasmaRegs;


    @Override
    public void load(Block blk) {
        if(hasLight) {
            blk.emitLight = true;
        };
        plasmaRegs = new TextureRegion[amount];
        for(int i = 0; i < plasmaRegs.length; i++) {
            plasmaRegs[i] = Core.atlas.find(blk.name + suffix + i);
        };
    };


    @Override
    public void draw(Building b) {
        Draw.blend(Blending.additive);
        calcRotatedOff(Tmp.v1, b.rotation).add(b);
        float w;
        for(int i = 0; i < plasmaRegs.length; i++) {
            w = ((float) plasmaRegs[i].width * plasmaRegs[i].scl() - 3f + Mathf.absin(SLCVersionResolver.time, 2f + i, 5f - i / 2f));
            Draw.color(color1, color2, (float) i / plasmaRegs.length);
            Draw.alpha((0.3f + Mathf.absin(SLCVersionResolver.time, 2f + i * 2f, 0.3f + i * 0.05f)) * b.warmup() * Draw.getColor().a);
            Draw.rect(plasmaRegs[i], Tmp.v1.x, Tmp.v1.y, w, w, b.totalProgress() * (12f + i * 6f));
        };
        Draw.color();
        Draw.blend();
    };


    @Override
    public void drawLight(Building b) {
        if(hasLight) {
            calcRotatedOff(Tmp.v1, b.rotation).add(b);
            Drawf.light(Tmp.v1.x, Tmp.v1.y, (110f + Mathf.absin(5f, 5f)) * b.warmup(), Tmp.c1.set(color2).lerp(color1, Mathf.absin(7f, 0.2f)), 0.8f * b.warmup());
        };
    };


};
