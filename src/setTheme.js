"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function setTheme(themeID, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        setTheme(themeID, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      doc_id: "4216839761754017",
      variables: JSON.stringify({
        data: {
          client_mutation_id: (ctx.clientMutationId++).toString(),
          actor_id: ctx.userID,
          theme_id: themeID,
          thread_id: threadID,
        },
      }),
    };

    defaultFuncs
      .post("https://www.facebook.com/api/graphql/", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "setTheme: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
