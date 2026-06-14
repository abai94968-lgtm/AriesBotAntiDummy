"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getNotifications(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getNotifications(function (err, notifications) {
          if (err) return reject(err);
          resolve(notifications);
        });
      });
    }

    defaultFuncs
      .get(
        "https://www.facebook.com/ajax/notifications/client/get.php",
        ctx.jar,
        { length: 10, start: 0 }
      )
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getNotifications: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var notifications = (data && data.payload && data.payload.notifications) || [];
        callback(null, notifications);
      })
      .catch(callback);
  };
};
