// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Control", "sap/ui/core/Icon"],
	function(jQuery, Control, Icon) {
		"use strict";
		return Control.extend('ZHBC_001A.controls.CustomerCarouselItem', {
			metadata: {
				properties: {
					title: {
						type: "string"
					},
					time: {
						type: "string"
					},
					level: {
						type: "string"
					}
				},
				events: {
					"click": {}, // this Button has also a "click" event, in addition to "press" of the normal Button
					"hover": {},
					"mouseleave": {},
					"clickViewMore": {}
				}
			},

			init: function() {

			},
			
			onAfterRendering: function(oEvent) {
				var that = this;
				var oviewMore = this.$().find(".viewmore");
				var $viewMore = $(oviewMore);
				$viewMore.click(function(){
					that.fireClickViewMore(oEvent);
				});
			},

			onclick: function(oEvent) {
				this.fireClick(oEvent);
				oEvent.preventDefault();
			},

			renderer: {
				render: function(oRm, oControl) {
					var oIcon = new Icon({
						src: "sap-icon://feeder-arrow"
					});
					oRm.write("<li  ");
					oRm.writeControlData(oControl);
					oRm.write(">");
					oRm.write("<div class='title'>");
					oRm.write("<span class='level levelA'>重要</span>");
					oRm.write(oControl.getTitle());
					oRm.write("</div>");
					oRm.write("<div class='viewmore'>");
					oRm.write("<span>查看更多</span>");
					oRm.write("<span style='margin-left: 5px'>");
					oRm.renderControl(oIcon);
					oRm.write("</span>");
					oRm.write("</div>");
					oRm.write("</li>");
				}
			}

		});

	});