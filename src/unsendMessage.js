"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function unsendMessage(messageID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        unsendMessage(messageID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      message_id: messageID,
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/unsend_message/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "unsendMessage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
