(function () {
    'use strict';

    // 1. Inject protective CSS
    var style = document.createElement('style');
    style.id = 'ananta-media-guard-style';
    style.textContent = [
        'img, video, picture, canvas {',
        '  -webkit-user-select: none !important;',
        '  -moz-user-select: none !important;',
        '  -ms-user-select: none !important;',
        '  user-select: none !important;',
        '  -webkit-user-drag: none !important;',
        '  -webkit-touch-callout: none !important;',
        '}',
        'video::-internal-media-controls-download-button { display: none !important; }',
        'video::-webkit-media-controls-enclosure { overflow: hidden !important; }',
        'video::-webkit-media-controls-panel { width: calc(100% + 30px) !important; }',
        '#anantaGuardOverlay {',
        '  position: fixed; inset: 0; z-index: 9999999;',
        '  background: rgba(15, 23, 42, 0.78); backdrop-filter: blur(6px);',
        '  display: none; align-items: center; justify-content: center; padding: 16px;',
        '  font-family: "Inter", system-ui, -apple-system, sans-serif;',
        '}',
        '#anantaGuardBox {',
        '  background: #ffffff; max-width: 460px; width: 100%; border-radius: 18px;',
        '  padding: 26px 24px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.45);',
        '  border: 2px solid #ef4444; animation: anantaPop 0.22s ease-out;',
        '}',
        '@keyframes anantaPop { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }',
        '#anantaGuardBox .ag-icon { font-size: 46px; margin-bottom: 10px; }',
        '#anantaGuardBox h4 { margin: 0 0 10px; color: #dc2626; font-weight: 800; font-size: 19px; }',
        '#anantaGuardBox p { margin: 0 0 18px; color: #334155; font-size: 14px; line-height: 1.6; font-weight: 500; }',
        '#anantaGuardBox .ag-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }',
        '#anantaGuardBox .ag-btn-contact {',
        '  background: linear-gradient(135deg, #0284c7, #0369a1); color: #fff; text-decoration: none;',
        '  padding: 10px 18px; border-radius: 10px; font-weight: 700; font-size: 13.5px; display: inline-block;',
        '}',
        '#anantaGuardBox .ag-btn-close {',
        '  background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; cursor: pointer;',
        '  padding: 10px 18px; border-radius: 10px; font-weight: 700; font-size: 13.5px;',
        '}'
    ].join('\n');
    document.head.appendChild(style);

    // 2. Create Warning Popup
    var lastShown = 0;
    function ensureModal() {
        if (document.getElementById('anantaGuardOverlay')) return;
        var overlay = document.createElement('div');
        overlay.id = 'anantaGuardOverlay';
        overlay.innerHTML =
            '<div id="anantaGuardBox" role="alertdialog" aria-modal="true">' +
            '  <div class="ag-icon">🕵️‍♂️🚨</div>' +
            '  <h4>Caught You! Don\'t Try To Be Over Smart 😉</h4>' +
            '  <p>' +
            '    Don\'t try to be over smart! If you are trying to download any pic/video or doing any unnecessary work, ' +
            '    <strong>Admin will find you</strong> because this will be informed to Admin with your ' +
            '    <strong>Device ID, Name, Username, and Access Code</strong> — everything is shared with Admin! ' +
            '    So please don\'t be oversmart. 😅<br><br>' +
            '    If you genuinely need any pic or media, please contact the Admin through <strong>Email or WhatsApp</strong>.' +
            '  </p>' +
            '  <div class="ag-actions">' +
            '    <a href="/contact.php" class="ag-btn-contact">📩 Contact Admin</a>' +
            '    <button type="button" class="ag-btn-close" id="anantaGuardCloseBtn">Sorry, Got It!</button>' +
            '  </div>' +
            '</div>';
        document.body.appendChild(overlay);
        document.getElementById('anantaGuardCloseBtn').addEventListener('click', function () {
            overlay.style.display = 'none';
        });
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) overlay.style.display = 'none';
        });
    }

    function showGuardPopup() {
        var now = Date.now();
        if (now - lastShown < 800) return;
        lastShown = now;
        if (document.body) {
            ensureModal();
            document.getElementById('anantaGuardOverlay').style.display = 'flex';
        }
    }

    // 3. Harden all <img> and <video> tags
    function hardenMedia(root) {
        var scope = root || document;
        var imgs = scope.querySelectorAll ? scope.querySelectorAll('img') : [];
        for (var i = 0; i < imgs.length; i++) {
            imgs[i].setAttribute('draggable', 'false');
            imgs[i].oncontextmenu = function () { return false; };
        }
        var vids = scope.querySelectorAll ? scope.querySelectorAll('video') : [];
        for (var j = 0; j < vids.length; j++) {
            vids[j].setAttribute('controlsList', 'nodownload noplaybackrate');
            vids[j].setAttribute('disablePictureInPicture', 'true');
            vids[j].setAttribute('draggable', 'false');
            vids[j].oncontextmenu = function () { return false; };
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { hardenMedia(document); });
    } else {
        hardenMedia(document);
    }

    if (window.MutationObserver && document.documentElement) {
        var obs = new MutationObserver(function (mutations) {
            for (var i = 0; i < mutations.length; i++) {
                var added = mutations[i].addedNodes;
                for (var k = 0; k < added.length; k++) {
                    if (added[k].nodeType === 1) hardenMedia(added[k]);
                }
            }
        });
        obs.observe(document.documentElement, { childList: true, subtree: true });
    }

    // 4. Block Right-Click (Context Menu)
    document.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        showGuardPopup();
        return false;
    }, true);

    // 5. Block Dragging Images/Videos
    document.addEventListener('dragstart', function (e) {
        var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
        if (tag === 'IMG' || tag === 'VIDEO' || (e.target && e.target.closest && e.target.closest('img, video'))) {
            e.preventDefault();
            showGuardPopup();
            return false;
        }
    }, true);

    // 6. Block DevTools / Save / View Source Shortcuts
    document.addEventListener('keydown', function (e) {
        var key = (e.key || '').toUpperCase();
        var ctrlOrCmd = e.ctrlKey || e.metaKey;
        if (
            e.key === 'F12' || e.keyCode === 123 ||
            (ctrlOrCmd && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
            (ctrlOrCmd && (key === 'U' || key === 'S'))
        ) {
            e.preventDefault();
            e.stopPropagation();
            showGuardPopup();
            return false;
        }
    }, true);

    // 7. Mobile Long-Press on Images/Videos
    var touchTimer = null;
    document.addEventListener('touchstart', function (e) {
        var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
        if (tag === 'IMG' || tag === 'VIDEO') {
            touchTimer = setTimeout(function () {
                showGuardPopup();
            }, 450);
        }
    }, { passive: true });
    document.addEventListener('touchend', function () {
        if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
    }, { passive: true });
    document.addEventListener('touchmove', function () {
        if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
    }, { passive: true });
})();
