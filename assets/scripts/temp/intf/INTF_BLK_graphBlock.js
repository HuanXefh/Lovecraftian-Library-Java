/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /* <------------------------------ import ------------------------------> */


    /**
     * @typedef {TemplateInstance<Block, INTF_BLK_graphBlock>} INTFBLKGraphBlock
     */


    /**
     * @typedef {TemplateInstance<Building, INTF_B_graphBlock>} INTFBGraphBlock
     * @prop {INTFBLKGraphBlock} block
     */


    /* <------------------------------ auxiliary ------------------------------> */


    /**
     * @private
     * @type {Seq<LCGraph>}
     */
    const tmpCompSeq = new Seq();
    /**
     * @private
     * @type {Array<LCGraph>}
     */
    const tmpGraphs = [];


    /* <------------------------------ component ------------------------------> */


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_updateTile(b) {
        b.self.ex_updateGraph();
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_ex_updateGraph(b) {
        if(b.isValid() && !b.isPayload()) {
            UTIL_graph.queueUpdate(b.delegee.graphCur);
            if(GLB_timer.secFive) {
                b.self.ex_updateGraphState();
            };
        };
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_ex_updateGraphState(b) {
        if(b.delegee.graphCur != null) {
            b.delegee.graphCur.isDirty ?
                b.self.ex_rebuildGraph() :
                b.self.ex_cleanGraph();
        };
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_ex_updateGraphProximity(b) {
        b.block.self.ex_refreshGraphProximity(b);
        if(b.delegee.graphCur != null) {
            b.delegee.graphCur.isDirty = true;
        };
        b.self.ex_updateGraphState();
        b.self.ex_updateGraphEdge();
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_ex_updateGraphEdge(b) {
        let vert_b = b.delegee.graphCur.getVertByData(b), vert_ob;
        if(vert_b === -1) return;
        b.delegee.graphProximity.each(ob => {
            vert_ob = b.delegee.graphCur.getVertByData(ob);
            if(b.block.delegee.isNoRotGraph || (!b.block.rotate && !ob.block.rotate)) {
                if(vert_ob === -1) {
                    b.delegee.graphCur.addVert(ob);
                    vert_ob = b.delegee.graphCur.getSize() - 1;
                };
                b.delegee.graphCur.addEdge(vert_b, vert_ob, b.block.self.ex_calcGraphDst(b, ob));
                b.delegee.graphCur.addEdge(vert_ob, vert_b, b.block.self.ex_calcGraphDst(ob, b));
            } else if(!b.block.rotate && ob.block.rotate) {
                if(ob.relativeTo(b) === ob.rotation) {
                    if(vert_ob === -1) {
                        b.delegee.graphCur.addVert(ob);
                        vert_ob = b.delegee.graphCur.getSize() - 1;
                    };
                    b.delegee.graphCur.addEdge(vert_ob, vert_b, b.block.self.ex_calcGraphDst(ob, b));
                };
                if(b.relativeTo(ob) === ob.rotation) {
                    if(vert_ob === -1) {
                        b.delegee.graphCur.addVert(ob);
                        vert_ob = b.delegee.graphCur.getSize() - 1;
                    };
                    b.delegee.graphCur.addEdge(vert_b, vert_ob, b.block.self.ex_calcGraphDst(b, ob));
                };
            } else if(b.block.rotate && !ob.block.rotate) {
                if(b.relativeTo(ob) === b.rotation) {
                    if(vert_ob === -1) {
                        b.delegee.graphCur.addVert(ob);
                        vert_ob = b.delegee.graphCur.getSize() - 1;
                    };
                    b.delegee.graphCur.addEdge(vert_b, vert_ob, b.block.self.ex_calcGraphDst(b, ob));
                };
                if(ob.relativeTo(b) === b.rotation) {
                    if(vert_ob === -1) {
                        b.delegee.graphCur.addVert(ob);
                        vert_ob = b.delegee.graphCur.getSize() - 1;
                    };
                    b.delegee.graphCur.addEdge(vert_ob, vert_b, b.block.self.ex_calcGraphDst(ob, b));
                };
            } else {
                if(MDL_cond.isNoSideBlock(ob.block) ? b.relativeTo(ob) === ob.rotation : ob.relativeTo(b) !== b.rotation) {
                    if(vert_ob === -1) {
                        b.delegee.graphCur.addVert(ob);
                        vert_ob = b.delegee.graphCur.getSize() - 1;
                    };
                    b.delegee.graphCur.addEdge(vert_b, vert_ob, b.block.self.ex_calcGraphDst(b, ob));
                };
                if(MDL_cond.isNoSideBlock(ob.block) ? ob.relativeTo(b) === b.rotation : b.relativeTo(ob) !== ob.rotation) {
                    if(vert_ob === -1) {
                        b.delegee.graphCur.addVert(ob);
                        vert_ob = b.delegee.graphCur.getSize() - 1;
                    };
                    b.delegee.graphCur.addEdge(vert_ob, vert_b, b.block.self.ex_calcGraphDst(ob, b));
                };
            };
        });
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {LCGraph}
     */
    function comp_ex_mergeGraph(b) {
        let graph = b.delegee.graphCur;
        if(graph == null) return null;

        tmpGraphs.with(graph);
        let
            gi = 0,
            i,
            iCap,
            j,
            jCap,
            ob,
            ob1,
            graph_gi;
        while(gi < tmpGraphs.length) {
            graph_gi = tmpGraphs[gi];
            gi++;
            i = 0;
            iCap = graph_gi.getSize();
            while(i < iCap) {
                ob = graph_gi.getData(i);
                i++;
                if(!b.block.self.ex_checkValidVert(ob)) continue;
                j = 0;
                jCap = ob.proximity.size;
                while(j < jCap) {
                    ob1 = ob.proximity.get(j);
                    j++;
                    if(!checkSubInsOfTemp(ob1, "INTF_B_graphBlock") || !b.block.self.ex_checkValidVert(ob1) || !ob.self.ex_isSameGraphType(ob1)) continue;
                    if(ob1.delegee.graphCur == null || tmpGraphs.indexOf(ob1.delegee.graphCur) !== -1) continue;
                    tmpGraphs.push(ob1.delegee.graphCur);
                };
            };
        };
        gi = 1;
        iCap = tmpGraphs.iCap();
        while(gi < iCap) {
            if(tmpGraphs[gi].getSize() > graph.getSize()) {
                graph = tmpGraphs[gi];
            };
            gi++;
        };
        gi = 0;
        while(gi < iCap) {
            graph_gi = tmpGraphs[gi];
            gi++;
            if(graph_gi === graph) continue;
            graph.merge(graph_gi);
            graph_gi.each((ob, vert) => {
                ob.delegee.graphCur = graph;
            });
        };
        graph.each((ob, vert) => {
            ob.delegee.graphCur = graph;
            b.block.self.ex_refreshGraphProximity(ob);
        });

        return graph;
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_ex_rebuildGraph(b) {
        let graph = b.self.ex_mergeGraph();
        if(graph == null) return;
        graph.shrink((ob, vert) => b.block.self.ex_checkValidVert(ob));
        if(graph.getSize() === 0) {
            graph.isDirty = false;
            return;
        };

        graph.clearEdges();
        let
            i = 0,
            ob;
        while(i < graph.getSize()) {
            ob = graph.getData(i);
            i++;
            if(!b.block.self.ex_checkValidVert(ob) || ob.delegee.graphCur !== graph) continue;
            ob.self.ex_updateGraphEdge();
        };
        b.block.self.ex_splitGraph(graph);
        graph.isDirty = false;
    };


    /**
     * @private
     * @param {INTFBGraphBlock} b
     * @return {void}
     */
    function comp_ex_cleanGraph(b) {
        let graph = b.delegee.graphCur;
        if(graph == null) return;
        let oldSize = graph.getSize();
        graph.shrink((ob, vert) => b.block.self.ex_checkValidVert(ob));
        if(graph.getSize() !== oldSize) {
            b.block.self.ex_splitGraph(graph);
        };
    };


/*
  ================================================================================
  Section: Application
  ================================================================================
*/


    module.exports = [


        /**
         * @class INTF_BLK_graphBlock
         */
        new CLS_interface("INTF_BLK_graphBlock", {


            __paramObjM__: function() {
                return {


                    /**
                     * `PARAM`: Determines how the graph is built and updated. See {@link DB_misc.db.block.graph}.
                     * @memberof INTF_BLK_graphBlock
                     * @instance
                     * @type {string}
                     * @default "test"
                     */
                    graphType: "test",
                    /**
                     * `PARAM`: If true, building rotation will be ignored when updating graph edges.
                     * @memberof INTF_BLK_graphBlock
                     * @instance
                     * @type {boolean}
                     * @default false
                     */
                    isNoRotGraph: false,


                };
            },


            /**
             * Rebuilds adjacency list of a graph building.
             * <br> `AI`
             * @memberof INTF_BLK_graphBlock
             * @instance
             * @func
             * @param {INTFBGraphBlock} b
             * @return {void}
             */
            ex_refreshGraphProximity: function(b) {
                b.delegee.graphProximity.clear();
                b.proximity.each(
                    ob => checkSubInsOfTemp(ob, "INTF_B_graphBlock") && ob.block.self.ex_checkValidVert(ob) && ob.self.ex_isSameGraphType(b),
                    ob => b.delegee.graphProximity.add(ob),
                );
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


            /**
             * Splits a graph into component graphs, re-points buildings to their own component.
             * <br> `AI`
             * @memberof INTF_BLK_graphBlock
             * @instance
             * @func
             * @param {LCGraph} graph
             * @return {void}
             */
            ex_splitGraph: function(graph) {
                if(graph == null) return;
                let compSeq = graph.splitComponents(tmpCompSeq);
                if(compSeq.size === 1) {
                    graph.each((ob, vert) => {
                        ob.delegee.graphCur = graph;
                    });
                    return;
                };
                let
                    i = 0,
                    iCap = compSeq.size,
                    comp_i;
                while(i < iCap) {
                    comp_i = compSeq.get(i);
                    i++;
                    comp_i.graphData = null;
                    comp_i.isDirty = false;
                    comp_i.each((ob, vert) => {
                        ob.delegee.graphCur = comp_i;
                    });
                    UTIL_graph.queueUpdate(comp_i);
                };
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


            /**
             * Whether a vertex represents a live and connected building.
             * @memberof INTF_BLK_graphBlock
             * @instance
             * @func
             * @param {INTFBGraphBlock} b
             * @return {boolean}
             */
            ex_checkValidVert: function(b) {
                return b.isValid() && !b.isPayload() && !tryFun(b.ex_isExpiredVert, b, false);
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


            /**
             * Calculates distance used in graph.
             * @memberof INTF_BLK_graphBlock
             * @instance
             * @func
             * @param {Building} b
             * @param {Building} ob
             * @return {number}
             */
            ex_calcGraphDst: function(b, ob) {
                return b.dst(ob);
            }
            .setProp({
                noSuper: true,
            }),


        }),


        /**
         * @class INTF_B_graphBlock
         */
        new CLS_interface("INTF_B_graphBlock", {


            __paramObjM__: function() {
                return {


                    /* <------------------------------ internal ------------------------------> */


                    /**
                     * `INTERNAL`: Current graph of this building, null when just created. Graph is not initialized in the first frame!
                     * @memberof INTF_B_graphBlock
                     * @instance
                     * @type {LCGraph|null}
                     */
                    graphCur: null,
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_graphBlock
                     * @instance
                     * @type {TDynamic<Seq<INTFBGraphBlock>>}
                     */
                    graphProximity: tprov(() => new Seq()),
                    /**
                     * `INTERNAL`
                     * @memberof INTF_B_graphBlock
                     * @instance
                     * @type {boolean}
                     */
                    updatesGraphOnProximityUpdate: true,


                };
            },


            onProximityUpdate: function() {
                if(this.delegee.updatesGraphOnProximityUpdate) {
                    this.self.ex_updateGraphProximity();
                };
            },


            updateTile: function() {
                comp_updateTile(this);
            },


            /**
             * `REALIZED`
             * @override
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @param {BLKCable} blk
             * @param {Team} team
             * @return {void}
             */
            ex_justCreated: function(blk, team) {
                this.delegee.graphCur = new LCGraph(1, this, true);
                this.delegee.graphCur.graphTag = blk.delegee.graphType;
                this.delegee.graphCur.isDirty = true;
            }
            .setProp({
                noSuper: true,
                argLen: 2,
            }),


            /**
             * Updates graph of this building.
             * Graph will be updated only once in this frame.
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateGraph: function() {
                comp_ex_updateGraph(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Updates graph structure, removes expired vertices.
             * <br> `AI`
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateGraphState: function() {
                comp_ex_updateGraphState(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Updates {@link INTF_B_graphBlock#graphProximity}.
             * <br> `AI`
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateGraphProximity: function() {
                comp_ex_updateGraphProximity(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Updates edges in the graph.
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_updateGraphEdge: function() {
                comp_ex_updateGraphEdge(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Merges every reachable graph.
             * <br> `AI`
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {LCGraph}
             */
            ex_mergeGraph: function() {
                return comp_ex_mergeGraph(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Rebuilds current graph.
             * <br> `AI`
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_rebuildGraph: function() {
                comp_ex_rebuildGraph(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Cleans up current graph.
             * <br> `AI`
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {void}
             */
            ex_cleanGraph: function() {
                comp_ex_cleanGraph(this);
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Whether this building shares the same graph type with another building.
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @param {Building} ob
             * @return {boolean}
             */
            ex_isSameGraphType: function(ob) {
                return tryJsProp(ob.block, "graphType", null) === this.block.delegee.graphType;
            }
            .setProp({
                noSuper: true,
                argLen: 1,
            }),


            /**
             * If true, this building will be removed from graph.
             * <br> `LATER`
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @return {boolean}
             */
            ex_isExpiredVert: function() {
                return false;
            }
            .setProp({
                noSuper: true,
            }),


            /**
             * Gets a property from graph data.
             * @memberof INTF_B_graphBlock
             * @instance
             * @func
             * @param {string} nameProp
             * @param {Object|null} def
             * @return {*}
             */
            ex_getGraphProp: function(nameProp, def) {
                return this.delegee.graphCur == null || this.delegee.graphCur.graphData == null ?
                    def :
                    this.delegee.graphCur.graphData[nameProp];
            }
            .setProp({
                noSuper: true,
                final: true,
                argLen: 2,
            }),


        }),


    ];
