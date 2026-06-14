"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getThreadList(limit, timestamp, tags, callback) {
    if (typeof tags === "function") {
      callback = tags;
      tags = [];
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getThreadList(limit, timestamp, tags, function (err, threads) {
          if (err) return reject(err);
          resolve(threads);
        });
      });
    }

    var form = {
      client: "mercury",
      "inbox[offset]": 0,
      "inbox[limit]": limit || 10,
    };
    if (timestamp) form["inbox[timestamp]"] = timestamp;

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/thread_list.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getThreadList: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var threads =
          data && data.payload && data.payload.threads
            ? data.payload.threads
            : [];
        callback(null, threads);
      })
      .catch(callback);
  };
};
