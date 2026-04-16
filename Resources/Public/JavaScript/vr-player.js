(function () {
	function bindVrVideo(root) {
		var video = root.querySelector('.tp3-vr-video__source, a-assets video');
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
			// hideLoader();
		});

		video.addEventListener('canplay', function () {
			// hideLoader();
		});

		video.addEventListener('error', function () {
			console.error('video error', video.error, video.currentSrc);
			// hideLoader();
		});

		function playVideo() {
			showLoader();

			video.play().then(function () {
				root.classList.add('is-started');
				hideLoader();
			}).catch(function (err) {
				console.error('play failed', err);
				// hideLoader();
			});
		}
		function pauseVideo() {
			video.pause();
		}

		if (startButton) {
			startButton.addEventListener('click', function (e) {
				e.preventDefault();
				e.stopPropagation();
				playVideo();
			});
		}

		var cameraYaw = 0;
		var cameraPitch = 0;

		function applyCameraRotation() {
			if (!cameraRig) return;

			// cameraRig.setAttribute('rotation', cameraPitch + ' ' + cameraYaw + ' 0');
			cameraRig.setAttribute('rotation', '0 180 0');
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
		if (startButton) {
			startButton.addEventListener('click', function (e) {
				e.preventDefault();
				e.stopPropagation();
				playVideo();
			});
		}

		if (controls) {
			controls.addEventListener('click', function (event) {
				console.log('controls clicked', event.target);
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

				if (action === 'vr' && scene && typeof scene.enterVR === 'function') {
					scene.enterVR();
				}

				if (action === 'left') rotateCamera(-30, 0);
				if (action === 'right') rotateCamera(30, 0);
				if (action === 'up') rotateCamera(0, -10);
				if (action === 'down') rotateCamera(0, 10);
				if (action === 'reset') resetCamera();
			});
		}

		root.querySelectorAll('.tp3-vr-hotspot').forEach(function (hotspot) {
			hotspot.addEventListener('click', function () {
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
			});
		});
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
