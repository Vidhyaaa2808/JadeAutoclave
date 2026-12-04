/**
 * Computes CSS dimensions and uniform scale factor to fit a logical canvas
 * inside a viewport while preserving aspect ratio.
 */
export function computeViewportFit(viewportWidth, viewportHeight, logicalWidth, logicalHeight) {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const scale = Math.min(safeW / logicalWidth, safeH / logicalHeight);

  return {
    cssWidth: Math.floor(logicalWidth * scale),
    cssHeight: Math.floor(logicalHeight * scale),
    scale,
  };
}

/**
 * Maps browser client coordinates (e.g. MouseEvent clientX/clientY) into
 * logical game coordinates.
 */
export function mapClientToLogical(clientX, clientY, rect, logicalWidth, logicalHeight) {
  const width = rect.width > 0 ? rect.width : 1;
  const height = rect.height > 0 ? rect.height : 1;

  return {
    x: ((clientX - rect.left) / width) * logicalWidth,
    y: ((clientY - rect.top) / height) * logicalHeight,
  };
}

/**
 * Creates and manages the responsive HTML5 Canvas inside the given container.
 */
export function createCanvasController(container, config) {
  if (!container) {
    throw new Error('Canvas container element is required.');
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', `${config.title} canvas`);
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('2D rendering context is unavailable.');
  }

  container.replaceChildren(canvas);

  const resize = () => {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const { cssWidth, cssHeight } = computeViewportFit(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
      config.logicalWidth,
      config.logicalHeight,
    );

    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    canvas.width = Math.round(config.logicalWidth * dpr);
    canvas.height = Math.round(config.logicalHeight * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const clientToLogical = (clientX, clientY) =>
    mapClientToLogical(
      clientX,
      clientY,
      canvas.getBoundingClientRect(),
      config.logicalWidth,
      config.logicalHeight,
    );

  resize();
  window.addEventListener('resize', resize);

  const destroy = () => {
    window.removeEventListener('resize', resize);
  };

  return {
    canvas,
    ctx,
    logicalWidth: config.logicalWidth,
    logicalHeight: config.logicalHeight,
    resize,
    clientToLogical,
    destroy,
  };
}
