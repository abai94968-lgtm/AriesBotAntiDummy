"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function searchForThread(name, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        searchForThread(name, function (err, threads) {
          if (err) return reject(err);
          resolve(threads);
        });
      });
    }

    defaultFuncs
      .get("https://www.facebook.com/ajax/mercury/search_threads.php", ctx.jar, {
        query: name,
        search_source: 0,
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "searchForThread: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var threads =
          data && data.payload && data.payload.mercury_payload && data.payload.mercury_payload.threads
            ? data.payload.mercury_payload.threads
            : [];
        callback(null, threads);
      })
      .catch(callback);
  };
};
