"use strict";

// Static map of available thread theme colors
var threadColors = {
  MessengerBlue: "#0084ff",
  Viking: "#44bec7",
  GoldenPoppy: "#ffc300",
  RadicalRed: "#fa3c4c",
  Shocking: "#d696bb",
  PictonBlue: "#6699cc",
  FreeSpeechGreen: "#13cf13",
  Pumpkin: "#ff7e29",
  LightCoral: "#e68585",
  MediumSlateBlue: "#7646ff",
  DeepSkyBlue: "#20cef5",
  Fern: "#67b868",
  Cameo: "#d4a88c",
  BrilliantRose: "#ff5ca1",
  BilobaFlower: "#a695c7",
  TropicalBlue: "#c6e9f7",
  Lavender: "#e3abf0",
  PigPink: "#f4a9c0",
  Puce: "#c9a0dc",
  Tan: "#d4a574",
  LightGreen: "#b2f5a5",
  Aquamarine: "#5ef6d0",
  Malibu: "#66cffc",
  Mauve: "#e7b3f5",
  default: "",
};

module.exports = function (defaultFuncs, api, ctx) {
  return threadColors;
};
