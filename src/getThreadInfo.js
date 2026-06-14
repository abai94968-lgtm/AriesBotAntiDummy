"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getThreadInfo(threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getThreadInfo(threadID, function (err, info) {
          if (err) return reject(err);
          resolve(info);
        });
      });
    }

    var form = {
      client: "mercury",
      "threads[thread_fbids][0]": threadID,
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/thread_info.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getThreadInfo: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var thread =
          data &&
          data.payload &&
          data.payload.threads &&
          data.payload.threads[0]
            ? data.payload.threads[0]
            : null;
        callback(null, thread);
      })
      .catch(callback);
  };
};
