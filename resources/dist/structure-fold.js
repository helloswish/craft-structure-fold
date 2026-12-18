(function () {
  'use strict';

  const BTN_CLASS = 'structure-fold-btn';
  const TOGGLE_SELECTOR = '.cp-table-structure-toggle';
  const HEADER_SELECTOR = 'th.cp-table-cell--structure';

  /**
   * Look up a plugin translation if Craft exposes one on the page, falling back to English.
   *
   * @param {string} message
   * @returns {string}
   */
  function t(message) {
    if (window.Craft && typeof window.Craft.t === 'function') {
      return window.Craft.t('structure-fold', message);
    }

    const dict =
      window.Craft &&
      window.Craft.translations &&
      window.Craft.translations['structure-fold'];
    if (dict && typeof dict[message] === 'string') {
      return dict[message];
    }

    return message;
  }

  /**
   * Native Craft 6 CP helper that adds collapse/expand-all on Structure entry indexes.
   */
  const StructureFold = {
    init() {
      let timer = null;

      const schedule = () => {
        if (timer) {
          clearTimeout(timer);
        }
        timer = setTimeout(() => {
          this._mount();
        }, 50);
      };

      schedule();

      if (typeof MutationObserver !== 'undefined' && document.body) {
        const observer = new MutationObserver(schedule);
        observer.observe(document.body, { childList: true, subtree: true });
      }

      document.addEventListener('inertia:finish', schedule);
      document.addEventListener('inertia:success', schedule);
    },

    /**
     * @returns {boolean}
     */
    _isStructureView() {
      return Boolean(
        document.querySelector(HEADER_SELECTOR) &&
          document.querySelector(TOGGLE_SELECTOR)
      );
    },

    /**
     * Mount or refresh the fold control in the structure header column.
     */
    _mount() {
      if (!this._isStructureView()) {
        document
          .querySelectorAll(`${HEADER_SELECTOR} .${BTN_CLASS}`)
          .forEach((el) => el.remove());
        return;
      }

      const th = document.querySelector(HEADER_SELECTOR);
      if (!th) {
        return;
      }

      let btn = th.querySelector(`:scope > .${BTN_CLASS}`);
      if (!btn) {
        th.querySelectorAll(`.${BTN_CLASS}`).forEach((el) => el.remove());
        btn = this._createButton();
        th.appendChild(btn);

        const activate = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          this._toggleAll(btn);
        };

        btn.addEventListener('mousedown', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        });
        btn.addEventListener('click', activate);
        btn.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            activate(ev);
          }
        });
      }

      this._syncButton(btn);
    },

    /**
     * @returns {HTMLSpanElement}
     */
    _createButton() {
      const btn = document.createElement('span');
      const label = t('Fold All Entries');
      btn.className = BTN_CLASS;
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
      return btn;
    },

    /**
     * @param {Element} el
     * @returns {number}
     */
    _rowLevel(el) {
      const row = el.closest('tr');
      if (!row) {
        return 0;
      }

      const inlineVar = row.style.getPropertyValue('--structure-level');
      const computedVar = getComputedStyle(row).getPropertyValue('--structure-level');
      const fromVar = parseInt(inlineVar || computedVar, 10);
      if (!Number.isNaN(fromVar) && fromVar > 0) {
        return fromVar;
      }

      return parseInt(row.dataset.level || '0', 10) || 0;
    },

    /**
     * @param {Element[]} toggles
     * @returns {Element[]}
     */
    _sortTogglesByLevel(toggles) {
      return toggles.slice().sort((a, b) => this._rowLevel(a) - this._rowLevel(b));
    },

    /**
     * @returns {Promise<void>}
     */
    _waitIdle() {
      return new Promise((resolve) => {
        let tries = 0;
        const tick = () => {
          const pending = document.querySelector(
            `${TOGGLE_SELECTOR}[action-state="pending"]`
          );
          const loadingToggle = Array.from(
            document.querySelectorAll(TOGGLE_SELECTOR)
          ).some((el) => el.loading === true);

          if ((!pending && !loadingToggle) || tries > 40) {
            resolve();
            return;
          }
          tries++;
          setTimeout(tick, 50);
        };
        tick();
      });
    },

    /**
     * @param {HTMLElement} btn
     */
    _syncButton(btn) {
      if (!btn) {
        return;
      }

      const expanded = document.querySelectorAll(
        `${TOGGLE_SELECTOR}[aria-expanded="true"]`
      ).length;
      const collapsed = document.querySelectorAll(
        `${TOGGLE_SELECTOR}[aria-expanded="false"]`
      ).length;
      const fullyCollapsed = collapsed > 0 && expanded === 0;

      btn.classList.toggle('is-collapsed', fullyCollapsed);
      const label = fullyCollapsed
        ? t('Unfold All Entries')
        : t('Fold All Entries');
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);
    },

    /**
     * Drive Craft 6’s native structure toggles (Inertia partial reloads).
     *
     * @param {HTMLElement} btn
     */
    async _toggleAll(btn) {
      const shouldCollapse = !btn.classList.contains('is-collapsed');

      btn.classList.toggle('is-collapsed', shouldCollapse);
      const label = shouldCollapse
        ? t('Unfold All Entries')
        : t('Fold All Entries');
      btn.setAttribute('title', label);
      btn.setAttribute('aria-label', label);

      if (shouldCollapse) {
        const toggles = this._sortTogglesByLevel(
          Array.from(
            document.querySelectorAll(`${TOGGLE_SELECTOR}[aria-expanded="true"]`)
          )
        );

        for (const el of toggles) {
          if (!document.contains(el)) {
            continue;
          }
          if (el.getAttribute('aria-expanded') === 'true') {
            el.click();
            await this._waitIdle();
          }
        }
      } else {
        for (let i = 0; i < 40; i++) {
          await this._waitIdle();
          const collapsed = Array.from(
            document.querySelectorAll(`${TOGGLE_SELECTOR}[aria-expanded="false"]`)
          );
          if (!collapsed.length) {
            break;
          }
          collapsed[0].click();
          await new Promise((resolve) => setTimeout(resolve, 80));
        }
      }

      this._syncButton(btn);
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => StructureFold.init());
  } else {
    StructureFold.init();
  }
})();
