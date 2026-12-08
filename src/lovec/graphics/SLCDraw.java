package lovec.graphics;

import arc.Core;
import arc.graphics.Color;
import arc.graphics.g2d.*;
import arc.math.Mathf;
import arc.math.geom.Vec2;
import arc.util.Nullable;
import arc.util.Tmp;
import lovec.utils.SLCVersionResolver;
import lovec.utils.SLCPos;
import mindustry.gen.Building;
import mindustry.Vars;

/**
 * Elementary draw methods used in Lovec.
 * These are defined in Java for better performance.
 */
public class SLCDraw {


    private static final Vec2[] tmpVecs = {
        new Vec2(), new Vec2(), new Vec2(), new Vec2(), new Vec2(),
        new Vec2(), new Vec2(), new Vec2(), new Vec2(), new Vec2(),
    };
    private static final Color[] tmpColors = {
        new Color(), new Color(), new Color(), new Color(), new Color(),
        new Color(), new Color(), new Color(), new Color(), new Color(),
    };
    private static final float[] zs = {
        0f, 0f, 0f, 0f, 0f,
        0f, 0f, 0f, 0f, 0f,
        0f, 0f, 0f, 0f, 0f,
        0f, 0f, 0f, 0f, 0f,
    };
    private static final boolean[] zTailBools = {
        false, false, false, false, false,
        false, false, false, false, false,
        false, false, false, false, false,
        false, false, false, false, false,
    };
    private static final float[] xScls = {
        1f, 1f, 1f, 1f, 1f,
        1f, 1f, 1f, 1f, 1f,
        1f, 1f, 1f, 1f, 1f,
        1f, 1f, 1f, 1f, 1f,
    };
    private static final float[] yScls = {
        1f, 1f, 1f, 1f, 1f,
        1f, 1f, 1f, 1f, 1f,
        1f, 1f, 1f, 1f, 1f,
        1f, 1f, 1f, 1f, 1f,
    };
    private static final boolean[] sclTailBools = {
        false, false, false, false, false,
        false, false, false, false, false,
        false, false, false, false, false,
        false, false, false, false, false,
    };

    public static final int
        NORMAL_REGION_Z_IND = 10,
        SHADOW_REGION_Z_IND = 11,
        GLOW_REGION_Z_IND = 12,
        ICON_REGION_Z_IND = 13,
        BULLET_REGION_Z_IND = 14,
        UI_REGION_Z_IND = 15,
        SHAPE_Z_IND = 16,
        DEBUG_Z_IND = 19;


    /* <------------------------------ auxiliary ------------------------------> */


    /**
     * Temporarily changes z-layer.
     * Should always be called twice!
     */
    public static void processZ(float z, int ind) {
        if(!zTailBools[ind]) {
            zs[ind] = Draw.z();
            if(z >= 0f) {
                Draw.z(z);
            };
        } else {
            Draw.z(zs[ind]);
        };
        zTailBools[ind] = !zTailBools[ind];
    };
    // Overload
    public static void processZ(float z) {
        processZ(z, 0);
    };


    /**
     * Temporarily changes scaling.
     * Should always be called twice!
     */
    public static void processScl(float xscl, float yscl, int ind) {
        if(!sclTailBools[ind]) {
            xScls[ind] = Draw.xscl;
            yScls[ind] = Draw.yscl;
            Draw.scl(xscl, yscl);
        } else {
            Draw.scl(xScls[ind], yScls[ind]);
        };
        sclTailBools[ind] = !sclTailBools[ind];
    };
    // Overload
    public static void processScl(float xscl, float yscl) {
        processScl(xscl, yscl, 0);
    };
    public static void processScl(float scl, int ind) {
        processScl(scl, scl, ind);
    };
    public static void processScl(float scl) {
        processScl(scl, 0);
    };


    /* <------------------------------ line ------------------------------> */


    /**
     * Draws colored line.
     */
    public static void line(float x1, float y1, float x2, float y2, boolean isDashed) {
        int amtSeg = (int) (!isDashed ? 0 : Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / Vars.tilesize * 2);

        if(isDashed) {
            Lines.dashLine(x1, y1, x2, y2, amtSeg);
        } else {
            Lines.line(x1, y1, x2, y2);
        };
    };
    // Overload
    public static void line(float x1, float y1, float x2, float y2) {
        line(x1, y1, x2, y2, false);
    };


    private static void drawLineSeg(TextureRegion segReg, float x, float y, float ang, float segW, float strokeScl) {
        Draw.rect(segReg, x, y, segW, segReg.height * segReg.scl() * strokeScl / 2f, ang);
    };


    /**
     * Draws segmented line.
     * <br> {@code DEDICATION}: Inspired by Carpe Diem.
     */
    public static void segLine(TextureRegion segReg, float x1, float y1, float x2, float y2, float segScl, float strokeScl) {
        float ang = Mathf.angle(x2 - x1, y2 - y1);
        float dst = Mathf.dst(x1, y1, x2, y2);
        float segW = Vars.tilesize * segScl;

        Tmp.v1.setZero();
        for(int i = 0; i <= dst / segW; i++) {
            drawLineSeg(segReg, x1 + Tmp.v1.x, y1 + Tmp.v1.y, ang, segW, strokeScl);
            Tmp.v1.add(Tmp.v2.trns(ang, segW));
        };
    };
    // Overload
    public static void segLine(TextureRegion segReg, float x1, float y1, float x2, float y2, float segScl) {
        segLine(segReg, x1, y1, x2, y2, segScl, 1f);
    };
    public static void segLine(TextureRegion segReg, float x1, float y1, float x2, float y2) {
        segLine(segReg, x1, y1, x2, y2, 1f);
    };


    /**
     * Draws segmented line with two colors.
     * <br> {@code AI}
     */
    public static void biColorLine(float x1, float y1, float x2, float y2, Color color1, Color color2, float segLen, float off) {
        float dst = Mathf.dst(x1, y1, x2, y2);
        if(segLen <= 0f || dst <= 0.0001f) return;

        float dirX = (x2 - x1) / dst;
        float dirY = (y2 - y1) / dst;
        float phase = Mathf.mod(off, segLen * 2f);
        float head = Mathf.mod(phase, segLen);
        head = head <= 0f ? segLen : head;
        boolean useSecond = phase > 0f && phase <= segLen;

        float from = 0f;
        boolean first = true;
        float to;
        while(from < dst) {
            to = Math.min(from + (first ? head : segLen), dst);
            first = false;
            if(to - from > 0.0001f) {
                Draw.color(useSecond ? color2 : color1);
                Lines.line(x1 + dirX * from, y1 + dirY * from, x1 + dirX * to, y1 + dirY * to, false);
            };
            from = to;
            useSecond = !useSecond;
        };
    };
    // Overload
    public static void biColorLine(float x1, float y1, float x2, float y2, Color color1, Color color2, float segLen) {
        biColorLine(x1, y1, x2, y2, color1, color2, segLen, 0f);
    };


    /**
     * Draws line between given position and somewhere beyond camera view.
     */
    public static void radialLine(float x, float y, float ang, float clipRad) {
        tmpVecs[0].set(x, y);
        Core.camera.project(tmpVecs[0]);
        float rad = Mathf.sqrt(Mathf.pow(Core.camera.width, 2) + Mathf.pow(Core.camera.height, 2)) / 2f + clipRad;
        tmpVecs[0].add(tmpVecs[1].trns(ang, rad));
        Core.camera.unproject(tmpVecs[0]);
        Lines.line(x, y, tmpVecs[0].x, tmpVecs[1].y);
    };
    // Overload
    public static void radialLine(float x, float y, float ang) {
        radialLine(x, y, ang, 32f);
    };


    /**
     * Draws round curve line.
     */
    public static void roundLine(float x1, float y1, float x2, float y2, boolean inv, float a, int segAmt) {
        if(!inv) {
            Lines.curve(
                x1,
                y1,
                Mathf.lerp(x1, x2, a),
                y1,
                x2,
                Mathf.lerp(y2, y1, a),
                x2,
                y2,
                segAmt
            );
        } else {
            Lines.curve(
                x1,
                y1,
                x1,
                Mathf.lerp(y1, y2, a),
                Mathf.lerp(x2, x1, a),
                y2,
                x2,
                y2,
                segAmt
            );
        };
    };
    // Overload
    public static void roundLine(float x1, float y1, float x2, float y2, boolean inv, float a) {
        roundLine(x1, y1, x2, y2, inv, a, 15);
    };
    public static void roundLine(float x1, float y1, float x2, float y2, boolean inv) {
        roundLine(x1, y1, x2, y2, inv, 0.5f);
    };
    public static void roundLine(float x1, float y1, float x2, float y2) {
        roundLine(x1, y1, x2, y2, false);
    };


    /**
     * Draws S-shaped curve line.
     */
    public static void sLine(float x1, float y1, float x2, float y2, boolean inv, float a, int segAmt) {
        if(!inv) {
            Lines.curve(
                x1,
                y1,
                Mathf.lerp((x1 + x2) / 2f, x2, a),
                Mathf.lerp((y1 + y2) / 2f, y1, a),
                Mathf.lerp((x1 + x2) / 2f, x1, a),
                Mathf.lerp((y1 + y2) / 2f, y2, a),
                x2,
                y2,
                segAmt
            );
        } else {
            Lines.curve(
                x1,
                y1,
                Mathf.lerp((x1 + x2) / 2f, x1, a),
                Mathf.lerp((y1 + y2) / 2f, y2, a),
                Mathf.lerp((x1 + x2) / 2f, x2, a),
                Mathf.lerp((y1 + y2) / 2f, y1, a),
                x2,
                y2,
                segAmt
            );
        };
    };
    // Overload
    public static void sLine(float x1, float y1, float x2, float y2, boolean inv, float a) {
        sLine(x1, y1, x2, y2, inv, a, 15);
    };
    public static void sLine(float x1, float y1, float x2, float y2, boolean inv) {
        sLine(x1, y1, x2, y2, inv, 0.75f);
    };
    public static void sLine(float x1, float y1, float x2, float y2) {
        sLine(x1, y1, x2, y2, false);
    };


    /**
     * Draws curve line using a vector as offset.
     */
    public static void vecOffLine(float x1, float y1, float x2, float y2, Vec2 vec, int segAmt) {
        Lines.curve(
            x1,
            y1,
            x1 + vec.x,
            y1 + vec.y,
            x2 + vec.x,
            y2 + vec.y,
            x2, y2,
            segAmt
        );
    };
    // Overload
    public static void vecOffLine(float x1, float y1, float x2, float y2, Vec2 vec) {
        vecOffLine(x1, y1, x2, y2, vec, 15);
    };


    /* <------------------------------ rectangle ------------------------------> */


    /**
     * Draws rectangle with colored lines.
     * <br> {@code rectW = size + r * 2}
     */
    public static void rect(float x, float y, float r, float size, boolean isDashed) {
        float hw = SLCPos.calcRectHW(r, size);
        int amtSeg = (int) (!isDashed ? 0 : (size + r * 2) * 2);

        if(isDashed) {
            Lines.dashLine(x - hw, y - hw, x + hw, y - hw, amtSeg);
            Lines.dashLine(x + hw, y - hw, x + hw, y + hw, amtSeg);
            Lines.dashLine(x + hw, y + hw, x - hw, y + hw, amtSeg);
            Lines.dashLine(x - hw, y + hw, x - hw, y - hw, amtSeg);
        } else {
            Lines.line(x - hw, y - hw, x + hw, y - hw);
            Lines.line(x + hw, y - hw, x + hw, y + hw);
            Lines.line(x + hw, y + hw, x - hw, y + hw);
            Lines.line(x - hw, y + hw, x - hw, y - hw);
        };
    };
    // Overload
    public static void rect(float x, float y, float r, float size) {
        rect(x, y, r, size, true);
    };


    /**
     * Draws colored filled square.
     */
    public static void area(float x, float y, float size) {
        Fill.rect(x, y, size * Vars.tilesize, size * Vars.tilesize);
    };


    /* <------------------------------ circle ------------------------------> */


    /**
     * Draws circle with colored line.
     */
    public static void circle(float x, float y, float rad, boolean isDashed) {
        if(isDashed) {
            Lines.dashCircle(x, y, rad);
        } else {
            Lines.circle(x, y, rad);
        };
    };
    // Overload
    public static void circle(float x, float y, float rad) {
        circle(x, y, rad, true);
    };


    /**
     * Draws segmented circle with two colors.
     * <br> {@code AI}
     */
    public static void biColorCircle(float x, float y, float rad, Color color1, Color color2, float segLen, float off) {
        if(rad <= 0f || segLen <= 0f) return;
        float circ = rad * Mathf.PI2;
        int periods = Math.min(Math.max(Mathf.round(circ / (segLen * 2f)), 1), 256);
        float dashLen = circ / periods / 2f;
        float dashAng = dashLen / rad * Mathf.radDeg;
        float phase = Mathf.mod(off, dashLen * 2f);
        int sideAmt = Math.max(2, Mathf.ceil(Lines.circleVertices(rad) / (periods * 2f)));
        float space = dashAng / sideAmt;
        float hstep = Lines.getStroke() / 2f / Mathf.cosDeg(space / 2f);

        int iCap = periods * 2;
        float ang;
        for(int i = 0; i < iCap; i++) {
            Draw.color(i % 2 == 0 ? color1 : color2);
            ang = (phase + dashLen * i) / circ * 360f;
            biColorRingBand(x, y, rad - hstep, rad + hstep, ang, ang + dashAng, sideAmt);
        };
    };
    // Overload
    public static void biColorCircle(float x, float y, float rad, Color color1, Color color2, float segLen) {
        biColorCircle(x, y, rad, color1, color2, segLen, 0f);
    };


    /**
     * Draws colored ring shape that can be cut.
     */
    public static void ring(float x, float y, float radIn, float radOut, float ang, float frac, boolean rev) {
        if(radOut <= radIn) return;
        int sideAmt = Lines.circleVertices((radIn + radOut) * 0.5f);
        float angSide = 360f / sideAmt * (rev ? -1f : 1f);
        int iCap = Math.round(sideAmt * Mathf.clamp(frac));

        float ang_i;
        for (int i = 0; i < iCap; i++) {
            ang_i = angSide * i + ang;
            Fill.quad(
                x + radIn * Mathf.cosDeg(ang_i),
                y + radIn * Mathf.sinDeg(ang_i),
                x + radIn * Mathf.cosDeg(ang_i + angSide),
                y + radIn * Mathf.sinDeg(ang_i + angSide),
                x + radOut * Mathf.cosDeg(ang_i + angSide),
                y + radOut * Mathf.sinDeg(ang_i + angSide),
                x + radOut * Mathf.cosDeg(ang_i),
                y + radOut * Mathf.sinDeg(ang_i)
            );
        };
    };
    // Overload
    public static void ring(float x, float y, float radIn, float radOut, float ang, float frac) {
        ring(x, y, radIn, radOut, ang, frac, false);
    };
    public static void ring(float x, float y, float radIn, float radOut, float ang) {
        ring(x, y, radIn, radOut, ang, 1f);
    };
    public static void ring(float x, float y, float radIn, float radOut) {
        ring(x, y, radIn, radOut, 0f);
    };


    private static void biColorRingBand(float x, float y, float radIn, float radOut, float ang_f, float ang_t, int sideAmt) {
        float space = (ang_t - ang_f) / sideAmt;
        float a, b, cosA, sinA, cosB, sinB;
        for(int i = 0; i < sideAmt; i++) {
            a = ang_f + space * i;
            b = a + space;
            cosA = Mathf.cosDeg(a);
            sinA = Mathf.sinDeg(a);
            cosB = Mathf.cosDeg(b);
            sinB = Mathf.sinDeg(b);
            Fill.quad(
                x + radIn * cosA,
                y + radIn * sinA,
                x + radIn * cosB,
                y + radIn * sinB,
                x + radOut * cosB,
                y + radOut * sinB,
                x + radOut * cosA,
                 y + radOut * sinA
            );
        };
    };


    /**
     * Draws segmented ring shape with two colors.
     * <br> {@code AI}
     */
    public static void biColorRing(float x, float y, float radIn, float radOut, Color color1, Color color2, float segLen, float off) {
        if(radOut <= radIn || segLen <= 0f) return;
        float radMid = (radIn + radOut) / 2f;
        float circ = radMid * Mathf.PI2;
        int periods = Math.min(Math.max(Mathf.round(circ / (segLen * 2f)), 1), 256);
        float dashLen = circ / periods / 2f;
        float dashAng = dashLen / radMid * Mathf.radDeg;
        float phase = Mathf.mod(off, dashLen * 2f);
        int sideAmt = Math.max(1, Mathf.ceil(Lines.circleVertices(radMid) / (periods * 2f)));

        int iCap = periods * 2;
        float ang;
        for(int i = 0; i < iCap; i++) {
            Draw.color(i % 2 == 0 ? color1 : color2);
            ang = (phase + dashLen * i) / circ * 360f;
            biColorRingBand(x, y, radIn, radOut, ang, ang + dashAng, sideAmt);
        };
    };
    // Overload
    public static void biColorRing(float x, float y, float radIn, float radOut, Color color1, Color color2, float segLen) {
        biColorRing(x, y, radIn, radOut, color1, color2, segLen, 0f);
    };


    /**
     * Draws colored filled circle (disk).
     */
    public static void disk(float x, float y, float rad) {
        Fill.circle(x, y, rad);
    };


    /**
     * Draws circular shield, not force shield.
     */
    public static void shieldCircle(float x, float y, float rad, Color color, float a) {
        Fill.light(x, y, Lines.circleVertices(rad), rad, Color.clear, tmpColors[0].set(color).a(a * 0.7f));
    };
    // Overload
    public static void shieldCircle(float x, float y, float rad, Color color) {
        shieldCircle(x, y, rad, color, color.a);
    };


    /* <------------------------------ texture ------------------------------> */


    /**
     * Draw a region.
     */
    public static void region(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color, float a, float z) {
        if(reg == null) return;

        processZ(z, NORMAL_REGION_Z_IND);
        Draw.color(color);
        Draw.alpha(a);
        Draw.rect(
            reg, x, y,
            reg.width * reg.scl() * regScl,
            reg.height * reg.scl() * regScl,
            ang
        );
        Draw.color();
        processZ(-1, NORMAL_REGION_Z_IND);
    };
    // Overload
    public static void region(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color, float a) {
        region(x, y, reg, ang, regScl, color, a, -1);
    };
    public static void region(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color) {
        region(x, y, reg, ang, regScl, color, 1f);
    };
    public static void region(float x, float y, @Nullable TextureRegion reg, float ang, float regScl) {
        region(x, y, reg, ang, regScl, Color.white);
    };
    public static void region(float x, float y, @Nullable TextureRegion reg, float ang) {
        region(x, y, reg, ang, 1f);
    };
    public static void region(float x, float y, @Nullable TextureRegion reg) {
        region(x, y, reg, 0f);
    };


    /**
     * Draws a region mixed with some color.
     */
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color, float a, float mixcolA, float z) {
        if(reg == null) return;

        processZ(z, NORMAL_REGION_Z_IND);
        Draw.mixcol(color, mixcolA);
        Draw.alpha(a);
        Draw.rect(
            reg, x, y,
            reg.width * reg.scl() * regScl,
            reg.height * reg.scl() * regScl,
            ang
        );
        Draw.reset();
        processZ(-1f, NORMAL_REGION_Z_IND);
    };
    // Overload
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color, float a, float mixcolA) {
        regionMixcol(x, y, reg, ang, regScl, color, a, mixcolA, -1f);
    };
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color, float a) {
        regionMixcol(x, y, reg, ang, regScl, color, a, 1f);
    };
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg, float ang, float regScl, Color color) {
        regionMixcol(x, y, reg, ang, regScl, color, 1f);
    };
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg, float ang, float regScl) {
        regionMixcol(x, y, reg, ang, regScl, Color.white);
    };
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg, float ang) {
        regionMixcol(x, y, reg, ang, 1f);
    };
    public static void regionMixcol(float x, float y, @Nullable TextureRegion reg) {
        regionMixcol(x, y, reg, 0f);
    };


    /**
     * Variant of {@link #contentIcon} that uses a drawable texture region instead of unlockable content.
     */
    public static void regionIcon(float x, float y, @Nullable TextureRegion reg, float size, float wScl, float z) {
        if(reg == null) return;

        float
            x_fi = x - Vars.tilesize * size * 0.5f,
            y_fi = y + Vars.tilesize * size * 0.5f,
            w = (reg.width > reg.height ? 8f : ((reg.width * 8f) / reg.height)) * wScl,
            h = (reg.height > reg.width ? 8f : ((reg.height * 8f) / reg.width)) * wScl;

        processZ(z, ICON_REGION_Z_IND);
        Draw.mixcol(Color.darkGray, 1f);
        Draw.rect(reg, x_fi, y_fi - 1f, w, h);
        Draw.mixcol();
        Draw.rect(reg, x_fi, y_fi, w, h);
        processZ(-1f, ICON_REGION_Z_IND);
    };
    // Overload
    public static void regionIcon(float x, float y, @Nullable TextureRegion reg, float size, float wScl) {
        regionIcon(x, y, reg, size, wScl, -1f);
    };
    public static void regionIcon(float x, float y, @Nullable TextureRegion reg, float size) {
        regionIcon(x, y, reg, size, 1f);
    };
    public static void regionIcon(float x, float y, @Nullable TextureRegion reg) {
        regionIcon(x, y, reg, 1);
    };


    /**
     * Draws content icon.
     */
    public static void content(float x, float y, @Nullable Object ct, float size, float ang, float z) throws NoSuchFieldException, IllegalAccessException {
        if(ct == null) return;

        TextureRegion fullIcon = (TextureRegion) SLCVersionResolver.UnlockableContent.getField("fullIcon").get(ct);
        float
            w = size * Vars.tilesize * (fullIcon.width > fullIcon.height ? 1f : ((float) fullIcon.width / fullIcon.height)),
            h = size * Vars.tilesize * (fullIcon.height > fullIcon.width ? 1f : ((float) fullIcon.height / fullIcon.width));

        processZ(z, ICON_REGION_Z_IND);
        Draw.rect(fullIcon, x, y, w, h, ang);
        processZ(-1f, ICON_REGION_Z_IND);
    };
    // Overload
    public static void content(float x, float y, @Nullable Object ct, float size, float ang) throws NoSuchFieldException, IllegalAccessException {
        content(x, y, ct, size, ang, -1f);
    };
    public static void content(float x, float y, @Nullable Object ct, float size) throws NoSuchFieldException, IllegalAccessException {
        content(x, y, ct, size, 0f);
    };
    public static void content(float x, float y, @Nullable Object ct) throws NoSuchFieldException, IllegalAccessException {
        content(x, y, ct, 1f);
    };


    /**
     * Variant of {@link #content} that usually used for {@link Building#drawSelect}, like in drills.
     */
    public static void contentIcon(float x, float y, @Nullable Object ct, float size, float wScl) throws NoSuchFieldException, IllegalAccessException {
        if(ct == null) return;
        TextureRegion fullIcon = (TextureRegion) SLCVersionResolver.UnlockableContent.getField("fullIcon").get(ct);
        regionIcon(x, y, fullIcon, size, wScl);
    };
    // Overload
    public static void contentIcon(float x, float y, @Nullable Object ct, float size) throws NoSuchFieldException, IllegalAccessException {
        if(ct == null) return;
        TextureRegion fullIcon = (TextureRegion) SLCVersionResolver.UnlockableContent.getField("fullIcon").get(ct);
        regionIcon(x, y, fullIcon, size);
    };
    public static void contentIcon(float x, float y, @Nullable Object ct) throws NoSuchFieldException, IllegalAccessException {
        if(ct == null) return;
        TextureRegion fullIcon = (TextureRegion) SLCVersionResolver.UnlockableContent.getField("fullIcon").get(ct);
        regionIcon(x, y, fullIcon);
    };


};
