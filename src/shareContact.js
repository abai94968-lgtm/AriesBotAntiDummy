"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function shareContact(contactID, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        shareContact(contactID, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      contact_id: contactID,
      thread_id: threadID,
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/share_contact/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "shareContact: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
