package lovec.type.block.factory;

import arc.Core;
import arc.graphics.g2d.TextureRegion;
import arc.math.geom.Point2;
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
import mindustry.world.Tile;
import mindustry.world.blocks.ConstructBlock;
import mindustry.world.meta.BuildVisibility;

/**
 * Internal block type for multi-block structure in construction.
 * <br> {@code DEDICATION}: Inspired by MultiBlockLib.
 */
public class MultiBlockLinkConstructBlock extends Block {


    public MultiBlockLinkConstructBlock(String name) {
        super(name);

        update = true;
        buildVisibility = BuildVisibility.hidden;
        inEditor = false;
        destructible = true;
        breakable = false;
        rebuildable = false;
        solid = true;
        squareSprite = false;
    };


    @Override
    public void load() {
        super.load();
        localizedName = Core.bundle.get("block.lovec-multiblock-link-block.name");
        region = Core.atlas.find("lovec-ast-link-block");
    };


    @Override
    public void loadIcon() {
        fullIcon = uiIcon = Core.atlas.find("lovec-ast-link-block");
    };


    @Override
    public boolean isHidden() {
        return true;
    };


    @Override
    public boolean canBreak(Tile tile) {
        return false;
    };




    public class MultiBlockLinkConstructBuild extends Building {


        public @Nullable Tile linkedTile;
        public @Nullable ConstructBlock.ConstructBuild linkedBuild;
        public boolean shouldCheck = false;


        @Override
        public void updateTile() {
            super.updateTile();

            if(!shouldCheck && linkedBuild == null) {
                if(linkedTile == null) {
                    linkedTile = findLinkCenterTile();
                };
                if(linkedTile != null) {
                    updateLink(linkedTile);
                    shouldCheck = true;
                };
            };

            if(linkedBuild == null || !linkedBuild.isAdded()) {
                tile.removeNet();
            };
        };


        @Override
        public void damage(float dmg) {
            if(linkedBuild == null) return;
            linkedBuild.damage(dmg);
        };


        @Override
        public float handleDamage(float amt) {
            return linkedBuild == null ? 0f : linkedBuild.handleDamage(amt);
        };


        @Override
        public TextureRegion getDisplayIcon() {
            return linkedBuild == null ?
                block.uiIcon :
                linkedBuild.getDisplayIcon();
        };


        @Override
        public String getDisplayName() {
            String name = linkedBuild == null ?
                block.localizedName :
                linkedBuild.current != null ?
                    linkedBuild.current.localizedName :
                    linkedBuild.block.localizedName;
            return team == Team.derelict ?
                (name + "\n" + Core.bundle.get("block.derelict")) :
                (name + ((team != Vars.player.team() && !team.emoji.isEmpty()) ? " " + team.emoji : ""));
        };


        @Override
        public void draw() {
            // Do nothing
        };


        public void updateLink(Tile t) {
            linkedTile = t;
            if(t.build instanceof ConstructBlock.ConstructBuild) {
                linkedBuild = (ConstructBlock.ConstructBuild) t.build;
            };
        };


        protected @Nullable Tile findLinkCenterTile() {
            Seq<Block> blkSeq = Vars.content.blocks();
            Block oblk;
            Seq<Point2> seq1;
            IntSeq seq2;
            int iCap;
            int size_i;
            Point2 ponRot_i;
            Tile t_i;
            for(int j = 0; j < blkSeq.size; j++) {
                oblk = blkSeq.get(j);
                if(!(oblk instanceof MultiBlockLinkCenterBlockFrag mblk)) continue;
                seq1 = mblk.getLinkPoints();
                seq2 = mblk.getLinkSizes();
                iCap = Math.min(seq1.size, seq2.size);
                for(int i = 0; i < iCap; i++) {
                    size_i = seq2.get(i);
                    if(size_i < 1 || size_i > SLCMultiBlockHandler.maxLinkBlockSize) continue;
                    for(int rot = 0; rot < 4; rot++) {
                        ponRot_i = mblk.rotateLinkPos(Tmp.p3, seq1.get(i), oblk.size, size_i, rot);
                        t_i = SLCVersionResolver.world.tile(tileX() + ponRot_i.x, tileY() + ponRot_i.y);
                        if(t_i == null) continue;
                        if(!(t_i.build instanceof ConstructBlock.ConstructBuild cb)) continue;
                        if(cb.current != oblk || cb.rotation != rot || cb.team != team) continue;
                        return t_i;
                    };
                };
            };
            return null;
        };


    };


};
