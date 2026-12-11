# Global Script

A **global variable** or **global method** can be accessed/called everywhere without import. In Mindustry, `extend()` and `print()` are typical examples of built-in global methods.

LovecLib will search for `globalScript.js` in every enabled mod, and run the scripts found in global scope. [The one in LovecLib](https://github.com/HuanXefh/Lovecraftian-Library-Java/blob/master/assets/scripts/globalScript.js) will always be run first.

In a global script, you can define global variables and methods:

```js
// This variable is global
myGlobalVar1 = 0.0;
// This method is global
printMyGlobalVar1 = function() {
    print(myGlobalVar1);
};

// This global method will define a global variable when called
defineMyGlobalVar2 = function(val) {
    myGlobalVar2 = val;
};

// This variable is global and cannot be changed
const myConst = 3.1415926;

// Use an immediately called function to avoid exposing local variables to global scope
(function() {
    // This variable is NOT global
    let count = 0;
    // This method is global
    countGlobally = function() {
        count++;
        print(count);
    };
})();
```

More precisely, a global script is a script run without injected line of `"use strict"`. Mindustry's mod script loader will inject this expression at the start of every .js file to enable strict mode, where you cannot declare a global variable. In strict mode, declaring a variable without keyword `var`, `let` or `const` will cause an error.

Scripts imported with `require()` in a global script will NOT be run globally, as it relys on Mindustry's mod script loader. LovecLib has provided several methods to run another script as a global script (can be called in regular scripts too):

```js
// Evaluates given string globally
globalEval("printOhnoGlobally = function() {print('ohno')};");
// Runs script file (as `Fi`) in a mod globally
globalRequire(myModName, scriptFi);
// Runs `scripts/otherGlobalScript.js` globally
globalRequire(myModName, root => root.child("scripts").child("otherGlobalScript.js"));
```

Since **global scripts are run earlier than most scripts**, you cannot use any JavaScript extension method provided by LovecLib (see `scripts/run/jsExt`), e.g. `Array#forEachFast()`, Lovec class and Lovec enum.

Working with global scope is risky, as you may accidentally define a global reference or overwrite a previously existing global variable and result in potential incompatibility. **Name your global variables carefully!**
