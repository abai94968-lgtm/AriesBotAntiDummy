"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function httpPost(url, form, callback) {
    if (typeof form === "function") {
      callback = form;
      form = {};
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        httpPost(url, form, function (err, data) {
          if (err) return reject(err);
          resolve(data);
        });
      });
    }

    defaultFuncs
      .post(url, ctx.jar, form)
      .then(function (res) {
        callback(null, res.body);
      })
      .catch(callback);
  };
};
