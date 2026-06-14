"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getFriendsList(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getFriendsList(function (err, friends) {
          if (err) return reject(err);
          resolve(friends);
        });
      });
    }

    defaultFuncs
      .post("https://www.facebook.com/chat/user_info_all", ctx.jar, {
        viewer: ctx.userID,
      })
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getFriendsList: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var friends = [];
        if (data && data.payload) {
          Object.keys(data.payload).forEach(function (id) {
            var f = data.payload[id];
            friends.push({
              userID: id,
              fullName: f.name,
              firstName: f.firstName,
              gender: f.gender,
              type: f.type,
              isFriend: f.is_friend,
              isBirthday: f.is_birthday,
              vanity: f.vanity,
              profilePicture: f.thumbSrc,
            });
          });
        }
        callback(null, friends);
      })
      .catch(callback);
  };
};
