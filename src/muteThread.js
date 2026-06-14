"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function muteThread(threadID, muteSeconds, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        muteThread(threadID, muteSeconds, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      thread_fbid: threadID,
      mute_settings: muteSeconds != null ? muteSeconds : -1,
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/change_mute_thread.php?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "muteThread: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
