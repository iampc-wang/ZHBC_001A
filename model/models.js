sap.ui.define(
	[
		"sap/ui/model/json/JSONModel",
		"sap/ui/Device"
	],
	function (JSONModel, Device) {
		"use strict";

		return {

			createDeviceModel: function () {
				var oModel = new JSONModel(Device);
				oModel.setDefaultBindingMode("OneWay");
				return oModel;
			},

			// 初始化本地数据集
			_initialLocalData: function () {

				var localData = {
					appProperties: {
						busy: false
					},
					item: {},
					data: []
				};
				return localData;
			},

			// 创建本地模型
			createLocalModel: function () {
				var oModel = new JSONModel(this._initialLocalData());
				oModel.setSizeLimit(9999);
				return oModel;
			}
		};
	}
);