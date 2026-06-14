"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function changeBio(bio, publish, callback) {
    if (typeof publish === "function") {
      callback = publish;
      publish = false;
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        changeBio(bio, publish, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      bio: bio || "",
      publish: publish ? "1" : "0",
    };

    defaultFuncs
      .post("https://www.facebook.com/profile/intro/bio/", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "changeBio: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
