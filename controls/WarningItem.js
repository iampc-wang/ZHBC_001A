// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Control", "sap/ui/core/Icon"],
	function(jQuery, Control, Icon) {
		"use strict";
		return Control.extend('ZHBC_001A.controls.WarningItem', {
			metadata: {
				properties: {
					title: {
						type: "string"
					},
					time: {
						type: "string"
					},
					type: {
						type: "string"
					},
					number: {
						type: "string"
					}

				},
				events: {
					"click": {}, // this Button has also a "click" event, in addition to "press" of the normal Button
					"hover": {},
					"mouseleave": {}
				}
			},

			init: function() {

			},

			onclick: function(oEvent) {
				this.fireClick(oEvent);
				oEvent.preventDefault();
			},

			onmouseover: function(evt) {
				this.fireHover(evt);
			},

			onmouseleave: function(evt) {
				this.fireMouseleave(evt);
			},

			/*fireSelect: function(oEvent){
				oEvent.preventDefault();
				var oSource = oEvent.getSource();
				console.log(oSource)
			},*/

			renderer: {
				render: function(oRm, oControl) {
					var sItemBgClass = "";
					var sIconColor = "";
					var sBgClass = "";
					var sDes = "";
					var sFontClass = "";
					var sIconName = "";

					if (oControl.getType() === "A") {
						sItemBgClass = "initpage-warningitem-left-item-red";
					} else if (oControl.getType() === "B") {
						sItemBgClass = "initpage-warningitem-left-item-orange";
					} else if (oControl.getType() === "C") {
						sItemBgClass = "initpage-warningitem-left-item-green";
					}
					oRm.write('<div class="initpage-warningitem-left-item ' + sItemBgClass + '"');
					oRm.writeControlData(oControl);
					oRm.write(">");

					if (oControl.getType() === "A") {
						oRm.write('<div class="initpage-warningitem-left-top-red">');
					} else if (oControl.getType() === "B") {
						oRm.write('<div class="initpage-warningitem-left-top-orange">');
					} else if (oControl.getType() === "C") {
						oRm.write('<div class="initpage-warningitem-left-top-green">');
					}
					oRm.write(oControl.getTitle());
					oRm.write('</div>');

					if (oControl.getType() === "A") {
						sIconColor = "#EE5C42";
						sIconName = "";
					} else if (oControl.getType() === "B") {
						sIconColor = "orange";
						sIconName = "";
					} else if (oControl.getType() === "C") {
						sIconColor = "green";
						sIconName = "";
					}
					var oIcon = new Icon({
						src: "sap-icon://customfont/syyj",
						color: sIconColor,
						size: '3rem'
					});
					var sIconStyle = "";
					// <span class="icon-ic_21"><span class="path1"></span><span class="path2"></span></span>
					oRm.write("<div style='margin-top:30px;display:flex;justify-content:space-between;align-items:center'>");
					if (oControl.getType() === "A") {
						oRm.write('<div class="initpage-warningitem-left-title-red">');
						// oRm.renderControl(oIcon);
						sIconStyle = "icon-red-style";
					} else if (oControl.getType() === "B") {
						oRm.write('<div class="initpage-warningitem-left-title-orange">');
						sIconStyle = "icon-orange-style";
					} else if (oControl.getType() === "C") {
						oRm.write('<div class="initpage-warningitem-left-title-green">');
						sIconStyle = "icon-green-style";

					}
					oRm.write("<span class='icon-ic-21'>");
					oRm.write("<span class='path1 " + sIconStyle + "'></span><span class='path2 " + sIconStyle + "'></span>");
					oRm.write("</span>");
					oRm.write("<span class='initpage-warningitem-left-font' >" + "待处理" + "</span>");
					oRm.write('</div>');

					if (oControl.getType() === "A") {
						// sBgClass = "initpage-warningitem-right-tag-A-bg";
						sFontClass = "initpage-warningitem-right-tag-A";
						sDes = oControl.getNumber();
					} else if (oControl.getType() === "B") {
						// sBgClass = "initpage-warningitem-right-tag-B-bg";
						sFontClass = "initpage-warningitem-right-tag-B";
						sDes = oControl.getNumber();
					} else if (oControl.getType() === "C") {
						// sBgClass = "initpage-warningitem-right-tag-C-bg";
						sFontClass = "initpage-warningitem-right-tag-C";
						sDes = oControl.getNumber();
					}

					oRm.write('<div class="initpage-warningitem-right-tag ' + sBgClass + '">');
					oRm.write('<span class="' + sFontClass + '">' + sDes + '</span>');
					oRm.write('<span class="initpage-warningitem-right-tag-last">' + "条" + '</span>');
					oRm.write('</div>');

					oRm.write("</div>");
					// oRm.write('<div class="initpage-warningitem-right-tag">');

					// oRm.write('<div class="initpage-warningitem-right-left-tag">');
					// oRm.write('<span class="' + sFontClass + '">' + sDes + '</span>');
					// oRm.write('</div>');

					// oRm.write('<div class="initpage-warningitem-right-right-tag">');
					// oRm.write('<span class="initpage-warningitem-right-tag-last">' + "条" + '</span>');
					// oRm.write('</div>');

					oRm.write('</div>');
				}
			}
		});

	});