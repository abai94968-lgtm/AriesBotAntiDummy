"use strict";

var log = require("npmlog");

module.exports = function (defaultFuncs, api, ctx) {
  return function sendMessage(message, threadID, callback, replyMessageID) {
    // Handle overloaded signatures
    if (typeof callback === "string") {
      replyMessageID = callback;
      callback = undefined;
    }
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        sendMessage(message, threadID, function (err, data) {
          if (err) return reject(err);
          resolve(data);
        }, replyMessageID);
      });
    }

    var msgObj = typeof message === "string" ? { body: message } : message;

    var form = {
      client: "mercury",
      action_type: "ma-type:user-generated-message",
      author: "fbid:" + ctx.userID,
      timestamp: Date.now(),
      timestamp_absolute: "Today",
      timestamp_relative: new Date().toLocaleTimeString(),
      timestamp_time_passed: "0",
      is_unread: false,
      is_cleared: false,
      is_forward: false,
      is_filtered_content: false,
      is_filtered_content_bh: false,
      is_filtered_content_account: false,
      is_filtered_content_quasar: false,
      is_filtered_content_invalid_app: false,
      is_rich_attachment: false,
      is_selected: false,
      ui_push_phase: "V3",
      status: "0",
      offline_threading_id: _generateOfflineThreadingID(),
      message_id: _generateOfflineThreadingID(),
      threading_id: _generateThreadingID(ctx.clientID),
      manual_retry_cnt: "0",
      body: msgObj.body || "",
      has_attachment: false,
      html_body: false,
      specific_to_list: ["fbid:" + threadID, "fbid:" + ctx.userID],
    };

    if (replyMessageID) {
      form.replied_to_message_id = replyMessageID;
    }

    if (msgObj.sticker) {
      form.sticker_id = msgObj.sticker;
    }

    if (msgObj.emoji) {
      form.custom_like_icon = msgObj.emoji;
      form.custom_like_icon_size = msgObj.emojiSize || "medium";
    }

    if (msgObj.mentions && Array.isArray(msgObj.mentions)) {
      msgObj.mentions.forEach(function (m, i) {
        form["profile_xmd[" + i + "][id]"] = m.id;
        form["profile_xmd[" + i + "][offset]"] = m.fromIndex || 0;
        form["profile_xmd[" + i + "][length]"] = m.tag.length;
        form["profile_xmd[" + i + "][type]"] = "p";
      });
    }

    defaultFuncs
      .post("https://www.facebook.com/messaging/send/", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "sendMessage: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        var result = null;
        if (data && data.payload && data.payload.actions && data.payload.actions[0]) {
          var action = data.payload.actions[0];
          result = {
            threadID: action.thread_fbid,
            messageID: action.message_id,
            timestamp: action.timestamp,
          };
        }
        callback(null, result);
      })
      .catch(callback);
  };
};

function _generateOfflineThreadingID() {
  var ret = Date.now();
  var value = Math.floor(Math.random() * 4294967295);
  var str = ("0000000000000000000000" + value.toString(2)).slice(-22);
  var msgs = ret.toString(2) + str;
  return (BigInt("0b" + msgs)).toString(10);
}

function _generateThreadingID(clientID) {
  var k = Date.now();
  var l = Math.floor(Math.random() * 4294967295);
  var m = clientID;
  return "<" + k + ":" + l + "-" + m + "@mail.projektitan.com>";
}
