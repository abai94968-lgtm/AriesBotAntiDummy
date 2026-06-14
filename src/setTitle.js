"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function setTitle(newTitle, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        setTitle(newTitle, threadID, function (err, obj) {
          if (err) return reject(err);
          resolve(obj);
        });
      });
    }

    var form = {
      thread_name: newTitle,
      thread_id: threadID,
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/set_thread_name/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "setTitle: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null, { threadID: threadID, newTitle: newTitle });
      })
      .catch(callback);
  };
};
