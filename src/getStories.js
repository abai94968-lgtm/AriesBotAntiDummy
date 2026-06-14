"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getStories(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getStories(function (err, stories) {
          if (err) return reject(err);
          resolve(stories);
        });
      });
    }

    defaultFuncs
      .post("https://www.facebook.com/api/graphql/", ctx.jar, {
        doc_id: "5374703942607337",
        variables: JSON.stringify({}),
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getStories: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null, data);
      })
      .catch(callback);
  };
};
