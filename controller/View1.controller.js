sap.ui.define(
	[
		"sap/ui/Device",
		"ZHBC_001A/controller/BaseController",
		"sap/ui/model/json/JSONModel",
		"sap/m/Popover",
		"sap/m/Button",
		"sap/m/library",
		"sap/ui/model/Filter",
		"sap/ui/model/FilterOperator",
		"ZHBC_001A/controller/messages",
		"ZHBC_001A/controls/XNavigationListItem",
		"sap/tnt/NavigationList",
		"sap/ui/core/format/DateFormat"
	],
	function (Device, Controller, JSONModel, Popover, Button, library,
		Filter, FilterOperator, messages, XNavigationListItem, NavigationList, DateFormat) {
		"use strict";

		var ButtonType = library.ButtonType,
			PlacementType = library.PlacementType;

		return Controller.extend(
			"ZHBC_001A.controller.View1",

			{
				_menuObj: {},
				oInitPage: null,
				oUrlMap: {}, //缓存iframe对应的初始url，用于刷新界面

				_commentConfig: {}, // "一键吐槽"配置信息
				_commentCategory: {}, // "一键吐槽"分类信息
				_homepageUrl: "", // 主页
				_currentComment: null,
				_defaultMenuId: "", // 缺省菜单
				_selectedMenuItem: null,

				//主体高度
				_mainHeight: 0,

				host_url: "",

				onInit: function () {
					var that = this;
					this.oStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);

					// 用户信息Model:UserInfo
					this.oGlobalUserinfo = {
						"sysName": "",
						"deptlevel": "",
						"name": "",
						"squarename": "",
						"areaId": "",
						"zxnxmlx": ""
					};
					var oUserModel = new JSONModel();
					oUserModel.setData(this.oGlobalUserinfo);
					this.getView().setModel(oUserModel, "UserInfo");

					// 主页中的logo图片
					var oImgModel = new JSONModel(
						{
							"logo": that.getRootPath() + "/photo/logo@3x.png"
						}
					);
					this.getView().setModel(oImgModel, "img");

					this.oNavContainer = new sap.m.NavContainer("pageContainer");

					// 设置默认菜单
					if (jQuery.sap.getUriParameters().get("DEFAULT_MENU")) {
						this._defaultMenuId = jQuery.sap.getUriParameters().get("DEFAULT_MENU");
					}

					this.getModel().setProperty("/NavTabList", []);
					this.getModel().setProperty("/WorkOrderList", [{
						time: "2022-09-30",
						title: "打印机安装连接支持",
						type: "A",
						link: "Dd"
					}, {
						time: "2022-09-30",
						title: "打印机安装连接支持B",
						type: "B",
						link: "Dd"
					}, {
						time: "2022-09-30",
						title: "打印机安装连接支持C",
						type: "C",
						link: "Dd"
					}]);
					// 
					this._initLocalWarningInfo();
					//主页信息
					this._getPageData();
					// 获取开发看板数据
					this._getKfkbData();

				},

				onAfterRendering: function () {

					// setTimeout(function() {
					// 	this._setWarningInfoTrigger();
					// }.bind(this), 600);

					// setTimeout(function() {
					// 	this.byId("linkId2").focus(); // 直接调用（需确保控件已渲染）
					// }.bind(this), 300);

				},

				_setWarningInfoTrigger: function () {
					//预警信息
					this._warningInfoTrigger = new sap.ui.core.IntervalTrigger(180 * 1000);
					this._warningInfoTrigger.addListener(this._getWarningInfo, this);
				},

				// 初始化本地预警信息
				_initLocalWarningInfo: function () {
					this.getModel().setProperty("/PurchasePlanWarningList", [{
						WarningTitle: "距当前日期>90天",
						WarningType: "C",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "60天<距当前日期≤90天",
						WarningType: "B",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "距当前日期≤60天",
						WarningType: "A",
						WarningNumber: "0",
						NavUrl: "Dd"
					}]);

					this.getModel().setProperty("/CalibratedUnacceptedWarningList", [{
						WarningTitle: "距当前日期≤30天",
						WarningType: "C",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "30天<距当前日期≤60天",
						WarningType: "B",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "距当前日期>60天",
						WarningType: "A",
						WarningNumber: "0",
						NavUrl: "Dd"
					}]);

					this.getModel().setProperty("/AssetAcceptanceOrderWarningList", [{
						WarningTitle: "距当前日期≤30天",
						WarningType: "C",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "30天<距当前日期≤60天",
						WarningType: "B",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "距当前日期>60天",
						WarningType: "A",
						WarningNumber: "0",
						NavUrl: "Dd"
					}]);

					this.getModel().setProperty("/ProjectAcceptanceOrderWarningList", [{
						WarningTitle: "距当前日期≤30天",
						WarningType: "C",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "30天<距当前日期≤60天",
						WarningType: "B",
						WarningNumber: "0",
						NavUrl: "Dd"
					}, {
						WarningTitle: "距当前日期>60天",
						WarningType: "A",
						WarningNumber: "0",
						NavUrl: "Dd"
					}]);
				},

				// canvas 实现 watermark
				__canvasWM: function (obj) {
					var container = document.body;
					var width = obj.width ? obj.width : "300px";
					var height = obj.height ? obj.height : "250px";
					var textAlign = obj.textAlign ? obj.textAlign : "center";
					var textBaseline = obj.textBaseline ? obj.textBaseline : "middle";
					var font = obj.font ? obj.font : "16px microsoft yahei";
					var fillStyle = obj.fillStyle ? obj.fillStyle : "100px";
					var content = obj.content ? obj.content : "请勿外传";
					var rotate = obj.rotate ? obj.rotate : "15";
					var zIndex = obj.zIndex ? obj.zIndex : 7;
					var canvas = document.createElement('canvas');

					canvas.setAttribute('width', width);
					canvas.setAttribute('height', height);
					var ctx = canvas.getContext("2d");

					ctx.textAlign = textAlign;
					ctx.textBaseline = textBaseline;
					ctx.font = font;
					ctx.fillStyle = fillStyle;
					ctx.fillStyle = "#777"; //"#333";//"#f2f5f6";
					ctx.rotate(Math.PI / 180 * rotate);
					ctx.fillText(content, parseFloat(width) / 2, parseFloat(height) / 2);

					var base64Url = canvas.toDataURL();
					var watermarkDiv = document.createElement("div");
					var sAttrStyleStr = [
						"position:absolute;",
						"top:0;",
						"left:0;",
						"width:100%;",
						"height:100%;",
						"color: #f6f6f6;",
						"z-index:" + zIndex + ";",
						"pointer-events:none;",
						"opacity: 0.1;",
						"background-repeat:repeat;",
						"background-image:url('" + base64Url + "');"
					];
					watermarkDiv.setAttribute('style',
						sAttrStyleStr.join("")
					);
					container.insertBefore(watermarkDiv, container.firstChild);

				},
				//主页数据
				_getPageData: function () {
					var that = this;
					//获取公告
					this.getModel("COM_SRV").read("/ZWCBC_I_001F", {
						success: function (oData) {
							var aNewList = [];
							for (var i = 0; i < oData.results.length; i++) {
								aNewList.push(oData.results[i]);
								//最多容纳3条
								if (aNewList.length == 3) {
									break;
								}
							}
							that.getModel().setProperty("/Announcement", aNewList);
							//获取菜单
							that._getMenu();
							//获取用户信息
							that._getUserInfo();

							that._getHostUrl();
						},
						error: function (oErr) {
							messages.showErrorAdapt(oErr);
						}
					});
				},

				_getWarningInfo: function () {
					var oPurchasePlanUrl = {
						url: "/GetPurchasePlanWarning",
						modelName: "COM_SRV"
					};
					this.callRemoteFunction(oPurchasePlanUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							this.getModel().setProperty("/PurchasePlanWarningList", oData.results);
						}
					}.bind(this)).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});

					var oAssetAcceptanceOrderUrl = {
						url: "/GetAAcceptanceOrderWarning",
						modelName: "COM_SRV"
					};
					this.callRemoteFunction(oAssetAcceptanceOrderUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							this.getModel().setProperty("/AssetAcceptanceOrderWarningList", oData.results);
						}
					}.bind(this)).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});

					var oProjectAcceptanceOrderUrl = {
						url: "/GetPAcceptanceOrderWarning",
						modelName: "COM_SRV"
					};
					this.callRemoteFunction(oProjectAcceptanceOrderUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							this.getModel().setProperty("/ProjectAcceptanceOrderWarningList", oData.results);
						}
					}.bind(this)).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});

					var oCalibratedUnacceptedUrl = {
						url: "/GetCalibratedUnaccepted",
						modelName: "COM_SRV"
					};
					this.callRemoteFunction(oCalibratedUnacceptedUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							this.getModel().setProperty("/CalibratedUnacceptedWarningList", oData.results);
						}
					}.bind(this)).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});
				},

				//获取hostUrl，用于页内跳转
				_getHostUrl: function () {
					var that = this;
					this.getModel("COM_SRV").read("/ZWCBC_I_HOSTURL", {
						success: function (oData) {
							if (oData.results && oData.results.length > 0) {
								if (oData.results[0].value) {
									that.host_url = oData.results[0].value;
								}
							}
						},
						error: function (oErr) {
							messages.showErrorAdapt(oErr);
						}
					});
				},

				//获取用户信息
				_getUserInfo: function () {
					var that = this;
					this.getModel("COM_SRV").read("/ZWCBC_I_LOGININFO", {
						success: function (oRes) {
							var sWaterString = "鹏城悦服务";
							if (oRes.results && oRes.results.length > 0) {
								localStorage.setItem("LOGIN_INFO", JSON.stringify(oRes.results[0]));
								this.Accountname = oRes.results[0].code;
								this.getModel().setProperty("/Code", oRes.results[0].accountname);
								this.getModel().setProperty("/Accountname", oRes.results[0].code);
								localStorage.setItem("AuthUser_LoginId", this.Accountname);
								var oDateFormat = DateFormat.getDateTimeInstance({
									pattern: "yyyyMMdd"
								});
								var str = oDateFormat.format(new Date());
								sWaterString = oRes.results[0].code + str;
								var aFilter = [new Filter("sapaccountname", FilterOperator.EQ, oRes.results[0].accountname)];
								this.getModel("COM_SRV").read("/ZWCBC_I_0008", {
									filters: aFilter,
									success: function (oRes8) {
										var aRes8 = oRes8.results;
										var aZauthposname = [];
										for (var i = 0; i < aRes8.length; i++) {
											aZauthposname.push(aRes8[i].zauthposname);
										}
										this.getModel().setProperty("/Zauthposname", aZauthposname.join("/"));
									}.bind(this)
								});
							} else {
								//that._formateForbidantPage(that.geti18nText("hadNoMenu"));
							}
							that.__canvasWM({
								content: sWaterString
							});

						}.bind(this),
						error: function (oErr) {
							that._formateForbidantPage(that.geti18nText("hadNoMenu"));
						}
					});
				},

				upSort: function (sort) { //指定某个属性的排序
					return function (a, b) {
						return a[sort] - b[sort];
					};
				},

				// 获取菜单
				_getMenu: function () {
					var that = this;
					this.getModel("COM_SRV").read("/menuSet", {
						success: function (oRes) {
							//绑定选择事件
							that.byId("navigationBar").attachSelect(that.onPressToken.bind(that));
							var aMenuList = oRes.results;
							if (aMenuList.length == 0) {
								//无商管功能权限，请先申请权限
								that._formateForbidantPage(that.geti18nText("hadNoMenu"));
								//messages.showError("没有获取到菜单");
								return false;
							}

							var oTree = this._listToTreeMenu(aMenuList);
							var aNavigations = oTree.aTree;
							aNavigations.sort(that.upSort("Zsort"));
							aNavigations.unshift({
								"title": "主页",
								"key": "page0",
								"Zmenu": "page0",
								"isReLoad": true,
								"initPage": true,
								"url": that._homepageUrl,
								//"icon": "sap-icon://chart-table-view",
								"icon": "sap-icon://customfont/zy",

								"level": 1
							});

							this.assembleTree(aNavigations);
							that._aMenuList = aNavigations;
							var oSideNavigation = that.byId("MenuSideNavigation");
							var oNavigationList = new NavigationList();

							//添加Contain
							if (!that.oNavContainer) {
								that.oNavContainer = new sap.m.NavContainer("pageContainer");
							}

							var oInitPage = null;
							var sInitialPage = "page0";
							for (var i = 0; i < aNavigations.length; i++) {
								var item = aNavigations[i];

								oNavigationList.addItem(that.formateSideItem(item));
								var oScrollContainer = null;
								that.insertContainer(item, oScrollContainer, sInitialPage, oInitPage);
								oScrollContainer = null;

							}
							oSideNavigation.setItem(oNavigationList);
							if (that.oInitPage) {
								that.oNavContainer.setInitialPage(that.oInitPage);
							}
							that.oInitPage = null;
							that.byId("toolPage").addMainContent(that.oNavContainer);

							that._setToggleButtonTooltip(!Device.system.desktop);

							setTimeout(function () {
								that._setContainerHeight();
							}, 2000);

							// 展开默认菜单
							if (that._defaultMenuId) {
								that._openDefaultMenu();
							}
						}.bind(this),
						error: function (oErr) {
							that._formateForbidantPage(that.geti18nText("hadNoMenu"));
						}
					});
				},

				//构造无权限界面
				_formateForbidantPage: function (sMessage) {
					//this.getView().$().parents("body").addClass("bodyCenter");
					var sForbiddenimgUrl = this.getRootPath() + "/photo/forbidden.jpg";
					var aDiv = [
						"<div><img height='150px' src='" + sForbiddenimgUrl + "' /></div>",
						"<div><div>对不起，您没有访问权限！</div><div>如需开通相应权限，请联系管理员。</div></div>"

					];
					//font-size: 18px; font-weight: bolder; color: #427ec0;
					var sDiv =
						"<div style=' height: 100%; display: flex;  line-height:2rem;   background: #fff; justify-content: center; align-items: center;'>" +
						aDiv.join("") + "</div>";
					var oScrollContainer = new sap.m.ScrollContainer(this.getView().createId("hadNoForbident"), {
						id: this.getView().createId("hadNoForbident"),
						horizontal: false,
						vertical: true,
						height: "100%"
					});
					if (!this.oNavContainer) {
						this.oNavContainer = new sap.m.NavContainer("pageContainer");
					}
					var oHtml = new sap.ui.core.HTML("iframeForbidant", {
						content: sDiv
					});
					oScrollContainer.addContent(oHtml);

					this.oNavContainer.insertPage(oScrollContainer);
					this.oNavContainer.setInitialPage(oScrollContainer);

					this.byId("toolPage").removeAllMainContents();

					this.byId("toolPage").addMainContent(this.oNavContainer);

				},

				//formate菜单列表
				formateSideItem: function (oItemData) {
					var that = this;
					this._menuObj[oItemData.key] = oItemData; //以key作为键，点击菜单时容易找到
					var oNavigationListItemSub = new XNavigationListItem(this.getView().createId(oItemData.key + "Item"), {
						text: oItemData.title,
						icon: oItemData.icon,
						key: oItemData.key,
						expanded: oItemData.expanded
					});
					//	oNavigationListItemSub.addStyleClass("listItem" + oItemData.level);
					if (oItemData.subs && oItemData.subs.length > 0) {
						oItemData.subs.forEach(function (oItem) {
							oNavigationListItemSub.addItem(that.formateSideItem(oItem));
						});
					}
					return oNavigationListItemSub;
				},

				//插入container
				insertContainer: function (item1, oScrollContainer, sInitialPage, oInitPage) {
					var that = this;
					if (item1 && item1.subs && item1.subs.length) {
						item1.subs.forEach(function (oItem) {
							that.insertContainer(oItem, oScrollContainer, sInitialPage, oInitPage);
						});
					} else {
						that.formateContainer(item1, oScrollContainer, sInitialPage, oInitPage);
					}
				},

				//组装container iframe
				formateContainer: function (item1, oScrollContainer, sInitialPage, oInitPage) {
					var that = this;
					//var sCurrentUrlString = window.location.href;
					var sNewUrl = "";

					//全部转成大写之后然后匹配位置
					//var sCurrentUrlStringTmp = sCurrentUrlString.toUpperCase();
					//替换调YMAIN之后的字符串
					//sCurrentUrlString = sCurrentUrlString.slice(0, sCurrentUrlStringTmp.indexOf("ZHBC_001A") - 1);
					var sLocalUrl = item1.url;

					var sTmp = "";
					//bi 需要加上level code
					if (item1.Mentp == "4") {
						sTmp = "level_erp=200&code_erp=8138&random=";
					}
					//fiori
					else if (item1.Mentp == "1") {
						sTmp = "random=";
					}
					//其他类型是外围系统
					if (sLocalUrl && sLocalUrl != "" && sTmp != "") {
						if (sLocalUrl.indexOf("?") == -1) {
							sLocalUrl += "?" + sTmp + Math.random();
						} else {

							if (sLocalUrl.indexOf("#") !== -1) {
								//有可能#位于？前边
								if (sLocalUrl.indexOf("#") < sLocalUrl.indexOf("?")) {
									sLocalUrl = sLocalUrl + "&" + sTmp.concat(Math.random());
								} else {
									var a = sLocalUrl.split("#");
									sLocalUrl = a[0] + "&" + sTmp.concat(Math.random()) + "#" + a[1];
								}
							} else {
								sLocalUrl = sLocalUrl + "&" + sTmp.concat(Math.random());
							}
						}
					}

					sNewUrl = sLocalUrl;
					/*if (item1.url && item1.url.indexOf("http") != -1) {
						sNewUrl = sLocalUrl;
					} else if (sClient) {
						if (sLocalUrl.indexOf("?") != -1) {
							var aLocalUrl = sLocalUrl.split("?");
							sNewUrl = sCurrentUrlString + aLocalUrl[0] + "?sap-client=" + sClient + "&" + aLocalUrl[1];
						} else {
							sNewUrl = sCurrentUrlString + sLocalUrl + "?sap-client=" + sClient;
						}
					} else {
						sNewUrl = sLocalUrl;
					}*/
					//在最前插入client
					//拼接client
					oScrollContainer = that.createScrollContainer(item1.key, sNewUrl, item1);

					if (item1.key === sInitialPage) {
						oInitPage = oScrollContainer;
						that.oInitPage = oInitPage;
					}
					//	return oScrollContainer;

					that.oNavContainer.insertPage(oScrollContainer);

				},

				//获取url的参数值
				getQueryVariable: function (variable) {
					var query = window.location.search.substring(1);
					var vars = query.split("&");
					for (var i = 0; i < vars.length; i++) {
						var pair = vars[i].split("=");
						if (pair.length > 0) {
							if (pair[0].toLowerCase() == variable) {
								return pair[1];
							}
						}

					}
					return (false);
				},
				//从字符窜的某处插入一个字符
				insertStr: function (soure, start, newStr) {
					return soure.slice(0, start) + newStr + soure.slice(start);
				},
				storageShareData: function () {
					var oStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);
					//	var arrData = [];
					var sUserinfodata = this.getModel("UserInfo").getData();
					//arrData.push(sUserinfodata);
					oStorage.clear();

					//Get data from Storage
					//	oStorage.get("myLocalData");
					//Clear Storage

					//Set data into Storage
					oStorage.put("myLocalData", JSON.stringify(sUserinfodata));
					//console.log(oStorage.get("myLocalData"));
				},

				onItemSelect: function (oEvent) {
					var oItem = oEvent.getParameter("item");
					if (oItem.getItems().length > 0) {
						oItem.setExpanded(!oItem.getExpanded());
						return false;
					}
					var sKey = oItem.getKey();
					/*if (sKey === this._sCurrentPageKey) {
						return;
					}*/
					var that = this;
					this._sCurrentPageKey = sKey;
					var oCurrentData = this._menuObj[sKey];

					//报表的话直接弹出一个弹出
					if (oCurrentData.Mentp === "5" || oCurrentData.Mentp === "7") {
						window.open(oCurrentData.Zurl, "_blank");
					} else {
						//添加到导航
						this.onAddNav(oCurrentData);
						var id = this.getView().createId(oItem.getKey());
						this.curretIframeId = oItem.getKey();
						if ((oCurrentData.removeOthers || oCurrentData.url === "") && oCurrentData.Zmenu !== "page0") {
							messages.showInformation(this.geti18nText("hadNoFunction"));
							this.oNavContainer.to(id);
						} else {
							this.oNavContainer.to(id);
							if (oCurrentData.isReLoad) {
								oCurrentData.refresh = true;
							} else {
								this.showFragment(".busyDialog");
								oCurrentData.isReLoad = true;
								//初次点击
								if (this.oNavContainer.getPage(id).getContent().length > 0) {
									var iFrame = this.oNavContainer.getPage(id).getContent()[0];
									var sIFrameUrl = iFrame.$().attr("src");
									if (sIFrameUrl) {
										sIFrameUrl = this._getReplacedUrl(sIFrameUrl);
										iFrame.$().attr("src", sIFrameUrl);
									}

								}
							}
						}
						if (oCurrentData.refresh) {
							setTimeout(function () {
								that.refresh();
							}, 500);
						}
					}

					// 根据所选菜单，切换到对应的"一键吐槽"页面
					//this._switchCommentPage();

					// 清除默认菜单的选中状态
					if (this._selectedMenuItem && this._selectedMenuItem !== oItem && this._selectedMenuItem.$()) {
						this._selectedMenuItem.$().removeClass("sapTntNavLIItemSelected");
						this._selectedMenuItem = null;
					}
				},

				// 显示当前菜单对应的"一键吐槽"页面
				showComment: function () {
					this.showFragment(".comment");
				},

				//刷新功能
				refresh: function () {
					this.closeFragment(".busyDialog");
					var oCurrentPage = this.oNavContainer.getCurrentPage(); //ScrollContainer
					var oiframe = oCurrentPage.getContent();
					if (oiframe && oiframe.length > 0) {
						var sKey = oiframe[0].getId();
						//oiframe[0].$().attr("src", this.oUrlMap[sKey]);
						var sUrl = this.oUrlMap[sKey];

						sUrl = this._getReplacedUrl(sUrl);
						oiframe[0].$().attr("src", sUrl);
					}

				},

				//构造正则替换的url
				_getReplacedUrl: function (sIFrameUrl) {
					sIFrameUrl = sIFrameUrl.replace(/random=0.[0-9]*/, "random=" + Math.random());
					sIFrameUrl = sIFrameUrl.replace(/level_erp=[0-9]*/, "level_erp=" + this.oGlobalUserinfo.deptlevel);

					//如果广场的话取id，否则取area_Id
					if (this.oGlobalUserinfo.deptlevel == "320") {
						sIFrameUrl = sIFrameUrl.replace(/code_erp=[A-Za-z0-9]*/, "code_erp=" + this.oGlobalUserinfo.id);
					} else {
						sIFrameUrl = sIFrameUrl.replace(/code_erp=[A-Za-z0-9]*/, "code_erp=" + this.oGlobalUserinfo.areaId);

					}

					return sIFrameUrl;
				},

				logout: function (oEvent) {
					/*var that = this;
					var sOrigin = window.location.origin;
					var sPrix = "https://authtest.xincheng.com/sso_logout";
					var sClient = "800";
					var sLowerOrigin = sOrigin.toLowerCase();
					if (sLowerOrigin.indexOf("sit") != -1) {
						sClient = "600";
					} else if (sLowerOrigin.indexOf("uat") != -1) {
						sClient = "700";
					} else if (sLowerOrigin.indexOf("dev") != -1) {
						sClient = "300";
					} else {
						sClient = "800";
						sPrix = "https://auth.xincheng.com/sso_logout";
					}
					wsap-s4-prd1.xinchengyue.com:8000/sap/bc/ui5_ui5/sap/ZHBC_001A/index.html?sap-client=800&sap-language=ZH
					var sLocation = sPrix + "?url=" + sOrigin + "/sg/logoff?sap-client=" + sClient + "&spnego=dsiabled";
					messages.showConfirm(that.geti18nText("confirmToLogout"), that.geti18nText("exitSystem"), function() {
						//window.location.href = "https://authtest.xincheng.com/sso_logout?url=https://oasis-wd-sit.xincheng.com:44301/sg/logoff?sap-client=600&spnego=dsiabled";
						window.location.href = sLocation;
					});*/
					var that = this;
					this.getModel("COM_SRV").read("/ZWCBC_I_LOGOUT", {
						success: function (oData) {
							if (oData.results && oData.results.length > 0) {
								if (oData.results[0].value) {
									window.location.href = oData.results[0].value;
								} else {
									messages.showError(that.geti18nText("hadNoLogoutUrl"));
								}
							} else {
								messages.showError(that.geti18nText("hadNoLogoutUrl"));
							}
						},
						error: function (oErr) {
							messages.showErrorAdapt(oErr);
						}
					});
				},

				//iframe加载完毕触发
				iframeOnLoad: function () {
					this.closeFragment(".busyDialog");
					//设置内容框高度
					this._setContainerHeight();
				},

				//设置内容框高度
				_setContainerHeight: function () {
					if (this._mainHeight === 0) {
						this._mainHeight = this.oNavContainer.$().height() - 10 - 27;
						if ($("#pageContainer")) {
							$("#pageContainer").height(this._mainHeight + "px");
						}
					}
					this.getView().getModel().setProperty("/mainHeight", this._mainHeight + "px");
				},

				//替换当前iframe的Url
				attachFromChildByUrl: function (sMenuId, sProjidId, sParam) {
					var oCurrentController = sap.ui.getCore().byId("__xmlview0").getController();
					var sCurrentUrlString = oCurrentController.host_url;
					if (sCurrentUrlString) {
						//全部转成大写之后然后匹配位置
						var sCurrentUrlStringTmp = sCurrentUrlString.toLowerCase();
						//替换调ZHBC_001A之后的字符串
						sCurrentUrlString = sCurrentUrlStringTmp.replace("ZHBC_001A", sProjidId);
						sCurrentUrlString = sCurrentUrlString + "&random=" + Math.random();
						if (sParam) {
							sCurrentUrlString = sCurrentUrlString + sParam;
						}

						$("#iframe" + sMenuId).attr("src", sCurrentUrlString);
					}
				},

				//子级iframe项父级触发函数
				attachFromChild: function (sKey, sParam) {
					//判断Key是否在菜单里边
					var oCurrentController = sap.ui.getCore().byId("__xmlview0").getController();
					if (!oCurrentController._menuObj[sKey]) {
						return false;
					}
					oCurrentController._menuObj[sKey].isReLoad = true;
					oCurrentController.oNavContainer.to("__xmlview0--" + sKey);

					if (sParam) {
						var sCurrentIframeUrl = $("#iframe" + sKey).attr("src");
						if (sCurrentIframeUrl.indexOf("#") != -1) {
							//如果没有参数
							if (sCurrentIframeUrl.indexOf("random") != "-1") {
								sCurrentIframeUrl = sCurrentIframeUrl.replace(/random.+$/, "random=" + Math.random() + "#Tmp");
							} else {
								if (sCurrentIframeUrl.indexOf("?") == -1) {
									sCurrentIframeUrl = sCurrentIframeUrl.replace(/#.+$/, "?random=" + Math.random() + "#Tmp");
								} else {
									sCurrentIframeUrl = sCurrentIframeUrl.replace(/#.+$/, "&random=" + Math.random() + "#Tmp");
								}
							}

							sCurrentIframeUrl = sCurrentIframeUrl.replace(/#.+$/, "#" + sParam);
						} else {
							if (sCurrentIframeUrl.indexOf("random") != "-1") {
								sCurrentIframeUrl = sCurrentIframeUrl.replace(/random.+$/, "random=" + Math.random());
							} else {
								if (sCurrentIframeUrl.indexOf("?") == -1) {
									sCurrentIframeUrl = sCurrentIframeUrl + "?random=" + Math.random();
								} else {
									sCurrentIframeUrl = sCurrentIframeUrl + "&random=" + Math.random();
								}
							}

							sCurrentIframeUrl += "#" + sParam;
						}

						$("#iframe" + sKey).attr("src", sCurrentIframeUrl);
					}

				},

				//跨项目返回时触发
				/**
				 * sKey 菜单id
				 * sProjId 项目配置的root_id
				 * sModule 触发的方法所处的controller名字
				 * fn 触发的方法名
				 * oParam 当前返回的数据
				 */
				attachFromChildReturn: function (sKey, sProjId, sModule, fn, oParam) {
					var oCurrentController = sap.ui.getCore().byId("__xmlview0").getController();
					if (!oCurrentController._menuObj[sKey]) {
						return false;
					}
					oCurrentController.oNavContainer.to("__xmlview0--" + sKey);

					var oChildrenWindow = $("#iframe" + sKey).prop('contentWindow');
					oChildrenWindow[sProjId].controller[sModule].prototype[fn].apply(oChildrenWindow, [oParam]);
				},

				//create Page Container
				createScrollContainer: function (sId, sUrl, oItem) {
					var that = this;

					var verticalFlag = true;
					if (sId === "page0") {
						verticalFlag = false;
					}
					var oScrollContainer = new sap.m.ScrollContainer(this.getView().createId(sId), {
						id: this.getView().createId(sId),
						horizontal: false,
						vertical: verticalFlag,
						height: "100%"
					});
					var oHtml = null;
					if (oItem.initPage) {

						/*var sTopSrc = this.getRootPath() + "/photo/banner.png";
						var sBtnBg = this.getRootPath() + "/photo/btnbg.png";
						var sPlaySrc = this.getRootPath() + "/photo/play.png";
						var sPdiv = [
							"<div class='weldiv' style='background: #f2f3f5;padding:10px;box-sizing: border-box;'>",
							"<div style='background: #fff;padding:32px 28px 30px;box-sizing: border-box;'>",
							"<div style='border-radius: 5px;height:116px;background: url(" + sTopSrc +
							");background-size: 100% auto;'><div style='padding-left: 30px;color:#05ad40; font-size:32px; font-weight: 700;line-height: 116px;'><i>因为卓越，人生喜悦</i></div></div>",
							"<div style='height:80px;overflow:hidden;width:100%;margin-top:24px;'>",
							"<div style='float:left; width: 80px;height: 80px;background-size: 100% 100%;text-align: center;vertical-align: middle;background: #32bb5e;color: white;font-size: 28px;display: flex;justify-content: center;align-items: center;'>公告</div><div style='float:left;background:rgba(5, 173, 64, 0.1);padding:10px;height:80px;width:calc(100% - 80px);box-sizing:border-box;'> ",
							this.getModel().getProperty("/Announcement"),
							"</div>",
							"</div>",
							"<h2 style='height: 24px;line-height: 24px;font-size: 18px;color: rgb(51, 51, 51);font-weight: 700;margin: 32px 0px 24px;'>服务中心</h2>",
							"<div onclick='sap.ui.getCore().byId(\"__xmlview0\").getController().onJumpToTrain()' style='width:100%;'>",
							"<div style='display: flex;justify-content: space-between;align-items: center;border-radius:5px;height:96px;align-items: center;cursor: pointer; padding: 0px 38px 0px 28px;width:48%;background:#fff url(" +
							sBtnBg + ") no-repeat bottom;'>",
							'<div style="box-sizing:border-box;height:96px;align-items: center;cursor: pointer; padding: 0px 38px 0px 28px;width:48%;"><p style="line-height: 16px;font-size: 24px;font-weight: 700;color: rgb(255, 255, 255);letter-spacing: 0px;text-shadow: rgba(14, 62, 208, 0.53) 0px 1px 4px;">培训资料</p><p style="line-height: 19px;margin-top: 10px;opacity: 0.8;font-size: 14px;color: rgb(255, 255, 255);letter-spacing: 1.58px;">快速学习系统操作</p></div><div style="width: 60px;height: 68px"><img style="width:100%" src="' +
							sPlaySrc + '" alt=""></div>',
							"</div>",
							"</div>",
							"</div>",
							"</div>"
						];
						oHtml = new sap.ui.core.HTML("iframe" + sId, {
							content: sPdiv.join("")
						});*/
						oHtml = this.getShowFragment(".InitPage");

					} else if (sUrl) {
						this.oUrlMap["iframe" + sId] = sUrl;
						oHtml = new sap.ui.core.HTML("iframe" + sId, {
							content: "<iframe  name='" + "iframe" + sId +
								"' frameborder='0' height='{/mainHeight}' referrerpolicy='no-referrer-when-downgrade' onload='sap.ui.getCore().byId(\"__xmlview0\").getController().iframeOnLoad()' width='100%' src='" +
								that.oUrlMap["iframe" + sId] + "' />"
						});
						//this.oUrlMap["iframe" + sId] = sUrl;
					}
					oScrollContainer.addContent(oHtml);

					oHtml = null;
					return oScrollContainer;

				},

				mainImagePress: function () {

				},

				handleProjectPress: function (event) {
					this.showFragment(".selectProject");
				},

				confirmSelectProject: function (oEvent) {
					var oTreeList = this.byId("projectTree");
					var oModel = this.getModel();
					var aContext = oTreeList.getSelectedContexts();
					var aSubIdList = [];
					if (aContext && aContext.length > 0) {
						for (var i = 0; i < aContext.length; i++) {
							var oContextItem = aContext[i];
							var sPath = oContextItem.sPath;
							var oUserInfo = oModel.getProperty(sPath);

						}

						this.oStorage.clear();
						this.oStorage.put("myLocalData", JSON.stringify(this.oGlobalUserinfo));
					}
					//console.log(oContext)
				},

				selectProjectFromFragment: function (oEvent) {

					var sPath = oEvent.getSource().getSelectedContexts()[0].sPath;
					var oUseInfo = this.getModel().getProperty(sPath);
					this.oGlobalUserinfo = {
						"deptlevel": "",
						"id": "",
						"name": "",
						"areaId": "",
						"zxnxmlx": "", //虚拟项目类型
						"subids": [] //区域下的id
					};
					this.oGlobalUserinfo.deptlevel = oUseInfo.deptlevel;
					this.oGlobalUserinfo.id = oUseInfo.id;
					this.oGlobalUserinfo.name = oUseInfo.name;
					this.oGlobalUserinfo.areaId = oUseInfo.areaId;
					this.oGlobalUserinfo.zxnxmlx = oUseInfo.zxnxmlx; //虚拟项目类型

					var aSubIdList = [];
					this._getSquareIds(oUseInfo, aSubIdList);
					this.oGlobalUserinfo.subids = aSubIdList;
					//广场

					var sTitle = oEvent.getSource().getSelectedItem().getTitle();

					//var oData = this.getView().getModel().getProperty(sPath);
					this.oStorage.clear();
					this.oStorage.put("myLocalData", JSON.stringify(this.oGlobalUserinfo));
					this.getView().getModel("UserInfo").setProperty("/name", sTitle);
					this.closeFragment(".selectProject");
					var that = this;
					setTimeout(function () {
						that.refresh();
					}, 100);
				},

				closeSelectProjectFragment: function (oEvent) {
					this.closeFragment(".selectProject");
				},

				closeCommentFragment: function (oEvent) {
					this.closeFragment(".comment");
				},

				//广场id
				_getSquareIds: function (oUserInfo, aSubids) {
					if (oUserInfo.deptlevel === "320") {
						aSubids.push(oUserInfo.id);
					} else {
						if (oUserInfo.nodes) {
							for (var i = 0; i < oUserInfo.nodes.length; i++) {
								var oItem = oUserInfo.nodes[i];
								this._getSquareIds(oItem, aSubids);

							}
						}
					}
					return aSubids;
				},

				onDialogSearch: function (oEvent) {
					var sValue = oEvent.getParameter("query");
					var aFilter = [];
					if (sValue) {
						// var oFilter = new Filter("name", FilterOperator.Contains, sValue);
						var oFilter = new Filter({
							filters: [
								new Filter({
									path: 'name',
									operator: FilterOperator.Contains,
									value1: sValue
								}),
								new Filter({
									path: 'id',
									operator: FilterOperator.Contains,
									value1: sValue
								})
							]
						});
						aFilter.push(oFilter);
					}
					var oTable = this.byId("projectTree");
					if (oTable) {
						var oBinding = oTable.getBinding("items");
						//var oBinding = oEvent.getParameter("itemsBinding");
						oBinding.filter(aFilter);
						oTable.expandToLevel(10);
					}

				},

				onSideNavButtonPress: function () {
					var oToolPage = this.byId("toolPage");
					var bSideExpanded = oToolPage.getSideExpanded();

					this._setToggleButtonTooltip(bSideExpanded);

					oToolPage.setSideExpanded(!oToolPage.getSideExpanded());
				},

				_setToggleButtonTooltip: function (bLarge) {
					var oToggleButton = this.byId('sideNavigationToggleButton');
					if (bLarge) {
						oToggleButton.setTooltip('Large Size Navigation');
					} else {
						oToggleButton.setTooltip('Small Size Navigation');
					}
				},

				handleUserNamePress: function (event) {
					var that = this;
					var oPopover = new Popover({
						showHeader: false,
						placement: PlacementType.Bottom,
						content: [
							new Button({
								icon: "sap-icon://log",
								text: that.geti18nText("exitSystem"),
								type: ButtonType.Transparent,
								press: that.logout.bind(that) //"logout"
							})
						]
					}).addStyleClass('sapMOTAPopover sapTntToolHeaderPopover');

					oPopover.openBy(event.getSource());
				},

				_getMainConfigInfo: function () {
					var that = this;

					var p = new Promise(function (resolve, reject) {
						that.getModel("MAIN_SRV").read("/configSet", {
							success: function (oData) {
								resolve({
									config: oData.results
								});
							},
							error: function (oError) {
								reject(oError);
							}
						});
					});

					return p;
				},

				_getMenuCategoryInfo: function () {
					var that = this;

					var p = new Promise(function (resolve, reject) {
						that.getModel("MAIN_SRV").read("/categorySet", {
							success: function (oData) {
								resolve({
									category: oData.results
								});
							},
							error: function (oError) {
								reject(oError);
							}
						});
					});

					return p;
				},

				_initCommentPages: function (results) {
					var that = this;
					var config = [];
					var category = [];

					results.forEach(function (item) {
						if (item.category) {
							category = item.category;
						}

						if (item.config) {
							config = item.config;
						}
					});

					// 获取用来保存"一键吐槽"相关页面的容器对象
					this.getShowFragment(".comment");
					this._commentNavContainer = this.byId("idNavComment");

					// 获取并保存"一键吐槽"相关配置信息，包括"一键吐槽"网址的公共部分
					var commentUrl;
					this.commentConfig = {};
					config.forEach(function (item) {
						if (item.Id === "COMMENT_URL") {
							commentUrl = item.Value;
						} else if (item.Id === "HOMEPAGE_URL") {
							that._homepageUrl = item.Value;
						}

						that.commentConfig[item.Id] = item;
					});

					// 创建"一键吐槽"相关页面并保存这些页面到容器对象中
					this._commentCategory = {};
					category.forEach(function (item) {

						// 生成页面编号
						var pageId = that.getView().createId(item.MenuId);

						// 生成页面对象
						var oScrollContainer = new sap.m.ScrollContainer(pageId, {
							id: pageId,
							horizontal: false,
							vertical: false,
							height: "100%"
						});

						// 生成页面对象中的 iframe 对象
						var frameId = "iframe" + pageId;
						var url = commentUrl + item.Category;

						var oHtml = new sap.ui.core.HTML(frameId, {
							content: "<iframe name='" + frameId + "' src='" + url + "' width='100%' height='100%' />"
						});

						oScrollContainer.addContent(oHtml);

						// 保存页面到容器对象中
						that._commentNavContainer.addPage(oScrollContainer);

						if (item.MenuId === "1000000000") {
							that._commentNavContainer.setInitialPage(oScrollContainer);
						}

						// "一键吐槽"相关分类信息
						that._commentCategory[item.MenuId] = item;
					});

					window.addEventListener('message', function (event) {
						if (event.data === "object") {
							that.closeCommentFragment();
						}
					});
				},

				_switchCommentPage: function () {

					// 从当前页面开始向上级页面查找，
					// 直到找到某个页面有对应的配置，
					// 从而确定对应的"一键吐槽"分类
					var oCurrentData = {};

					if (this._sCurrentPageKey) {
						oCurrentData = this._menuObj[this._sCurrentPageKey];

						while (!this._commentCategory[oCurrentData.key]) {
							if (!oCurrentData.ZmenuP) {
								break;
							}

							oCurrentData = this._menuObj[oCurrentData.ZmenuP];
						}
					}

					// 根据所选菜单，切换"一键吐槽"容器到对应的页面对象
					if (this._commentCategory[oCurrentData.key]) {
						var pageId = this.getView().createId(oCurrentData.key);
						this._commentNavContainer.to(pageId);
					} else {
						// 没有找到时，显示初始页面对象
						this._commentNavContainer.backToTop();
					}
				},

				_openDefaultMenu: function () {

					var that = this;

					//--------------------------------------------------------------
					// 展开默认菜单
					//--------------------------------------------------------------
					var oList = this.byId("MenuSideNavigation").getItem();
					var MenuId = this.getView().createId(this._defaultMenuId + "Item");
					this._searchMenu(oList, MenuId);

					//--------------------------------------------------------------
					// 打开默认菜单对应的页面
					//--------------------------------------------------------------
					var PageId = this.getView().createId(this._defaultMenuId);
					this.oNavContainer.to(PageId);
					this._sCurrentPageKey = this._defaultMenuId;
					if (this._menuObj && this._menuObj[this._defaultMenuId]) {
						this._menuObj[this._defaultMenuId].isReLoad = true;
					}

					//--------------------------------------------------------------
					// 当默认菜单项加载完成后，设置选中状态
					//--------------------------------------------------------------
					this._defaultMenuInterval = setInterval(function () {
						if (that._selectedMenuItem && that._selectedMenuItem.$()) {
							if (!that._selectedMenuItem.$().hasClass("sapTntNavLIItemSelected")) {
								that._selectedMenuItem.$().addClass("sapTntNavLIItemSelected");
							}
							clearInterval(that._defaultMenuInterval);
						}
					}, 100);
				},

				onRemove: function (event) {
					var oSource = event.getSource();
					var oCtx = oSource.getBindingContext();
					var oList = this.getView().getModel().getProperty("/NavTabList");
					var oNextOne = {};
					if (oCtx) {
						var sPath = oCtx.getPath();
						var oObject = oCtx.getObject();

						var nIndexTmp = sPath.substring(sPath.lastIndexOf("/") + 1);
						var nIndex = Number(nIndexTmp);
						if (oObject.Zmenu === this._sCurrentPageKey) {
							//the last one
							if (nIndex == oList.length - 1) {
								//not the first one
								if (nIndex - 1 != -1) {
									nIndex = nIndex - 1;
									oNextOne = oList[nIndex];
								} else {
									//the first one nav to init
									nIndex = -1;
									oNextOne.Zmenu = "page0";
								}
							} else {
								nIndex = nIndex + 1;
								oNextOne = oList[nIndex];
							}
							if (oList[nIndex]) {
								oList[nIndex].selected = true;
							}
							//nav to link
							this._navToLink(oNextOne);

						} else {
							this._navToLink(this._menuObj[this._sCurrentPageKey]);
						}

						oList.splice(nIndexTmp, 1);
						this.getView().getModel().refresh();

					}
				},

				/*onPressToken: function(oEvent) {
					var oSource = oEvent.getSource();
					oSource.setSelected(false);
					var oList = this.clone(this.getModel().getProperty("/NavTabList"));
					//设置是否已选
					var oObjData = oSource.getBindingContext().getObject();
					for (var i = 0; i < oList.length; i++) {
						if (oObjData.Zmenu === oList[i].Zmenu) {
							oList[i].selected = true;
						} else {
							oList[i].selected = false;
						}
					}
					setTimeout(function() {
		
						var $Current = oSource.$();
						var aPrevNodes = $Current.prevAll();
						var aNextNodes = $Current.nextAll();
						for (var i = 0; i < aPrevNodes.length; i++) {
							$(aPrevNodes[i]).removeClass("sapMTokenSelected");
							$(aPrevNodes[i]).attr("aria-selected", false);
							$(aPrevNodes[i]).attr("aria-checked", false);
		
						}
						for (var i = 0; i < aNextNodes.length; i++) {
							$(aNextNodes[i]).removeClass("sapMTokenSelected");
							$(aNextNodes[i]).attr("aria-selected", false);
							$(aNextNodes[i]).attr("aria-checked", false);
						}
						$Current.addClass("sapMTokenSelected");
					}, 10);
		
					var oObjData = oSource.getBindingContext().getObject();
					this._navToLink(oObjData);
				},*/

				onPressToken: function (oEvent) {
					var oSource = oEvent.getParameter("item");
					if (oSource.setSelected) {
						oSource.setSelected(false);
						var oList = this.clone(this.getModel().getProperty("/NavTabList"));
						//设置是否已选
						var oObjData = oSource.getBindingContext().getObject();
						for (var i = 0; i < oList.length; i++) {
							if (oObjData.Zmenu === oList[i].Zmenu) {
								oList[i].selected = true;
							} else {
								oList[i].selected = false;
							}
						}
						setTimeout(function () {

							var $Current = oSource.$();
							var aPrevNodes = $Current.prevAll();
							var aNextNodes = $Current.nextAll();
							for (var i = 0; i < aPrevNodes.length; i++) {
								$(aPrevNodes[i]).removeClass("sapMTokenSelected");
								$(aPrevNodes[i]).attr("aria-selected", false);
								$(aPrevNodes[i]).attr("aria-checked", false);

							}
							for (var i = 0; i < aNextNodes.length; i++) {
								$(aNextNodes[i]).removeClass("sapMTokenSelected");
								$(aNextNodes[i]).attr("aria-selected", false);
								$(aNextNodes[i]).attr("aria-checked", false);
							}
							$Current.addClass("sapMTokenSelected");
						}, 10);

						var oObjData = oSource.getBindingContext().getObject();
						this._navToLink(oObjData);
					}

				},

				onAddNav1: function (oObj) {
					var oList = this.getView().getModel().getProperty("/NavTabList");
					var oNavigationBar = this.byId("navigationBar");
					var aItems = oNavigationBar.getItems();

					var bEditable = true;
					for (var i = 0; i < oList.length; i++) {
						//设置是否已选
						oList[i].selected = false;
						if (oList[i].Zmenu === oObj.Zmenu) {
							bEditable = false;
						}
						if (aItems[i] && aItems[i].$()) {
							var oNode = aItems[i].$();
							oNode.removeClass("sapMTokenSelected");
							oNode.attr("aria-selected", false);
							oNode.attr("aria-checked", false);
						}
					}
					oObj.selected = true;
					if (bEditable) {
						oList.push(oObj);
					}

					this.getModel().refresh();
				},

				_navToLink1: function (oObjData) {
					var id = this.getView().createId(oObjData.Zmenu);

					this.oNavContainer.to(id);
				},

				onAddNav: function (oObj) {
					var oList = this.getView().getModel().getProperty("/NavTabList");
					var oNavigationBar = this.byId("navigationBar");
					var aItems = oNavigationBar.getItems();

					var bEditable = true;
					var nCurrentIndex = oList.length;
					for (var i = 0; i < oList.length; i++) {
						//设置是否已选
						oList[i].selected = false;
						if (oList[i].Zmenu === oObj.Zmenu) {
							bEditable = false;
							nCurrentIndex = i;
						}
						if (aItems[i] && aItems[i].$()) {
							var oNode = aItems[i].$();
							oNode.removeClass("sapMTokenSelected");
							oNode.attr("aria-selected", false);
							oNode.attr("aria-checked", false);
						}
					}
					oObj.selected = true;
					if (bEditable) {
						oList.push(oObj);
					}
					setTimeout(function () {
						aItems = oNavigationBar.getItems();
						var oSelectNode = aItems[nCurrentIndex];
						if (oSelectNode) {
							oNavigationBar._updateSelection(oSelectNode.getId());
						}
					}, 50);

					this.getModel().refresh();
				},

				//
				_cpscurlPrev: "", //橙品商城url前缀
				//橙品商城跳转
				onJump: function () {
					var sUserName = this.getModel().getProperty("/Code");
					var that = this;
					if (that._cpscurlPrev) {
						that._jumpToUrl(that._cpscurlPrev, sUserName);
					} else {
						this.getModel("COM_SRV").read("/ZWCBC_I_GETCPSC", {
							success: function (oData) {
								that._cpscurlPrev = oData.results[0].url;
								that._jumpToUrl(that._cpscurlPrev, sUserName);
							},
							error: function (oErr) {
								messages.showErrorAdapt(oErr);
							}
						});
					}
				},
				//跳转橙品商城url前缀
				_jumpToUrl: function (sPrevfix, sUrername) {
					$.ajax({
						type: "GET",
						dataType: "JSON",
						async: false,
						data: {
							username: sUrername
						},
						url: sPrevfix + "/ssoLogin/doJump",
						success: function (result) {
							var jumpUrl = result.fullUrl;
							window.open(jumpUrl, "_blank");
						}
					});
				},

				_navToLink: function (oObjData) {
					var id = this.getView().createId(oObjData.Zmenu);
					var sPath = oObjData.path;
					var aPath = sPath.split("/");
					var oSideNavigation = this.byId("MenuSideNavigation");
					var aItems = oSideNavigation.getAggregation("item").getItems();
					for (var i = 0; i < aPath.length; i++) {
						if (aItems[aPath[i]]) {
							if (aItems[aPath[i]].getItems().length > 0) {
								aItems = aItems[aPath[i]].getItems();
							} else {
								aItems = aItems[aPath[i]];
							}

						}

					}
					oSideNavigation.setSelectedItem(aItems);
					this.oNavContainer.to(id);
					this._sCurrentPageKey = oObjData.Zmenu;
					this.onAddNav(oObjData);
					this._expandParent(aItems);
					oSideNavigation._scroller._scrollTo(0, oSideNavigation._scroller._scrollY + $(aItems.getDomRef()).offset().top - 60, 500);
					//oSideNavigation.scrollToElement(aItems.getDomRef(), 200, [0, -100]);

				},

				_expandParent: function (oItem) {
					if (oItem.getParent() && oItem.getParent().expand) {
						oItem.getParent().expand();
						this._expandParent(oItem.getParent());
					}
				},

				_searchMenu: function (list, MenuId) {
					var that = this;

					//--------------------------------------------------------------
					// 依次展开默认菜单的全部上级菜单
					//--------------------------------------------------------------
					var findFlag = false;
					var iCount = list.getItems().length;

					for (var iIndex = 0; iIndex < iCount; iIndex++) {
						var item = list.getItems()[iIndex];

						if (item.sId === MenuId) {
							this._selectedMenuItem = item;
							findFlag = true;
							break;
						} else if (item.getItems().length > 0) {
							if (that._searchMenu(item, MenuId) === true) {
								findFlag = true;
								break;
							}
						}
					}

					//--------------------------------------------------------------
					if (findFlag === true) {
						if (list.getExpanded() === false) {
							list.expand();
						}
					}

					return findFlag;
				},

				//点击工单触发
				onPressWorkOrderItem: function (oEvent) {
					//{time: "2022-09-30", title: "打印机安装连接支持V", type: "C", link: "Dd"}
					var oObj = oEvent.getSource().getBindingContext().getObject();
				},

				//公告点击查看更多触发
				onClickViewMore: function (oEvent) {
					var oObj = oEvent.getSource().getBindingContext().getObject();
				},

				// 已定标未验收（包干）预警
				onPressAssetAcceptanceOrderItem: function (oEvent) {
					var oObj = oEvent.getSource().getBindingContext().getObject();
					var sPeriod = "";
					if (oObj.WarningType === "C") {
						sPeriod = "&period=1&type=1";
					}
					if (oObj.WarningType === "B") {
						sPeriod = "&period=2&type=1";
					}
					if (oObj.WarningType === "A") {
						sPeriod = "&period=3&type=1";
					}
					this._menuObj["1120102102"].isReLoad = false;
					this._navToDetail("1120102102", sPeriod);
				},

				// 已定标未验收（审定）预警
				onPressProjectAcceptanceOrderItem: function (oEvent) {
					var oObj = oEvent.getSource().getBindingContext().getObject();
					var sPeriod = "";
					if (oObj.WarningType === "C") {
						sPeriod = "&period=1&type=2";
					}
					if (oObj.WarningType === "B") {
						sPeriod = "&period=2&type=2";
					}
					if (oObj.WarningType === "A") {
						sPeriod = "&period=3&type=2";
					}
					this._menuObj["1120102102"].isReLoad = false;
					this._navToDetail("1120102102", sPeriod);
				},

				// 采购计划预警
				onPressPurchasePlanItem: function (oEvent) {
					var oObj = oEvent.getSource().getBindingContext().getObject();
					var sPeriod = "";
					if (oObj.WarningType === "A") {
						sPeriod = "&period=1";
					}
					if (oObj.WarningType === "B") {
						sPeriod = "&period=2";
					}
					if (oObj.WarningType === "C") {
						sPeriod = "&period=3";
					}
					this._menuObj["1120102010"].isReLoad = false;
					this._navToDetail("1120102010", sPeriod);
				},

				// 已定标未入库预警->采购订单
				onPressCalibratedUnacceptedItem: function (oEvent) {
					var oObj = oEvent.getSource().getBindingContext().getObject();
					var sPeriod = "";
					if (oObj.WarningType === "C") {
						sPeriod = "&period=1";
					}
					if (oObj.WarningType === "B") {
						sPeriod = "&period=2";
					}
					if (oObj.WarningType === "A") {
						sPeriod = "&period=3";
					}
					this._menuObj["1120301000"].isReLoad = false;
					this._navToDetail("1120301000", sPeriod);
				},

				_navToDetail: function (sKey, sConcatUrl) {
					var that = this;
					// setTimeout(function() {
					that._navToDetailPage(sKey, sConcatUrl);
					// }, 500);
				},

				_navToDetailPage: function (sKey, sConcatUrl) {
					var that = this;
					this._sCurrentPageKey = sKey;
					var oCurrentData = this._menuObj[sKey];

					//报表的话直接弹出一个弹出
					if (oCurrentData.Mentp === "5" || oCurrentData.Mentp === "7") {
						window.open(oCurrentData.Zurl, "_blank");
					} else {
						//添加到导航
						this.onAddNav(oCurrentData);
						var id = this.getView().createId(sKey);
						this.curretIframeId = sKey;
						if ((oCurrentData.removeOthers || oCurrentData.url === "") && oCurrentData.Zmenu !== "page0") {
							messages.showInformation(this.geti18nText("hadNoFunction"));
							this.oNavContainer.to(id);
						} else {
							this.oNavContainer.to(id);
							if (oCurrentData.isReLoad) {
								oCurrentData.refresh = true;
							} else {
								this.showFragment(".busyDialog");
								oCurrentData.isReLoad = true;
								//初次点击
								if (this.oNavContainer.getPage(id).getContent().length > 0) {
									var iFrame = this.oNavContainer.getPage(id).getContent()[0];
									var sIFrameUrl = iFrame.$().attr("src");
									if (sIFrameUrl) {
										if (sConcatUrl) {
											if (sIFrameUrl.indexOf("&period") > -1) {
												sIFrameUrl = sIFrameUrl.split("&period")[0];
											}
											sIFrameUrl = sIFrameUrl.concat(sConcatUrl);
										}
										sIFrameUrl = this._getReplacedUrl(sIFrameUrl);
										setTimeout(function () {
											iFrame.$().attr("src", sIFrameUrl);
										}, 500);
									}

								}
							}
						}
						if (oCurrentData.refresh) {
							setTimeout(function () {
								that.refresh();
							}, 500);
						}
					}

					// 根据所选菜单，切换到对应的"一键吐槽"页面
					//this._switchCommentPage();

					// 清除默认菜单的选中状态
					// if (this._selectedMenuItem && this._selectedMenuItem !== oItem && this._selectedMenuItem.$()) {
					// 	this._selectedMenuItem.$().removeClass("sapTntNavLIItemSelected");
					// 	this._selectedMenuItem = null;
					// }
				},

				//工单查看全部
				onViewAll: function () {

				},

				//跳转到培训的URL
				onJumpToTrain: function () {
					var oUrl = {
						url: "/ZWCBC_I_TRAIN",
						modelName: "COM_SRV"
					};
					this.readRemoteData(oUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							for (var i = 0; i < oData.results.length; i++) {
								if (oData.results[i].fieldname == 'TRAIN_URL') {
									window.open(oData.results[i].value, "_blank");
									break;
								}
							}

						}
					}).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});

				},
				//配置权限URL
				onJumpToRole: function () {
					var oUrl = {
						url: "/ZWCBC_I_URLCONF",
						modelName: "COM_SRV"
					};
					this.readRemoteData(oUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							var sHost = "";
							var sWda = "";
							var sUrl = "";
							for (var i = 0; i < oData.results.length; i++) {
								var sFieldname = oData.results[i].fieldname;
								var sValue = oData.results[i].value;
								if (sFieldname == 'WDA_URL') {
									sWda = sValue;
								} else if (sFieldname == 'WDA_HOST') {
									sHost = sValue;
								} else if (sFieldname == 'ROLE_URL') {
									sUrl = sValue;
								}
							}
							window.open(sWda + sHost + sUrl, "_blank");

						}
					}).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});
				},

				onNotification: function () {

				},

				onProblemFeedBack: function () {
					window.open("https://itservice.xincheng.com/", "_blank");
				},

				_getKfkbData: function () {
					var that = this;
					var oUrl = {
						url: "/IssueListSet",
						modelName: "COM_SRV"
					};
					var oYfkbModel = new JSONModel({
						"Name1": "",
						"Frontstatus1": "",
						"Planlaunchdate1": "",
						"Jirakey1": "",
						"Name2": "",
						"Frontstatus2": "",
						"Planlaunchdate2": "",
						"Jirakey2": "",
						"Name3": "",
						"Frontstatus3": "",
						"Planlaunchdate3": "",
						"Jirakey3": ""
					});
					this.readRemoteData(oUrl).done(function (oData) {
						if (oData && oData.results && oData.results.length > 0) {
							for (var i = 0; i < oData.results.length; i++) {
								var name = oData.results[i].Name;
								var frontStatus = oData.results[i].Frontstatus;
								var planLaunchDate = oData.results[i].Planlaunchdate || new Date();
								planLaunchDate = that.formatDateToYYYYMMDD(planLaunchDate);
								var jirakey = oData.results[i].Jirakey;
								var url = "https://yfkb.xincheng.com:8443/#/details?id=" + jirakey;
								// name = "&lt;a href='"+url+"' target='_blank'&gt;"+name+"&lt;/a&gt;"
								if (i === 0) {
									oYfkbModel.setProperty("/Name1", name);
									oYfkbModel.setProperty("/Frontstatus1", frontStatus);
									oYfkbModel.setProperty("/Planlaunchdate1", planLaunchDate);
									oYfkbModel.setProperty("/Jirakey1", jirakey);
									oYfkbModel.setProperty("/Url1", url);
								} else if (i === 1) {
									oYfkbModel.setProperty("/Name2", name);
									oYfkbModel.setProperty("/Frontstatus2", frontStatus);
									oYfkbModel.setProperty("/Planlaunchdate2", planLaunchDate);
									oYfkbModel.setProperty("/Jirakey2", jirakey);
									oYfkbModel.setProperty("/Url2", url);
								} else if (i === 2) {
									oYfkbModel.setProperty("/Name3", name);
									oYfkbModel.setProperty("/Frontstatus3", frontStatus);
									oYfkbModel.setProperty("/Planlaunchdate3", planLaunchDate);
									oYfkbModel.setProperty("/Jirakey3", jirakey);
									oYfkbModel.setProperty("/Url3", url);
								}
							}
						}
						that.getView().setModel(oYfkbModel, "yfkbDataModel");
					}).fail(function (oErr) {
						messages.showErrorAdapt(oErr);
					});
				},

				formatDateToYYYYMMDD: function (date) {
					var year = date.getFullYear();
					var month = String(date.getMonth() + 1).padStart(2, '0'); // 月份加1，并且保证是两位数
					var day = String(date.getDate()).padStart(2, '0'); // 保证日期是两位数

					return `${year}-${month}-${day}`;
				},

				onJumpToYfkb: function (id) {
					var jirakey = "";
					if ("1" === id) {
						jirakey = this.getView().getModel("yfkbDataModel").getProperty("/Jirakey1");
					} else if ("2" === id) {
						jirakey = this.getView().getModel("yfkbDataModel").getProperty("/Jirakey2");
					} else if ("3" === id) {
						jirakey = this.getView().getModel("yfkbDataModel").getProperty("/Jirakey3");
					}
					var url = "https://yfkb.xincheng.com:8443/#/details?id=" + jirakey;

					window.open(url, "_blank");
				},

				onJumpToYfkbZy: function () {
					var url =
						"https://yfkb.xincheng.com:8443/#/home?projectNames=%E6%96%B0%E5%9F%8E%E6%82%A6%E4%B8%80%E4%BD%93%E5%8C%96%E5%B9%B3%E5%8F%B0%E5%8A%9F%E8%83%BD%E5%BC%80%E5%8F%91&status=%E9%9C%80%E6%B1%82%E7%A1%AE%E8%AE%A4%E4%B8%AD,%E9%9C%80%E6%B1%82%E7%A0%94%E5%8F%91%E4%B8%AD&issueType=%E9%9C%80%E6%B1%82&sortBy=planLaunchDate&order=ascending";

					window.open(url, "_blank");
				},
				/*
				 *京东慧采 add by wangwj 20260420 
				 */
				onJdhc: function () {
					var that = this;
					var Code = this.getModel().getProperty("/Code")
					var aFilter = [new Filter("sapaccountname", FilterOperator.EQ, Code)];
					this.getModel("COM_SRV").read("/ZWCBC_I_0008A", {
						filters: aFilter,
						success: function (odata) {
							var list = odata.results;
							var array = [];
							var map = {}; // 用来去重
							list.forEach(function (item) {
								if (!map[item.Projid]) {
									array.push({
										Projid: item.Projid,
										Projname: item.Projname
									});
									map[item.Projid] = true;
								}
							});
							that.getModel("localModel").setProperty("/Jdhc", array);
							that.showFragment(".selectZz");
						}.bind(this)
					});
				},
				onConfirm: function (oEvent) {
					var that = this;
					var Code = this.getModel().getProperty("/Code");
					var sProjId = that.getModel("localModel").getProperty("/Jdhc/Projid");
					if (!sProjId) {
						messages.showError('项目不能为空!');
						return;
					}
					var aFilter = [new Filter("ProjId", FilterOperator.EQ, sProjId)];
					sap.ui.core.BusyIndicator.show(0);
					this.getModel("COM_SRV").read("/JdhcSet", {
						filters: aFilter,
						success: function (oData) {
							sap.ui.core.BusyIndicator.hide();
							if (oData.results && oData.results.length > 0) {
								var UserName = oData.results[0].UserName;
								var StrustNo = oData.results[0].StrustNo;
								that.postJump(UserName, StrustNo, Code);
							}
						},
						error: function (oErr) {
							messages.showErrorAdapt(oErr);
							sap.ui.core.BusyIndicator.hide();
						}
					});
					that.closeFragment(".selectZz");
				},
				onCancel: function (oEvent) {
					this.closeFragment(".selectZz");
				},
				//跳转京东慧采
				postJump: function (UserName, StrustNo, Code) {
					var SignSource = UserName + Code + StrustNo + "VSP";
					var Sign = md5(SignSource).toLowerCase();

					var oParams = {
						pin: UserName, // 用户PIN UserName
						strustNo: StrustNo, // 信任登录标识 StrustNo
						appId: "VSP", // 固定值
						uniqueNo: Code, // 用户唯一标识
						sign: Sign //签名 MD5(pin + uniqueNo + strustNo + appId) 小写
					}

					var oForm = document.createElement('form');
					oForm.method = 'POST';
					oForm.action = 'https://vsp.jd.com/strust/login';
					oForm.target = '_blank'; //新页面打开
					oForm.acceptCharset = 'UTF-8';
					oForm.enctype = 'application/x-www-form-urlencoded'; // 设置正确的编码类型

					for (var sKey in oParams) {
						if (oParams.hasOwnProperty(sKey)) {
							var oInput = document.createElement('input');
							oInput.type = 'hidden';
							oInput.name = sKey;
							oInput.value = oParams[sKey];
							oForm.appendChild(oInput);
						}
					}

					document.body.appendChild(oForm);
					oForm.submit(); // 提交后页面会自动跳转
					setTimeout(() => {
						document.body.removeChild(oForm);
					}, 100);
				}
			}
		);
	}
);