"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function editMessage(text, messageID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        editMessage(text, messageID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      message_id: messageID,
      body: text,
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/edit_message/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "editMessage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
