export const PHYSICS_CONFIG = Object.freeze({
  gravity: 1350,
  moveSpeed: 260,
  jumpVelocity: -520,
  maxFallSpeed: 850,
  interactRadius: 68,
});

/**
 * Axis-aligned bounding-box overlap test.
 */
export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Checks whether the player center is within interaction range of an object.
 */
export function isWithinInteractRange(
  player,
  obj,
  radius = PHYSICS_CONFIG.interactRadius,
) {
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  const ox = obj.x + obj.width / 2;
  const oy = obj.y + obj.height / 2;
  return Math.hypot(px - ox, py - oy) <= radius;
}

/**
 * Advances player movement and resolves AABB solid platform collisions
 * along X then Y axes for frame-rate-independent stability.
 */
export function stepPlayerPhysics(
  player,
  input = {},
  platforms = [],
  dt = 0,
  worldBounds = { width: 1280, height: 720 },
) {
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  player.vx = moveDir * PHYSICS_CONFIG.moveSpeed;

  if (input.jump && player.onGround) {
    player.vy = PHYSICS_CONFIG.jumpVelocity;
    player.onGround = false;
  }

  player.vy = Math.min(
    PHYSICS_CONFIG.maxFallSpeed,
    player.vy + PHYSICS_CONFIG.gravity * dt,
  );

  // Resolve horizontal movement
  player.x += player.vx * dt;
  for (const plat of platforms) {
    if (rectsOverlap(player, plat)) {
      if (player.vx > 0) {
        player.x = plat.x - player.width;
      } else if (player.vx < 0) {
        player.x = plat.x + plat.width;
      }
      player.vx = 0;
    }
  }

  // Clamp to horizontal world bounds
  if (player.x < 0) {
    player.x = 0;
  } else if (player.x + player.width > worldBounds.width) {
    player.x = worldBounds.width - player.width;
  }

  // Resolve vertical movement
  player.y += player.vy * dt;
  player.onGround = false;
  for (const plat of platforms) {
    if (rectsOverlap(player, plat)) {
      if (player.vy > 0) {
        player.y = plat.y - player.height;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0) {
        player.y = plat.y + plat.height;
        player.vy = 0;
      }
    }
  }

  return player;
}
