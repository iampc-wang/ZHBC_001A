// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Control", "sap/ui/core/Icon"],
	function(jQuery, Control, Icon) {
		"use strict";
		return Control.extend('ZHBC_001A.controls.WorkOrderItem', {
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
					}
				},
				events: {
					"click": {}, // this Button has also a "click" event, in addition to "press" of the normal Button
					"hover": {},
					"mouseleave": {}
				},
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
					var oIcon = new Icon({
						src: "sap-icon://history"
					});
					oRm.write('<div class="initpage-workorder-left-item" ');
					oRm.writeControlData(oControl);
					oRm.write(">");
					oRm.write('<div class="initpage-workorder-left-time">');
					oRm.renderControl(oIcon);
					oRm.write("<span style='margin-left: 10px;'>" + oControl.getTime() + "</span>");
					oRm.write('</div>');
					oRm.write('<div class="initpage-workorder-left-title">' + oControl.getTitle() + '</div>');
					var sBgClass = "";
					var sDes = "";
					var sFontClass = "";
					if (oControl.getType() === "A") {
						sBgClass = "initpage-workorder-left-tag-A-bg";
						sFontClass = "initpage-workorder-left-tag-A";
						sDes = "已处理";
					} else if (oControl.getType() === "B") {
						sBgClass = "initpage-workorder-left-tag-B-bg";
						sFontClass = "initpage-workorder-left-tag-B";
						sDes = "处理中";
					} else if (oControl.getType() === "C") {
						sBgClass = "initpage-workorder-left-tag-C-bg";
						sFontClass = "initpage-workorder-left-tag-C";
						sDes = "待接单";
					}
					oRm.write('<div class="initpage-workorder-left-tag ' + sBgClass + '">');
					oRm.write('<span class="' + sFontClass + '">' + sDes + '</span>');
					oRm.write('</div>');
					oRm.write('</div>');
				}
			}
		});

	});