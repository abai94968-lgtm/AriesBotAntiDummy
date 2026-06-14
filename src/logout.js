"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function logout(callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        logout(function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      pmid: "0",
    };

    defaultFuncs
      .post("https://www.facebook.com/bluebar/modern_settings_menu/?help=1&source=1", ctx.jar, form)
      .then(function (res) {
        var $ = require("cheerio").load(res.body);
        var logoutForm = {};
        $("form input").each(function (i, v) {
          logoutForm[$(v).attr("name")] = $(v).val();
        });
        return defaultFuncs.post(
          "https://www.facebook.com/logout.php",
          ctx.jar,
          logoutForm
        );
      })
      .then(function () {
        ctx.loggedIn = false;
        if (ctx.mqttClient) ctx.mqttClient.end();
        callback(null);
      })
      .catch(callback);
  };
};
