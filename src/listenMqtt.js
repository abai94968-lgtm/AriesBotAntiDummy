"use strict";

var log = require("npmlog");
var mqtt = require("mqtt");
var EventEmitter = require("events");

module.exports = function (defaultFuncs, api, ctx) {
  return function listenMqtt(callback) {
    var emitter = new EventEmitter();

    if (!ctx.mqttEndpoint) {
      log.warn("listenMqtt", "No MQTT endpoint found. Cannot start listener.");
      if (typeof callback === "function") {
        callback({ error: "No MQTT endpoint available." }, null);
      }
      return emitter;
    }

    var topics = [
      "/legacy_web",
      "/webrtc",
      "/rtc_multi",
      "/onevc",
      "/notify_disconnect",
      "/inbox",
      "/mercury",
      "/messaging_events",
      "/orca_presence",
      "/orca_typing_notifications",
      "/pp",
      "/sr_res",
      "/t_ms",
      "/t_p",
      "/t_rtmp",
      "/webrtc_response",
    ];

    var cookies = ctx.jar.getCookiesSync("https://www.facebook.com");
    var cookieStr = cookies.map(function (c) { return c.cookieString(); }).join("; ");

    var mqttOptions = {
      clientId: "mqttwsclient",
      protocolId: "MQIsdp",
      protocolVersion: 3,
      clean: true,
      wsOptions: {
        headers: {
          Cookie: cookieStr,
          Origin: "https://www.facebook.com",
          "User-Agent": ctx.globalOptions.userAgent,
          Referer: "https://www.facebook.com/",
          Host: new URL(ctx.mqttEndpoint).host,
        },
      },
      keepalive: 10,
      reschedulePings: true,
      connectTimeout: 30 * 1000,
    };

    var mqttClient = mqtt.connect(ctx.mqttEndpoint, mqttOptions);
    ctx.mqttClient = mqttClient;

    mqttClient.on("connect", function () {
      log.info("listenMqtt", "MQTT connected.");
      topics.forEach(function (topic) {
        mqttClient.subscribe(topic, function (err) {
          if (err) log.warn("listenMqtt", "Failed to subscribe to " + topic);
        });
      });
      if (ctx.globalOptions.emitReady) {
        emitter.emit("ready");
      }
    });

    mqttClient.on("message", function (topic, message) {
      try {
        var data = JSON.parse(message.toString());
        emitter.emit("message", data);
        if (typeof callback === "function") {
          callback(null, data);
        }
      } catch (e) {
        log.warn("listenMqtt", "Failed to parse MQTT message: " + e.message);
      }
    });

    mqttClient.on("error", function (err) {
      log.error("listenMqtt", err);
      if (typeof callback === "function") {
        callback(err, null);
      }
      emitter.emit("error", err);
    });

    mqttClient.on("close", function () {
      log.info("listenMqtt", "MQTT connection closed.");
      if (ctx.globalOptions.autoReconnect && ctx.loggedIn) {
        log.info("listenMqtt", "Attempting to reconnect...");
      }
    });

    api.stopListening = function () {
      ctx.loggedIn = false;
      mqttClient.end();
    };

    return emitter;
  };
};
