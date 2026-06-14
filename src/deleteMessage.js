"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function deleteMessage(messageOrMessages, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        deleteMessage(messageOrMessages, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var messages = Array.isArray(messageOrMessages) ? messageOrMessages : [messageOrMessages];
    var form = {};
    messages.forEach(function (id, i) {
      form["message_ids[" + i + "]"] = id;
    });
    form["delete_type"] = "delete_messages";

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/delete_messages.php?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "deleteMessage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
