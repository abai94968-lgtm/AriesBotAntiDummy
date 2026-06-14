"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeBlockedStatus(userID, blocked, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeBlockedStatus(userID, blocked, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var url = blocked
      ? "https://www.facebook.com/messaging/block_messages/?dpr=1"
      : "https://www.facebook.com/messaging/unblock_messages/?dpr=1";

    var form = { fbid: userID };

    defaultFuncs
      .post(url, ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeBlockedStatus: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
