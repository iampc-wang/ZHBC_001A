// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Item",
		'sap/ui/core/Icon', 'sap/tnt/NavigationList', 'sap/ui/core/Renderer', 'sap/ui/core/IconPool', 'sap/ui/ux3/NavigationItem',
		'sap/m/Token'
	],
	function(jQuery, Item, Icon, NavigationList, Renderer, IconPool, NavigationItem, Token) {
		"use strict";
		return Token.extend('ZHBC_001A.controls.XNavigationItem', {
			metadata: {},

			init: function() {
				Token.prototype.init.apply(this, arguments);
				// setting to decline icon, as a default is system-cancel
				var deleteIcon = this.getAggregation("deleteIcon");
				deleteIcon.setProperty('src', 'sap-icon://decline');
			},

			_tokenIconPress: function(oEvent) {
				this.fireDelete({
					token: this
				});

				oEvent.preventDefault();
			},
			
			/*fireSelect: function(oEvent){
				oEvent.preventDefault();
				var oSource = oEvent.getSource();
				console.log(oSource)
			},*/

			renderer: 'ZHBC_001A.controls.TokenRenderer'
		});
		/*var XNavigationItem = Token.extend("ZHBC_001A.controls.XNavigationItem",  {
			metadata: {
				events: {
					remove: {}
				},
				properties: {
					icon: {
						type: "sap.ui.core.Icon"
					}
				},
			},
			
			setIcon: function(value){
				this.setProperty("icon", value, true);
				return true;
			},
			
			onremove: function(event){
				this.fireRemove(event);
			},
			
			renderer: 'sap.m.TokenRenderer'
			
		});
		return XNavigationItem;*/
		
		
	});