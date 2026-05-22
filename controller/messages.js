sap.ui.define([
	"sap/m/MessagePopover",
	"sap/m/MessagePopoverItem",
	"sap/m/Button",
	"sap/m/Bar",
	"sap/m/MessageBox",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"ZHBC_001A/controller/designMode"
], function(MessagePopover, MessagePopoverItem, Button, Bar, MessageBox, MessageToast, JSONModel, designMode) {
	"use strict";

	//--
	function fnParseError(oParameter) {
		var sMessage = "",
			sDetails = "",
			oParameters = null,
			oError = {};
		oParameters = oParameter.getParameters ? oParameter.getParameters() : oParameter;
		sMessage = oParameters.message || oParameters.response.message;
		sDetails = oParameters.responseText || oParameters.response.responseText;

		if (jQuery.sap.startsWith(sDetails || "", "{\"error\":")) {
			var oErrModel = new JSONModel();
			oErrModel.setJSON(sDetails);
			sMessage = oErrModel.getProperty("/error/message/value");
		}

		oError.sDetails = sDetails;
		oError.sMessage = sMessage;
		return oError;
	}

	//-
	function createMessagePopover(oContext, oEvent) {
		if (!oContext._MessagePopover) {
			var oMessageTemplate = new MessagePopoverItem({
				type: '{type}',
				title: '{title}',
				description: '{description}',
				subtitle: '{subtitle}'
			});

			oContext._MessagePopover = new MessagePopover({
				items: {
					path: '/messages/content',
					template: oMessageTemplate
				}
			});
		}
		oContext.getView().addDependent(oContext._MessagePopover);
		oContext._MessagePopover.setModel(oContext._JSONModel);
		oContext._MessagePopover.openBy(oEvent.getSource());

	}

	//--
	return {

		//---
		convertODataErrorMessage: function(oContext) {
			var aReturn = this.getODataReturns(oContext.oError);
			oContext._JSONModel.setProperty("/returns", aReturn, false);
			//
			this.convertMessage(oContext, "/returns");
		},

		//---
		convertMessage: function(oContext, sPath) {

			var aMessageInData = oContext._JSONModel.getProperty(sPath);
			if (aMessageInData === null) {
				aMessageInData = [];
			}

			var aMessageItems = [];
			var iCounterE = 0;

			for (var i = 0; i < aMessageInData.length; i++) {
				var oMessageItem = {
					type: {
						"A": sap.ui.core.MessageType.Error,
						"E": sap.ui.core.MessageType.Error,
						"W": sap.ui.core.MessageType.Warning,
						"S": sap.ui.core.MessageType.Success,
						"I": sap.ui.core.MessageType.Information
					}[aMessageInData[i].Type] || "",
					title: aMessageInData[i].Message,
					subtitle: aMessageInData[i].Parameter + aMessageInData[i].Field + aMessageInData[i].MessageV1,
					description: aMessageInData[i].Id + aMessageInData[i].Number + "-" + aMessageInData[i].MessageV2
				};
				if (oMessageItem.type === "Error") {
					iCounterE = iCounterE + 1;
				}
				aMessageItems.push(oMessageItem);
			}

			var oMessage = {
				buttonWidth: aMessageItems.length > 0 ? "5em" : "0em",
				counter: aMessageItems.length,
				content: aMessageItems,
				counterE: iCounterE
			};
			oContext._JSONModel.setProperty("/messages", oMessage, false);

		},

		//--
		getODataReturns: function(oParameter) {
			var oErrro = fnParseError(oParameter);
			var sDetails = oErrro.sDetails;
			var aErrorDetails = [];
			var oReturn = {
				Field: "",
				Id: "00",
				LogMsgNo: "000000",
				LogNo: "",
				Message: oErrro.sMessage,
				MessageV1: "",
				MessageV2: "",
				MessageV3: "",
				MessageV4: "",
				Number: "999",
				Parameter: "",
				Row: 0,
				System: "",
				Type: "E"
			};
			var sReturn, aReturn, oErrModel;
			if (jQuery.sap.startsWith(sDetails || "", "{\"error\":")) {
				oErrModel = new JSONModel();
				oErrModel.setJSON(sDetails);
				aErrorDetails = oErrModel.getProperty("/error/innererror/errordetails");
			}

			for (var i = 0; i < aErrorDetails.length; i++) {
				if (aErrorDetails[i].target === "exceptions") {
					sReturn = aErrorDetails[i].message;
					oErrModel.setJSON(sReturn);
					aReturn = oErrModel.getProperty("/EXCEPTIONS");
					return aReturn;
				}
			}

			if (!aReturn) {
				aReturn = [];
			}
			if (aReturn && aReturn.length === 0) {
				aReturn.push(oReturn);
				return aReturn;
			}

		},

		//--
		showODataError: function(oParameter, sTitle) {
			var oErrorDetails = fnParseError(oParameter);
			MessageBox.show(oErrorDetails.sMessage, {
				icon: MessageBox.Icon.ERROR,
				title: sTitle,
				details: oErrorDetails.sDetails,
				actions: MessageBox.Action.CLOSE,
				onClose: null,
				styleClass: designMode.getCompactCozyClass()
			});
		},

		//---
		showODataErrorText: function(oError) {
			MessageToast.show(fnParseError(oError).sMessage, {
				width: "20em",
				my: sap.ui.core.Popup.Dock.CenterCenter,
				at: sap.ui.core.Popup.Dock.CenterCenter
			});
		},

		getODataError: function(oErr) {
			var sShowMessage = "";
			var sJson = JSON.parse(oErr.responseText);
			var sMessage = sJson.error.message.value;
			var oMessage = "";
			try {
				oMessage = JSON.parse(sMessage);
				if (oMessage) {
					var aError = oMessage.Error;
					aError.forEach(function(oItem) {
						sShowMessage += oItem.message + "\n";
					});
					return {
						ErrorList: aError,
						ErrorMsg: sShowMessage
					};
				} else {
					return null;
				}
			} catch (e) {
				if (sMessage) {
					return {
						ErrorList: [],
						ErrorMsg: sMessage
					};
				} else {
					return null;
				}
			}

		},

		//---
		showError: function(sText, cfn) {
			MessageBox.error(sText, {
				styleClass: designMode.getCompactCozyClass(),
				actions: MessageBox.Action.CLOSE,
				onClose: function(sButton) {
					if (sButton === MessageBox.Action.CLOSE) {
						if (cfn) {
							cfn.call();
						}
					}
				}

			});
		},
		showErrorAdapt: function(oErr) {
			var sShowMessage = "";
			var sJson = JSON.parse(oErr.responseText);
			var sMessage = sJson.error.message.value;
			var oMessage = "";
			try {
				oMessage = JSON.parse(sMessage);
				if (oMessage) {
					var aError = oMessage.Error;
					aError.forEach(function(oItem) {
						sShowMessage += oItem.message + "\n";
					});
					this.showError(sShowMessage);
				}

			} catch (e) {
				if(sMessage){
					this.showError(sMessage);
				}
			}
		},
		//---
		showWarning: function(sText) {
			MessageBox.warning(sText, {
				styleClass: designMode.getCompactCozyClass()
			});
		},

		//---
		showInformation: function(sText) {
			MessageBox.information(sText, {
				styleClass: designMode.getCompactCozyClass()
			});
		},

		showConfirm: function(sText, sTitle, sfn, cfn) {
			MessageBox.confirm(sText, {
				title: sTitle,
				actions: ["是", "否"],
				initialFocus: sap.m.MessageBox.Action.CANCEL,
				onClose: function(sButton) {
					if (sButton === "是") {
						if (sfn) {
							sfn.call();
						}
					} else if (sButton === "否") {
						// Do something
						if (cfn) {
							cfn.call();
						}
					} else if (sButton === "Custom Button") {
						// Do something
					}
				}

			});
		},
		
		showCancelConfirm: function(sText, sTitle, sfn, cfn) {
			MessageBox.confirm(sText, {
				title: sTitle,
				actions: ["是", "否"],
				initialFocus: sap.m.MessageBox.Action.CANCEL,
				onClose: function(sButton) {
					if (sButton === "是") {
						if (sfn) {
							sfn.call();
						}
					} else if (sButton === "否") {
						// Do something
						if (cfn) {
							cfn.call();
						}
					} else if (sButton === "Custom Button") {
						// Do something
					}
				}

			});
		},

		//---Toast
		showText: function(sText) {
			MessageToast.show(sText, {
				width: "20em",
				my: sap.ui.core.Popup.Dock.Center,
				at: sap.ui.core.Popup.Dock.Center
			});
		},

		//---
		showMessagePopover: function(oContext, oEvent) {
			createMessagePopover(oContext, oEvent);
		},

		//---
		createMessageButton: function(oContext) {

			var oView = oContext.getView();
			if (oView.getMetadata()._sClassName !== "sap.ui.core.mvc.XMLView") {
				return;
			}
			if (!oView.getContent() || oView.getContent().length === 0) {
				return;
			}
			if (oView.getContent()[0].getMetadata()._sClassName !== "sap.m.Page") {
				return;
			}

			var oPage = oView.getContent()[0];
			var oBlankBar = new Bar();
			var oBlankButton = new Button({
				width: "0em"
			});

			if (oPage.getCustomHeader() === null) {
				oPage.addAggregation("customHeader", oBlankBar);
			}
			var oCustHeader = oPage.getCustomHeader();

			if (!oContext._MessageButton) {
				oContext._MessageButton = new Button({
					text: "{/messages/counter}",
					type: "Emphasized",
					icon: "sap-icon://message-popup",
					width: "{/messages/buttonWidth}",
					visible: true,
					press: function(oEvent) {
						createMessagePopover(oContext, oEvent);
					}
				});
				oCustHeader.insertContentLeft(oContext._MessageButton, 0);
				if (oCustHeader.getContentMiddle().length === 0) {
					oCustHeader.insertContentMiddle(oBlankButton, 0);
				}
			}
		},

		//---ȷ
		confirmAction: function(sTitle, sText, sChannelId, sEventId, oContext) {
			MessageBox.confirm(sText, {
				title: sTitle,
				icon: MessageBox.Icon.WARNING,
				actions: [
					MessageBox.Action.YES, MessageBox.Action.NO
				],
				onClose: function(sResult) {
					oContext._result = sResult;

					oContext.getEventBus().publish(sChannelId, sEventId, oContext);
				},
				styleClass: designMode.getCompactCozyClass()
			});
		}
	};
});