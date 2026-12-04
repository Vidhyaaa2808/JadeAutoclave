export const OBJECT_TYPES = Object.freeze({
  VALVE: 'valve',
  SOLENOID: 'solenoid',
  JADE_TABLET: 'jade_tablet',
  CRYSTAL_BEAM: 'crystal_beam',
  PLATFORM: 'platform',
});

/**
 * Creates a reusable interactive or structural world object with
 * consistent bounds and interaction affordance metadata.
 */
export function createInteractiveObject({
  id,
  type,
  x,
  y,
  width,
  height,
  label = '',
  active = false,
}) {
  if (!id || !Object.values(OBJECT_TYPES).includes(type)) {
    throw new Error(`Invalid object definition: id=${id}, type=${type}`);
  }

  return {
    id,
    type,
    x,
    y,
    width,
    height,
    label,
    active,
  };
}

/**
 * Renders an interactive object with a clear visual affordance.
 */
export function renderInteractiveObject(ctx, obj, { highlighted = false } = {}) {
  ctx.save();

  switch (obj.type) {
    case OBJECT_TYPES.PLATFORM:
      ctx.fillStyle = '#334d50';
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      ctx.fillStyle = '#4f7578';
      ctx.fillRect(obj.x, obj.y, obj.width, 4);
      break;

    case OBJECT_TYPES.VALVE:
      ctx.fillStyle = obj.active ? '#e0a96d' : '#9b7b56';
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      break;

    case OBJECT_TYPES.SOLENOID:
      ctx.fillStyle = obj.active ? '#4ee1b5' : '#2a5f56';
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      break;

    case OBJECT_TYPES.JADE_TABLET:
      ctx.fillStyle = obj.active ? '#6ef3c5' : '#2f7a67';
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      break;

    case OBJECT_TYPES.CRYSTAL_BEAM:
      ctx.fillStyle = '#7cd4ff';
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      break;
  }

  if (highlighted) {
    ctx.strokeStyle = '#f6e58d';
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
  }

  ctx.restore();
}

/**
 * Renders the player character at its current logical coordinates.
 */
export function renderPlayer(ctx, player) {
  ctx.save();
  ctx.fillStyle = '#e8d7b9';
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.fillStyle = '#4ee1b5';
  ctx.fillRect(player.x + 6, player.y + 8, player.width - 12, 10);
  ctx.restore();
}
