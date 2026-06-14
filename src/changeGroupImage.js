"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeGroupImage(image, threadID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeGroupImage(image, threadID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var FormData = require("form-data");
    var form = new FormData();
    form.append("thread_image", image, { filename: "image.png", contentType: "image/png" });
    form.append("thread_id", threadID);

    defaultFuncs
      .postFormData(
        "https://www.facebook.com/messaging/set_thread_image/?dpr=1",
        ctx.jar,
        form
      )
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeGroupImage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
