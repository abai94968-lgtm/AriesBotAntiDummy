"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getMarketplace(query, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getMarketplace(query, function (err, results) {
          if (err) return reject(err);
          resolve(results);
        });
      });
    }

    defaultFuncs
      .post("https://www.facebook.com/api/graphql/", ctx.jar, {
        doc_id: "4847734985275971",
        variables: JSON.stringify({ query: query }),
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body);
        } catch (e) {
          return callback({ error: "getMarketplace: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null, data);
      })
      .catch(callback);
  };
};
