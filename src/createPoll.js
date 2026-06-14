"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function createPoll(title, threadID, options, callback) {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        createPoll(title, threadID, options, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      question_text: title,
      target_id: threadID,
    };

    var i = 0;
    Object.keys(options || {}).forEach(function (opt) {
      form["option_text_array[" + i + "]"] = opt;
      form["option_is_selected_array[" + i + "]"] = options[opt] ? "1" : "0";
      i++;
    });

    defaultFuncs
      .post("https://www.facebook.com/messaging/group_polling/create_poll/?dpr=1", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "createPoll: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
