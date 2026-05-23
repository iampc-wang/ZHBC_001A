sap.ui.define(
	[
		"sap/ui/core/mvc/Controller",
		"sap/ui/core/routing/History",
		"ZHBC_001A/util/Constants",
		"sap/m/MessageBox",
		"ZHBC_001A/controller/messages"
	],
	function (Controller, History, CONSTANTS, MessageBox, messages) {
		"use strict";

		return Controller.extend(
			"ZHBC_001A.controller.BaseController",

			{
				_resourceRoot: "ZHBC_001A",
				_fragmentPrefix: "ZHBC_001A.fragment",
				
				/**
				 * Convenience method for accessing the event bus.
				 * @public
				 * @returns {sap.ui.core.EventBus} the event bus for this component
				 */
				getEventBus: function () {
					return this.getOwnerComponent().getEventBus();
				},

				/**
				 * Convenience method for accessing the router.
				 * @public
				 * @returns {sap.ui.core.routing.Router} the router for this component
				 */
				getRouter: function () {
					return sap.ui.core.UIComponent.getRouterFor(this);
				},

				/**
				 * get root path of the app
				 * @public
				 * @return {string} the root path of the app
				 */
				getRootPath: function () {
					return jQuery.sap.getModulePath(this._resourceRoot);
				},

				/**
				 * Convenience method for getting the view model by name.
				 * @public
				 * @param {string} [sName] the model name
				 * @returns {sap.ui.model.Model} the model instance
				 */
				getModel: function (sName) {
					var oModel = this.getView().getModel(sName);
					if (!oModel) {
						oModel = this.getOwnerComponent().getModel(sName);
					}
					return oModel;
				},


				/**
				 * Convenience method for setting the view model.
				 * @public
				 * @param {sap.ui.model.Model} oModel the model instance
				 * @param {string} sName the model name
				 * @returns {sap.ui.mvc.View} the view instance
				 */
				setModel: function (oModel, sName) {
					return this.getView().setModel(oModel, sName);
				},

				/**
				 * Getter for the resource bundle.
				 * @public
				 * @returns {sap.ui.model.resource.ResourceModel} the resourceModel of the component
				 */
				getResourceBundle: function () {
					var oObject = this.getOwnerComponent() ? this.getOwnerComponent() : sap.ui.getCore();
					return oObject.getModel("i18n").getResourceBundle();
				},

				/**
				 * Getter for the central App-Controller of this Application.
				 *
				 * @public
				 * @returns {i2d.eam.pmnotification.create.controller.App} the appController
				 */
				getAppController: function () {
					return this.getOwnerComponent().oRootView.getController();
				},

				/**
				 * Getter for the central Utility for OData-Handling.
				 *
				 * @public
				 * @returns {i2d.eam.pmnotification.create.util.Notifications} the OData-Helper
				 */
				getODataHelper: function () {
					return this.getAppController().getODataHelper();
				},

				/**
				 * Getter for the central Utility Instance (launch Popovers etc.).
				 *
				 * @public
				 * @returns {i2d.eam.pmnotification.create.util.Util} the Utility-instance
				 */
				getUtil: function () {
					return this.getAppController().getUtil();
				},

				/**
				 * Getter for the Message Popover (displays messages from "central" message model).
				 *
				 * @public
				 * @returns {sap.m.MessagePopover} MessagePopover-Object
				 */
				getMessagePopover: function () {
					return this.getAppController().getMessagePopover();
				},

				/**
				 * Getter for retrieval of the Object via Binding context of the current view.
				 *
				 * @public
				 * @returns {} Current Object
				 */
				getObject: function () {
					return this.getView().getBindingContext() ? this.getView().getBindingContext().getObject() : null;
				},

				/**
				 * Navigates back in the browser history, if the entry was created by this app.
				 * If not, it navigates to a route passed to this function.
				 *
				 * @public
				 * @param {string} [sRoute] the name of the route if there is no history entry
				 * @param {object} [mData] the parameters of the route, if the route does not need parameters, it may be omitted.
				 * @param {boolean} [bReplace] defines if the hash should be replaced (no browser history entry) or set (browser history entry)
				 *
				 */
				navBack: function (sRoute, mData, bReplace) {
					var oHistory = History.getInstance();
					var sPreviousHash = oHistory.getPreviousHash();
					var oCrossAppNavigator = sap.ushell && sap.ushell.Container && sap.ushell.Container.getService("CrossApplicationNavigation");
					if (typeof (sPreviousHash) !== "undefined") {
						// The history contains a previous entry
						history.go(-1);
					} else {
						if ((sRoute === "" || typeof (sRoute) === "undefined") && oCrossAppNavigator) {
							// Navigate back to FLP home
							oCrossAppNavigator.toExternal({
								target: {
									shellHash: "#"
								}
							});
						} else {
							// Otherwise we go backwards with a forward history
							if (typeof (bReplace) === "undefined") {
								bReplace = true;
							}
							this.navTo(sRoute, mData, bReplace);
						}
					}
				},

				/**
				 * Navigates to a route passed to this function.
				 *
				 * @public
				 * @param {string} sRoute the name of the route if there is no history entry
				 * @param {object} mData the parameters of the route
				 * @param {boolean} bReplace defines if the hash should be replaced (no browser history entry) or set (browser history entry)
				 */
				navTo: function (sRoute, mData, bReplace) {

					if (typeof bReplace === "undefined") {
						bReplace = false;
					}
					this.getRouter().navTo(sRoute, mData, bReplace);
				},



				/**
				 * Retrieves an property of an object given as string:
				 * e.g. var sPos = this.objectByString(oEventSpotChanged, "mParameters.data.Data.Merge.N[0].E[0].P"); // sPos = oEventSpotChanged.mParameters.data.Data.Merge.N[0].E[0].P
				 *
				 * @param {object} [o] the object
				 * @param {string} [s] the property to retrieve
				 * @return {object} the property if found
				 * @public
				 */
				objectByString: function (o, s) {
					s = s.replace(/\[(\w+)\]/g, '.$1'); // convert indexes to properties
					s = s.replace(/^\./, ''); // strip a leading dot
					var a = s.split('.');
					for (var i = 0, n = a.length; i < n; ++i) {
						var k = a[i];
						if (k in o) {
							o = o[k];
						} else {
							return null;
						}
					}
					return o;
				},



				/**
				 * open the fragment whitch the path is sFragmentName in the app
				 * @param {string} sName the path of the fragment in the app
				 * @public 
				 */
				getShowFragment: function (sName, sPrefix) {

					if (!sPrefix) {
						sPrefix = this._fragmentPrefix;
					}
					var sFragmentName = sPrefix + sName;
					if (!this[sFragmentName]) {
						this[sFragmentName] = sap.ui.xmlfragment(this.getView().getId(), sFragmentName, this);
						jQuery.sap.syncStyleClass("sapUiSizeCompact", this.getView(), this[sFragmentName]);
						this.getView().addDependent(this[sFragmentName]);
					}
					return this[sFragmentName];

				},

				/**
				 * open the fragment whitch the path is sFragmentName in the app
				 * @param {string} sFragmentName the path of the fragment in the app
				 * @public 
				 */
				showFragment: function (sFragmentName, sPrefix) {

					this.getShowFragment(sFragmentName, sPrefix).open();
				},

				/**
				 * close the frament witch the path is sFragmentName in the app 关闭指定名称Fragment
				 * @param {string} sName the path of the fragment in the app
				 * @public
				 */
				closeFragment: function (sFragmentName, sPrefix) {
					this.getShowFragment(sFragmentName, sPrefix).close();
				},

				/**
				 * get i18n value by key  根据key获取i18n的值
				 * @param {string} sKey the key in the i18n file
				 * @return {string} the value match the key in i18n
				 * @public
				 */
				geti18nText: function (sKey) {
					return this.getResourceBundle().getText(sKey);
				},


				reload: function () {
					window.location.reload();
				},

				_listToTreeMenu: function (aMenuList) {
					var aArray = [];
					var obj = {};
					var map = {};
					var aDelete = [];
					aMenuList.forEach(function (item) {
						//	item.Zclass = item.Zclass ? parseInt(item.Zclass) : 0;
						item.level = item.Zlevel;
						item.title = item.ZmenuName;
						item.key = item.Zmenu;
						item.expanded = false;
						item.url = item.Zurl;
						item.icon = item.Icon;
						obj[item.Zmenu] = item;

						map[item.Zmenu] = item;
					});
					/*5e9169f3dd8d4852853b03cb174b9d2a*/
					for (var i in obj) {
						delete obj[i].__metadata;

						if (obj[obj[i].ZmenuP]) {
							if (!obj[obj[i].ZmenuP].subs) {
								obj[obj[i].ZmenuP].subs = [];
							}
							obj[obj[i].ZmenuP].subs.push(obj[i]);
							aDelete.push(i);
						}
					}
					for (var i = 0, len = aDelete.length; i < len; i++) {
						delete obj[aDelete[i]];
					}

					for (var i in obj) {
						aArray.push(obj[i]);
					}
					//	console.log(aArray)
					this._sort(aArray);
					return {
						aTree: aArray,
						oMap: map
					};
				},


				_listToTree: function (aOldArr) {
					var aArray = [];
					var obj = {};
					var map = {};
					var aDelete = [];
					aOldArr.forEach(function (item) {
						//	item.Zclass = item.Zclass ? parseInt(item.Zclass) : 0;
						obj[item.id] = item;

						map[item.id] = item;
					});
					/*5e9169f3dd8d4852853b03cb174b9d2a*/
					for (var i in obj) {
						delete obj[i].__metadata;
						/*if(obj[i].squarename !== ""){
							obj[i].name = obj[i].squarename;
						}*/
						if (obj[obj[i].parentid]) {
							if (!obj[obj[i].parentid].nodes) {
								obj[obj[i].parentid].nodes = [];
							}
							obj[obj[i].parentid].nodes.push(obj[i]);
							aDelete.push(i);
						}

					}

					for (var i = 0, len = aDelete.length; i < len; i++) {
						delete obj[aDelete[i]];
					}

					for (var i in obj) {
						aArray.push(obj[i]);
					}
					this._sort(aArray);
					//console.log(aArray)
					return {
						aTree: aArray,
						aOldArray: aOldArr,
						oMap: map
					};

				},

				assembleTree: function (nodes, parent) {
					for (var i = 0; i < nodes.length; i++) {

						nodes[i].path = parent ? parent + "/subs/" + i : i + "";
						if (nodes[i].subs && nodes[i].subs.length > 0) {
							this.assembleTree(nodes[i].subs, nodes[i].path);
						}
					}
				},

				upSort: function (sort) { //指定某个属性的排序
					return function (a, b) {
						return a[sort] - b[sort];
					};
				},
				_sort: function (aArray) {
					for (var i = 0; i < aArray.length; i++) {
						if (aArray[i].subs) {
							this._sort(aArray[i].subs);
						}
					}
					aArray.sort(this.upSort("Zsort"));
				},

				/**
				 * clone a new object
				 *
				 * @param {object} [o] the object
				 * @return {object} a new object
				 * @public
				 */
				clone: function (obj) {
					var that = this;
					var o;
					if (typeof obj === "object") {
						if (obj === null) {
							o = null;
						} else {
							if (obj instanceof Array) {
								o = [];
								for (var i = 0, len = obj.length; i < len; i++) {
									o.push(that.clone(obj[i]));
								}
							} else if (obj instanceof Date) {
								o = new Date(obj.valueOf());
							} else {
								o = {};
								for (var k in obj) {
									o[k] = that.clone(obj[k]);
								}
							}
						}
					} else {
						o = obj;
					}
					return o;
				},


				/**
				 * 展示busyDialog
				 * 
				 */
				showBusyDialog: function () {
					sap.ui.core.BusyIndicator.show(0);
				},

				/**
				 * 关闭busyDialog
				 * 
				 */
				closeBusyDialog: function () {
					sap.ui.core.BusyIndicator.hide();
				},

				/**
				 * 读数据（read）
				 * 
				 * @param {object} [obj] 配置
				 * e.g. this.readRemoteData({modelName: "COM_MODEL", url: "/ZWCBC_I_SELECT", filters:[new Filter('bukrs', FilterOperator.EQ, '8080')], $expand: "HeaderToE,HeaderToB"})
				 * @return {promise}
				 */
				readRemoteData: function (obj) {
					var that = this;
					var sModelName = obj.modelName;
					var oRemoteModel = sModelName ? this.getModel(sModelName) : this.getModel();
					var oMyDeferred = jQuery.Deferred();
					var oParam = {
						success: function (oData) {
							that.closeBusyDialog();
							oMyDeferred.resolve(oData);
						},
						error: function (oErr) {
							that.closeBusyDialog();
							oMyDeferred.reject(oErr);
						}
					};
					if (obj.filters) {
						oParam.filters = obj.filters;
					}
					if (obj.$expand) {
						oParam.urlParameters = {
							$expand: obj.$expand
						};
					}
					this.showBusyDialog();
					oRemoteModel.read(obj.url, oParam);
					return oMyDeferred.promise();
				},

				/**
			   * Call Function
			   * 
			   */
				callRemoteFunction: function (obj) {
					var that = this;
					var sModelName = obj.modelName;
					var oRemoteModel = sModelName ? this.getModel(sModelName) : this.getModel();
					var oMyDeferred = jQuery.Deferred();
					var oParam = {
						success: function (oData) {
							// that.closeBusyDialog();
							oMyDeferred.resolve(oData);
						},
						error: function (oErr) {
							// that.closeBusyDialog();
							oMyDeferred.reject(oErr);
						}
					};
					if (obj.filters) {
						oParam.filters = obj.filters;
					}
					if (obj.$expand) {
						oParam.urlParameters = {
							$expand: obj.$expand
						};
					}
					// this.showBusyDialog();
					oRemoteModel.callFunction(obj.url, oParam);
					return oMyDeferred.promise();
				}

			}
		);
	}
);