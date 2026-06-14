"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getUserInfo(ids, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getUserInfo(ids, function (err, info) {
          if (err) return reject(err);
          resolve(info);
        });
      });
    }

    if (!Array.isArray(ids)) ids = [ids];

    var form = {};
    ids.forEach(function (id, i) {
      form["ids[" + i + "]"] = id;
    });

    defaultFuncs
      .post("https://www.facebook.com/chat/user_info/", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getUserInfo: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var users = {};
        if (data && data.payload && data.payload.profiles) {
          Object.keys(data.payload.profiles).forEach(function (id) {
            var p = data.payload.profiles[id];
            users[id] = {
              name: p.name,
              firstName: p.firstName,
              vanity: p.vanity,
              thumbSrc: p.thumbSrc,
              profileUrl: p.uri,
              gender: p.gender,
              type: p.type,
              isFriend: p.is_friend,
              isBirthday: p.is_birthday,
            };
          });
        }
        callback(null, users);
      })
      .catch(callback);
  };
};
