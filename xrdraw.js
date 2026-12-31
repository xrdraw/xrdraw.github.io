(function (global) {
	'use strict';

	function create(runtime) {
		const ctx = runtime.ctx;
		const art = [];
		let newArt = [];
		let newArtColor = null;
		let newArtSize = null;
		let drawingActive = false;
		let erasingActive = false;
		let color = '#ffffff';
		let strokeSize = 2;

		const eraseRadius = 25;

		function drawArt() {
			for (const stroke of art) {
				ctx.strokeStyle = stroke.color;
				ctx.lineWidth = stroke.size;
				global.XRCanvas.strokePath(ctx, stroke.points);
			}
		}

		function eraseArt(point) {
			for (const stroke of art) {
				stroke.points = stroke.points.filter((artPoint) => {
					const dx = artPoint.x - point.x;
					const dy = artPoint.y - point.y;
					return dx * dx + dy * dy > eraseRadius * eraseRadius;
				});
			}

			const remainingStrokes = art.filter((stroke) =>
				stroke.points.length > 0
			);
			art.splice(0, art.length, ...remainingStrokes);

		}

		function drawPoint(point) {
			newArt.push(point);
			ctx.strokeStyle = newArtColor;
			ctx.lineWidth = newArtSize;
			global.XRCanvas.strokePath(ctx, newArt);
		}

		function draw(gestureName, pointer) {
			if (drawingActive && pointer.points.length > 0) {
				for (let i = 0; i < pointer.points.length; i++) {
					drawPoint(pointer.points[i]);
				}
			}

			drawArt();
		}

		function startDrawing(gestureName, payload) {
			if (!payload || payload.target !== runtime.canvas) {
				return;
			}

			stopErasing();
			newArt = [];
			newArtColor = color;
			newArtSize = strokeSize;
			drawingActive = true;
			drawArt();
		}

		function stopDrawing() {
			if (drawingActive) {
				if (newArt.length > 0) {
					art.push({
						points: newArt,
						color: newArtColor,
						size: newArtSize
					});
					newArt = [];
					newArtColor = null;
					newArtSize = null;
				}
				drawingActive = false;
				drawArt();
			}
		}

		function erase(gestureName, pointer) {
			if (erasingActive && pointer.points.length > 0) {
				for (const point of pointer.points) {
					eraseArt(point);
				}
			}

			drawArt();
		}

		function startErasing(gestureName, payload) {
			if (
				!payload ||
				payload.target !== runtime.canvas
			) {
				return;
			}

			stopDrawing();
			erasingActive = true;
			drawArt();
		}

		function stopErasing() {
			if (erasingActive) {
				erasingActive = false;
				drawArt();
			}
		}

		function reset() {
			art.length = 0;
			newArt = [];
			newArtColor = null;
			newArtSize = null;
			drawingActive = false;
			erasingActive = false;
		}

		function setColor(nextColor) {
			color = nextColor;
		}

		function setStrokeSize(nextSize) {
			strokeSize = Math.max(1, Number(nextSize) || 1);
		}

		return {
			setColor,
			setStrokeSize,
			startDrawing,
			startErasing,
			stopErasing,
			stopDrawing,
			draw,
			erase,
			reset
		};
	}

	global.XRDraw = {
		create
	};
})(window);
