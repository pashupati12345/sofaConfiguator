export const PART_GEOMETRY = {
  seat: { position: [0, 0.5, 0.2], size: [3.4, 0.55, 1.7], group: 'upholstery' },
  chaise: { position: [-1.15, 0.5, 1.7], size: [1.1, 0.55, 1.55], group: 'upholstery' },
  backrest: { position: [0, 1.45, -0.55], size: [3.55, 1.55, 0.36], group: 'upholstery' },
  left_arm: { position: [-1.78, 1.0, 0.25], size: [0.36, 1.45, 2.15], group: 'upholstery' },
  right_arm: { position: [1.78, 1.0, 0.25], size: [0.36, 1.45, 2.15], group: 'upholstery' },
  left_pillow: { position: [-0.95, 1.25, 0.15], size: [0.86, 0.38, 0.86], group: 'upholstery' },
  right_pillow: { position: [1.0, 1.25, 0.15], size: [0.86, 0.38, 0.86], group: 'upholstery' },
  corner_pillow: { position: [-1.42, 1.18, -0.08], size: [0.5, 0.58, 0.6], group: 'upholstery' },
  chaise_pillow: { position: [-1.12, 1.05, 1.62], size: [0.8, 0.34, 0.72], group: 'upholstery' },
  front_left_leg: { position: [-1.15, 0.13, 1.05], size: [0.16, 0.28, 0.16], group: 'wood' },
  front_middle_leg: { position: [0, 0.13, 1.05], size: [0.16, 0.28, 0.16], group: 'wood' },
  front_right_leg: { position: [1.15, 0.13, 1.05], size: [0.16, 0.28, 0.16], group: 'wood' },
  back_left_leg: { position: [-1.15, 0.13, -0.78], size: [0.16, 0.28, 0.16], group: 'wood' },
  back_right_leg: { position: [1.15, 0.13, -0.78], size: [0.16, 0.28, 0.16], group: 'wood' }
};

export function getPartGeometry(partKey) {
  return PART_GEOMETRY[partKey] || { position: [0, 0.5, 0], size: [0.8, 0.8, 0.8], group: 'upholstery' };
}
