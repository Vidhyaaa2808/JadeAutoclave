/**
 * Creates a two-segment retrograde planetary epicycle arm configuration.
 */
export function createEpicycleArm({
  id,
  pivotX,
  pivotY,
  primaryLength = 90,
  secondaryLength = 52,
  primarySpeed = 1.1,
  secondarySpeed = -2.4,
  initialAngle = 0,
  tipRadius = 18,
}) {
  if (!id) {
    throw new Error('Epicycle arm id is required.');
  }

  return {
    id,
    pivotX,
    pivotY,
    primaryLength,
    secondaryLength,
    primarySpeed,
    secondarySpeed,
    initialAngle,
    tipRadius,
  };
}

/**
 * Computes deterministic world-space joint and tip positions from game time.
 */
export function computeEpicyclePositions(arm, timeSeconds = 0) {
  const theta1 = arm.initialAngle + arm.primarySpeed * timeSeconds;
  const elbowX = arm.pivotX + Math.cos(theta1) * arm.primaryLength;
  const elbowY = arm.pivotY + Math.sin(theta1) * arm.primaryLength;

  const theta2 = theta1 + arm.secondarySpeed * timeSeconds;
  const tipX = elbowX + Math.cos(theta2) * arm.secondaryLength;
  const tipY = elbowY + Math.sin(theta2) * arm.secondaryLength;

  return {
    pivot: { x: arm.pivotX, y: arm.pivotY },
    elbow: { x: elbowX, y: elbowY },
    tip: { x: tipX, y: tipY },
    tipRadius: arm.tipRadius,
  };
}

/**
 * Renders the epicycle arm assembly at the given game time.
 */
export function renderEpicycleArm(ctx, arm, timeSeconds = 0) {
  const { pivot, elbow, tip, tipRadius } = computeEpicyclePositions(arm, timeSeconds);

  ctx.save();
  ctx.strokeStyle = '#c8a96e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(pivot.x, pivot.y);
  ctx.lineTo(elbow.x, elbow.y);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();

  ctx.fillStyle = '#334d50';
  ctx.beginPath();
  ctx.arc(pivot.x, pivot.y, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e0a96d';
  ctx.beginPath();
  ctx.arc(elbow.x, elbow.y, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4ee1b5';
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, tipRadius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
