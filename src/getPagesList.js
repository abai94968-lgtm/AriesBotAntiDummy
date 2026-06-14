"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getPagesList(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getPagesList(function (err, pages) {
          if (err) return reject(err);
          resolve(pages);
        });
      });
    }

    defaultFuncs
      .post("https://www.facebook.com/api/graphql/", ctx.jar, {
        doc_id: "2744685952345735",
        variables: JSON.stringify({}),
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getPagesList: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null, data);
      })
      .catch(callback);
  };
};
