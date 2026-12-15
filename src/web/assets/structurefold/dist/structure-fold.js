/** global Craft, Garnish, $ */
(function ($) {
  'use strict';

  const BTN_CLASS = 'structure-fold-btn';
  const CRAFT6_TOGGLE = '.cp-table-structure-toggle';
  const CRAFT6_HEADER = 'th.cp-table-cell--structure';

  /**
   * CP helper that adds collapse/expand-all on Structure entry indexes.
   *
   * Craft 4/5: Garnish BaseElementIndex + button.toggle
   * Craft 6: Vue cp-table + craft-button.cp-table-structure-toggle
   */
  const StructureFold = {
    /**
     * Boot listeners for Craft 4/5 and Craft 6 indexes.
     */
    init: function () {
      this._initLegacy();
      this._initCraft6();
    },

    /**
     * Craft 4/5 element indexes (Garnish).
     *
     * @private
     */
    _initLegacy: function () {
      if (typeof Craft === 'undefined' || typeof Craft.BaseElementIndex === 'undefined') {
        return;
      }

      const self = this;

      Garnish.on(Craft.BaseElementIndex, 'afterInit', function (ev) {
        self._bindIndex(ev.target);
      });

      Garnish.on(Craft.BaseElementIndex, 'updateElements', function (ev) {
        self._onUpdate(ev.target);
      });

      if (typeof Craft.elementIndex !== 'undefined' && Craft.elementIndex) {
        this._bindIndex(Craft.elementIndex);
      }
    },

    /**
     * Craft 6 Vue structure table — watch the DOM for the structure column.
     *
     * @private
     */
    _initCraft6: function () {
      const self = this;
      let timer = null;

      const schedule = function () {
        if (timer) {
          clearTimeout(timer);
        }
        timer = setTimeout(function () {
          self._mountCraft6();
        }, 50);
      };

      schedule();

      if (typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(schedule);
        observer.observe(document.body, { childList: true, subtree: true });
      }

      document.addEventListener('inertia:finish', schedule);
      document.addEventListener('inertia:success', schedule);
    },

    /**
     * @returns {boolean}
     * @private
     */
    _isCraft6StructureView: function () {
      return Boolean(
        document.querySelector(CRAFT6_HEADER) &&
          document.querySelector(CRAFT6_TOGGLE)
      );
    },

    /**
     * Mount / refresh the Craft 6 fold control in the structure header column.
     *
     * @private
     */
    _mountCraft6: function () {
      if (!this._isCraft6StructureView()) {
        $(CRAFT6_HEADER)
          .find('.' + BTN_CLASS)
          .remove();
        return;
      }

      const $th = $(CRAFT6_HEADER).first();
      if (!$th.length) {
        return;
      }

      let $btn = $th.children('.' + BTN_CLASS).first();
      if (!$btn.length) {
        $th.find('.' + BTN_CLASS).remove();
        $btn = this._createButton();
        $th.append($btn);

        const activate = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          this._toggleAllCraft6($btn);
        };

        $btn.on('mousedown', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        });
        $btn.on('click', activate);
        $btn.on('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            activate(ev);
          }
        });
      }

      this._syncCraft6Button($btn);
    },

    /**
     * @returns {jQuery}
     * @private
     */
    _createButton: function () {
      return $(
        '<span class="' +
          BTN_CLASS +
          '" role="button" tabindex="0" title="' +
          Craft.t('structure-fold', 'Fold All Entries') +
          '" aria-label="' +
          Craft.t('structure-fold', 'Fold All Entries') +
          '"></span>'
      );
    },

    /**
     * @param {HTMLElement} el
     * @returns {number}
     * @private
     */
    _craft6RowLevel: function (el) {
      const $row = $(el).closest('tr');
      const fromVar = parseInt(
        $row.css('--structure-level') ||
          $row[0].style.getPropertyValue('--structure-level'),
        10
      );
      if (!Number.isNaN(fromVar) && fromVar > 0) {
        return fromVar;
      }
      return parseInt($row.data('level'), 10) || 0;
    },

    /**
     * @param {HTMLElement[]} toggles
     * @returns {HTMLElement[]}
     * @private
     */
    _sortCraft6TogglesByLevel: function (toggles) {
      const self = this;
      return toggles.slice().sort(function (a, b) {
        return self._craft6RowLevel(a) - self._craft6RowLevel(b);
      });
    },

    /**
     * @returns {Promise<void>}
     * @private
     */
    _waitCraft6Idle: function () {
      const self = this;
      return new Promise(function (resolve) {
        let tries = 0;
        const tick = function () {
          const pending = document.querySelector(
            CRAFT6_TOGGLE + '[action-state="pending"]'
          );
          // craft-button may expose loading via a property while Inertia merges
          const loadingToggle = [...document.querySelectorAll(CRAFT6_TOGGLE)].some(
            function (el) {
              return el.loading === true;
            }
          );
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
     * @param {jQuery} $btn
     * @private
     */
    _syncCraft6Button: function ($btn) {
      if (!$btn || !$btn.length) {
        return;
      }

      const expanded = document.querySelectorAll(
        CRAFT6_TOGGLE + '[aria-expanded="true"]'
      ).length;
      const collapsed = document.querySelectorAll(
        CRAFT6_TOGGLE + '[aria-expanded="false"]'
      ).length;
      const fullyCollapsed = collapsed > 0 && expanded === 0;

      $btn.toggleClass('is-collapsed', fullyCollapsed);
      const label = fullyCollapsed
        ? Craft.t('structure-fold', 'Unfold All Entries')
        : Craft.t('structure-fold', 'Fold All Entries');
      $btn.attr('title', label).attr('aria-label', label);
    },

    /**
     * Drive Craft 6’s native structure toggles (Inertia partial reloads).
     *
     * @param {jQuery} $btn
     * @private
     */
    _toggleAllCraft6: function ($btn) {
      const self = this;
      const shouldCollapse = !$btn.hasClass('is-collapsed');

      $btn.toggleClass('is-collapsed', shouldCollapse);
      const label = shouldCollapse
        ? Craft.t('structure-fold', 'Unfold All Entries')
        : Craft.t('structure-fold', 'Fold All Entries');
      $btn.attr('title', label).attr('aria-label', label);

      const run = async function () {
        if (shouldCollapse) {
          const toggles = self._sortCraft6TogglesByLevel([
            ...document.querySelectorAll(
              CRAFT6_TOGGLE + '[aria-expanded="true"]'
            ),
          ]);

          for (let i = 0; i < toggles.length; i++) {
            const el = toggles[i];
            if (!document.contains(el)) {
              continue;
            }
            if (el.getAttribute('aria-expanded') === 'true') {
              el.click();
              await self._waitCraft6Idle();
            }
          }
        } else {
          for (let i = 0; i < 40; i++) {
            await self._waitCraft6Idle();
            const collapsed = [
              ...document.querySelectorAll(
                CRAFT6_TOGGLE + '[aria-expanded="false"]'
              ),
            ];
            if (!collapsed.length) {
              break;
            }
            collapsed[0].click();
            await new Promise(function (r) {
              setTimeout(r, 80);
            });
          }
        }

        self._syncCraft6Button($btn);
      };

      run();
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @private
     */
    _bindIndex: function (index) {
      if (!index || index._structureFoldBound) {
        return;
      }

      // Only entries indexes for now
      if (index.elementType !== 'craft\\elements\\Entry') {
        return;
      }

      index._structureFoldBound = true;
      this._onUpdate(index);
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @private
     */
    _isStructureView: function (index) {
      if (!index) {
        return false;
      }

      if (index.viewMode === 'structure') {
        return true;
      }

      const $table = this._getTable(index);
      return Boolean($table && $table.find('button.toggle').length);
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @returns {jQuery|null}
     * @private
     */
    _getTable: function (index) {
      if (index.view && index.view.$table && index.view.$table.length) {
        return index.view.$table;
      }

      if (index.$elements && index.$elements.length) {
        const $table = index.$elements.find('table.data').first();
        return $table.length ? $table : null;
      }

      return null;
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @private
     */
    _onUpdate: function (index) {
      if (!index || index.elementType !== 'craft\\elements\\Entry') {
        return;
      }

      if (!this._isStructureView(index)) {
        this._removeButton(index);
        return;
      }

      // Defer until after Craft finishes rebuilding sortable headers
      const self = this;
      Garnish.requestAnimationFrame(function () {
        self._ensureButton(index);
        self._syncButtonState(index);
      });
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @private
     */
    _ensureButton: function (index) {
      const $table = this._getTable(index);
      if (!$table) {
        return;
      }

      const $th = $table.find('thead th[data-attribute]').first();
      if (!$th.length) {
        return;
      }

      // Always re-place so it stays beside the label after Craft re-renders
      $th.find('.' + BTN_CLASS).remove();

      // Use a span (not a nested button) so Craft's sort <button> stays valid
      // and thead cell height matches neighboring columns.
      const $btn = this._createButton();

      const $sortBtn = $th.children('button').first();
      const $host = $sortBtn.length ? $sortBtn : $th;

      // Place to the left of the "Entry" label so it lines up with level-1
      // structure toggles in the list below.
      const labelText = $host
        .contents()
        .filter(function () {
          return this.nodeType === Node.TEXT_NODE && $.trim(this.nodeValue).length;
        })
        .first();

      if (labelText.length) {
        labelText[0].nodeValue = $.trim(labelText[0].nodeValue);
        let prev = labelText[0].previousSibling;
        while (
          prev &&
          prev.nodeType === Node.TEXT_NODE &&
          !$.trim(prev.nodeValue)
        ) {
          const remove = prev;
          prev = prev.previousSibling;
          remove.parentNode.removeChild(remove);
        }
        labelText.before($btn);
      } else {
        $host.prepend($btn);
      }

      const activate = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        this._toggleAll(index, $btn);
      };

      $btn.on('mousedown', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      $btn.on('click', activate);
      $btn.on('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          activate(ev);
        }
      });
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @private
     */
    _removeButton: function (index) {
      const $table = this._getTable(index);
      if ($table) {
        $table.find('.' + BTN_CLASS).remove();
      }
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @returns {number[]}
     * @private
     */
    _parentIdsWithChildren: function (index) {
      const $table = this._getTable(index);
      if (!$table) {
        return [];
      }

      const ids = [];
      $table.find('tbody tr[data-id]').each(function () {
        const $row = $(this);
        if ($row.find('button.toggle').length) {
          ids.push(parseInt($row.data('id'), 10));
        }
      });

      return ids.filter((id) => !Number.isNaN(id));
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @returns {boolean}
     * @private
     */
    _isFullyCollapsed: function (index) {
      const ids = this._parentIdsWithChildren(index);
      if (!ids.length) {
        return false;
      }

      const collapsed = index.instanceState.collapsedElementIds || [];
      return ids.every((id) => $.inArray(id, collapsed) !== -1);
    },

    /**
     * @param {Craft.BaseElementIndex} index
     * @private
     */
    _syncButtonState: function (index) {
      const $table = this._getTable(index);
      if (!$table) {
        return;
      }

      const $btn = $table.find('.' + BTN_CLASS).first();
      if (!$btn.length) {
        return;
      }

      const collapsed = this._isFullyCollapsed(index);
      $btn.toggleClass('is-collapsed', collapsed);

      const label = collapsed
        ? Craft.t('structure-fold', 'Unfold All Entries')
        : Craft.t('structure-fold', 'Fold All Entries');

      $btn.attr('title', label).attr('aria-label', label);
    },

    /**
     * Structure table view that owns Craft’s native collapse/expand helpers.
     *
     * @param {Craft.BaseElementIndex} index
     * @returns {Object|null}
     * @private
     */
    _getStructureView: function (index) {
      const view = index && index.view ? index.view : null;
      if (
        view &&
        typeof view._collapseElement === 'function' &&
        typeof view._expandElement === 'function'
      ) {
        return view;
      }
      return null;
    },

    /**
     * Sort structure toggle buttons shallowest-first so parent collapses
     * remove descendants before we touch them.
     *
     * @param {HTMLElement[]} toggles
     * @returns {HTMLElement[]}
     * @private
     */
    _sortTogglesByLevel: function (toggles) {
      return toggles.slice().sort(function (a, b) {
        const aLevel = parseInt($(a).closest('tr').data('level'), 10) || 0;
        const bLevel = parseInt($(b).closest('tr').data('level'), 10) || 0;
        return aLevel - bLevel;
      });
    },

    /**
     * Collapse/expand via Craft’s table-view helpers so rows update in place
     * (same as clicking a native structure chevron — no full index reload).
     *
     * @param {Craft.BaseElementIndex} index
     * @param {jQuery} $btn
     * @private
     */
    _toggleAll: function (index, $btn) {
      const view = this._getStructureView(index);
      const $table = this._getTable(index);
      if (!view || !$table) {
        return;
      }

      if (!index.instanceState) {
        index.instanceState = {};
      }

      const shouldCollapse = !$btn.hasClass('is-collapsed');

      if (shouldCollapse) {
        const toggles = this._sortTogglesByLevel(
          $table.find('button.toggle.expanded').get()
        );

        for (let i = 0; i < toggles.length; i++) {
          const el = toggles[i];
          if (!document.contains(el)) {
            continue;
          }
          const $toggle = $(el);
          if ($toggle.hasClass('expanded')) {
            view._collapseElement($toggle);
          }
        }
      } else {
        const $collapsed = $table.find('button.toggle:not(.expanded)');
        const visibleIds = [];

        $collapsed.each(function () {
          const id = parseInt($(this).closest('tr').data('id'), 10);
          if (!Number.isNaN(id)) {
            visibleIds.push(id);
          }
        });

        // Drop nested collapsed IDs that aren’t in the DOM so expands load
        // fully open branches (native expand only fetches when the id is listed).
        index.instanceState.collapsedElementIds = visibleIds.slice();
        index.setInstanceState(
          'collapsedElementIds',
          index.instanceState.collapsedElementIds
        );

        $collapsed.each(function () {
          if (document.contains(this)) {
            view._expandElement($(this));
          }
        });
      }

      $btn.toggleClass('is-collapsed', shouldCollapse);
      const label = shouldCollapse
        ? Craft.t('structure-fold', 'Unfold All Entries')
        : Craft.t('structure-fold', 'Fold All Entries');
      $btn.attr('title', label).attr('aria-label', label);
    },
  };

  $(function () {
    StructureFold.init();
  });
})(jQuery);
