/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /**
     * Utility class for handling {@link LCGraph}.
     * @class
     */
    const UTIL_graph = newClass().initClass();


    /** @type {Array<LCGraph>} */
    const updateQueue = [];
    /** @type {ObjectMap<string, CFunction<LCGraph>>} */
    const typeInitMap = new ObjectMap();
    /** @type {ObjectMap<string, CFunction<LCGraph>>} */
    const typeUpdateMap = new ObjectMap();


    (function() {
        let
            i,
            iCap,
            graph,
            firstData,
            scr;
        MDL_event.onUpdate(() => {
            if(Vars.state.isPaused()) return;
            i = 0;
            iCap = updateQueue.iCap();
            while(i < iCap) {
                graph = updateQueue[i];
                if(graph.getSize() <= 0) {
                    i++;
                    continue;
                };
                firstData = graph.getData(0);
                if(firstData != null && firstData.delegee.graphCur != null && firstData.delegee.graphCur !== graph) {
                    i++;
                    continue;
                };
                if(graph.graphData == null) {
                    graph.graphData = {
                        justShrunk: false,
                    };
                    scr = typeInitMap.get(graph.graphTag);
                    if(scr != null) {
                        scr(graph);
                    };
                };
                scr = typeUpdateMap.get(graph.graphTag);
                if(scr != null) {
                    scr(graph);
                };
                i++;
            };
            updateQueue.clear();
        });
    })();


/*
  ================================================================================
  Section: Definition (Static)
  ================================================================================
*/


    /**
     * Adds a graph to the update queue.
     * @param {LCGraph|null} graph
     * @return {void}
     */
    UTIL_graph.queueUpdate = function(graph) {
        if(Vars.state.isPaused() || graph == null) return;
        if(updateQueue.indexOf(graph) === -1) updateQueue.push(graph);
    };


    /**
     * Sets init method of a graph type. See {@link INTF_BLK_graphBlock}.
     * @param {string} graphType
     * @param {CFunction<LCGraph>} scr
     * @return {void}
     */
    UTIL_graph.setInit = function(graphType, scr) {
        typeInitMap.put(graphType, scr);
    };


    /**
     * Sets update method of a graph type. See {@link INTF_BLK_graphBlock}.
     * @param {string} graphType
     * @param {CFunction<LCGraph>} scr
     * @return {void}
     */
    UTIL_graph.setUpdate = function(graphType, scr) {
        typeUpdateMap.put(graphType, scr);
    };


/*
  ================================================================================
  Section: Definition (Instance)
  ================================================================================
*/




module.exports = UTIL_graph;
