"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeThreadEmoji(emoji, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeThreadEmoji(emoji, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      emoji_choice: emoji || "",
      thread_or_other_fbid: threadID,
    };

    defaultFuncs
      .post(
        "https://www.facebook.com/messaging/save_thread_emoji/?source=thread_settings&dpr=1",
        ctx.jar,
        form
      )
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeThreadEmoji: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
