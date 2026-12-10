package lovec.graphics.drawer.multiblock;

import arc.Core;
import arc.graphics.g2d.Draw;
import arc.graphics.g2d.TextureRegion;
import arc.math.Mathf;
import arc.util.Eachable;
import arc.util.Tmp;
import lovec.annotation.LCJSONTypeClass;
import mindustry.entities.units.BuildPlan;
import mindustry.gen.Building;
import mindustry.world.Block;

/**
 * Draws pistons for non-square structure.
 */
@LCJSONTypeClass
public class LCDrawMultiBlockPistons extends LCDrawMultiBlock {


    public String suffix = "-piston";
    public String darkSuffix = "-dark";
    public int sides = 4;
    public float sinMag = 4f;
    public float sinScl = 6f;
    public float sinOffset = 50f;
    public float sideOffset = 0f;
    public float lenOffset = 0f;
    public float horiOffset = 0f;
    public float angleOffset = 0f;

    protected TextureRegion[] pistonRegs;
    protected TextureRegion[] pistonDarkRegs;
    protected TextureRegion[] iconRegs;


    public LCDrawMultiBlockPistons() {
        super();

        rotate = true;
    };


    @Override
    public void load(Block blk) {
        super.load(blk);

        int len = isSymmetric ? 2 : 4;
        pistonRegs = new TextureRegion[len];
        pistonDarkRegs = new TextureRegion[len];
        iconRegs = new TextureRegion[len];
        for(int i = 0; i < len; i++) {
            pistonRegs[i] = Core.atlas.find(blk.name + suffix + "-" + i, blk.name + suffix);
            pistonDarkRegs[i] = Core.atlas.find(blk.name + suffix + darkSuffix + "-" + i, Core.atlas.find(blk.name + suffix + darkSuffix, Core.atlas.find(blk.name + suffix + "-" + i, blk.name + suffix)));
            iconRegs[i] = Core.atlas.find(blk.name + suffix + "-" + i + "-icon", Core.atlas.find(blk.name + suffix + "-" + i, blk.name + suffix));
        };
    };


    @Override
    public TextureRegion[] icons(Block blk) {
        return new TextureRegion[]{iconRegs[0]};
    };


    @Override
    public void drawPlan(Block blk, BuildPlan bPlan, Eachable<BuildPlan> bPlans) {
        TextureRegion reg = iconRegs[isSymmetric ? (bPlan.rotation % 2) : bPlan.rotation];
        if(reg.found()) {
            calcMultiBlockOff(Tmp.v1, bPlan.rotation).add(bPlan.drawx(), bPlan.drawy());
            Draw.rect(reg, Tmp.v1.x, Tmp.v1.y, calcAng(bPlan.rotation));
        };
    };


    @Override
    public void draw(Building b) {
        int ind = b.rotation % 2;
        float len_i;
        float ang_i;
        TextureRegion reg_i;
        calcMultiBlockOff(Tmp.v1, b.rotation).add(b);
        for(int i = 0; i < sides; i++) {
            len_i = Mathf.absin(b.totalProgress() + sinOffset + sideOffset * sinScl * i, sinScl, sinMag) + lenOffset;
            ang_i = Mathf.mod(calcAng(b.rotation) + angleOffset + i * 360f / sides, 360f);
            reg_i = ang_i >= 135 && ang_i < 315 ?
                pistonDarkRegs[isSymmetric ? (b.rotation % 2) : b.rotation] :
                pistonRegs[isSymmetric ? (b.rotation % 2) : b.rotation];

            if(Mathf.equal(ang_i, 315)) {
                Draw.yscl = -1f;
            };

            Tmp.v2.trns(ang_i, len_i, -horiOffset).add(Tmp.v1);
            Draw.rect(reg_i, Tmp.v2.x, Tmp.v2.y, ang_i);

            Draw.yscl = 1f;
        };
    };


};
