/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Methods for type conversion.
     */


/*
  ================================================================================
  Section: Definition (Number)
  ================================================================================
*/


    /**
     * Converts this number to Java integer.
     * @return {java.lang.Integer}
     */
    Number.prototype.toInt = function() {
        // noinspection JSValidateTypes
        return new java.lang.Integer(this);
    };


    /**
     * Converts this number to Java byte.
     * @return {java.lang.Byte}
     */
    Number.prototype.toByte = function() {
        // noinspection JSValidateTypes
        return new java.lang.Byte(this);
    };


    /**
     * Converts this number to Java short.
     * @return {java.lang.Short}
     */
    Number.prototype.toShort = function() {
        // noinspection JSValidateTypes
        return new java.lang.Short(this);
    };


    /**
     * Converts this number to Java long.
     * @return {java.lang.Long}
     */
    Number.prototype.toLong = function() {
        // noinspection JSValidateTypes
        return new java.lang.Long(this);
    };


    /**
     * Converts this number to Java float.
     * @return {java.lang.Float}
     */
    Number.prototype.toF = function() {
        // noinspection JSValidateTypes
        return new java.lang.Float(this);
    };


    /**
     * Converts this number to Java double.
     * @return {java.lang.Double}
     */
    Number.prototype.toDouble = function() {
        // noinspection JSValidateTypes
        return new java.lang.Double(this);
    };


    /**
     * Converts this number to integer bits (as string).
     * @return {string}
     */
    Number.prototype.toIntBitsStr = function() {
        let arrBuffer = new ArrayBuffer(4);
        (new Float32Array(arrBuffer))[0] = this;
        let uint32Arr = new Uint32Array(arrBuffer);
        return uint32Arr[0].toString(2).padStart(32, "0");
    };


/*
  ================================================================================
  Section: Definition (String)
  ================================================================================
*/


    /**
     * Converts this string to Java string.
     * @return {java.lang.String}
     */
    String.prototype.toJavaStr = function() {
        // noinspection JSValidateTypes
        return new java.lang.String(this);
    };


    /**
     * Converts this bits string to Arc bits.
     * @return {Bits}
     */
    String.prototype.toBitset = function() {
        let bitset = new Bits();
        let i = 0;
        for(let l of this) {
            if(l === "0") {
                bitset.set(i++, false);
            } else if(l === "1") {
                bitset.set(i++, true);
            };
        };
        return bitset;
    };


/*
  ================================================================================
  Section: Definition (Array)
  ================================================================================
*/


    /**
     * Creates a new Java array with given capacity.
     * @template T
     * @param {Class<T>} javaCls
     * @param {number|unset} [cap]
     * @return {JavaArray<T>}
     */
    Array.newJavaArr = function(javaCls, cap) {
        return java.lang.reflect.Array.newInstance(javaCls, tryVal(cap, 0));
    };


    /**
     * Creates an integer array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Integer>}
     */
    Array.newIntArr = function(cap) {
        return Array.newJavaArr(JAVA.int.TYPE, cap);
    };


    /**
     * Creates a byte array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Byte>}
     */
    Array.newByteArr = function(cap) {
        return Array.newJavaArr(JAVA.byte.TYPE, cap);
    };


    /**
     * Creates a short array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Short>}
     */
    Array.newShortArr = function(cap) {
        return Array.newJavaArr(JAVA.short.TYPE, cap);
    };


    /**
     * Creates a long array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Long>}
     */
    Array.newLongArr = function(cap) {
        return Array.newJavaArr(JAVA.long.TYPE, cap);
    };


    /**
     * Creates a float array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Float>}
     */
    Array.newFArr = function(cap) {
        return Array.newJavaArr(JAVA.float.TYPE, cap);
    };


    /**
     * Creates a double array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Double>}
     */
    Array.newDoubleArr = function(cap) {
        return Array.newJavaArr(JAVA.double.TYPE, cap);
    };


    /**
     * Creates a boolean array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Boolean>}
     */
    Array.newBoolArr = function(cap) {
        return Array.newJavaArr(JAVA.boolean.TYPE, cap);
    };


    /**
     * Creates a character array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.Character>}
     */
    Array.newCharArr = function(cap) {
        return Array.newJavaArr(JAVA.char.TYPE, cap);
    };


    /**
     * Creates a string array.
     * @param {number|unset} [cap]
     * @return {JavaArray<java.lang.String>}
     */
    Array.newStrArr = function(cap) {
        return Array.newJavaArr(JAVA.string, cap);
    };


    /**
     * Creates an object array.
     * @param {number|unset} [cap]
     * @return {JavaArray<Object>}
     */
    Array.newObjArr = function(cap) {
        return Array.newJavaArr(JAVA.object, cap);
    };


    /**
     * Converts this array to Java array.
     * @template T
     * @param {Class<T>} javaCls
     * @return {JavaArray<T>}
     */
    Array.prototype.toJavaArr = function(javaCls) {
        let iCap = this.iCap();
        let javaArr = java.lang.reflect.Array.newInstance(javaCls, iCap);
        if(iCap === 0) return javaArr;
        for(let i = 0; i < iCap; i++) {
            javaArr[i] = this[i];
        };
        return javaArr;
    };


    /**
     * Converts this array to Arc seq.
     * @return {Seq}
     */
    Array.prototype.toSeq = function() {
        return new Seq(this);
    };


    /**
     * Converts this array to Arc object set.
     * @return {ObjectSet}
     */
    Array.prototype.toObjSet = function() {
        return ObjectSet.with(this);
    };


    /**
     * Converts this 2-array to Arc object map.
     * @return {ObjectMap}
     */
    Array.prototype.toObjMap = function() {
        let objMap = new ObjectMap();
        this.forEachRow(2, (key, val) => objMap.put(key, val), true);
        return objMap;
    };
