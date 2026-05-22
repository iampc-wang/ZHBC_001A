sap.ui.define([], function() {
	"use strict";
	return Object.freeze({
		GENERAL: {
			MESSAGETOAST_DELAY: 5000,
			MESSAGETOAST_CLOSE_ON_NAV: false,
			BUSY_INDICATOR_DELAY: 1
		},
		ROUTES: {
			DISPLAY: "Display",
			CREATE: "Create",
			Edit: "Edit"
		},
		VARIABLE: {

		},
		MODEL: {
			FORMATS_MODEL: {
				NAME: "Formats",
				PROPERTIES: {
					NAME: "BiztypeName",
					CODE: "BiztypeCode",
					NODE: "Remarks",
					SUBS: "subs"
				}
			},
			APP_MODEL: {
				NAME: "appProperties",
				PROPERTIES: {
					TITLE:"/title",
					IS_BUSY: "/busy",
					IS_CLOSE: "/close",
					IS_UPLOAD: "/upload",
					IS_METADATA_LOADED: "/isMetadataLoaded",
					DELAY: "/delay",
					ATTACHMENTS_AVAILABLE: "/AttachmentsAvailable",
					IS_STARTUP_CREATE: "/isStartupCreate",
					IS_CREATE_MODE: "/isCreateMode" // Create : true | Edit: false
				}
			},
			DATA_HEAD_MODEL: {
				NAME: "dataHeader",
				PROPERTIES: {
					PROJ_NUM: "/projNum",
					PROJ_NAME: "/projName",
					FLOOR: "/floor",
					PARCI_FORM: "/parciForm",
					DATE_TIME: "/dateTime",
					MEETING_THEME: "/meetingTheme",
					MEETING_CON: "/meetContent"
				}
			},
			ATTACHMENT_MODEL: {
				NAME: "attachmentModel",
				PROPERTIES: {

				}
			},
			DATA_CUSTOM_MODEL: {
				NAME: "dataHeader",
				PROPERTIES: {
					PROJ_NUM: "/projNum",
					PROJ_NAME: "/projName",
					FLOOR: "/floor",
					PARCI_FORM: "/parciForm",
					DATE_TIME: "/dateTime",
					MEETING_THEME: "/meetingTheme",
					MEETING_CON: "/meetContent"
				}
			}
		},
		ELEMENTNAME: {

		}
	});
}, true);