(async function () {
	'use strict';

	try {
		const runtime = await window.XRVis.setup();
		const draw = window.XRDraw.create(runtime);
		draw.setColor('white');
		draw.setStrokeSize(2);

		const strokeSize = document.getElementById('stroke-size');
		strokeSize.addEventListener('input', () => {
			draw.setStrokeSize(strokeSize.value);
		});
		
		const colorToggles = document.querySelectorAll('#color-selector .color-toggle');

		for (const colorToggle of colorToggles) {
			colorToggle.style.setProperty('--color', colorToggle.dataset.color);
			colorToggle.addEventListener('click', () => {
				const color = colorToggle.dataset.color;
				draw.setColor(color);

				for (const toggle of colorToggles) {
					toggle.setAttribute('aria-pressed',String(toggle === colorToggle));
				}
			});
		}

		const framework = window.XRGesture.create({
			runtime,
			plugins: [{
				plugin: draw,
				gesture: 'pinch',
				hand: 'Left',
				handler: 'startDrawing'
			}, {
				plugin: draw,
				gesture: 'pinch-end',
				hand: 'Left',
				handler: 'stopDrawing'
			}, {
				plugin: draw,
				gesture: 'pointer-left',
				finger: 'index',
				joint: 'tip',
				handler: 'draw'
			}, {
				plugin: draw,
				gesture: 'pinch',
				hand: 'Right',
				handler: 'startErasing'
			}, {
				plugin: draw,
				gesture: 'pinch-end',
				hand: 'Right',
				handler: 'stopErasing'
			}, {
				plugin: draw,
				gesture: 'pointer-right',
				joint: 'tip',
				handler: 'erase'
			}]
		});

		framework.start();

		const showHandsToggle = document.getElementById('show-hands-toggle');
		showHandsToggle.addEventListener('click', () => {
			const showHandsEnabled = framework.toggleShowHands();
			showHandsToggle.setAttribute('aria-label', showHandsEnabled ? 'Hide detected hands' : 'Show detected hands');
			showHandsToggle.setAttribute('aria-pressed', String(showHandsEnabled));
		});
	} catch (error) {
		console.error('XR application setup failed:', error);
		alert(error);
	}
})();