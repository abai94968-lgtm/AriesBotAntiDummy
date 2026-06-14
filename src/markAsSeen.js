"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function markAsSeen(seenTimestamp, callback) {
    if (typeof seenTimestamp === "function") {
      callback = seenTimestamp;
      seenTimestamp = Date.now();
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        markAsSeen(seenTimestamp, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      seen_timestamp: seenTimestamp || Date.now(),
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/mark_seen.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "markAsSeen: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
