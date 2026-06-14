"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeAdminStatus(threadID, adminIDs, adminStatus, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeAdminStatus(threadID, adminIDs, adminStatus, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    if (!Array.isArray(adminIDs)) adminIDs = [adminIDs];

    var form = {
      thread_fbid: threadID,
    };

    adminIDs.forEach(function (id, i) {
      form["admin_ids[" + i + "]"] = id;
    });
    form["add"] = adminStatus ? "1" : "0";

    defaultFuncs
      .post("https://www.facebook.com/messaging/save_admins/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeAdminStatus: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
