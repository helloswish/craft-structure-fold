/** global Craft, Garnish, $ */
(function ($) {
  'use strict';

  const BTN_CLASS = 'structure-fold-btn';

  /**
   * CP helper that adds collapse/expand-all on Structure entry indexes.
   */
  const StructureFold = {
    /**
     * Boot listeners against Craft element indexes.
     */
    init: function () {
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
      const $btn = $(
        '<span class="' +
          BTN_CLASS +
          '" role="button" tabindex="0" title="' +
          Craft.t('structure-fold', 'Fold All Entries') +
          '" aria-label="' +
          Craft.t('structure-fold', 'Fold All Entries') +
          '"></span>'
      );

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
        if ($row.find('> th button.toggle, > td button.toggle').length || $row.find('button.toggle').first().length) {
          // Only rows that currently expose a toggle (have descendants)
          if ($row.find('button.toggle').length) {
            ids.push(parseInt($row.data('id'), 10));
          }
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
