"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeArchivedStatus(threadOrThreads, archive, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeArchivedStatus(threadOrThreads, archive, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var threads = Array.isArray(threadOrThreads) ? threadOrThreads : [threadOrThreads];
    var form = {};
    threads.forEach(function (id, i) {
      form["ids[" + id + "]"] = archive ? "1" : "0";
    });

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/change_archived_status.php?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeArchivedStatus: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
