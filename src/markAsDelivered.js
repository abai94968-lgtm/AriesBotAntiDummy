"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function markAsDelivered(threadID, messageID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        markAsDelivered(threadID, messageID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {};
    form["message_ids[0]"] = messageID;
    form["status[" + messageID + "]"] = "delivered";

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/delivery_receipts.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "markAsDelivered: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
