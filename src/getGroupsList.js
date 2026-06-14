"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getGroupsList(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getGroupsList(function (err, groups) {
          if (err) return reject(err);
          resolve(groups);
        });
      });
    }

    defaultFuncs
      .post("https://www.facebook.com/chat/thread_list/", ctx.jar, {
        "inbox[offset]": 0,
        "inbox[limit]": 20,
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getGroupsList: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var groups = [];
        if (data && data.payload && data.payload.threads) {
          data.payload.threads
            .filter(function (t) { return t.thread_type === 2; })
            .forEach(function (t) {
              groups.push({
                threadID: t.thread_fbid,
                name: t.name,
                participantIDs: t.participants,
              });
            });
        }
        callback(null, groups);
      })
      .catch(callback);
  };
};
