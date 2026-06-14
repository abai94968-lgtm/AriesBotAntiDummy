"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function forwardMessage(messageID, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        forwardMessage(messageID, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      message_id: messageID,
      thread_id: threadID,
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/forward_message/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "forwardMessage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
