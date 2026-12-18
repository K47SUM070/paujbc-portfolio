const radians = Math.PI / 180;
// Orthographic projection. Longitude follows the rotating globe; y points south.
export function projectPoint(longitude, latitude, rotation, tilt = 0.22) {
  const lambda = longitude * radians - rotation;
  const phi = latitude * radians;
  const cosPhi = Math.cos(phi);
  return {
    x: cosPhi * Math.sin(lambda),
    y: -(Math.sin(phi) * Math.cos(tilt) - cosPhi * Math.cos(lambda) * Math.sin(tilt)),
    depth: Math.sin(phi) * Math.sin(tilt) + cosPhi * Math.cos(lambda) * Math.cos(tilt),
  };
}
