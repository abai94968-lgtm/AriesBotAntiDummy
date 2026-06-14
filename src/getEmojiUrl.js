"use strict";

module.exports = function (defaultFuncs, api, ctx) {
  return function getEmojiUrl(c, size, pixelRatio) {
    // Returns the CDN URL for a given emoji character
    var codePoint = c.codePointAt(0).toString(16);
    return (
      "https://static.xx.fbcdn.net/images/emoji.php/v9/t" +
      pixelRatio +
      "/" +
      pixelRatio +
      "/" +
      size +
      "/" +
      codePoint +
      ".png"
    );
  };
};
