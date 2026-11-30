/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Registers shaders.
     */


/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    newShader("shockwave", () => new ShockwaveShader());


    newLoadShader("shader0reg-invert");
    newLoadShader("shader0reg-grayscale");


    newSurfaceShader("shader0surf-flr0liq-lava");
    newSurfaceShader("shader0surf-flr0liq-puddle");
    newSurfaceShader("shader0surf-flr0liq-river");
    newSurfaceShader("shader0surf-flr0liq-sea");


    newRegionShader("shader0reg-debris");
