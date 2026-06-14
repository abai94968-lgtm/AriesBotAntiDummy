"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getThreadHistory(threadID, amount, timestamp, callback) {
    if (typeof timestamp === "function") {
      callback = timestamp;
      timestamp = undefined;
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getThreadHistory(threadID, amount, timestamp, function (err, messages) {
          if (err) return reject(err);
          resolve(messages);
        });
      });
    }

    var form = {
      client: "mercury",
      "messages[user_ids][" + threadID + "][limit]": amount,
      "messages[user_ids][" + threadID + "][offset]": 0,
    };
    if (timestamp) {
      form["messages[user_ids][" + threadID + "][timestamp]"] = timestamp;
    }

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/thread_info.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getThreadHistory: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var messages =
          data &&
          data.payload &&
          data.payload.actions
            ? data.payload.actions
            : [];
        callback(null, messages);
      })
      .catch(callback);
  };
};
