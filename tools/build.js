// Bundles every article in the "articles" folder, every page in the "pages" folder and every author in the "authors" folder into js/content.js.
// Run by double-clicking "Update library.command" in the site folder.
ObjC.import("Foundation");

function run(argv) {
  var root = argv[0];
  var fm = $.NSFileManager.defaultManager;

  function list(dir) {
    var a = fm.contentsOfDirectoryAtPathError(dir, null);
    if (!a || a.isNil()) return [];
    return ObjC.deepUnwrap(a).sort();
  }
  function read(path) {
    var s = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null);
    return (!s || s.isNil()) ? null : ObjC.unwrap(s);
  }
  function isArticle(name) { return /\.md$/i.test(name) && name.charAt(0) !== "_"; }

  function collect(dir) {
    var content = { en: {} };
    list(dir).forEach(function (name) {
      if (isArticle(name)) {
        var text = read(dir + "/" + name);
        if (text !== null) content.en[name.replace(/\.md$/i, "")] = text;
      } else if (/^[a-z]{2}$/.test(name)) {
        content[name] = {};
        list(dir + "/" + name).forEach(function (f) {
          if (!isArticle(f)) return;
          var t = read(dir + "/" + name + "/" + f);
          if (t !== null) content[name][f.replace(/\.md$/i, "")] = t;
        });
      }
    });
    return content;
  }
  var content = collect(root + "/articles");
  var pages = collect(root + "/pages");
  var authors = collect(root + "/authors");
  var count = Object.keys(content.en).length;
  var pageCount = Object.keys(pages.en).length;

  var out = "/* Made by \"Update library.command\" from the articles folder. Do not edit by hand. */\n" +
    "var CONTENT = " + JSON.stringify(content, null, 1) + ";\n" +
    "var PAGES = " + JSON.stringify(pages, null, 1) + ";\n" +
    "var AUTHORS = " + JSON.stringify(authors, null, 1) + ";\n";
  var ok = $(out).writeToFileAtomicallyEncodingError(root + "/js/content.js", true, $.NSUTF8StringEncoding, null);
  return ok ? "Library updated: " + count + " articles, " + pageCount + " pages and " + Object.keys(authors.en).length + " authors." : "Could not write js/content.js";
}
