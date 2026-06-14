"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function markAsRead(threadID, read, callback) {
    if (typeof read === "function") {
      callback = read;
      read = true;
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        markAsRead(threadID, read, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      "ids[" + threadID + "]": read !== false ? "1" : "0",
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/change_read_status.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "markAsRead: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
