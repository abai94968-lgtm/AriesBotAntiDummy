"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function addExternalModule(moduleObj) {
    if (!moduleObj || typeof moduleObj !== "object") {
      throw new Error("addExternalModule: moduleObj must be an object");
    }
    Object.keys(moduleObj).forEach(function (key) {
      api[key] = moduleObj[key](defaultFuncs, api, ctx);
    });
  };
};
