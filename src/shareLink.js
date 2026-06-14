"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function shareLink(url, threadID, message, callback) {
    if (typeof message === "function") {
      callback = message;
      message = "";
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        shareLink(url, threadID, message, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    return api.sendMessage({ url: url, body: message || "" }, threadID, callback);
  };
};
