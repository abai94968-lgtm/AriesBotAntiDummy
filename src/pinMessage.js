"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function pinMessage(messageID, pinned, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        pinMessage(messageID, pinned, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      message_id: messageID,
      thread_id: threadID,
      action: pinned ? "pin" : "unpin",
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/pin_message/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "pinMessage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
