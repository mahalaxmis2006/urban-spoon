export const computePriorityLabels = (reservation) => {
  const labels = [];

  if (reservation.guestCount >= 6) {
    labels.push('Large Group');
  }
  if (reservation.occasion === 'Birthday') {
    labels.push('Birthday');
  }
  if (reservation.occasion === 'Anniversary') {
    labels.push('Anniversary');
  }
  if (reservation.occasion === 'Surprise' || reservation.occasion === 'Celebration') {
    labels.push(reservation.occasion);
  }
  if (reservation.dietaryRequirements && reservation.dietaryRequirements.trim().length > 0) {
    labels.push('Dietary Care');
  }
  if (
    Array.isArray(reservation.modificationRequests) &&
    reservation.modificationRequests.some((m) => m.status === 'Pending')
  ) {
    labels.push('Modification Pending');
  }
  if (reservation.cancellationRequest?.requested && reservation.status !== 'Cancelled') {
    labels.push('Cancellation Requested');
  }

  return labels;
};
