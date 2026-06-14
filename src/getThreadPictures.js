"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getThreadPictures(threadID, offset, limit, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        getThreadPictures(threadID, offset, limit, function (err, pictures) {
          if (err) return reject(err);
          resolve(pictures);
        });
      });
    }

    var form = {
      thread_id: threadID,
      offset: offset || 0,
      limit: limit || 30,
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/messaging/attachments/sharedphotos.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "getThreadPictures: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var pictures =
          data && data.payload && data.payload.metadata
            ? data.payload.metadata
            : [];
        callback(null, pictures);
      })
      .catch(callback);
  };
};
