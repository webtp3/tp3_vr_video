(function () {
	// Keep flat FAL image markers facing the active camera, including after drag-look.
	if (window.AFRAME && !window.AFRAME.components['tp3-hotspot-billboard']) {
		window.AFRAME.registerComponent('tp3-hotspot-billboard', {
			init: function () { this.cameraPosition = new window.AFRAME.THREE.Vector3(); },
			tick: function () {
				var camera = this.el.sceneEl.camera;
				if (!camera) return;
				camera.getWorldPosition(this.cameraPosition);
				this.el.object3D.lookAt(this.cameraPosition);
			}
		});
	}
	function bindVrVideo(root) {
		if (root.dataset.tp3VrBound === '1') return;
		var video = root.querySelector('a-assets video, video');
		var startButton = root.querySelector('.tp3-vr-video__start');
		var controls = root.querySelector('.tp3-vr-video__controls');
		var panel = root.querySelector('.tp3-vr-video__panel');
		var panelTitle = root.querySelector('.tp3-vr-video__panel-title');
		var panelText = root.querySelector('.tp3-vr-video__panel-text');
		var panelLink = root.querySelector('.tp3-vr-video__panel-link');
		var panelClose = root.querySelector('.tp3-vr-video__panel-close');
		var scene = root.querySelector('a-scene');
		var cameraRig = root.querySelector('[id^="cameraRig-"]');
		var loader = root.querySelector('.tp3-vr-video__loader');

		if (!video) {
			console.warn('tp3_vr_video: kein Video gefunden');
			return;
		}

		root.dataset.tp3VrBound = '1';

		var vrButton = root.querySelector('[data-action="vr"]');
		if (startButton) startButton.hidden = root.dataset.autoplay !== '0';
		var vrSupported = false;
		var vrCheck = 0;
		if (vrButton) { vrButton.hidden = true; vrButton.disabled = true; }
		var xr = typeof navigator !== 'undefined' && navigator.xr;
		function updateVrAvailability() {
			var check = ++vrCheck;
			vrSupported = false;
			if (vrButton) { vrButton.hidden = true; vrButton.disabled = true; }
			if (!xr || typeof xr.isSessionSupported !== 'function') return Promise.resolve();
			return Promise.resolve().then(function () {
				return xr.isSessionSupported('immersive-vr');
			}).then(function (supported) {
				if (check !== vrCheck) return;
				vrSupported = supported === true;
				if (vrButton) { vrButton.hidden = !vrSupported; vrButton.disabled = !vrSupported; }
			}).catch(function () {
				// Unavailable hardware or permissions must never expose a desktop VR fallback.
			});
		}
		updateVrAvailability();
		if (xr && typeof xr.addEventListener === 'function') xr.addEventListener('devicechange', updateVrAvailability);
		if (startButton && startButton.textContent.trim() === 'VR starten') startButton.textContent = 'Video starten';

		// Mouse/touch uses pointer picking; immersive VR retains the gaze cursor.
		var hotspotCursor = root.querySelector('a-cursor');
		if (hotspotCursor && scene) {
			function updateHotspotCursor() {
				var immersive = typeof scene.is === 'function' && scene.is('vr-mode');
				hotspotCursor.setAttribute('cursor', { rayOrigin: immersive ? 'entity' : 'mouse', fuse: false });
				hotspotCursor.setAttribute('visible', immersive);
			}
			updateHotspotCursor();
			scene.addEventListener('enter-vr', updateHotspotCursor);
			scene.addEventListener('exit-vr', updateHotspotCursor);
		}

		function showLoader() {
			if (loader) {
				loader.hidden = false;
			}
		}

		function hideLoader() {
			if (loader) {
				loader.hidden = true;
			}
		}

		showLoader();

		video.muted = root.dataset.muted === '1';
		video.loop = root.dataset.loop === '1';
		video.playsInline = true;
		video.setAttribute('playsinline', 'playsinline');
		video.preload = 'auto';
		video.load();

		video.addEventListener('loadeddata', function () {
			hideLoader();
		});

		video.addEventListener('canplay', function () {
			hideLoader();
		});

		video.addEventListener('error', function () {
			console.error('video error', video.error, video.currentSrc);
			root.classList.remove('is-started');
			if (startButton) startButton.hidden = false;
			hideLoader();
		});

		function playVideo(automatic) {
			showLoader();
			if (startButton) startButton.hidden = true;
			return Promise.resolve().then(function () {
				return video.play();
			}).catch(function (error) {
				if (automatic && !video.muted) {
					video.muted = true;
					return video.play();
				}
				throw error;
			}).then(function () {
				root.classList.add('is-started');
				hideLoader();
			}).catch(function (error) {
				root.classList.remove('is-started');
				if (startButton) startButton.hidden = false;
				hideLoader();
				if (!automatic) console.warn('tp3_vr_video: Wiedergabe nicht gestartet', error);
			});
		}
		function pauseVideo() {
			video.pause();
		}

		if (startButton) {
			startButton.addEventListener('click', function (e) {
				e.preventDefault();
				e.stopPropagation();
				return playVideo();
			});
		}

		var cameraYaw = 0;
		var cameraPitch = 0;

		function applyCameraRotation() {
			if (!cameraRig) return;

			cameraRig.setAttribute('rotation', cameraPitch + ' ' + cameraYaw + ' 0');
		}

		function rotateCamera(deltaYaw, deltaPitch) {
			cameraYaw += deltaYaw;
			cameraPitch += deltaPitch;

			if (cameraPitch > 85) cameraPitch = 85;
			if (cameraPitch < -85) cameraPitch = -85;

			applyCameraRotation();
		}

		function resetCamera() {
			cameraYaw = 0;
			cameraPitch = 0;
			applyCameraRotation();
		}

		if (controls) {
			controls.addEventListener('click', function (event) {
				var button = event.target.closest('[data-action]');
				if (!button) return;

				event.preventDefault();
				event.stopPropagation();

				var action = button.getAttribute('data-action');

				if (action === 'play') playVideo();
				if (action === 'pause') pauseVideo();

				if (action === 'mute') {
					video.muted = !video.muted;
					button.textContent = video.muted ? 'Unmute' : 'Mute';
				}

				if (action === 'vr' && vrSupported && scene && typeof scene.enterVR === 'function') {
					try {
						Promise.resolve(scene.enterVR()).catch(function () { updateVrAvailability(); });
					} catch (error) { updateVrAvailability(); }
				}

				if (action === 'left') rotateCamera(-30, 0);
				if (action === 'right') rotateCamera(30, 0);
				if (action === 'up') rotateCamera(0, -10);
				if (action === 'down') rotateCamera(0, 10);
				if (action === 'reset') resetCamera();
			});
		}

		var panelAnchor = null;
		function positionPanel(event) {
			if (!panel || panel.hidden) return;
			var stage = panel.parentElement;
			var rect = stage.getBoundingClientRect();
			var width = stage.clientWidth;
			var height = stage.clientHeight;
			if (!width || !height || !rect.width || !rect.height) return;
			var detail = event && event.detail || {};
			var input = detail.mouseEvent || detail.touchEvent || event;
			var touch = input && input.changedTouches && input.changedTouches[0];
			var point = touch || input;
			if (point && Number.isFinite(point.clientX) && Number.isFinite(point.clientY)) {
				panelAnchor = {x: (point.clientX - rect.left) / rect.width, y: (point.clientY - rect.top) / rect.height};
			} else if (event) {
				// Gaze/controller events have no pointer coordinates.
				var hit = detail.intersection && detail.intersection.point;
				if (hit && scene && scene.camera) {
					var projected = hit.clone().project(scene.camera);
					panelAnchor = {x: (projected.x + 1) / 2, y: (1 - projected.y) / 2};
				} else {
					panelAnchor = {x: 0.5, y: 0.5};
				}
			}
			var anchor = panelAnchor || {x: 0.5, y: 0.5};
			var gap = 12;
			panel.style.width = width < 600 ? Math.max(0, width - 24) + 'px' : '';
			var panelWidth = panel.offsetWidth;
			var panelHeight = panel.offsetHeight;
			var x = anchor.x * width + gap;
			var y = anchor.y * height + gap;
			if (x + panelWidth > width - gap) x = anchor.x * width - panelWidth - gap;
			if (y + panelHeight > height - gap) y = anchor.y * height - panelHeight - gap;
			if (width < 600) { x = gap; y = height - panelHeight - gap; }
			panel.style.left = Math.max(gap, Math.min(x, width - panelWidth - gap)) + 'px';
			panel.style.top = Math.max(gap, Math.min(y, height - panelHeight - gap)) + 'px';
		}

		function closePanel() {
			if (!panel || panel.hidden) return;
			var restoreFocus = panel.contains(document.activeElement);
			panel.hidden = true;
			if (restoreFocus && scene && scene.canvas) {
				scene.canvas.setAttribute('tabindex', '-1');
				scene.canvas.focus({preventScroll: true});
			}
		}
		if (panel) {
			panel.setAttribute('role', 'dialog');
			panel.setAttribute('aria-label', 'Hotspot-Information');
			panel.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
			panel.addEventListener('click', function (event) { event.stopPropagation(); });
			document.addEventListener('keydown', function (event) {
				if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); closePanel(); }
			});
			document.addEventListener('pointerdown', function (event) {
				if (!panel.hidden && !panel.contains(event.target)) closePanel();
			});
			window.addEventListener('resize', function () { positionPanel(); });
		}
		if (panelClose && panel) panelClose.addEventListener('click', closePanel);

		root.querySelectorAll('.tp3-vr-hotspot').forEach(function (hotspot) {
			if (window.AFRAME && hotspot.hasAttribute('tp3-hotspot-billboard')) {
				hotspot.setAttribute('tp3-hotspot-billboard', '');
			}
			hotspot.addEventListener('click', function (event) {
				if (!panel || !panelTitle || !panelText || !panelLink) return;
				panelTitle.textContent = hotspot.dataset.title || '';
				panelText.textContent = hotspot.dataset.text || '';
				var url = hotspot.dataset.url || '';

				if (url) {
					panelLink.hidden = false;
					panelLink.href = url;
				} else {
					panelLink.hidden = true;
					panelLink.removeAttribute('href');
				}

				panel.hidden = false;
				positionPanel(event);
				if (panelClose) panelClose.focus({preventScroll: true});
			});
		});

		// Autoplay is attempted on initialisation; the start button is only a fallback.
		if (root.dataset.autoplay !== '0') playVideo(true);
	}

	window.addEventListener('load', function () {
		document.querySelectorAll('[data-tp3-vr-video="1"]').forEach(bindVrVideo);
	});
	function enableDragLook(root) {
		var camera = root.querySelector('a-camera');
		var sceneCanvas = root.querySelector('canvas');
		if (!camera || !sceneCanvas) return;

		var dragging = false;
		var lastX = 0;
		var lastY = 0;

		function getRotation() {
			return camera.getAttribute('rotation') || { x: 0, y: 0, z: 0 };
		}

		function setRotation(x, y) {
			if (x > 85) x = 85;
			if (x < -85) x = -85;
			camera.setAttribute('rotation', { x: x, y: y, z: 0 });
		}

		sceneCanvas.addEventListener('mousedown', function (e) {
			dragging = true;
			lastX = e.clientX;
			lastY = e.clientY;
		});

		window.addEventListener('mouseup', function () {
			dragging = false;
		});

		window.addEventListener('mousemove', function (e) {
			if (!dragging) return;

			var dx = e.clientX - lastX;
			var dy = e.clientY - lastY;
			lastX = e.clientX;
			lastY = e.clientY;

			var rotation = getRotation();
			setRotation(
				Number(rotation.x || 0) - dy * 0.2,
				Number(rotation.y || 0) - dx * 0.2
			);
		});

		sceneCanvas.addEventListener('touchstart', function (e) {
			if (!e.touches[0]) return;
			dragging = true;
			lastX = e.touches[0].clientX;
			lastY = e.touches[0].clientY;
		}, { passive: true });

		sceneCanvas.addEventListener('touchmove', function (e) {
			if (!dragging || !e.touches[0]) return;

			var dx = e.touches[0].clientX - lastX;
			var dy = e.touches[0].clientY - lastY;
			lastX = e.touches[0].clientX;
			lastY = e.touches[0].clientY;

			var rotation = getRotation();
			setRotation(
				Number(rotation.x || 0) - dy * 0.2,
				Number(rotation.y || 0) - dx * 0.2
			);
		}, { passive: true });

		sceneCanvas.addEventListener('touchend', function () {
			dragging = false;
		}, { passive: true });
	}
	// setTimeout(function () {
	// 	enableDragLook(root);
	// }, 800);
})();
