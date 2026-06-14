"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function sendTypingIndicator(threadID, callback) {
    var isTyping = true;

    if (typeof callback !== "function") {
      callback = function () {};
    }

    var form = {
      typ: isTyping ? "1" : "0",
      thread: threadID,
      to: "",
      source: "mercury-chat",
    };

    defaultFuncs
      .post("https://www.facebook.com/ajax/messaging/typ.php", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "sendTypingIndicator: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);

    // Return a stop function
    return function stopTyping(cb) {
      form.typ = "0";
      defaultFuncs
        .post("https://www.facebook.com/ajax/messaging/typ.php", ctx.jar, form)
        .then(function () { if (typeof cb === "function") cb(null); })
        .catch(function (e) { if (typeof cb === "function") cb(e); });
    };
  };
};
