"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function createNewGroup(participantIDs, groupTitle, callback) {
    if (typeof groupTitle === "function") {
      callback = groupTitle;
      groupTitle = "";
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        createNewGroup(participantIDs, groupTitle, function (err, threadID) {
          if (err) return reject(err);
          resolve(threadID);
        });
      });
    }

    var form = {
      "ids[0]": ctx.userID,
    };
    participantIDs.forEach(function (id, i) {
      form["ids[" + (i + 1) + "]"] = id;
    });
    form["group_name"] = groupTitle || "";

    defaultFuncs
      .post("https://www.facebook.com/messaging/new_thread/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "createNewGroup: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var threadID = data && data.thread_fbid ? data.thread_fbid : null;
        callback(null, threadID);
      })
      .catch(callback);
  };
};
