/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Used to load modules globally, so that you don't need to {@link require}.
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /** @global */
    MDL_event = require("lovec/mdl/MDL_event");
    /** @global */
    GLB_var = require("lovec/glb/GLB_var");
    /** @global */
    GLB_color = require("lovec/glb/GLB_color");
    require("lovec/run/RUN_error");
    require("lovec/tp/TP_log");
    require("lovec/tp/TP_db");
    require("lovec/run/RUN_methodExt");
    /** @global */
    CLS_annotation = require("lovec/cls/struct/CLS_annotation");
    /** @global */
    CLS_interface = require("lovec/cls/struct/CLS_interface");
    /** @global */
    CLS_enum = require("lovec/cls/struct/CLS_enum");
    /** @global */
    CLS_objectBox = require("lovec/cls/struct/CLS_objectBox");
    require("lovec/run/RUN_methodPostExt");
    require("lovec/run/RUN_func");
    /** @global */
    LIB_fft = require("lovec/lib/LIB_fft");
    /** @global */
    LIB_pinyin = require("lovec/lib/LIB_pinyin");
    /** @global */
    CLS_paramBuilder = require("lovec/cls/util/builder/CLS_paramBuilder");
    /** @global */
    TP_anno = require("lovec/tp/TP_anno");
    require("lovec/run/RUN_global");
    require("lovec/tp/TP_shader");
    require("lovec/tp/TP_cacheLayer");
    /** @global */
    CLS_damageTextMode = require("lovec/cls/ui/CLS_damageTextMode");
    /** @global */
    CLS_contentTemplate = require("lovec/cls/content/CLS_contentTemplate");
    /** @global */
    DB_parser = require("lovec/db/DB_parser");
    /** @global */
    CLS_contentTemplateParser = require("lovec/cls/content/CLS_contentTemplateParser");
    /** @global */
    TP_attr = require("lovec/tp/TP_attr");
    /** @global */
    MDL_bundle = require("lovec/mdl/MDL_bundle");
    /** @global */
    MDL_text = require("lovec/mdl/MDL_text");
    /** @global */
    CLS_eventTrigger = require("lovec/cls/util/CLS_eventTrigger");
    /** @global */
    BOX_trigger = require("lovec/glb/BOX_trigger");
    /** @global */
    GLB_timer = require("lovec/glb/GLB_timer");
    /** @global */
    MDL_file = require("lovec/mdl/MDL_file");
    require("lovec/run/RUN_classExposure");
    /** @global */
    CLS_recipeRawDataProcessor = require("lovec/cls/content/CLS_recipeRawDataProcessor");
    /** @global */
    MDL_net = require("lovec/mdl/MDL_net");
    /** @global */
    DB_block = require("lovec/db/DB_block");
    /** @global */
    DB_item = require("lovec/db/DB_item");
    /** @global */
    DB_fluid = require("lovec/db/DB_fluid");
    /** @global */
    DB_status = require("lovec/db/DB_status");
    /** @global */
    DB_unit = require("lovec/db/DB_unit");
    /** @global */
    TP_tempTag = require("lovec/tp/TP_tempTag");
    /** @global */
    MDL_color = require("lovec/mdl/MDL_color");
    /** @global */
    MDL_texture = require("lovec/mdl/MDL_texture");
    /** @global */
    TP_effect = require("lovec/tp/TP_effect");
    /** @global */
    GLB_eff = require("lovec/glb/GLB_eff");
    /** @global */
    DB_env = require("lovec/db/DB_env");
    /** @global */
    DB_recipe = require("lovec/db/DB_recipe");
    /** @global */
    MDL_content = require("lovec/mdl/MDL_content");
    /** @global */
    MDL_cond = require("lovec/mdl/MDL_cond");
    /** @global */
    MDL_io = require("lovec/mdl/MDL_io");
    /** @global */
    MDL_pos = require("lovec/mdl/MDL_pos");
    /** @global */
    MDL_terrain = require("lovec/mdl/MDL_terrain");
    /** @global */
    FRAG_puddle = require("lovec/frag/FRAG_puddle");
    /** @global */
    DB_misc = require("lovec/db/DB_misc");
    /** @global */
    MDL_util = require("lovec/mdl/MDL_util");
    /** @global */
    MDL_recipeDict = require("lovec/mdl/MDL_recipeDict");
    /** @global */
    GLB_param = require("lovec/glb/GLB_param");
    /** @global */
    CLS_settingTerm = require("lovec/cls/util/CLS_settingTerm");
    /** @global */
    CLS_unitStatDisplayMode = require("lovec/cls/ui/CLS_unitStatDisplayMode");
    /** @global */
    CLS_bulletFlyingMode = require("lovec/cls/type/CLS_bulletFlyingMode");
    /** @global */
    CLS_unitDamageType = require("lovec/cls/type/CLS_unitDamageType");
    /** @global */
    MDL_attr = require("lovec/mdl/MDL_attr");
    /** @global */
    FRAG_faci = require("lovec/frag/FRAG_faci");
    /** @global */
    GLB_save = require("lovec/glb/GLB_save");
    /** @global */
    MDL_flag = require("lovec/mdl/MDL_flag");
    /** @global */
    MDL_market = require("lovec/mdl/MDL_market");
    /** @global */
    MDL_planet = require("lovec/mdl/MDL_planet");
    /** @global */
    GLB_varGen = require("lovec/glb/GLB_varGen");
    require("lovec/run/RUN_annoProcess");
    /** @global */
    UTIL_rand = require("lovec/cls/util/UTIL_rand");
    /** @global */
    UTIL_keyBind = require("lovec/cls/util/UTIL_keyBind");
    /** @global */
    UTIL_unitData = require("lovec/cls/type/UTIL_unitData");
    /** @global */
    UTIL_graph = require("lovec/cls/world/UTIL_graph");
    /** @global */
    UTIL_remains = require("lovec/cls/world/UTIL_remains");
    /** @global */
    MDL_pollution = require("lovec/mdl/MDL_pollution");
    /** @global */
    MDL_fuel = require("lovec/mdl/MDL_fuel");
    /** @global */
    MDL_flow = require("lovec/mdl/MDL_flow");
    /** @global */
    MDL_prop = require("lovec/mdl/MDL_prop");
    /** @global */
    MDL_entity = require("lovec/mdl/MDL_entity");
    /** @global */
    MDL_draw = require("lovec/mdl/MDL_draw");
    /** @global */
    MDL_effect = require("lovec/mdl/MDL_effect");
    /** @global */
    MDL_sound = require("lovec/mdl/MDL_sound");
    /** @global */
    DB_reaction = require("lovec/db/DB_reaction");
    /** @global */
    MDL_reaction = require("lovec/mdl/MDL_reaction");
    /** @global */
    MDL_call = require("lovec/mdl/MDL_call");
    /** @global */
    FRAG_attack = require("lovec/frag/FRAG_attack");
    /** @global */
    FRAG_item = require("lovec/frag/FRAG_item");
    /** @global */
    FRAG_payload = require("lovec/frag/FRAG_payload");
    /** @global */
    FRAG_unit = require("lovec/frag/FRAG_unit");
    /** @global */
    CLS_recipe = require("lovec/cls/content/CLS_recipe");
    /** @global */
    MDL_recipe = require("lovec/mdl/MDL_recipe");
    /** @global */
    CLS_recipeBuilder = require("lovec/cls/util/builder/CLS_recipeBuilder");
    /** @global */
    CLS_recipeGenerator = require("lovec/cls/content/CLS_recipeGenerator");
    /** @global */
    TP_recipeGen = require("lovec/tp/TP_recipeGen");
    /** @global */
    UTIL_templatePatch = require("lovec/cls/content/UTIL_templatePatch");
    /** @global */
    MDL_ui = require("lovec/mdl/MDL_ui");
    /** @global */
    MDL_table = require("lovec/mdl/MDL_table");
    /** @global */
    CLS_dialogFlowBuilder = require("lovec/cls/util/builder/CLS_dialogFlowBuilder");
    /** @global */
    UTIL_dialogFlow = require("lovec/cls/content/UTIL_dialogFlow");
    /** @global */
    CLS_sectorResourcePacket = require("lovec/cls/type/CLS_sectorResourcePacket");
    /** @global */
    CLS_achievement = require("lovec/cls/type/CLS_achievement");
    /** @global */
    CLS_window = require("lovec/cls/ui/CLS_window");
    /** @global */
    MOD_tmi = require("lovec/mod/MOD_tmi");
    /** @global */
    UTIL_dragButtonInfoList = require("lovec/cls/ui/UTIL_dragButtonInfoList");
    /** @global */
    CLS_dragButton = require("lovec/cls/ui/CLS_dragButton");
    /** @global */
    TP_ability = require("lovec/tp/TP_ability");
    /** @global */
    TP_cons = require("lovec/tp/TP_cons");
    /** @global */
    TP_dial = require("lovec/tp/TP_dial");
    require("lovec/tp/TP_dialFlow");
    /** @global */
    TP_drawer = require("lovec/tp/TP_drawer");
    require("lovec/tp/TP_keyBind");
    /** @global */
    TP_setting = require("lovec/tp/TP_setting");
    /** @global */
    TP_shoot = require("lovec/tp/TP_shoot");
    /** @global */
    TP_bulletFlyingMode = require("lovec/tp/TP_bulletFlyingMode");
    require("lovec/tp/TP_sortF");
    require("lovec/tp/TP_stat");
    /** @global */
    TP_unitStatDisplay = require("lovec/tp/TP_unitStatDisplay");
    /** @global */
    TP_unitDamageType = require("lovec/tp/TP_unitDamageType");
    require("lovec/run/RUN_input");
    require("lovec/run/RUN_logic");
    require("lovec/run/RUN_render");
    require("lovec/run/RUN_mod");
    require("lovec/tp/TP_patchField");
    require("lovec/tp/TP_part");
    require("lovec/tp/TP_bullet");
    require("lovec/tp/TP_weapon");
