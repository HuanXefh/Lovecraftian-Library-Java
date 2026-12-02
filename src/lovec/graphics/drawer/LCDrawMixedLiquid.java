package lovec.graphics.drawer;

import arc.Core;
import arc.graphics.Color;
import arc.graphics.g2d.Draw;
import arc.graphics.g2d.TextureRegion;
import arc.util.Tmp;
import lovec.annotation.LCJSONTypeClass;
import lovec.graphics.SLCDrawf;
import lovec.utils.SLCScript;
import lovec.utils.SLCScriptUtil;
import mindustry.gen.Building;
import mindustry.world.Block;

/**
 * Draws liquid region or tile, color is determined by all liquids in the building.
 */
@LCJSONTypeClass
public class LCDrawMixedLiquid extends LCDrawer {


    public String suffix = "-liquid";
    public boolean useLiquidTile = false;
    public float padding;
    public float padLeft = -1f;
    public float padRight = -1f;
    public float padTop = -1f;
    public float padBottom = -1f;
    public float alpha = 1f;

    protected boolean firstLiq = false;
    protected TextureRegion liqReg;


    @Override
    public void load(Block blk) {
        if(!blk.hasLiquids) throw new ClassCastException(blk.name + " does not have liquid module!");

        if(!useLiquidTile) {
            liqReg = Core.atlas.find(blk.name + suffix);
        } else {
            if(padLeft < 0) padLeft = padding;
            if(padRight < 0) padRight = padding;
            if(padTop < 0) padTop = padding;
            if(padBottom < 0) padBottom = padding;
        };
    };


    @Override
    public void draw(Building b) {
        Tmp.c1.set(Color.clear);
        firstLiq = true;
        b.liquids.each((liq, amt) -> {
            if(!liq.gas && amt / b.block.liquidCapacity >= 0.1f && !SLCScriptUtil.checkCond("isAuxiliaryFluid", SLCScript.wrap(liq))) {
                if(firstLiq) {
                    firstLiq = false;
                    Tmp.c1.set(liq.color).a(amt / b.block.liquidCapacity);
                } else {
                    Tmp.c1.lerp(Tmp.c2.set(liq.color).a(amt / b.block.liquidCapacity), 0.5f);
                };
            };
        });

        calcRotatedOff(Tmp.v1, b.rotation).add(b);
        if(!useLiquidTile) {
            Draw.color(Tmp.c1, Tmp.c1.a * alpha);
            Draw.rect(liqReg, Tmp.v1.x, Tmp.v1.y, calcAng(b.rotation));
            Draw.color();
        } else {
            SLCDrawf.liquidTile(b.block.size, Tmp.v1.x, Tmp.v1.y, calcRot(b.rotation), padLeft, padRight, padTop, padBottom, false, Tmp.c1, Tmp.c1.a * alpha);
        };
    };


};
