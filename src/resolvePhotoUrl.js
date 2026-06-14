"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function resolvePhotoUrl(photoID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        resolvePhotoUrl(photoID, function (err, url) {
          if (err) return reject(err);
          resolve(url);
        });
      });
    }

    defaultFuncs
      .get(
        "https://www.facebook.com/mercury/attachments/photo/",
        ctx.jar,
        { photo_id: photoID }
      )
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "resolvePhotoUrl: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var url = data && data.payload ? data.payload : null;
        callback(null, url);
      })
      .catch(callback);
  };
};
