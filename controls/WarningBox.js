// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Control", "sap/ui/core/Icon"],
	function(jQuery, Control, Icon) {
		"use strict";
		return Control.extend('ZHBC_001A.controls.WarningBox', {
			metadata: {
				properties: {
					title: {
						type: "string"
					},
					height: {
						type: "string"
					},
					type: {
						type: "string"
					}
				},
				events: {
					"click": {}, // this Button has also a "click" event, in addition to "press" of the normal Button
					"hover": {},
					"mouseleave": {}
				},
				defaultAggregation: "items",
				aggregations: {
					items: {
						type: "ZHBC_001A.controls.WarningItem",
						multiple: true,
						singularName: "item"
					}
				}
			},
			nIndex: 0,
			init: function() {

			},

			renderer: {
				render: function(oRm, oControl) {
					var aClass = oControl.aCustomStyleClasses;
					var sDiv = "<div class='justBox' ";
					oRm.write(sDiv);
					oRm.writeControlData(oControl);
					oRm.write(">");

					this.renderItems(oControl, oRm);

					oRm.write("</div>");
				},

				renderItems: function(oControl, oRm) {
					var aChildren = oControl.getItems(),
						sWrapperTag = '';
					for (var i = 0; i < aChildren.length; i++) {
						this.renderItem(aChildren[i], "div", oRm);
						oControl.addAggregation("items", aChildren[i], true);
					}
				},

				renderItem: function(oItem, sWrapperTag, oRm) {
					oRm.renderControl(oItem);
				}
			}

		});

	});