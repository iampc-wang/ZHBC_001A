// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Item",
		'sap/ui/core/Icon', 'sap/tnt/NavigationList', 'sap/ui/ux3/NavigationBar',

	],
	function(q, Item, Icon, NavigationList, NavigationBar) {
		"use strict";

		var XNavigationBar = NavigationBar.extend("ZHBC_001A.controls.XNavigationBar", /** @lends sap.tnt.NavigationBar.prototype */ {
			metadata: {
				defaultAggregation: "items",
				aggregations: {
					items: {
						type: "ZHBC_001A.controls.XNavigationItem",
						multiple: true,
						singularName: "item"
					}
				}
			},

			renderer: function(r, c, index, length) {
				var i = c.getId();
				r.addClass("sapUiUx3NavBar").addClass("sapUiUx3NavBarUpperCaseText");
				if (c.getToplevelVariant()) {
					r.addClass("sapUiUx3NavBarToplevel");
				}
				r.write("<nav");
				r.writeControlData(c);
				r.writeClasses();
				r.write("role='navigation'>");
				r.write("<ul id='" + i + "-list' role='menubar' class='sapUiUx3NavBarList'");
				r.addStyle("white-space", "nowrap");
				r.writeStyles();
				r.write(">");

				var aItems = c.getItems();
				var n = false;
				if (!aItems || aItems.length === 0) {
					aItems = c.getAssociatedItems();
					n = true;
				}
				var aItemsLength = aItems.length;
				r.write("<li");
				r.addStyle("display", "inline-block");
				r.writeStyles();
				r.write(">");
				r.write("<a id='" + c.getId() + "-dummyItem' class='sapUiUx3NavBarDummyItem sapUiUx3NavBarItem'>&nbsp;</a></li>");
				var s = c.getSelectedItem();
				for (var j = 0; j < aItemsLength; j++) {
					var b = n ? sap.ui.getCore().byId(aItems[j]) : aItems[j];
					if (b.getVisible()) {
						r.renderControl(b)
							/*var d = b.getId();
							var f = d == s;
							r.write("<li");
							r.addStyle("display", "inline-block");
							r.writeStyles();
							if (f) {
								r.write(" class='sapUiUx3NavBarItemSel'");
							}
							r.write("><a ");
							r.writeElementData(b);
							r.writeAttributeEscaped("href", b.getHref() || '#');
							r.write(" aria-setsize='" + aItemsLength + "' aria-posinset='" + (j + 1) + "' role='menuitemradio' class='sapUiUx3NavBarItem'");
							if (f) {
								r.write(" tabindex='0'");
							}
							r.write(" aria-checked='" + (f ? "true" : "false") + "'");
							var t = b.getTooltip_AsString();
							if (t) {
								r.write(" title='" + t + "'");
							}
							r.write(">");
							r.write(b.getText());
							r.write("</a><button onclick='" + b.onremove + "()'>X</button></li>");*/
					}
				}
				var g;
				if (c._bRtl) {
					g = "right:" + c._iLastArrowPos;
				} else {
					g = "left:" + c._iLastArrowPos;
				}
				r.write("<span id='" + c.getId() + "-arrow' style='" + g + "px;");
				r.write("' class='sapUiUx3NavBarArrow'></span>");

				r.write("</ul>");
				r.write("<a id='" + i + "-ofb' role='presentation' class='sapUiUx3NavBarBack' href='#'></a>");
				r.write("<a id='" + i + "-off' role='presentation' class='sapUiUx3NavBarForward' href='#'></a>");
				r.write("<a id='" + i + "-ofl' role='presentation' class='sapUiUx3NavBarOverflowBtn' href='#'>");
				r.writeIcon("sap-icon://overflow", [], {
					id: i + "-oflt"
				});
				r.write("</a>");
				r.write("</nav>");
			}
		});
		XNavigationBar.SCROLL_STEP = 250;
		XNavigationBar._getArrowTargetPos = function(t, a, r) {
			var i = q(document.getElementById(t));
			if (i.length > 0) {
				var w = i.outerWidth();
				var g = Math.round(i[0].offsetLeft + (w / 2) - (a / 2));
				if (!r) {
					return g;
				} else {
					return i.parent().parent().innerWidth() - g - a;
				}
			} else {
				return -100;
			}
		};
		XNavigationBar.prototype._getOverflowMenu1 = function() {
			var m = this.getAggregation("overflowMenu");
			if (!m || this._menuInvalid) {
				if (m) {
					m.destroyAggregation("items", true);
				} else {
					m = new sap.ui.commons.Menu();
				}
				var a = this._getCurrentItems();
				var t = this;
				var s = this.getSelectedItem();
				for (var i = 0; i < a.length; ++i) {
					var n = a[i];
					var o = new sap.ui.core.Popup(n.getId() + "-overflowItem", {
						text: n.getText(),
						visible: n.getVisible(),
						icon: s == n.getId() ? "sap-icon://accept" : null,
						select: (function(n) {
							return function(g) {
								t._handleActivation({
									target: {
										id: n.getId()
									},
									preventDefault: function() {}
								});
							};
						})(n)
					});
					m.addAggregation("items", o, true);
				}
				this.setAggregation("overflowMenu", m, true);
				this._menuInvalid = false;
			}
			return m;
		};

		XNavigationBar.prototype._handleActivation = function(o) {
			var f = XNavigationBar;
			var t = o.target.id;
			if (t) {
				var i = this.getId();
				o.preventDefault();
				if (t == i + "-ofb") {
					this._scroll(-f.SCROLL_STEP, 500);
				} else if (t == i + "-off") {
					this._scroll(f.SCROLL_STEP, 500);
				} else if (t == i + "-oflt" || t == i + "-ofl") {
					this._showOverflowMenu();
				} else {
					var a = sap.ui.getCore().byId(t);
					//sap.m.Token
					if (a && (t != this.getSelectedItem()) && ((sap.ui.getCore().byId(t) instanceof sap.ui.ux3.NavigationItem)) || (sap.ui.getCore().byId(t) instanceof sap.m.Token)) {
						if (this.fireSelect({
								item: a,
								itemId: t
							})) {
							this.setAssociation("selectedItem", a, true);
							this._updateSelection(t);
						}
					}
				}
			}
		};

		XNavigationBar.prototype._updateSelection = function(i) {
			var f = XNavigationBar;
			this._menuInvalid = true;
			var $ = q(document.getElementById(i));
			$.attr("tabindex", "0").attr("aria-checked", "true");
			$.nextAll().removeClass("sapMTokenSelected");
			$.prevAll().removeClass("sapMTokenSelected");
			$.addClass("sapMTokenSelected");
			$.parent().addClass("sapUiUx3NavBarItemSel");
			$.parent().parent().children().each(function() {
				var a = this.firstChild;
				if (a && (a.id != i) && (a.className.indexOf("Dummy") == -1)) {
					q(a).attr("tabindex", "-1");
					q(a).parent().removeClass("sapUiUx3NavBarItemSel");
					q(a).removeClass("sapMTokenSelected");
					q(a).attr("aria-checked", "false");
				}
			});
			//var s = $.parent().index();
			var s = $.index();
			if (s > 0) {
				s--;
			}
			this._oItemNavigation.setSelectedIndex(s);
			var g = this.$("arrow");
			var h = g.outerWidth();
			var t = f._getArrowTargetPos(i, h, this._bRtl);
			g.stop();
			var j = this._bRtl ? {
				right: t + "px"
			} : {
				left: t + "px"
			};
			g.animate(j, 500, "linear");
			var k = this;
			window.setTimeout(function() {
				t = f._getArrowTargetPos(i, h, k._bRtl);
				g.stop();
				var a = k._bRtl ? {
					right: t + "px"
				} : {
					left: t + "px"
				};
				g.animate(a, 200, "linear", function() {
					var m = i ? window.document.getElementById(i) : null;
					k._scrollItemIntoView(m);
				});
			}, 300);
		};

		XNavigationBar.prototype._scrollItemIntoView = function(i) {
			if (!i) {
				return;
			}
			var a = q(i);
			var u = a.parent();
			var t;
			var r = sap.ui.getCore().getConfiguration().getRTL();
			var g = a.index() - 1;
			if (g == 0) {
				t = r ? (u[0].scrollWidth - u.innerWidth() + 20) : 0;
			} else if (g == a.siblings().length - 2) {
				t = r ? 0 : (u[0].scrollWidth - u.innerWidth() + 20);
			} else {
				var h = a.position().left;
				var j = r ? u.scrollLeftRTL() : u.scrollLeft();
				if (h < 0) {
					t = j + h;
				} else {
					var k = u.innerWidth() - (h + a.outerWidth(true));
					if (k < 0) {
						t = j - k;
						t = Math.min(t, j + h);
					}
				}
			}
			if (t !== undefined) {
				if (r) {
					t = sap.ui.Device(t, u.get(0));
				}
				u.stop(true, true).animate({
					scrollLeft: t
				});
			}
		};

		return XNavigationBar;

	});