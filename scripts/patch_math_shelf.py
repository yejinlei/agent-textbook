# -*- coding: utf-8 -*-
"""
Upgrade Math '课本单元' page:
1. Keep clean top selection bar (册次 + 单元)
2. Default main view displays the 12 real math textbook covers in a 3-column shelf with green '在线阅读' buttons
3. Clicking any cover or selecting from top dropdown enters a clean tabbed unit/lesson reader:
   - 📖 电子课本: supports crisp page-by-page flipping (with auto-detected lesson headings) OR full-unit expand
   - 🎬 互动动画: unit-matched interactive math animations
   - 💡 考点与公式: core keypoints, KB analysis, formula cards
   - 📝 例题与刷题: worked examples & self-check problems
"""

import os

CSS_MARKER = "/* ---- Math 12-Book Cover Shelf & Clean Tabs ---- */"

NEW_CSS = """
/* ---- Math 12-Book Cover Shelf & Clean Tabs ---- */
.math-shelf-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px 28px;
  padding: 8px 0 28px;
}
@media (max-width: 900px) {
  .math-shelf-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}
@media (max-width: 480px) {
  .math-shelf-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
.math-book-card {
  background: #ffffff;
  border: 1px solid #e6e2d8;
  border-radius: 6px;
  padding: 16px 16px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.math-book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  border-color: #1ea866;
}
.math-book-cover-wrap {
  width: 100%;
  aspect-ratio: 480 / 678;
  background: #f8fafc;
  border-radius: 3px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.math-book-cover-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.math-book-read-btn {
  margin-top: 14px;
  width: 100%;
  background: #1ea866;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  padding: 9px 12px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
  cursor: pointer;
  transition: background 0.15s ease;
}
.math-book-card:hover .math-book-read-btn {
  background: #168f54;
}
.math-unit-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 4px 0 16px;
  border-bottom: 1.5px solid #e2e8f0;
  padding-bottom: 10px;
}
.math-tab-btn {
  background: #f1f5f9;
  color: #334155;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 7px 14px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.math-tab-btn:hover {
  background: #e2e8f0;
}
.math-tab-btn.active {
  background: #0284c7;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(2, 132, 199, 0.25);
}
.math-back-shelf-btn {
  background: #ecfdf5 !important;
  color: #047857 !important;
  border-color: #a7f3d0 !important;
  font-weight: 600;
}
.math-back-shelf-btn:hover {
  background: #d1fae5 !important;
}
.math-pager-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 16px;
}
.math-pager-left, .math-pager-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.math-pager-sel {
  padding: 5px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  font-size: 13.5px;
  color: #1e293b;
  max-width: 260px;
}
.math-pager-btn {
  padding: 5px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  color: #1e293b;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.math-pager-btn:hover:not(:disabled) {
  background: #f1f5f9;
  border-color: #94a3b8;
}
.math-pager-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.math-pager-btn.on {
  background: #e0f2fe;
  color: #0369a1;
  border-color: #7dd3fc;
}
.math-pager-count {
  font-size: 12.5px;
  color: #64748b;
}
"""

for css_file in ["pages/assets/app.css", "src/agent_textbook/site/assets/app.css"]:
    if os.path.exists(css_file):
        with open(css_file, "r", encoding="utf-8") as f:
            content = f.read()
        if CSS_MARKER in content:
            content = content[:content.index(CSS_MARKER)] + NEW_CSS.lstrip()
        else:
            content = content + "\n" + NEW_CSS
        with open(css_file, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated {css_file}")

NEW_RENDER_MATH = r'''function renderMathUnitByUnit(box) {
    var allUnits = D.units || [];
    var books = D.books || [];
    if (!books.length) {
      allUnits.forEach(function (u) {
        if (u.book && books.indexOf(u.book) < 0) books.push(u.book);
      });
    }

    // Build book metadata map for the 12-book cover shelf
    var bookMeta = books.map(function (b, i) {
      var uList = allUnits.filter(function (u) { return u.book === b; });
      var volDir = (uList[0] && uList[0].vol_dir) || (String(i + 1).padStart(2, "0") + "_" + b);
      return {
        book: b,
        volDir: volDir,
        coverUrl: "covers/" + encodeURIComponent(volDir) + ".webp",
        unitsCount: uList.length
      };
    });

    function splitMathPages(rawText, unitTitle) {
      if (!rawText) return [];
      var chunks = String(rawText).split(/(?=###\s*\[第\s*\d+\s*页\])/);
      var pages = [];
      chunks.forEach(function (ch) {
        var m = ch.match(/###\s*\[第\s*(\d+)\s*页\]/);
        if (!m) return;
        var pno = parseInt(m[1], 10);
        var label = "";
        var lines = ch.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) {
          return x && !/^(#|!|>|\*\(|---)/.test(x);
        });
        for (var i = 0; i < Math.min(lines.length, 5); i++) {
          var ln = lines[i];
          if (ln === unitTitle) continue;
          if (/^[一二三四五六七八九十\d\s…\.·=+\-×÷()（）a-zA-Z]+$/.test(ln)) continue;
          if (/[\u4e00-\u9fa5]/.test(ln) && ln.length <= 16 && !/[？?。！!]|KaTeX/.test(ln)) {
            label = ln;
            break;
          }
        }
        pages.push({ pageNo: pno, label: label, md: ch });
      });
      return pages;
    }

    var loc = typeof window !== "undefined" && window.location ? window.location : { hash: "" };
    var hist = typeof window !== "undefined" && window.history ? window.history : null;
    var hashBook = "", hashUnit = -1;
    var m = String(loc.hash || "").match(/#([^#&]+)(?:#|&unit=)(\d+)/);
    if (m) {
      hashBook = decodeURIComponent(m[1]);
      hashUnit = parseInt(m[2], 10) || 0;
    }

    var isAllPage = (kind === "all");
    var initialMode = (isAllPage && !hashBook) ? "shelf" : "unit";

    var state = {
      book: hashBook || getStorage("ma_unit_book", books[0] || "一年级上册"),
      domain: kind === "all" ? "all" : kind,
      unitIdx: hashUnit >= 0 ? hashUnit : 0,
      pageIdx: 0,
      pageMode: "page",
      mode: initialMode,
      tab: "textbook",
      showAllLabs: false
    };

    if (books.indexOf(state.book) < 0 && books.length) {
      state.book = books[0];
    }

    var navWrap = document.createElement("div");
    navWrap.className = "lnav-bar";
    insertBeforeNode(app, navWrap, box);

    var labWrap = document.createElement("div");
    labWrap.id = "maLabWrap";
    insertBeforeNode(app, labWrap, box);

    function getBookUnits(bookName) {
      var b = bookName || state.book;
      return allUnits.filter(function (u) {
        if (kind !== "all" && u.domain !== kind) return false;
        if (state.domain !== "all" && u.domain !== state.domain) return false;
        if (b !== "all" && u.book !== b) return false;
        return true;
      });
    }

    function syncHash() {
      try {
        var newHash = state.mode === "shelf"
          ? ""
          : "#" + encodeURIComponent(state.book) + "&unit=" + state.unitIdx;
        if (loc.hash !== newHash) {
          if (hist && hist.replaceState) {
            hist.replaceState(null, "", newHash || (window.location.pathname + window.location.search));
          } else if (newHash && loc.replace) {
            loc.replace(newHash);
          }
        }
      } catch (e) {}
    }

    function renderUnitTabs(u, matchedLabs) {
      var unitProblems = (D.problems || []).filter(function (p) {
        return p.book === u.book && (has(p.unit, u.title) || has(u.title, p.unit));
      });
      var hasKnowledge = (u.points && u.points.length) || u.kb || (u.formulas && u.formulas.length);
      var hasPractice = (u.examples && u.examples.length) || unitProblems.length > 0;
      var hasLabs = matchedLabs.length > 0;

      if (state.tab === "labs" && !hasLabs) state.tab = "textbook";
      if (state.tab === "knowledge" && !hasKnowledge) state.tab = "textbook";
      if (state.tab === "practice" && !hasPractice) state.tab = "textbook";

      var tabsHtml = '<div class="math-unit-tabs">' +
        '<button type="button" class="math-tab-btn' + (state.tab === "textbook" ? " active" : "") + '" data-tab="textbook">📖 电子课本</button>';
      if (hasLabs) {
        tabsHtml += '<button type="button" class="math-tab-btn' + (state.tab === "labs" ? " active" : "") + '" data-tab="labs">🎬 互动动画 (' + matchedLabs.length + ')</button>';
      }
      if (hasKnowledge) {
        tabsHtml += '<button type="button" class="math-tab-btn' + (state.tab === "knowledge" ? " active" : "") + '" data-tab="knowledge">💡 考点与公式</button>';
      }
      if (hasPractice) {
        var pCount = (u.examples ? u.examples.length : 0) + unitProblems.length;
        tabsHtml += '<button type="button" class="math-tab-btn' + (state.tab === "practice" ? " active" : "") + '" data-tab="practice">📝 例题与刷题 (' + pCount + ')</button>';
      }
      tabsHtml += '</div>';

      var bodyHtml = "";
      if (state.tab === "textbook") {
        if (u.raw_text) {
          var pages = splitMathPages(u.raw_text, u.title);
          if (pages.length > 1) {
            if (state.pageIdx >= pages.length) state.pageIdx = pages.length - 1;
            if (state.pageIdx < 0) state.pageIdx = 0;

            var pagerHtml = '<div class="math-pager-bar">' +
              '<div class="math-pager-left">' +
              '<button type="button" class="math-pager-btn" id="maPagePrev"' + (state.pageMode === "all" || state.pageIdx <= 0 ? ' disabled' : '') + '>‹ 上一页</button>' +
              '<select class="math-pager-sel" id="maPageSel" title="选择本单元课本页">';
            pages.forEach(function (pg, idx) {
              var lbl = '第 ' + pg.pageNo + ' 页' + (pg.label ? ' · ' + pg.label : '');
              pagerHtml += '<option value="' + idx + '"' + (idx === state.pageIdx ? ' selected' : '') + '>' + esc(lbl) + '</option>';
            });
            pagerHtml += '</select>' +
              '<button type="button" class="math-pager-btn" id="maPageNext"' + (state.pageMode === "all" || state.pageIdx >= pages.length - 1 ? ' disabled' : '') + '>下一页 ›</button>' +
              '<span class="math-pager-count">第 ' + (state.pageIdx + 1) + ' / ' + pages.length + ' 页</span>' +
              '</div>' +
              '<div class="math-pager-right">' +
              '<button type="button" class="math-pager-btn' + (state.pageMode === "all" ? ' on' : '') + '" id="maPageModeBtn">' +
              (state.pageMode === "all" ? '📖 切回逐页翻书' : '📑 展开本单元全部 ' + pages.length + ' 页') +
              '</button></div></div>';

            var mdToRender = state.pageMode === "all" ? u.raw_text : pages[state.pageIdx].md;
            bodyHtml = pagerHtml +
              '<div class="sci-textbook-body math-textbook-body" style="padding-top:4px;">' +
              formatMathMd(mdToRender, u.vol_dir) + '</div>';

            if (state.pageMode === "page") {
              bodyHtml += '<div class="math-pager-bar" style="margin-top:16px;margin-bottom:0;">' +
                '<button type="button" class="math-pager-btn" id="maPagePrev2"' + (state.pageIdx <= 0 ? ' disabled' : '') + '>‹ 上一页</button>' +
                '<span class="math-pager-count">义务教育教科书 · 第 ' + pages[state.pageIdx].pageNo + ' 页（' + (state.pageIdx + 1) + ' / ' + pages.length + '）</span>' +
                '<button type="button" class="math-pager-btn" id="maPageNext2"' + (state.pageIdx >= pages.length - 1 ? ' disabled' : '') + '>下一页 ›</button>' +
                '</div>';
            }
          } else {
            bodyHtml = '<div class="sci-textbook-body math-textbook-body">' + formatMathMd(u.raw_text, u.vol_dir) + '</div>';
          }
        } else if (u.sections && u.sections.length) {
          bodyHtml = '<div class="full">' + u.sections.map(function (s) {
            return '<p class="sect">' + esc(s.kind) + '</p>' + s.body.map(function (p) {
              return '<p class="para">' + esc(p) + '</p>';
            }).join("");
          }).join("") + '</div>';
        } else {
          bodyHtml = '<div class="empty">本单元暂无课本原文</div>';
        }
      } else if (state.tab === "labs") {
        bodyHtml = '<div class="unit-lab-matched" style="margin:0;border:none;padding:0;background:transparent;">';
        matchedLabs.forEach(function (ml) { bodyHtml += ml.html; });
        bodyHtml += '</div>';
      } else if (state.tab === "knowledge") {
        if (u.points && u.points.length) {
          bodyHtml += '<div class="math-extra-section" style="margin-top:0;padding-top:0;border-top:none;">' +
            '<p class="sect-label">💡 课标核心知识点与思维引导（' + u.points.length + ' 条）</p>' +
            pts(u.points) + '</div>';
        }
        if (u.kb) {
          bodyHtml += '<div class="math-extra-section"><p class="sect-label">🧠 结构化考点深析与易错辨析</p>' +
            '<div class="chips">' + M_EXTRA.map(function (e) {
              return kbHas(u.kb, e[0])
                ? '<span class="chip' + (ON[e[0]] ? " on" : "") + '" data-ex="' + e[0] + '">' + e[1] + '</span>' : "";
            }).join("") + '</div>' +
            M_EXTRA.map(function (e) {
              return kbHas(u.kb, e[0])
                ? '<div class="kb' + (ON[e[0]] ? " show" : "") + '" data-kb="' + e[0] + '">' + mBody(u.kb, e[0]) + '</div>' : "";
            }).join("") + '</div>';
        }
        if (u.formulas && u.formulas.length) {
          bodyHtml += '<div class="math-extra-section"><p class="sect-label">🧮 核心公式与算式速查（' + u.formulas.length + ' 条）</p>' +
            '<div class="fboxes">' + u.formulas.map(function (f) {
              return '<span class="fbox"><span class="tex">' + tex(f.latex) + '</span>' +
                '<span class="tag">' + esc(f.name || f.kind || "") + '</span></span>';
            }).join("") + '</div></div>';
        }
      } else if (state.tab === "practice") {
        if (u.examples && u.examples.length) {
          bodyHtml += '<div class="math-extra-section" style="margin-top:0;padding-top:0;border-top:none;">' +
            '<p class="sect-label">🎯 典型例题精讲与解题步骤（' + u.examples.length + ' 道）</p>' +
            examplesBlock(u.examples) + '</div>';
        }
        if (unitProblems.length > 0) {
          bodyHtml += '<div class="math-extra-section"><details class="math-drill-details" open>' +
            '<summary>📝 单元课后巩固与自我检测（' + unitProblems.length + ' 道）</summary>' +
            '<div class="prob-list">' + unitProblems.slice(0, 15).map(function (p) {
              return '<div class="prob-card"><div class="prob-stem"><b>题 ' + esc(p.name || "") + '：</b>' + esc(p.stem) + '</div>' +
                (p.steps && p.steps.length ? '<div class="prob-steps">' + p.steps.map(function (st) { return '<div>• ' + esc(st.text) + '</div>'; }).join("") + '</div>' : "") +
                '<div class="prob-ans"><b>参考答案：</b>' + esc(p.answer) + '</div></div>';
            }).join("") + (unitProblems.length > 15 ? '<div class="prob-more"><a href="problem.html#' + encodeURIComponent(u.title) + '">查看全部 ' + unitProblems.length + ' 道习题 &gt;</a></div>' : "") +
            '</div></details></div>';
        }
      }

      return tabsHtml + '<div class="math-tab-pane">' + bodyHtml + '</div>';
    }

    function render() {
      setStorage("ma_unit_book", state.book);
      syncHash();

      var bookUnits = getBookUnits();
      if (!bookUnits.length && state.book !== "all" && books.length) {
        state.book = books[0];
        bookUnits = getBookUnits();
      }
      if (state.unitIdx >= bookUnits.length) {
        state.unitIdx = Math.max(0, bookUnits.length - 1);
      }
      if (state.unitIdx < 0 && bookUnits.length) {
        state.unitIdx = 0;
      }

      var curUnit = bookUnits.length ? bookUnits[state.unitIdx] : null;

      // Clean top selection bar
      var navHtml = '<div class="lnav-row">';

      if (isAllPage && state.mode !== "shelf") {
        navHtml += '<div class="lnav-group">' +
          '<button type="button" class="lnav-btn math-back-shelf-btn" id="maBackShelf">📚 12册书架</button>' +
          '</div>';
      }

      navHtml += '<div class="lnav-group"><span class="lnav-label">📚 册次</span>' +
        '<select class="lnav-sel" id="maBookSel">';
      books.forEach(function (b) {
        navHtml += '<option value="' + esc(b) + '"' + (b === state.book ? ' selected' : '') + '>' + esc(b) + '</option>';
      });
      navHtml += '</select></div>';

      navHtml += '<div class="lnav-group"><span class="lnav-label">💡 单元</span>' +
        '<select class="lnav-sel" id="maUnitSel">';
      bookUnits.forEach(function (u, idx) {
        var sel = idx === state.unitIdx ? ' selected' : '';
        navHtml += '<option value="' + idx + '"' + sel + '>' +
          (u.unit_no ? '第' + esc(u.unit_no) + '单元 · ' : '') + esc(u.title) + '</option>';
      });
      navHtml += '</select></div>';

      if (state.mode !== "shelf") {
        navHtml += '<div class="lnav-group">' +
          '<button type="button" class="lnav-btn prev" id="maPrevBtn"' + (state.unitIdx <= 0 ? ' disabled' : '') + '>‹ 上一单元</button>' +
          '<button type="button" class="lnav-btn next" id="maNextBtn"' + (state.unitIdx >= bookUnits.length - 1 ? ' disabled' : '') + '>下一单元 ›</button>' +
          '<button type="button" class="lnav-btn' + (state.showAllLabs ? ' on' : '') + '" id="maLabsToggle">🎬 动画库(30)</button>' +
          '</div>';
      }

      navHtml += '</div>';
      navWrap.innerHTML = navHtml;

      // Optional 30-lab drawer
      if (state.showAllLabs) {
        var dh = '<div class="all-labs-drawer" id="maAllLabsDrawer">' +
          '<div class="drawer-card-header">' +
          '<span>🎬 数学交互讲解动画库与工具箱（共 30 个动画与探究工具）</span>' +
          '<button type="button" class="lnav-btn" id="maCloseLabs">收起 ✕</button>' +
          '</div>';
        dh += mathLab(kind);
        dh += practiceLab();
        if (kind === "all") dh += lineLab() + trapLab();
        dh += '</div>';
        labWrap.innerHTML = dh;
        try {
          bindMathLab(kind);
          bindPractice();
          if (kind === "all") { bindLine(); bindTrap(); }
        } catch (e) {}
      } else {
        labWrap.innerHTML = "";
      }

      // Main Body: 12-Book Cover Shelf OR Clean Single-Unit/Page Reader
      if (state.mode === "shelf") {
        var sh = '<div class="math-shelf-grid">';
        bookMeta.forEach(function (bm) {
          sh += '<div class="math-book-card" data-book="' + esc(bm.book) + '">' +
            '<div class="math-book-cover-wrap">' +
            '<img src="' + bm.coverUrl + '" alt="小学数学' + esc(bm.book) + '封面" loading="lazy">' +
            '</div>' +
            '<button type="button" class="math-book-read-btn">在线阅读</button>' +
            '</div>';
        });
        sh += '</div>';
        box.innerHTML = sh;
      } else if (curUnit) {
        var u = curUnit;
        var prevUnit = state.unitIdx > 0 ? bookUnits[state.unitIdx - 1] : null;
        var nextUnit = state.unitIdx < bookUnits.length - 1 ? bookUnits[state.unitIdx + 1] : null;
        var dom = (D.domains || []).find(function (d) { return d.key === u.domain; }) || {};
        var matched = getMatchedMathLabs(u);

        var h = '<div class="unit-banner">' +
          '<div class="unit-banner-top">' +
          '<div class="unit-banner-title">' + esc(u.book) + ' · ' +
          (u.unit_no ? '第' + esc(u.unit_no) + '单元 · ' : '') + esc(u.title) + '</div>' +
          '<div class="unit-banner-tags">' +
          '<span class="tag d' + Math.max(0, (D.domains || []).findIndex(function (d) { return d.key === u.domain; })) + '">' + esc(dom.name || "") + '</span>' +
          (u.page_from ? '<span class="where">P' + esc(u.page_from) + (u.page_to ? '-' + esc(u.page_to) : '') + '</span>' : '') +
          '<span class="tag">第 ' + (state.unitIdx + 1) + ' / ' + bookUnits.length + ' 单元</span>' +
          '</div></div></div>';

        h += '<div class="lesson-card">';
        h += renderUnitTabs(u, matched);
        h += '</div>';

        h += '<div class="lesson-footer-nav">' +
          '<button type="button" class="lesson-footer-btn" id="maFootPrev"' + (!prevUnit ? ' disabled' : '') + '>' +
          (prevUnit ? '《 上一单元：' + esc(prevUnit.title) : '已是本册第一单元') + '</button>' +
          (isAllPage ? '<button type="button" class="lnav-btn math-back-shelf-btn" id="maFootShelf">📚 返回12册书架</button>' : '') +
          '<button type="button" class="lesson-footer-btn" id="maFootNext"' + (!nextUnit ? ' disabled' : '') + '>' +
          (nextUnit ? '下一单元：' + esc(nextUnit.title) + ' 》' : '已是本册最后一单元') + '</button>' +
          '</div>';

        box.innerHTML = h;

        if (state.tab === "labs") {
          matched.forEach(function (ml) {
            if (ml.bind) {
              try { ml.bind(); } catch (err) {}
            }
          });
        }
      } else {
        box.innerHTML = '<div class="empty">没有匹配的单元</div>';
      }
    }

    navWrap.addEventListener("change", function (e) {
      if (e.target.id === "maBookSel") {
        state.book = e.target.value;
        state.unitIdx = 0;
        state.pageIdx = 0;
        state.mode = "unit";
        state.tab = "textbook";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (e.target.id === "maUnitSel") {
        state.unitIdx = parseInt(e.target.value, 10) || 0;
        state.pageIdx = 0;
        state.mode = "unit";
        state.tab = "textbook";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    navWrap.addEventListener("click", function (e) {
      if (e.target.closest("#maBackShelf")) {
        state.mode = "shelf";
        state.showAllLabs = false;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (e.target.closest("#maPrevBtn")) {
        if (state.unitIdx > 0) {
          state.unitIdx--;
          state.pageIdx = 0;
          state.tab = "textbook";
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (e.target.closest("#maNextBtn")) {
        var bu = getBookUnits();
        if (state.unitIdx < bu.length - 1) {
          state.unitIdx++;
          state.pageIdx = 0;
          state.tab = "textbook";
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (e.target.closest("#maLabsToggle")) {
        state.showAllLabs = !state.showAllLabs;
        render();
      }
    });

    labWrap.addEventListener("click", function (e) {
      if (e.target.closest("#maCloseLabs")) {
        state.showAllLabs = false;
        render();
      }
    });

    box.addEventListener("change", function (e) {
      if (e.target.id === "maPageSel") {
        state.pageIdx = parseInt(e.target.value, 10) || 0;
        state.pageMode = "page";
        render();
      }
    });

    box.addEventListener("click", function (e) {
      // Book cover card click -> open book Unit 1
      var card = e.target.closest(".math-book-card");
      if (card && card.dataset.book) {
        state.book = card.dataset.book;
        state.unitIdx = 0;
        state.pageIdx = 0;
        state.mode = "unit";
        state.tab = "textbook";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Page-by-page navigation inside textbook tab
      if (e.target.closest("#maPagePrev") || e.target.closest("#maPagePrev2")) {
        if (state.pageIdx > 0) {
          state.pageIdx--;
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
      if (e.target.closest("#maPageNext") || e.target.closest("#maPageNext2")) {
        state.pageIdx++;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (e.target.closest("#maPageModeBtn")) {
        state.pageMode = state.pageMode === "all" ? "page" : "all";
        render();
        return;
      }

      // Tab switch inside unit card
      var tabBtn = e.target.closest(".math-tab-btn");
      if (tabBtn && tabBtn.dataset.tab) {
        state.tab = tabBtn.dataset.tab;
        render();
        return;
      }

      // KB chip toggle
      var chip = e.target.closest(".chip");
      if (chip && chip.dataset.ex) {
        var k = chip.dataset.ex;
        ON[k] = !ON[k];
        chip.classList.toggle("on", !!ON[k]);
        [].forEach.call(box.querySelectorAll('.kb[data-kb="' + k + '"]'),
          function (d) { d.classList.toggle("show", !!ON[k]); });
        try { localStorage.setItem("cnExtra", JSON.stringify(ON)); } catch (err) {}
        return;
      }

      // Footer navigation
      if (e.target.closest("#maFootPrev")) {
        if (state.unitIdx > 0) {
          state.unitIdx--;
          state.pageIdx = 0;
          state.tab = "textbook";
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (e.target.closest("#maFootNext")) {
        var bu = getBookUnits();
        if (state.unitIdx < bu.length - 1) {
          state.unitIdx++;
          state.pageIdx = 0;
          state.tab = "textbook";
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (e.target.closest("#maFootShelf")) {
        state.mode = "shelf";
        state.showAllLabs = false;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    render();
  }'''

for js_file in ["pages/assets/app.js", "src/agent_textbook/site/assets/app.js"]:
    if os.path.exists(js_file):
        with open(js_file, "r", encoding="utf-8") as f:
            content = f.read()
        p_start = content.find("function renderMathUnitByUnit(box) {")
        p_end = content.find("\n  /* 全局键盘翻页支持", p_start)
        if p_start != -1 and p_end != -1:
            content = content[:p_start] + NEW_RENDER_MATH + content[p_end:]
            with open(js_file, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Updated {js_file} (replaced renderMathUnitByUnit)")
        else:
            print(f"ERROR: Could not locate renderMathUnitByUnit boundaries in {js_file}: {p_start}, {p_end}")

print("Done!")
