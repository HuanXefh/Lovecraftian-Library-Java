/*
  ================================================================================
  Section: Introduction
  ================================================================================
*/


    /**
     * Methods for mathematical calculation.
     */


/*
  ================================================================================
  Section: Definition (Number)
  ================================================================================
*/


    /**
     * Gets factorial of this number (rounded).
     * @return {number}
     */
    Number.prototype.fac = function() {
        let num = Math.round(this);
        // No negative value
        if(num < 0) return NaN;

        return SLCMathFunc.factorial(num);
    };


    /**
     * Rounds this number for some digits.
     * @param {number|unset} [deciAmt]
     * @return {number}
     */
    Number.prototype.roundFixed = function(deciAmt) {
        return deciAmt == null ?
            SLCNumber.roundFixed(this) :
            SLCNumber.roundFixed(this, deciAmt);
    };


    /**
     * Gets a random integer between `base` and this number (floored).
     * @param {number|unset} [base]
     * @return {number}
     */
    Number.prototype.randInt = function(base) {
        return base == null ?
            SLCNumber.randInt(this) :
            SLCNumber.randInt(base, this);
    };


    /**
     * Let `p` be chance to occur, this number (floored) be the amount of attempts, this method returns how many times something occurs (random result).
     * @param {number} p
     * @return {number}
     */
    Number.prototype.randFreq = function(p) {
        return SLCNumber.randFreq(this, p);
    };


/*
  ================================================================================
  Section: Definition (Array)
  ================================================================================
*/


    /**
     * Gets an index array.
     * @param {number} cap
     * @param {boolean|unset} [startsAtOne]
     * @return {Array<number>}
     */
    Array.getIndexArray = function(cap, startsAtOne) {
        return startsAtOne == null ?
            SLCNativeArray.getIndexArray(cap) :
            SLCNativeArray.getIndexArray(cap, startsAtOne);
    };


    /**
     * Gets sum of numbers in this array.
     * @param {FFunction<Object, number>|unset} [mapF]
     * @return {number}
     */
    Array.prototype.sum = function(mapF) {
        return mapF == null ?
            SLCNativeArray.sum(this) :
            SLCNativeArray.sum(this, mapF);
    };


    /**
     * Gets product of numbers in this array.
     * @param {FFunction<Object, number>|unset} [mapF]
     * @return {number}
     */
    Array.prototype.prod = function(mapF) {
        return mapF == null ?
            SLCNativeArray.prod(this) :
            SLCNativeArray.prod(this, mapF);
    };


    /**
     * Gets mean of numbers in this array.
     * @param {FFunction<Object, number>|unset} [mapF]
     * @return {number}
     */
    Array.prototype.mean = function(mapF) {
        return mapF == null ?
            SLCNativeArray.mean(this) :
            SLCNativeArray.mean(this, mapF);
    };


    /**
     * Gets power mean of a numeric array.
     * @param {number} pow
     * @return {number}
     */
    Array.prototype.meanPow = function(pow) {
        return SLCNativeArray.meanPow(this, pow);
    };


    /**
     * Performs some operation on this array and `arr`.
     * This array will be modified.
     * @param {Array} arr
     * @param {F2Function<Object, Object, Object>} fun
     * @return {Array}
     */
    Array.prototype.operWith = function(arr, fun) {
        return SLCNativeArray.operWith(this, arr, fun);
    };


    /**
     * Lets this array add another array.
     * @param {Array<number>} arr
     * @return {this}
     */
    Array.prototype.addWith = function(arr) {
        return SLCNativeArray.addWith(this, arr);
    };


    /**
     * Lets this array subtracts another array.
     * @param {Array<number>} arr
     * @return {this}
     */
    Array.prototype.subWith = function(arr) {
        return SLCNativeArray.subWith(this, arr);
    };


    /**
     * Lets this array multiplies another array.
     * @param {Array<number>} arr
     * @return {this}
     */
    Array.prototype.mulWith = function(arr) {
        return SLCNativeArray.mulWith(this, arr);
    };


    /**
     * Lets this array divides another array.
     * @param {Array<number>} arr
     * @return {this}
     */
    Array.prototype.divWith = function(arr) {
        return SLCNativeArray.divWith(this, arr);
    };


    /**
     * Lets this array mods another array.
     * @param {Array<number>} arr
     * @return {this}
     */
    Array.prototype.modWith = function(arr) {
        return SLCNativeArray.modWith(this, arr);
    };


    /**
     * Applies power operation on this array (base) and another array (power).
     * @param {Array<number>} arr
     * @return {this}
     */
    Array.prototype.powWith = function(arr) {
        return SLCNativeArray.powWith(this, arr);
    };


    /**
     * Performs cumulative operation on this array.
     * @param {F2Function<number, Object, number>} fun - `ARGS`: result, valCur.
     * @return {Array<number>} New array.
     */
    Array.prototype.cumOper = function(fun) {
        return SLCNativeArray.cumOper(this, fun);
    };


    /**
     * Performs cumulative sum on this array.
     * @return {Array<number>}
     */
    Array.prototype.cumSum = function() {
        return SLCNativeArray.cumSum(this);
    };


    /**
     * Performs cumulative multiplication on this array.
     * @return {Array<number>}
     */
    Array.prototype.cumProd = function() {
        return SLCNativeArray.cumProd(this);
    };


    /**
     * Gets difference array of this array.
     * @param {number|unset} [repeat]
     * @return {Array<number>}
     * @example
     * [0, 5, 12, 18, 12].diff();                // Returns [5, 7, 6, -6]
     * [0, 5, 12, 18, 12].diff(2);                // Returns [2, -1, -12]
     */
    Array.prototype.diff = function(repeat) {
        return repeat == null ?
            SLCNativeArray.diff(this) :
            SLCNativeArray.diff(this, repeat);
    };


/*
  ================================================================================
  Section: Definition (Math)
  ================================================================================
*/


    /**
     * Get mean of given numbers.
     * <br> `ARGS`: num1, num2, num3, ...
     * @return {number}
     */
    Math.mean = function() {
        return Array.from(arguments).mean();
    };


    /**
     * Get power mean of given numbers.
     * <br> `ARGS`: pow, num1, num2, num3, ...
     * @param {number} pow
     * @return {number}
     */
    Math.meanPow = function(pow) {
        return Array.from(arguments).splice(1).meanPow(pow);
    };


    /**
     * Gets P(n, x).
     * @param {number} n
     * @param {number} x
     * @return {number}
     */
    Math.permutation = function(n, x) {
        return SLCMathFunc.permutation(n, x);
    };


    /**
     * Gets C(n, x).
     * @param {number} n
     * @param {number} x
     * @return {number}
     */
    Math.combination = function(n, x) {
        return SLCMathFunc.combination(n, x);
    };


    /**
     * Gets greatest common divisor.
     * @param {number} a
     * @param {number} b
     * @return {number}
     */
    Math.gcd = function(a, b) {
        return SLCMathFunc.gcd(a, b);
    };


    /**
     * Gets lowest common multiplier.
     * @param {number} a
     * @param {number} b
     * @return {number}
     */
    Math.lcm = function(a, b) {
        return SLCMathFunc.lcm(a, b);
    };
