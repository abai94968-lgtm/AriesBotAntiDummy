"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function removeUserFromGroup(userID, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        removeUserFromGroup(userID, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      uid: userID,
      tid: threadID,
    };

    defaultFuncs
      .post("https://www.facebook.com/chat/remove_participants/", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "removeUserFromGroup: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
