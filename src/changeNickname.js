"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeNickname(nickname, threadID, participantID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeNickname(nickname, threadID, participantID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      nickname: nickname,
      participant_id: participantID,
      thread_or_other_fbid: threadID,
    };

    defaultFuncs
      .post(
        "https://www.facebook.com/messaging/save_thread_nickname/?source=thread_settings&dpr=1",
        ctx.jar,
        form
      )
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeNickname: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
