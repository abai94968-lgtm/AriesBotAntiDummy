"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeApprovalMode(approvalMode, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeApprovalMode(approvalMode, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      thread_fbid: threadID,
      require_admin_approval: approvalMode ? "1" : "0",
    };

    defaultFuncs
      .post("https://www.facebook.com/messaging/set_approval_mode/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeApprovalMode: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
