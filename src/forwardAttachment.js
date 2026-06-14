"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function forwardAttachment(attachmentID, userOrUsers, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        forwardAttachment(attachmentID, userOrUsers, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var users = Array.isArray(userOrUsers) ? userOrUsers : [userOrUsers];
    var form = {
      attachment_id: attachmentID,
    };
    users.forEach(function (id, i) {
      form["recipient_ids[" + i + "]"] = id;
    });

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/forward_attachment.php?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "forwardAttachment: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
