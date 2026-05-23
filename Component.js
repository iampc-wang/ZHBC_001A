sap.ui.define(
	[
		"sap/ui/core/UIComponent",
		"sap/ui/Device",
		"ZHBC_001A/model/models",
		"sap/ui/model/json/JSONModel",
		"sap/ui/core/IconPool"
	],
	function (UIComponent, Device, models, JSONModel, IconPool) {
		"use strict";

		return UIComponent.extend(
			"ZHBC_001A.Component",

			{
				metadata: {
					interfaces: ["sap.ui.core.IAsyncContentCreation"],
					manifest: "json"
				},

				initIconPool: function () {
					var oObj = {
						bbfx: "e900",   //报表分析
						cgddgl: "e901", //采购订单管理
						cbgl: "e902",   //成本管理
						djywgl: "e903", //多经业务管理
						fk: "e904",   //费控
						htgl: "e905", //合同管理
						jcwy: "e906", //基础物业
						jsgl: "e907", //结算管理
						khgl: "e908", //客户管理
						kcgl: "e909", //库存管理
						nhgl: "e90a", //能耗管理
						swgl: "e90b", //税务管理
						ysgl: "e90c", //验收管理
						yusgl: "e90d",//预算管理
						zcgl: "e90e", //招采管理
						zsjgl: "e90f", //主数据管理
						zy: "e910",    //主页
						zygs: "e911",  //专业公司
						zicgl: "e912", //资产管理
						zjgl: "e913",  //资金管理
						cpsc: "e914",  //橙品商城
						syyj: "e915",  //首页预警
						syyj2: "e916"
					};
					for (var k in oObj) {
						IconPool.addIcon(k, 'customfont', 'icomoon', oObj[k]);
					}

				},

				init: function () {
					this.initIconPool(); // 初始化图标库

					// call the base component's init function
					UIComponent.prototype.init.apply(this, arguments);

					// set the device model
					this.setModel(models.createDeviceModel(), "device");
                    // set the local model
					this.setModel(models.createLocalModel(), "localModel");
					// set the local model - default
					this.setModel(models.createLocalModel());

					if (jQuery.sap.getUriParameters().get("BPMURL")) {
						var url = window.location.href.split('BPMURL=')[1].replace('(bpm)/', '#/');
						if (jQuery.device.is.iphone || sap.ui.Device.os.ios === true) {
							window.location.href = url;
						} else {
							var canOpen = window.open(url, '_blank');

							// 如果弹窗打开失败，说明可能不允许弹窗
							if (canOpen === null) {
								alert("请在浏览器配置中允许弹出窗口");
								return false;
							} else {
								// 如果弹窗打开成功，则关闭它并返回true
								canOpen.close();
								window.close();
								window.open(url);
							}
						}
						//苹果手机使用windows.open跳转异常，默认为desktop
						//window.location.href = url;
						//window.location.href = "about:blank";
					}

					//this.getRouter().initialize();
				}
			}
		);
	}
);