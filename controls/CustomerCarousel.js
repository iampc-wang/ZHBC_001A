// Provides control sap.demo.controls.XNavigationListItem.
sap.ui.define(["jquery.sap.global", "sap/ui/core/Control", "sap/ui/core/Icon"],
	function(jQuery, Control, Icon) {
		"use strict";
		return Control.extend('ZHBC_001A.controls.CustomerCarousel', {
			metadata: {
				properties: {
					title: {
						type: "string"
					},
					height: {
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
				defaultAggregation: "items",
				aggregations: {
					items: {
						type: "ZHBC_001A.controls.CustomerCarouselItem",
						multiple: true,
						singularName: "item"
					}
				}
			},
			nIndex: 0,
			init: function() {

			},
			offsetTop: 0,
			maxLength: 3,
			onAfterRendering: function(oEvent) {
				var that = this;
				var $oControl = $("#" + oEvent.srcControl.sId);
				var aSpan = this.$().find(".tab").find("span");
				$(aSpan[0]).addClass("on");
				if (this.getItems().length > 1) {
					var oInterval = setInterval(this.swapForm.bind(this), 3000);
					for (let i = 0; i < aSpan.length; i++) {
						$(aSpan[i]).mouseover(function(oEvent) {
							that.nIndex = i - 1;
							clearInterval(oInterval);
							that.swapForm();
						});
						$(aSpan[i]).mouseleave(function(oEvent) {
							clearInterval(oInterval);
							oInterval = setInterval(that.swapForm.bind(that), 3000);
						})
					}
				}

			},

			swapForm: function() {
				var that = this;
				var oBox = this.$().find(".initpage-info-carousel-box");
				var aSpan = this.$().find(".tab").find("span");
				for (var j = 0; j < aSpan.length; j++) {
					$(aSpan[j]).removeClass("on");
				}
				this.nIndex++;
				if (this.nIndex >= this.getItems().length) {
					this.nIndex = this.getItems().length;
					oBox.css({
						top: -this.nIndex * 90 + "px"
					});
					oBox.css({
						transition: "all, linear, 1s"
					});
					// 此处就是我们为实现无缝轮播，做的手脚 
					// 通过延时定时器，当图片过渡完，立刻马上切换到第一张图片
					var timer = setTimeout(function() {
						that.nIndex = 0; // 第一张图片
						$(aSpan[2]).removeClass("on");
						$(aSpan[0]).addClass("on");
						oBox.css({
							transition: ""
						});; // 无过度
						oBox.css({
							top: 0 + "px"
						});
						clearTimeout(timer);
					}, 700);
				} else {
					oBox.css({
						top: -this.nIndex * 90 + "px"
					});
					oBox.css({
						transition: "all, linear, 1s"
					});
				}
				$(aSpan[this.nIndex]).addClass("on");
			},

			onclick: function(oEvent) {
				this.fireClick(oEvent);
				oEvent.preventDefault();
			},

			renderer: {
				render: function(oRm, oControl) {
					var aClass = oControl.aCustomStyleClasses;
					var sDiv = "<div class='";
					for (var i = 0; i < aClass.length; i++) {
						sDiv += aClass[i] + " "
					}
					sDiv += "zcarousel-box' ";
					oRm.write(sDiv);
					oRm.writeControlData(oControl);
					oRm.write(">");
					oRm.write("<ul class='initpage-info-carousel-box'");
					oRm.write(">");
					// Render the flex items
					this.renderItems(oControl, oRm);
					oRm.write("</ul>");
					if(oControl.getItems().length > 1){
						oRm.write('<div class="tab">');
						for (var j = 0; j < oControl.getItems().length; j++) {
							if(j > oControl.maxLength - 1){
								break;
							}
							oRm.write("<span></span>");
							
						}
						oRm.write("</div>");
					}
					
					oRm.write("</div>");
				},

				renderItems: function(oControl, oRm) {
					var aChildren = oControl.getItems(),
						sWrapperTag = '';

					for (var i = 0; i < aChildren.length; i++) {
						this.renderItem(aChildren[i], "li", oRm);
						oControl.addAggregation("items", aChildren[i], true);
					}
				},
				renderItem: function(oItem, sWrapperTag, oRm) {
					oRm.renderControl(oItem);
				}
			},

			swapFormat: function() {
				let img_box = document.querySelector('.zcarousel-box');
				let imgs = document.querySelectorAll('img');
				let sel_box = document.querySelector('.sel_box')
				let lis = sel_box.querySelectorAll('li');
				//	let left_btn = document.querySelector('.left_btn');
				//	let right_btn = document.querySelector('.right_btn');
				// 记录第几张图片

				let timer = null; // 定时器

				// 设置图片容器大小
				// imgContainerW：img_box本身宽度，为400
				let imgContainerW = img_box.offsetWidth
				img_box.style.width = imgContainerW * imgs.length + 'px'
					// 设置容器位置
				img_box.style.left = 0 + 'px';

				// 设置第一个小图片作为当前按钮
				lis[0].className = 'cur'

				this.index++; // 进入下一张图片
				// 如果是在最后一张图片
				if (this.index >= 4) {
					// 此处是为了防止频繁点击按钮，index++，导致index超过4，变成5、6、7...
					// 当index>=4，我们强行让其等于4,类似防抖
					this.index = 4;
					img_box.style.transition = 'all, linear, 1s';
					img_box.style.left = -this.index * imgContainerW + 'px';
					for (let i = 0; i < lis.length; i++) {
						lis[i].className = '';
					}
					// 修改小图标的样式
					lis[0].className = 'cur'

					// 此处就是我们为实现无缝轮播，做的手脚 
					// 通过延时定时器，当图片过渡完，立刻马上切换到第一张图片
					setTimeout(function() {
						this.index = 0; // 第一张图片
						img_box.style.transition = ''; // 无过度
						swapImg();
					}, 1500)

					// 如果是其它图片，正常过渡切换
				} else {
					img_box.style.transition = 'all, linear, 1.5s';
					swapImg();
				}
			}

		});

	});