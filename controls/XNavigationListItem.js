// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Item",
        'sap/ui/core/Icon', 'sap/tnt/NavigationList', 'sap/ui/core/Renderer', 'sap/ui/core/IconPool', 'sap/tnt/NavigationListItem',
        "sap/m/MessageToast"
    ],
    function(jQuery, Item, Icon, NavigationList, Renderer, IconPool, NavigationListItem, MessageToast) {
        "use strict";

        var XNavigationListItem = NavigationListItem.extend("cnooc.fs.bc.main.controls.XNavigationListItem", /** @lends sap.tnt.NavigationListItem.prototype */ {
            metadata: {
                defaultAggregation: "xitems",
                aggregations: {
                    xitems: {
                        type: "cnooc.fs.bc.main.controls.XNavigationListItem",
                        multiple: true,
                        singularName: "item"
                    }
                }
            },

            /**
             * Gets the tree level of this item.
             * @private
             */
            getLevel: function() {
                var level = 0;
                var parent = this.getParent();

                while (parent && parent.getMetadata().getName() == 'cnooc.fs.bc.main.controls.XNavigationListItem') {
                    level = level + 1;
                    parent = parent.getParent();
                }
                return level;
            },

            /**
             * Renders the item.
             * @private
             */
            render: function(rm, control, index, length) {
                this.renderFirstLevelNavItem(rm, control, index, length);
            },
                        

            /**
             * Renders the first-level navigation item. - Standard
             * Renders all levels 
             * @private
             */
            renderFirstLevelNavItem: function(rm, control, index, length) {
                if (!index) {
                    index = 0;
                }
                var item,
                    items = this.getItems(),
                    childrenLength = items.length,
                    expanded = this.getExpanded(),
                    isListExpanded = control.getExpanded(),
                    text = this.getText();

                /*if(!rm.write){
                    return false;
                }*/
                
                rm.openStart('li', this.getId());
                rm.attr("data-sap-ui", this.getId());
                //rm.writeElementData(this);
                if (this.getEnabled() && !isListExpanded) {
                    rm.attr('tabindex', "-1");
                }
                // ARIA
                var ariaProps = {
                    level: this.getLevel(),
                    expanded: this.getExpanded(),
                    posinset: index + 1,
                    setsize: length
                };
                if (!isListExpanded) {
                    var sTooltip = this.getTooltip_AsString() || text;
                    if (sTooltip) {
                        rm.attr("title", sTooltip);
                    }
                    ariaProps.label = text;
                    ariaProps.role = 'button';
                    ariaProps.haspopup = true;
                } else {
                    ariaProps.role = 'treeitem';
                }
                rm.accessibilityState(control, ariaProps);
                rm.attr("tabindex", "0");
                rm.openEnd();
                this.renderGroupItem(rm, control);

                if (isListExpanded && items.length > 0) {
                    rm.openStart("ul");
                    rm.attr("role", "group");
                    rm.class("sapTntNavLIGroupItems");
                    if (!expanded) {
                        rm.class("sapTntNavLIHiddenGroupItems");
                    }
                    //rm.writeClasses();
                    rm.openEnd();
                    for (var i = 0; i < items.length; i++) {
                        item = items[i];
                        item.render(rm, control, i, childrenLength);
                    }
                    rm.close("ul");
                }
                rm.close("li");
            },

            /**
             * Selects this item.
             * @private
             */
            _select: function() {
                var $this = this.$(),
                    navList = this.getNavigationList();
                if (!navList) {
                    return;
                }

                var subItems = this.getItems();
                if (!(subItems.length > 0)) {
                    $this.addClass('sapTntNavLIItemSelected');
                }
                if (navList.getExpanded()) {
                    if (this.getLevel() == 0) {
                        $this = $this.find('.sapTntNavLIGroup');
                    }
                    $this.attr('aria-selected', true);
                } else {
                    $this.attr('aria-pressed', true);
                    navList._closePopover();
                }
            },

            /**
             * Expands the child items (works only on first-level items).
             */
            expand: function(duration) {
                if (this.getExpanded() || !this.getHasExpander() ||
                    this.getItems().length == 0) {
                    return;
                }
                this.setProperty('expanded', true, true);
                this.$().attr('aria-expanded', true);

                var expandIconControl = this._getExpandIconControl();
                expandIconControl.setSrc(NavigationListItem.collapseIcon);
                expandIconControl.setTooltip(this._getExpandIconTooltip(false));

                var $firstULContainer = this.$().children('ul').first();
                $firstULContainer.toggleClass("sapTntNavLIHiddenGroupItems");

                this.getNavigationList()._updateNavItems();
                var aSpan = this.$().children(".XsapTntNavLIItemDiv").children(".XsapTntNavLIItem").children("span");
                if (aSpan) {
                    //$(aSpan[0]).css("cssText", "color: #427EC0 !important;");
                    //$(aSpan[0]).css("cssText", "color: #33bb5e !important;");
                    $(aSpan[0]).addClass("greenText");
                    $(aSpan[1]).addClass("greenText");
                
                }
                return true;
            },

            /**
             * Collapses the child items (works only on first-level items).
             */
            collapse: function(duration) {
                if (!this.getExpanded() || !this.getHasExpander() ||
                    this.getItems().length == 0) {
                    return;
                }
                this.setProperty('expanded', false, true);
                this.$().attr('aria-expanded', false);
                var expandIconControl = this._getExpandIconControl();
                expandIconControl.setSrc(NavigationListItem.expandIcon);
                expandIconControl.setTooltip(this._getExpandIconTooltip(true));

                var $firstULContainer = this.$().children('ul').first();
                $firstULContainer.toggleClass("sapTntNavLIHiddenGroupItems");

                this.getNavigationList()._updateNavItems();
                var aSpan = this.$().children(".XsapTntNavLIItemDiv").children(".XsapTntNavLIItem").children("span");
                if (aSpan) {
                    $(aSpan[0]).removeClass("greenText");
                    $(aSpan[1]).removeClass("greenText");
                }

                return true;
            },

            /**
             * Handles tap event.
             * @private
             */
            ontap: function(event) {

                if (event.isMarked('subItem') || !this.getEnabled()) {
                    return;
                }

                event.setMarked('subItem');
                event.preventDefault();

                var navList = this.getNavigationList();
                //var source = sap.ui.getCore().byId(event.target.id);
                var sId = event.target.id;
                if (sId == "") {
                    sId = event.currentTarget.id;
                }
                var source = sap.ui.getCore().byId(sId)
                var level = this.getLevel();

                if (navList.getExpanded() || this.getItems().length == 0) {
                    if (!source || source.getMetadata().getName() != 'sap.ui.core.Icon' || !source.$().hasClass('sapTntNavLIExpandIcon')) {
                        if (source.mAggregations && source.mAggregations.items.length == 0) {
                            this._selectItem(event);
                            return;
                        }

                    }
                    if (this.getExpanded()) {
                        this.collapse();
                    } else {
                        this.expand();
                    }
                } else {
                    var list = this.createPopupList();
                    navList._openPopover(this, list);
                }
            },

            _renderIcon: function(r) {
                var i = this.getIcon(),
                    g = IconPool.getIconInfo(i);
                if (i) {
                    r.openStart('span');
                    r.class("sapUiIcon");
                    r.class("sapTntNavLIGroupIcon");
                    r.class("XsapUiIcon");
                    r.attr("aria-hidden", true);
                    if (g && !g.suppressMirroring) {
                        r.class("sapUiIconMirrorInRTL");
                    }
                    if (g) {
                        r.attr("data-sap-ui-icon-content", g.content);
                        r.style("font-family", "'" + g.fontFamily + "'");
                    }
                    r.openEnd();
                    r.close('span');
                } else {
                    r.openStart('span');
                    r.class('sapUiIcon');
                    r.class('sapTntNavLIGroupIcon');
                    r.attr('aria-hidden', true);
                    r.openEnd();
                    r.close('span');
                }
            },

            /**
             * Renders the group item.
             * @private
             */
            renderGroupItem: function(rm, control, index, length) {
                rm.openStart('div').style("overflow", "hidden").class("XsapTntNavLIItemDiv").openEnd();
                rm.openStart("div").class("sapTntNavLIItem").class("sapTntNavLIGroup").class("XsapTntNavLIGroup").class("XsapTntNavLIItem");

                if (!this.getEnabled()) {
                    rm.class("sapTntNavLIItemDisabled");
                } else if (control.getExpanded()) {
                    //rm.text(' tabindex="-1"');
                    rm.attr('tabindex', "-1");
                }

                if (control.getExpanded()) {
                    var text = this.getText();
                    var sTooltip = this.getTooltip_AsString() || text;
                    if (sTooltip) {
                        rm.attr("title", sTooltip);
                    }
                    rm.attr("aria-label", text);
                }

                //rm.writeClasses();

                if (control.getExpanded()) {
                    var expandIconControl = this._getExpandIconControl();
                    expandIconControl.setVisible(this.getItems().length > 0 && this.getHasExpander());
                    expandIconControl.setSrc(this.getExpanded() ? NavigationListItem.collapseIcon : NavigationListItem.expandIcon);
                    expandIconControl.setTooltip(this._getExpandIconTooltip(!this.getExpanded()));
                    rm.openEnd();
                    this._renderIcon(rm);
                    this._renderText(rm);
                    rm.renderControl(expandIconControl);
                }else{
                    rm.openEnd();
                }

                rm.close("div");
                rm.close("div");
            }

        });

        return XNavigationListItem;

    });