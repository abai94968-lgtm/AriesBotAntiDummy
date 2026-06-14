"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function unfriend(userID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        unfriend(userID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      uid: userID,
      confirmed: "1",
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/profile/removefriendconfirm.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "unfriend: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
