sap.ui.define([
	"ZHBC_001A/controller/BaseController"
], function(Controller) {
	"use strict";
	return Controller.extend("ZRE_009.controller.App", {
		_oMessagePopover: null,
		onInit: function() {

			// Create Message Popover for Error Handling => new Message Handling Concept
			this._oMessagePopover = new sap.m.MessagePopover({
				items: {
					path: "message>/",
					template: new sap.m.MessagePopoverItem({
						description: "{message>description}",
						type: "{message>type}",
						title: "{message>message}"
					})
				}
			});
			this._oMessagePopover.setModel(sap.ui.getCore().getMessageManager().getMessageModel(), "message");
			this.getOwnerComponent().setModel(sap.ui.getCore().getMessageManager().getMessageModel(), "message");

		},
		/**
		 * Getter for the Message-Popover.
		 * @public
		 * @returns {sap.m.MessagePopover} Popover-Object
		 */
		getMessagePopover: function() {
			return this._oMessagePopover;
		}
	});
});