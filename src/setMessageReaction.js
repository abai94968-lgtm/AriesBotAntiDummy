"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function setMessageReaction(reaction, messageID, callback) {
    if (typeof callback !== "function") {
      return new Promise(function (resolve, reject) {
        setMessageReaction(reaction, messageID, function (err) {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    var form = {
      doc_id: "1491398900900362",
      variables: JSON.stringify({
        data: {
          client_mutation_id: (ctx.clientMutationId++).toString(),
          actor_id: ctx.userID,
          action: reaction ? "ADD_REACTION" : "REMOVE_REACTION",
          message_id: messageID,
          reaction: reaction || "",
        },
      }),
    };

    defaultFuncs
      .post("https://www.facebook.com/api/graphql/", ctx.jar, form)
      .then(function (res) {
        var data;
        try {
          data = JSON.parse(res.body.replace(/for\s*\(\s*;\s*;\s*\)\s*;/, ""));
        } catch (e) {
          return callback({ error: "setMessageReaction: could not parse response", detail: e });
        }
        if (data && data.error) return callback(data);
        callback(null);
      })
      .catch(callback);
  };
};
