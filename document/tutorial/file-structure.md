# File Structure

This lib is mostly based off JavaScript, you can find scripts in `assets/scripts`, which are categorized into several folders.

| Folder name | Description                                               | Note                   |
|-------------|-----------------------------------------------------------|------------------------|
| auxFi       | Various auxiliary files.                                  |                        |
| cls         | Lovec class files.                                        |                        |
| ct          | Scripts that create contents using content template.      | Not found in LovecLib. |
| db          | DB object files.                                          |                        |
| frag        | `FRAG_xxx` module files, similar to `MDL_xxx`.            |                        |
| glb         | Global parameter files.                                   |                        |
| lib         | External lib files.                                       |                        |
| mdl         | Common `MDL_xxx` module files.                            |                        |
| mod         | Module files for cross-mod methods.                       |                        |
| run         | Scripts that should be run only once.                     |                        |
| temp        | Content template files.                                   |                        |
| tempExt     | Content template files for other mods.                    |                        |
| tp          | `TP_xxx` files for registration of objects like `Effect`. |                        |

1. LovecLib uses content templates to build contents, which support inheritance and method mixing.

2. Most modules in LovecLib are exported globally, you don't need to `require()` them. Content templates and content interfaces are not exported.

3. Contents created with content templates can be post-modified with JSON files located in `scripts/auxFi/json`, which is similar to those in `content` folder for regular mods. `UTIL_templatePatch` is used to parse these files.

4. Some modules have Java couterparts for optimization, like `LCPos.java` for `MDL_pos.js`.
