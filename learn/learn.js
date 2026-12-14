/* Murshid chapter pages: draws the bar pictures and runs the try-it questions.
   Stores only a best score per chapter, on this phone (localStorage). Nothing is sent anywhere. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); };
  var KEY = function (id) { return "murshid.learn." + id; };
  var load = function (id) { try { return JSON.parse(localStorage.getItem(KEY(id)) || "null"); } catch (e) { return null; } };
  var save = function (id, v) { try { localStorage.setItem(KEY(id), JSON.stringify(v)); } catch (e) {} };

  // ---- bar pictures: window.BARS = { id: [ { t:"label", s:[[count,"g|y|e|b","caption"],...] } ] }
  function drawBars() {
    var all = document.querySelectorAll(".bars[data-id]");
    for (var i = 0; i < all.length; i++) {
      var rows = (window.BARS || {})[all[i].getAttribute("data-id")] || [], h = "";
      rows.forEach(function (r) {
        var strip = "", cap = "";
        r.s.forEach(function (sg) {
          var cells = ""; for (var k = 0; k < sg[0]; k++) cells += "<i></i>";
          strip += '<div class="seg ' + sg[1] + '" style="--n:' + sg[0] + '">' + cells + "</div>";
          cap += '<span style="--n:' + sg[0] + '">' + esc(sg[2] || "") + "</span>";
        });
        h += '<div class="row"><div class="lab">' + esc(r.t) + '</div><div class="strip">' + strip + '</div><div class="cap">' + cap + "</div></div>";
      });
      all[i].innerHTML = h;
    }
  }

  // ---- try-it questions: window.QUIZ = [ {q, o:[...], a:index, why} ]
  function quiz() {
    var box = $("#quiz"), Q = window.QUIZ, id = (window.CHAPTER || {}).id || "x";
    if (!box || !Q) return;
    var done = 0, right = 0, html = "";
    Q.forEach(function (it, n) {
      html += '<div class="qq" data-n="' + n + '"><div class="qn">QUESTION ' + (n + 1) + " OF " + Q.length + '</div><div class="qt">' + it.q + "</div>";
      it.o.forEach(function (o, k) { html += '<button class="opt" type="button" data-k="' + k + '">' + o + "</button>"; });
      html += '<div class="fb-slot"></div></div>';
    });
    html += '<div id="score"></div>';
    box.innerHTML = html;
    var best = load(id);
    if (best && best.best != null) {
      var b = document.createElement("p");
      b.style.cssText = "color:#5B6A63;font-size:.9rem;margin:0 0 10px";
      b.textContent = "Your best so far: " + best.best + " of " + Q.length;
      box.insertBefore(b, box.firstChild);
    }
    box.addEventListener("click", function (e) {
      var btn = e.target.closest(".opt");
      if (!btn || btn.disabled) return;
      var qq = btn.closest(".qq"), n = +qq.getAttribute("data-n"), k = +btn.getAttribute("data-k"), it = Q[n];
      var btns = qq.querySelectorAll(".opt");
      for (var i = 0; i < btns.length; i++) btns[i].disabled = true;
      btns[it.a].classList.add("ok");
      var ok = k === it.a;
      if (!ok) btn.classList.add("no");
      else right++;
      qq.querySelector(".fb-slot").innerHTML = '<div class="fb ' + (ok ? "ok" : "no") + '"><b>' + (ok ? "Right." : "Not quite.") + "</b> " + it.why +
        (ok ? "" : '<br><span style="color:#5B6A63">Add one line to your mistake log: what you did, and what the idea is.</span>') + "</div>";
      done++;
      if (done === Q.length) {
        var prev = load(id), bestNow = Math.max(right, prev && prev.best != null ? prev.best : 0);
        save(id, { best: bestNow, last: right, at: new Date().toISOString().slice(0, 10) });
        var msg = right === Q.length ? "Clean sheet. Move to the next chapter." : right >= Math.ceil(Q.length * 0.7) ? "Good. Redo the ones you missed, then move on." : "Re-read the steps above, then try this set again tomorrow.";
        $("#score").innerHTML = '<div class="score"><b>' + right + " of " + Q.length + "</b>" + msg + '<br><br><button class="btn" type="button" onclick="location.reload()">Try again</button></div>';
        var sc = $("#score"); if (sc && sc.scrollIntoView) sc.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  // ---- chapter list: show saved scores
  function listScores() {
    var els = document.querySelectorAll("[data-ch]");
    for (var i = 0; i < els.length; i++) {
      var id = els[i].getAttribute("data-ch"), tot = els[i].getAttribute("data-total"), s = load(id);
      var bd = els[i].querySelector(".bd");
      if (bd && s && s.best != null) bd.textContent = "Best " + s.best + "/" + tot;
    }
  }

  drawBars(); quiz(); listScores();
})();
