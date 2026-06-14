"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function markAsReadAll(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        markAsReadAll(function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      folder: "inbox",
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/mark_folder_as_read.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "markAsReadAll: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
