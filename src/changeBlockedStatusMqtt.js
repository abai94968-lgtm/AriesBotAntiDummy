"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeBlockedStatusMqtt(userID, status, type, callback) {
    if (typeof type === "function") {
      callback = type;
      type = "block";
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeBlockedStatusMqtt(userID, status, type, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      fbid: userID,
      block_type: type || "block",
      status: status ? "1" : "0",
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/block_messages/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeBlockedStatusMqtt: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
