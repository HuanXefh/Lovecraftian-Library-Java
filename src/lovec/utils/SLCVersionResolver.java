package lovec.utils;

import lovec.annotation.LCFromScript;
import mindustry.ai.BlockIndexer;
import mindustry.core.Version;
import mindustry.core.World;
import mindustry.entities.EntityGroup;
import mindustry.gen.Bullet;
import mindustry.gen.Player;

public class SLCVersionResolver {


    public static float mainVer = (float) Version.number;
    public static float subVer = (float) Version.build;
    public static boolean hasMdtX = false;
    public static boolean hasFoos = false;

    public static Class<?> MappableContent;
    public static Class<?> UnlockableContent;

    @LCFromScript(source = "GLB_var", updated = true)
    public static float time;

    @LCFromScript(source = "GLB_var")
    public static World world;
    @LCFromScript(source = "GLB_var")
    public static BlockIndexer indexer;

    @LCFromScript(source = "GLB_var", name = "bulletEntities")
    public static EntityGroup<Bullet> bulletGroup;
    @LCFromScript(source = "GLB_var", name = "playerEntities")
    public static EntityGroup<Player> playerGroup;


    public static void load() {
        try {
            // MindustryX
            try {
                // Why is MindustryX marked as v7???
                var cls = Class.forName("mindustryX.VarsX");
                if(Version.number <= 7) {
                    mainVer = 8;
                };
                hasMdtX = true;
            } catch(Exception err) {
                // Do nothing
            };

            // Foo's client
            try {
                var cls = Class.forName("mindustry.client.Main");
                hasFoos = true;
            } catch(Exception err) {
                // Do nothing
            };

            MappableContent = Class.forName(mainVer <= 8 ? "mindustry.ctype.MappableContent" : "mindustry.type.MappableContent");
            UnlockableContent = Class.forName(mainVer <= 8 ? "mindustry.ctype.UnlockableContent" : "mindustry.type.UnlockableContent");
        } catch(Exception err) {
            throw new RuntimeException(err);
        };
    };


}
