package lovec.type.block.factory;

import arc.math.geom.Point2;
import arc.math.geom.Vec2;
import arc.struct.IntSeq;
import arc.struct.Seq;
import arc.util.Nullable;
import arc.util.Tmp;
import lovec.content.SLCMultiBlockHandler;
import lovec.utils.SLCVersionResolver;
import mindustry.Vars;
import mindustry.game.Team;
import mindustry.gen.Building;
import mindustry.world.Block;
import mindustry.world.Build;
import mindustry.world.Tile;

/**
 * {@code DEDICATION}: Inspired by MultiBlockLib.
 */
public interface MultiBlockLinkCenterBlockFrag {


    int[] getLinkValues();
    Seq<Point2> getLinkPoints();
    IntSeq getLinkSizes();
    int[] getMultiBlockSizes();
    void setMultiBlockSizes(int w, int h);


    default void addLink(int... linkVals) {
        for(int i = 0; i < linkVals.length; i += 3) {
            getLinkPoints().add(new Point2(linkVals[i], linkVals[i + 1]));
            getLinkSizes().add(linkVals[i + 2]);
        };
    };


    default void createLinkConstructBuilds(Tile t, int size) {
        if(Vars.state.rules.infiniteResources || t == null || t.build == null) return;
        if(checkDiffMultiBlockAt(t, size, t.build.rotation, t.build)) return;

        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        int size_i;
        Tile t_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, t.build.rotation);
            t_i = SLCVersionResolver.world.tile(t.x + ponRot_i.x, t.y + ponRot_i.y);
            if(t_i == null) continue;
            t_i.setBlock(SLCMultiBlockHandler.linkConstructBlocks[size_i - 1], t.team(), 0);
            if(t_i.build instanceof MultiBlockLinkConstructBlock.MultiBlockLinkConstructBuild mlblk) {
                mlblk.updateLink(t);
            };
        };
    };


    default MultiBlockLinkBlock[] findLinkBlocks(Block blk) {
        if(blk instanceof MultiBlockUniqueLinkBlockHandler ulblk) {
            return ulblk.getLinkBlocks();
        };

        return !blk.hasPower ?
            (
                !blk.outputsLiquid ?
                    SLCMultiBlockHandler.linkBlocks :
                    SLCMultiBlockHandler.linkLiquidBlocks
            ) :
            (
                !blk.outputsLiquid ?
                    SLCMultiBlockHandler.linkPowerBlocks :
                    SLCMultiBlockHandler.linkLiquidPowerBlocks
            );
    };


    default void claimExistingLinkBuilds(Building b, Block blk, Tile t, Team team, int size, int rot) {
        MultiBlockLinkBlock[] linkBlks = findLinkBlocks(blk);
        if(linkBlks == null) return;
        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        int size_i;
        Tile t_i;
        MultiBlockLinkBlock blk_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            if(size_i < 1 || size_i > linkBlks.length) continue;
            blk_i = linkBlks[size_i - 1];
            if(blk_i == null) continue;
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, rot);
            t_i = SLCVersionResolver.world.tile(t.x + ponRot_i.x, t.y + ponRot_i.y);
            if(t_i == null || !(t_i.build instanceof MultiBlockLinkBlock.MultiBlockLinkBuild mlb)) continue;
            if(mlb.block != blk_i || mlb.team != team || mlb.tile != t_i) continue;
            if(mlb.linkedBuild != null && mlb.linkedBuild != b) continue;
            mlb.updateLink(b);
        };
    };


    default Seq<Building> createLinkBuilds(Seq<Building> out, Building b, Block blk, Tile t, Team team, int size, int rot) {
        out.clear();
        claimExistingLinkBuilds(b, blk, t, team, size, rot);
        if(checkDiffMultiBlockAt(t, size, t.build.rotation, b)) {
            if(b instanceof MultiBlockLinkCenterBuildFrag mb) {
                mb.setIsLinkValid(false);
            };
            return out;
        };

        MultiBlockLinkBlock[] linkBlks = findLinkBlocks(blk);
        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        int size_i;
        Tile t_i;
        MultiBlockLinkBlock blk_i;
        MultiBlockLinkBlock.MultiBlockLinkBuild b_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            if(linkBlks == null || size_i < 1 || size_i > linkBlks.length || linkBlks[size_i - 1] == null) {
                if(b instanceof MultiBlockLinkCenterBuildFrag mb) {
                    mb.setIsLinkValid(false);
                };
                out.clear();
                return out;
            };
            blk_i = linkBlks[size_i - 1];
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, t.build.rotation);
            t_i = SLCVersionResolver.world.tile(t.x + ponRot_i.x, t.y + ponRot_i.y);
            if(t_i == null) {
                if(b instanceof MultiBlockLinkCenterBuildFrag mb) {
                    mb.setIsLinkValid(false);
                };
                out.clear();
                return out;
            };
            if(t_i.build == null || t_i.build.team != team || t_i.build.block != blk_i) {
                t_i.setBlock(blk_i, team, 0);
            };
            b_i = (MultiBlockLinkBlock.MultiBlockLinkBuild) t_i.build;
            b_i.updateLink(b);
            out.add(b_i);
        };
        return out;
    };


    default Point2 rotateLinkPos(Point2 out, Point2 pon, int centerSize, int linkSize, int rot) {
        int
            centerOff = (centerSize + 1) % 2,
            linkOff = (linkSize + 1) % 2;

        return switch(rot) {
            case 1 -> out.set(-pon.y + centerOff - linkOff, pon.x);
            case 2 -> out.set(-pon.x + centerOff - linkOff, -pon.y + centerOff - linkOff);
            case 3 -> out.set(pon.y, -pon.x + centerOff - linkOff);
            default -> out.set(pon.x, pon.y);
        };
    };


    default boolean checkLink(Tile t, Team team, int size, int rot) {
        MultiBlockLinkBlock[] linkBlks = findLinkBlocks((Block) this);
        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        int size_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            if(linkBlks == null || size_i < 1 || size_i > linkBlks.length || linkBlks[size_i - 1] == null) return false;
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, rot);
            if(!Build.validPlace(linkBlks[size_i - 1], team, t.x + ponRot_i.x, t.y + ponRot_i.y, 0, false)) return false;
        };
        return !checkDiffMultiBlockAt(t, size, rot, null);
    };


    default boolean checkMultiBlockBuild(Building ob) {
        return ob instanceof MultiBlockLinkCenterBuildFrag || ob instanceof MultiBlockLinkBlock.MultiBlockLinkBuild || ob instanceof MultiBlockLinkConstructBlock.MultiBlockLinkConstructBuild;
    };


    default boolean checkDiffMultiBlockBuild(Building ob, @Nullable Building center) {
        if(!checkMultiBlockBuild(ob)) return false;
        if(center == null) return true;
        if(ob == center) return false;
        if(ob instanceof MultiBlockLinkBlock.MultiBlockLinkBuild mlb) {
            return mlb.linkedBuild != center;
        };
        if(ob instanceof MultiBlockLinkConstructBlock.MultiBlockLinkConstructBuild mlcb) {
            return mlcb.linkedTile == null || mlcb.linkedTile != center.tile;
        };
        return true;
    };


    default boolean checkDiffMultiBlockInRect(int tx, int ty, int w, int h, @Nullable Building center) {
        Tile ot;
        for(int j = 0; j < h; j++) {
            for(int i = 0; i < w; i++) {
                ot = SLCVersionResolver.world.tile(tx + i, ty + j);
                if(ot != null && ot.build != null && checkDiffMultiBlockBuild(ot.build, center)) return true;
            };
        };
        return false;
    };


    default boolean checkDiffMultiBlockAt(Tile t, int size, int rot, @Nullable Building center) {
        int offCenter = -(size - 1) / 2;
        if(checkDiffMultiBlockInRect(t.x + offCenter, t.y + offCenter, size, size, center)) return true;

        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        int size_i;
        Point2 ponRot_i;
        int offLink;
        for(int i = 0; i < seq1.size; i++) {
            size_i = seq2.get(i);
            if(size_i < 1) continue;
            ponRot_i = rotateLinkPos(Tmp.p3, seq1.get(i), size, size_i, rot);
            offLink = -(size_i - 1) / 2;
            if(checkDiffMultiBlockInRect(t.x + ponRot_i.x + offLink, t.y + ponRot_i.y + offLink, size_i, size_i, center)) return true;
        };
        return false;
    };


    default Vec2 calcCenterOff(Vec2 out, int size) {
        out.set(size % 2 == 0 ? -0.5f : 0f, size % 2 == 0 ? -0.5f : 0f);
        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        int size_i;
        float l = 0f, r = 0f, t = 0f, b = 0f;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            Tmp.v3.set(size_i % 2 == 0 ? 0.5f : 0f, size_i % 2 == 0 ? 0.5f : 0f).add(pon_i.x, pon_i.y);
            if(Tmp.v3.x >= 0) {
                r = Math.max(Tmp.v3.x, r);
            } else {
                l = Math.min(Tmp.v3.x, l);
            };
            if(Tmp.v3.y >= 0) {
                t = Math.max(Tmp.v3.y, t);
            } else {
                b = Math.min(Tmp.v3.x, b);
            };
        };

        return out.add((l + r) / 2f, (t + b) / 2f).scl(Vars.tilesize);
    };


    default Point2 calcMaxSize(Point2 out, int size, int rot) {
        int
            off = (size + 1) % 2,
            left = -size / 2 + off,
            right = size / 2,
            top = size / 2,
            bottom = -size / 2 + off;

        out.set(size, size);
        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        int size_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, rot);
            left = Math.min(left, ponRot_i.x);
            right = Math.max(right, ponRot_i.x);
            top = Math.max(top, ponRot_i.y);
            bottom = Math.min(bottom, ponRot_i.y);
        };

        return out.set(right - left + 1, top - bottom + 1);
    };


    default Point2 calcPosLeftBottom(Point2 out, int size) {
        int off = (size + 1) % 2;
        return out.set(-size / 2 + off, -size / 2 + off);
    };


    default Point2 calcPosRightBottom(Point2 out, int size) {
        int off = (size + 1) % 2;
        return out.set(size / 2, -size / 2 + off);
    };


    default Point2 calcPosTeamOverlay(Point2 out, int size, int rot) {
        calcPosLeftBottom(out, size);

        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        Point2 ponLB_i;
        int size_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, rot);
            ponLB_i = calcPosLeftBottom(Tmp.p2, size_i).add(ponRot_i);
            if((ponLB_i.x + ponLB_i.y) < (out.x + out.y)) {
                out.set(ponLB_i.x, ponLB_i.y);
            };
        };

        return out;
    };


    default Point2 calcPosStatusOverlay(Point2 out, int size, int rot) {
        calcPosRightBottom(out, size);

        Seq<Point2> seq1 = getLinkPoints();
        IntSeq seq2 = getLinkSizes();
        Point2 pon_i;
        Point2 ponRot_i;
        Point2 ponRB_i;
        int size_i;
        for(int i = 0; i < seq1.size; i++) {
            pon_i = seq1.get(i);
            size_i = seq2.get(i);
            ponRot_i = rotateLinkPos(Tmp.p3, pon_i, size, size_i, rot);
            ponRB_i = calcPosRightBottom(Tmp.p2, size_i).add(ponRot_i);
            if((ponRB_i.x - ponRB_i.y) > (out.x - out.y)) {
                out.set(ponRB_i.x, ponRB_i.y);
            };
        };

        return out;
    };


};
