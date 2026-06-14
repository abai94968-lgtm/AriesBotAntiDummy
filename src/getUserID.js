"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getUserID(name, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getUserID(name, function (err, users) {
          if (err) return reject(err);
          resolve(users);
        });
      });
    }

    defaultFuncs
      .get("https://www.facebook.com/chat/search/", ctx.jar, {
        client: "mercury",
        query: name,
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getUserID: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var users = [];
        if (data && data.payload && data.payload.entries) {
          data.payload.entries.forEach(function (entry) {
            users.push({
              userID: entry.uid,
              photoUrl: entry.photo,
              indexRank: entry.index_rank,
              name: entry.text,
              isVerified: entry.is_verified,
              profileUrl: entry.path,
              category: entry.category,
              score: entry.score,
              type: entry.type,
            });
          });
        }
        callback(null, users);
      })
      .catch(callback);
  };
};
