"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function httpGet(url, form, callback) {
    if (typeof form === "function") {
      callback = form;
      form = {};
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        httpGet(url, form, function (err, data) {
          if (err) return reject(err);
          resolve(data);
        });
      });
    }

    defaultFuncs
      .get(url, ctx.jar, form)
      .then(function (res) {
        callback(null, res.body);
      })
      .catch(callback);
  };
};
