"use strict";

var axios = require("axios");
var log = require("npmlog");
var { CookieJar, Cookie } = require("tough-cookie");

// ---------------------------------------------------------------------------
// Proxy support
// ---------------------------------------------------------------------------
var _proxyAgent = null;

function setProxy(proxyUrl) {
  if (!proxyUrl) {
    _proxyAgent = null;
    return;
  }
  // Store the proxy URL; axios will use it via the proxy option
  _proxyAgent = proxyUrl;
}

// ---------------------------------------------------------------------------
// Cookie jar helpers
// ---------------------------------------------------------------------------
function getJar() {
  return new CookieJar();
}

/**
 * Persist cookies from an axios response back into the jar.
 * Returns a function so it can be used as a .then() handler.
 */
function saveCookies(jar) {
  return function (res) {
    var setCookieHeader = res.headers["set-cookie"];
    if (setCookieHeader) {
      var url = res.config && res.config.url ? res.config.url : "https://www.facebook.com";
      if (Array.isArray(setCookieHeader)) {
        setCookieHeader.forEach(function (c) {
          try { jar.setCookieSync(c, url); } catch (_) {}
        });
      } else {
        try { jar.setCookieSync(setCookieHeader, url); } catch (_) {}
      }
    }
    return res;
  };
}

/**
 * Build a Cookie header string from the jar for the given URL.
 */
function _getCookieHeader(jar, url) {
  try {
    return jar ? jar.getCookiesSync(url).map(function (c) { return c.cookieString(); }).join("; ") : "";
  } catch (_) {
    return "";
  }
}

/**
 * Return the appState array (serialised cookies) from the jar.
 */
function getAppState(jar) {
  try {
    return jar.getCookiesSync("https://www.facebook.com").map(function (c) {
      return {
        key: c.key,
        value: c.value,
        domain: c.domain || "facebook.com",
        path: c.path || "/",
        hostOnly: c.hostOnly || false,
        creation: c.creation ? c.creation.toISOString() : new Date().toISOString(),
        lastAccessed: c.lastAccessed ? c.lastAccessed.toISOString() : new Date().toISOString(),
      };
    });
  } catch (_) {
    return [];
  }
}

/**
 * Format a raw cookie array [name, value, ...flags] into a tough-cookie string.
 */
function formatCookie(arr, domain) {
  // arr = [name, value, ...] where additional entries are flag strings
  return arr[0] + "=" + arr[1] + "; domain=." + domain + ".com; path=/";
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------
function _buildAxiosOptions(jar, qs, options, extraHeaders) {
  options = options || {};
  extraHeaders = extraHeaders || {};

  var headers = Object.assign(
    {
      "User-Agent":
        options.userAgent ||
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_10_2) AppleWebKit/600.3.18 (KHTML, like Gecko) Version/8.0.3 Safari/600.3.18",
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: "https://www.facebook.com/",
      Origin: "https://www.facebook.com",
    },
    extraHeaders
  );

  if (jar) {
    var cookieStr = _getCookieHeader(jar, "https://www.facebook.com");
    if (cookieStr) headers["Cookie"] = cookieStr;
  }

  var axiosOpts = {
    headers: headers,
    maxRedirects: 0,
    validateStatus: function (status) { return status < 400 || status === 302 || status === 301; },
    responseType: "text",
    transformResponse: [function (data) { return data; }],
  };

  if (qs) axiosOpts.params = qs;
  if (_proxyAgent) axiosOpts.proxy = _proxyAgent;

  return axiosOpts;
}

/**
 * Normalise an axios response so callers can use res.body and res.headers.
 */
function _normalise(res) {
  res.body = res.data;
  return res;
}

function get(url, jar, qs, options, extraHeaders) {
  var axiosOpts = _buildAxiosOptions(jar, qs, options, extraHeaders);
  return axios.get(url, axiosOpts).then(_normalise).catch(function (err) {
    if (err.response) return _normalise(err.response);
    throw err;
  });
}

function post(url, jar, form, options, qs, extraHeaders) {
  var axiosOpts = _buildAxiosOptions(jar, qs, options, extraHeaders);
  // Encode form body
  var body = "";
  if (form && typeof form === "object") {
    body = Object.keys(form)
      .map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(form[k] == null ? "" : form[k]);
      })
      .join("&");
  } else if (form) {
    body = form;
  }
  return axios.post(url, body, axiosOpts).then(_normalise).catch(function (err) {
    if (err.response) return _normalise(err.response);
    throw err;
  });
}

function postFormData(url, jar, form, options, qs) {
  // For multipart/form-data (e.g. image uploads)
  var axiosOpts = _buildAxiosOptions(jar, qs, options);
  delete axiosOpts.headers["Content-Type"]; // let axios set it with boundary
  return axios.post(url, form, axiosOpts).then(_normalise).catch(function (err) {
    if (err.response) return _normalise(err.response);
    throw err;
  });
}

// ---------------------------------------------------------------------------
// Form / HTML helpers
// ---------------------------------------------------------------------------
function arrToForm(arr) {
  var form = {};
  arr.forEach(function (item) {
    form[item.name] = item.val;
  });
  return form;
}

/**
 * Extract a substring from `str` that lies between `token` and `endToken`.
 */
function getFrom(str, token, endToken) {
  var start = str.indexOf(token);
  if (start < 0) return "";
  start += token.length;
  var end = str.indexOf(endToken, start);
  if (end < 0) return str.slice(start);
  return str.slice(start, end);
}

// ---------------------------------------------------------------------------
// Type helper
// ---------------------------------------------------------------------------
function getType(obj) {
  return Object.prototype.toString.call(obj).slice(8, -1);
}

// ---------------------------------------------------------------------------
// makeDefaults — builds the defaultFuncs object used by all src/ modules
// ---------------------------------------------------------------------------
function makeDefaults(html, userID, ctx) {
  // Extract fb_dtsg token from the page HTML
  var fb_dtsg = getFrom(html, 'name="fb_dtsg" value="', '"');
  if (!fb_dtsg) fb_dtsg = getFrom(html, '"DTSGInitData",[],{"token":"', '"');
  if (!fb_dtsg) fb_dtsg = getFrom(html, '"DTSGInitialData",[],{"token":"', '"');

  var ttstamp = "2";
  for (var i = 0; i < fb_dtsg.length; i++) {
    ttstamp += fb_dtsg.charCodeAt(i);
  }

  var revision = getFrom(html, 'revision":', ",");

  function postWithDefaults(url, jar, form, options) {
    form = form || {};
    form.fb_dtsg = fb_dtsg;
    form.ttstamp = ttstamp;
    form.__rev = revision;
    form.__user = userID;
    form.__a = "1";
    return post(url, jar || ctx.jar, form, options || ctx.globalOptions);
  }

  function getWithDefaults(url, jar, qs, options) {
    return get(url, jar || ctx.jar, qs, options || ctx.globalOptions);
  }

  function postFormDataWithDefaults(url, jar, form, options) {
    return postFormData(url, jar || ctx.jar, form, options || ctx.globalOptions);
  }

  return {
    post: postWithDefaults,
    get: getWithDefaults,
    postFormData: postFormDataWithDefaults,
    fb_dtsg: fb_dtsg,
    ttstamp: ttstamp,
    revision: revision,
    userID: userID,
  };
}

// ---------------------------------------------------------------------------
// Simple in-memory caches for users and groups
// ---------------------------------------------------------------------------
function _makeCache() {
  var _store = {};
  return {
    get: function (id) { return _store[id] || null; },
    set: function (id, val) { _store[id] = val; },
    resetModel: function () { _store = {}; },
  };
}

var usersCache = _makeCache();
var groupsCache = _makeCache();

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------
module.exports = {
  getJar,
  post,
  get,
  postFormData,
  saveCookies,
  getAppState,
  arrToForm,
  getFrom,
  formatCookie,
  setProxy,
  usersCache,
  groupsCache,
  makeDefaults,
  getType,
};
