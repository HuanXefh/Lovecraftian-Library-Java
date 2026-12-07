/*
  ================================================================================
  Section: Definition
  ================================================================================
*/


    /**
     * Utility class for creating content template-based contents with JSON/HJSON.
     * <br> Only template properties are handled (like in CT files). To set vanilla fields, see {@link UTIL_templatePatch}.
     * @class
     * @param {string} nameMod
     * @param {string|unset} [targetSuffix]
     */
    const CLS_contentTemplateParser = newClass().initClass();


    /** @private */
    CLS_contentTemplateParser.prototype.init = function(nameMod, targetSuffix) {


        /** @type {Mods.LoadedMod} */
        this.mod = fetchMod(nameMod);
        if(this.mod == null) return;
        nameModParserMap.put(nameMod, this);

        /** @type {string} */
        this.targetSuffix = tryVal(targetSuffix, "-extend");
        /** @type {Fi} */
        this.dirCt = this.mod.root.child("scripts").child("auxFi").child("json");
        /** @type {Array<Fi>} */
        this.jsonFis = [];
        /** @type {OrderedMap<string, Object>} */
        this.parsedMap = new OrderedMap();
        /** @type {Array<UnlockableContent>} */
        this.parsedCts = [];


        this.run();


    };


    /** @type {ObjectMap<string, CLS_contentTemplateParser>} */
    const nameModParserMap = new ObjectMap();


/*
  ================================================================================
  Section: Definition (Static)
  ================================================================================
*/


    /**
     * Gets a parser by mod name.
     * @param {string} nameMod
     * @return {CLS_contentTemplateParser|null}
     */
    CLS_contentTemplateParser.get = function(nameMod) {
        return nameModParserMap.get(nameMod);
    };


    /**
     * Parses a raw field value.
     * @param {Object} raw
     * @return {Object}
     * @lovecTypeSensitive
     */
    CLS_contentTemplateParser.parseField = function(raw) {
        if(typeof raw !== "object" || raw instanceof Array || typeof raw.type !== "string") return raw;
        let type = raw.type;
        delete raw.type;
        let parser = DB_parser.db["template"].read(type);
        if(parser == null) throw new Error("Cannot find parser for type: ${1}".format(type));
        // noinspection JSValidateTypes
        return parser(raw);
    };


    /**
     * Parses raw fields values in `obj`.
     * Modifies the original object.
     * @param {Object} obj
     * @return {Object}
     */
    CLS_contentTemplateParser.parseFields = function(obj) {
        for(let key in obj) {
            obj[key] = CLS_contentTemplateParser.parseField(obj[key]);
        };
        return obj;
    };



/*
  ================================================================================
  Section: Definition (Instance)
  ================================================================================
*/


    /* <------------------------------ util ------------------------------> */


    /**
     * Finds JSON/HJSON files to be parsed.
     * @return {Array<Fi>}
     */
    CLS_contentTemplateParser.prototype.findJsonFis = function() {
        if(this.dirCt.exists()) {
            this.dirCt.findAll(fi => (fi.extension() === "json") || (fi.extension() === "hjson") && fi.nameWithoutExtension().endsWith(this.targetSuffix)).each(fi => this.jsonFis.push(fi));
        };
        return this.jsonFis;
    };


    /**
     * Parses a JSON file and creates a content.
     * @param {Fi} jsonFi
     * @return {UnlockableContent}
     */
    CLS_contentTemplateParser.prototype.parse = function(jsonFi) {
        let obj = jsonToJsObj(jsonFi);

        let temp = null;
        if(obj.template != null) {
            if(CLS_contentTemplate.get(obj.template) != null) {
                temp = CLS_contentTemplate.get(obj.template);
            } else {
                // Try `require()` from Lovec
                // Templates from other mods won't be considered here
                // If someone can write their own template, they shouldn't use JSON for contents anyway
                try {
                    let tmpStr = obj.template, dir1, dir2 = null;
                    if(tmpStr.startsWith("EXT_")) {
                        dir1 = "tempExt";
                        tmpStr = tmpStr.replace("EXT_", "");
                    } else {
                        dir1 = "temp";
                    };
                    // It's fine to hard-code this I guess
                    if(tmpStr.startsWith("BLK_")) {
                        dir2 = "blk";
                    } else if(tmpStr.startsWith("ENV_")) {
                        dir2 = "env";
                    } else if(tmpStr.startsWith("UNIT_")) {
                        dir2 = "unit";
                    } else if(tmpStr.startsWith("RS_")) {
                        dir2 = "rs";
                    } else if(tmpStr.startsWith("STA_")) {
                        dir2 = "sta";
                    } else if(tmpStr.startsWith("PLA_")) {
                        dir2 = "pla";
                    } else if(tmpStr.startsWith("SEC_")) {
                        dir2 = "sec";
                    } else if(tmpStr.startsWith("WEA_")) {
                        dir2 = "wea";
                    };
                    temp = dir2 == null ? null : require("lovec/" + dir1 + "/" + dir2 + "/" + (dir1 === "tempExt" ? "EXT_" : "") + tmpStr);
                } catch(err) {
                    temp = null;
                };
            };
        };
        if(temp == null) {
            console.warn("[LOVEC] Failed to parse JSON for content: template ${1} is not found.".format(obj.template));
            return null;
        };
        delete obj.template;

        let nameCt = jsonFi.nameWithoutExtension().slice(0, -this.targetSuffix.length);
        let ct;
        if(temp instanceof Array) {
            let objB = obj.build;
            delete obj.build;
            this.parseFields(obj);
            this.parseFields(objB);
            ct = extendBlock(temp, nameCt, temp[0].build(obj), temp[1].build(objB));
        } else if(temp.clsName.startsWithAny("UNIT_", "EXT_UNIT_")) {
            this.parseFields(obj);
            ct = extendUnit(temp, nameCt, temp.build(obj));
        } else if(temp.clsName.startsWithAny("PLA_", "EXT_PLA_")) {
            let sectorSize = obj.sectorSize;
            delete obj.sectorSize;
            this.parseFields(obj);
            ct = extendPlanet(temp, nameCt, sectorSize, temp.build(obj));
        } else if(temp.clsName.startsWithAny("SEC_", "EXT_SEC_")) {
            this.parseField(obj);
            ct = extendSector(temp, nameCt, temp.build(obj));
        } else {
            this.parseFields(obj);
            ct = extendBase(temp, nameCt, temp.build(obj));
        };
        this.parsedMap.put(nameCt, obj);
        this.parsedCts.push(ct);

        return ct;
    };


    /**
     * Variant of {@link CLS_contentTemplateParser.parseFields} for instance.
     * @param {Object} obj
     * @return {Object}
     */
    CLS_contentTemplateParser.prototype.parseFields = function(obj) {
        return CLS_contentTemplateParser.parseFields(obj);
    };


    /**
     * Parses found JSON/HJSON files and creates contents.
     * @return {void}
     */
    CLS_contentTemplateParser.prototype.run = function() {
        this.findJsonFis().forEachFast(jsonFi => this.parse(jsonFi), true);
        console.log("[LOVEC] Parsed ${1} JSON files and created ${2} contents for ${3} through content template.".format(this.jsonFis.length, this.parsedCts.length, this.mod.name.color(GLB_color.accent)));
    };




module.exports = CLS_contentTemplateParser;
