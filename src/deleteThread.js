"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function deleteThread(threadOrThreads, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        deleteThread(threadOrThreads, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var threads = Array.isArray(threadOrThreads) ? threadOrThreads : [threadOrThreads];
    var form = {};
    threads.forEach(function (id, i) {
      form["ids[" + i + "]"] = id;
    });

    defaultFuncs
      .post("https://www.facebook.com/ajax/mercury/delete_thread.php?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "deleteThread: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
